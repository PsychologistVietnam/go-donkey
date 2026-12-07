import { Router } from "express";
import {listPosts,getPost} from "../controllers/postController.js";
import { rateLimit } from "express-rate-limit";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/roleMiddleware.js";
import { uploadImages } from "../middleware/imgUploadMiddleware.js";
import { uploadPostImagesController } from "../controllers/mediaController.js";

const router = Router() ;

// Kiểm tra quyền và giới hạn request trước khi nhận file xuống ổ đĩa.
const uploadLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    keyGenerator: (req) => req.auth.id,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { success: false, message: "Too many uploads. Try again later." },
});

router.post("/images", requireAuth, requireAdmin, uploadLimiter, uploadImages, uploadPostImagesController);

router.get("/", listPosts) ;

router.get("/:slug", getPost) ;

export default router ;
