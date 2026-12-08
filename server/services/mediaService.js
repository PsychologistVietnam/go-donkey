import { open, unlink } from "node:fs/promises";
import { basename, dirname, resolve } from "node:path";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";
import cloudinary from "../utils/cloudinary.js";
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
    const selected = Array.isArray(files) ? files : Object.values(files).flat();
    await Promise.all(selected.map(async (file) => {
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

/** Xóa theo publicId; trả kết quả để DELETE không báo thành công khi còn ảnh lỗi. */
export async function removeCloudinaryImages(assets) {
    const results = new Array(assets.length);
    let nextIndex = 0;
    async function worker() {
      while (nextIndex < assets.length) {
        const index = nextIndex++;
        const { publicId } = assets[index];
        for (let attempt = 0; attempt < 2; attempt++) {
            try {
                const result = await cloudinary.uploader.destroy(publicId, {
                    resource_type: "image", invalidate: true, timeout: 10000,
                });
                if (!["ok", "not found"].includes(result.result)) throw new Error("Cleanup failed");
                results[index] = { publicId, success: true };
                break;
            } catch {
                if (attempt === 1) {
                    results[index] = { publicId, success: false };
                    warn(`[media] Cleanup pending for ${publicId}`);
                }
            }
        }
      }
    }
    await Promise.all(Array.from({ length: Math.min(2, assets.length) }, () => worker()));
    return results;
}

/** Upload cả lô hoặc thất bại cả lô; chưa ghi metadata vào database. */
export async function uploadPostImages(files) {
    if (!Array.isArray(files) || files.length < 1 || files.length > 5) {
        throw uploadError(400, "Send 1 to 5 images");
    }
    const config = cloudinary.config();
    if (!config.cloud_name || !config.api_key || !config.api_secret) {
        throw uploadError(503, "Image upload is not configured");
    }
    for (const file of files) await validateImage(file);

    const results = new Array(files.length);
    const attempted = [];
    let nextIndex = 0;
    let failed = false;
    async function worker() {
        while (!failed && nextIndex < files.length) {
            const index = nextIndex++;
            // Biết ID trước khi upload: có thể dọn cả khi SDK timeout sau khi cloud đã nhận file.
            const publicId = `go-donkey/posts/${randomUUID()}`;
            attempted.push({ publicId });
            try {
                const asset = await cloudinary.uploader.upload(files[index].path, {
                    resource_type: "image", allowed_formats: ["jpg", "png", "webp"],
                    public_id: publicId, overwrite: false, timeout: 60000,
                });
                results[index] = { publicId, src: asset.secure_url };
            } catch { failed = true; }
        }
    }
    // Đợi mọi worker kết thúc trước khi dọn, tránh worker còn lại tạo ảnh sau cleanup.
    await Promise.all(Array.from({ length: Math.min(2, files.length) }, () => worker()));
    if (failed) {
        await removeCloudinaryImages(attempted);
        throw uploadError(502, "Could not upload images. Post was not saved");
    }
    return results;
}
