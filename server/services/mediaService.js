import { open, unlink } from "node:fs/promises";
import { basename, dirname, resolve } from "node:path";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";
import cloudinary from "../utils/cloudinary.js";
import { createImage } from "../models/mediaModel.js";
import { warn } from "../utils/logger.js";

function uploadError(status, message) {
    return Object.assign(new Error(message), { uploadStatus: status });
}

/** Kiểm tra header thực của file, không tin extension hoặc MIME do client gửi. */
async function validateImage(file) {
    if (file.size < 1 || file.size > 5 * 1024 * 1024) {
        throw uploadError(400, "Images must be non-empty and at most 5 MB each");
    }
    const handle = await open(file.path, "r");
    try {
        const header = Buffer.alloc(12);
        const { bytesRead } = await handle.read(header, 0, header.length, 0);
        const jpeg = bytesRead >= 3 && header.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
        const png = bytesRead >= 8 && header.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
        const webp = bytesRead === 12 && header.toString("ascii", 0, 4) === "RIFF" &&
            header.toString("ascii", 8, 12) === "WEBP";
        if (!jpeg && !png && !webp) {
            throw uploadError(400, "Only JPEG, PNG and WebP images are supported");
        }
    } finally {
        await handle.close();
    }
}

/** Xóa file tạm sau thành công hoặc lỗi; không xóa đường dẫn ngoài vùng upload. */
export async function removeTemporaryImages(files = []) {
    await Promise.all(files.map(async (file) => {
        if (typeof file.path !== "string" ||
            resolve(dirname(file.path)) !== resolve(tmpdir()) ||
            !basename(file.path).startsWith("go-donkey-image-")) return;
        try {
            await unlink(file.path);
        } catch (error) {
            if (error.code !== "ENOENT") warn("[media] Could not remove a temporary image");
        }
    }));
}

/** Upload từ đường dẫn file bằng SDK; SDK tự xác thực bằng credentials backend. */
async function uploadOneImage(file, uploadedBy, index) {
    let asset;
    try {
        asset = await cloudinary.uploader.upload(file.path, {
            resource_type: "image",
            allowed_formats: ["jpg", "png", "webp"],
            public_id: `go-donkey/posts/${randomUUID()}`,
            overwrite: false,
            timeout: 60000,
        });
        const media = await createImage({
            uploadedBy,
            publicId: asset.public_id,
            src: asset.secure_url,
        });
        return { index, success: true, ...media };
    } catch {
        // Nếu lưu metadata thất bại, dọn đúng asset mới tạo bởi lần upload này.
        if (asset) {
            try {
                await cloudinary.uploader.destroy(asset.public_id, { resource_type: "image" });
            } catch {
                warn("[media] Could not roll back a newly uploaded image");
            }
        }
        return { index, success: false, message: "Could not upload or save this image" };
    }
}

/** Kiểm tra cả lô trước; tối đa 2 upload đồng thời, giữ kết quả theo thứ tự chọn. */
export async function uploadPostImages(files, uploadedBy) {
    if (!Array.isArray(files) || files.length < 1 || files.length > 5) {
        throw uploadError(400, "Send 1 to 5 images");
    }
    const config = cloudinary.config();
    if (!config.cloud_name || !config.api_key || !config.api_secret) {
        throw uploadError(503, "Image upload is not configured");
    }
    for (const file of files) await validateImage(file);

    const results = new Array(files.length);
    let nextIndex = 0;
    async function worker() {
        while (nextIndex < files.length) {
            const index = nextIndex++;
            results[index] = await uploadOneImage(files[index], uploadedBy, index);
        }
    }
    await Promise.all(Array.from({ length: Math.min(2, files.length) }, () => worker()));
    return results;
}
