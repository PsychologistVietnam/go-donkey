import { Router } from "express";
import {listPosts,getPost ,
        listAdminPosts,
        createPost,getAdminPost,
        updatePost,
        deletePost,
        likePost} from "../controllers/postController.js";
import { rateLimit } from "express-rate-limit";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/roleMiddleware.js";
import { uploadImages } from "../middleware/imgUploadMiddleware.js";
import { identifyVisitor } from "../middleware/visitorMiddleware.js";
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


// Giới hạn request like theo IP mặc định: tối đa 30 request/phút, không dựa vào req.auth.
// Đây là chống gửi request dồn dập; chống like trùng do primary key của post_likes đảm nhiệm.
const likeLimiter = rateLimit({
    windowMs : 60* 1000,
    limit : 30 ,
    standardHeaders : "draft-7" , 
    legacyHeaders : false ,
    message : {
        success : false ,
        message: "Too many like requests. Try again later.",
    },
})

router.get("/", listPosts) ;

// Trước /:slug để 'admin' không bị hiểu là slug public.
router.get("/admin", requireAuth, requireAdmin, listAdminPosts);

// Tạo/đọc cookie ngay khi xem bài để trình duyệt có định danh trước lúc bấm Like.
router.get("/:slug", identifyVisitor,getPost) ;

router.post("/", requireAuth, requireAdmin, uploadLimiter, uploadImages, createPost);

router.get("/admin/:id",requireAuth, requireAdmin, getAdminPost) ;

router.patch("/:id", requireAuth, requireAdmin, uploadLimiter, uploadImages, updatePost);

router.delete("/:id", requireAuth, requireAdmin, deletePost);

// Route public: kiểm tra tần suất trước, tạo hash từ cookie, rồi mới xử lý like.
router.post("/:slug/like", likeLimiter , identifyVisitor , likePost)

export default router ;
