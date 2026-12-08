import multer from "multer";
import { randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import { removeTemporaryImages } from "../services/mediaService.js";

// File tạm nằm ngoài thư mục public; không giữ cả lô ảnh trong RAM.
const upload = multer({
  storage: multer.diskStorage({
    destination: tmpdir(),
    filename: (req, file, callback) => callback(null, `go-donkey-image-${randomUUID()}`),
  }),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 5,
    fields: 5,
    fieldSize: 16 * 1024,
    parts: 10,
  },
});

const parseImages = upload.fields([
  { name: "cover", maxCount: 1 },
  { name: "images", maxCount: 5 },
]);

/** Chỉ gắn sau requireAuth và requireAdmin; lỗi multipart trả JSON an toàn. */
export function uploadImages(req, res, next) {
  parseImages(req, res, async (error) => {
    if (!error) return next();
    await removeTemporaryImages(req.files);
    if (!(error instanceof multer.MulterError)) {
      if (["Multipart: Boundary not found", "Unexpected end of form", "Unexpected end of file"].includes(error.message)) {
        return res.status(400).json({ success: false, message: "Invalid multipart body" });
      }
      return next(error);
    }

    const tooLarge = ["LIMIT_FILE_SIZE", "LIMIT_FIELD_VALUE"].includes(error.code);
    return res.status(tooLarge ? 413 : 400).json({
      success: false,
      message: tooLarge
        ? "Each image must be at most 5 MB; each text field at most 16 KB"
        : "Send one cover and images, at most 5 files total; text fields: title, slug, excerpt, content, status",
    });
  });
}
