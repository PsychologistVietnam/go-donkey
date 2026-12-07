import { uploadPostImages, removeTemporaryImages } from "../services/mediaService.js";

/** Admin upload ảnh; từng kết quả có index để frontend giữ đúng thứ tự. */
export async function uploadPostImagesController(req, res, next) {
    res.set("Cache-Control", "no-store");
    try {
        const results = await uploadPostImages(req.files, req.auth.id);
        const allSucceeded = results.every((item) => item.success);
        const anySucceeded = results.some((item) => item.success);
        return res.status(allSucceeded ? 201 : anySucceeded ? 200 : 502).json({
            success: allSucceeded,
            results,
        });
    } catch (error) {
        if ([400, 503].includes(error.uploadStatus)) {
            return res.status(error.uploadStatus).json({ success: false, message: error.message });
        }
        return next(error);
    } finally {
        await removeTemporaryImages(req.files);
    }
}
