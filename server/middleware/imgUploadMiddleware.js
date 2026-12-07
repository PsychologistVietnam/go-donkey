import multer from "multer";
import { randomUUID } from "node:crypto";
import { tmpdir } from "node:os";

// File tạm nằm ngoài thư mục public; không giữ cả lô ảnh trong RAM.
const upload = multer({
  storage: multer.diskStorage({
    destination: tmpdir(),
    filename: (req, file, callback) => callback(null, `go-donkey-image-${randomUUID()}`),
  }),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 5,
    fields: 0,
    parts: 5,
  },
});

const parseImages = upload.array("images", 5);

/** Chỉ gắn sau requireAuth và requireAdmin; lỗi multipart trả JSON an toàn. */
export function uploadImages(req, res, next) {
  parseImages(req, res, (error) => {
    if (!error) return next();
    if (!(error instanceof multer.MulterError)) return next(error);

    const tooLarge = error.code === "LIMIT_FILE_SIZE";
    return res.status(tooLarge ? 413 : 400).json({
      success: false,
      message: tooLarge
        ? "Each image must be at most 5 MB"
        : "Send 1 to 5 files using the images field, without text fields",
    });
  });
}
