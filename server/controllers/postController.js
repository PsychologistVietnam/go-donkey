

import {
    listAdminPosts as listAdminPostsService,
    listPublishedPosts,
    getPublishedPost,
    createDraftPost,
    getPostForAdmin,
    updatePost as updatePostService,
    deletePost as deletePostService,
    likePublishedPost
} from "../services/postService.js";
import { removeTemporaryImages } from "../services/mediaService.js";
import { createError } from "../utils/createError.js";

export async function listAdminPosts(req, res, next) {
    res.set("Cache-Control", "no-store");
    try {
        const result = await listAdminPostsService(req.query.page, req.query.limit);
        return res.json({ success: true, ...result });
    } catch (error) {
        if (error.code === "INVALID_PAGINATION") {
            return res.status(400).json({ success: false, message: "Invalid pagination" });
        }
        return next(error);
    }
}

/** Multipart gửi content dạng chuỗi JSON; JSON request thường giữ nguyên object. */
function readPostInput(req) {
    const input = req.body;
    if (!req.is("multipart/form-data") || !Object.hasOwn(input, "content")) return input;
    if (typeof input.content !== "string") {
        throw createError("Send content only once as JSON", "INVALID_POST_DATA");
    }
    try { return { ...input, content: JSON.parse(input.content) }; }
    catch { throw createError("Invalid content JSON", "INVALID_POST_DATA"); }
}


export async function listPosts(req, res , next) {
    try {
        const result = await listPublishedPosts(req.query.page, req.query.limit) ;
        return res.status(200).json({
            success: true,
            //...result đưa posts và pagination từ Service vào response.
            ...result
        })
    } catch (error) {
        if (error.code === "INVALID_PAGINATION") {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination"
            })
        }
        return next(error) ;
    }
}

export async function getPost(req, res , next) {
    // liked phụ thuộc cookie, nên response chi tiết không được dùng chung qua cache.
    res.set("Cache-Control", "no-store");
    try {
        const post = await getPublishedPost(req.params.slug, req.visitorHash);
        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            })
        }
        return res.status(200).json({
            success: true,
            post
        })
    } catch (error) {
        if (error.code === "INVALID_SLUG") {
            return res.status(400).json({
                success: false,
                message: "Invalid slug"
            })
        }
        return next(error) ;
    }
}

export async function createPost(req, res , next) {
    res.set("Cache-Control", "no-store");
    try {
        const post = await createDraftPost(req.auth.id, readPostInput(req), req.files ?? {});
        return res.status(201).json({
            success: true,
            post
        })
    } catch (error) {
        if ([400, 502, 503].includes(error.uploadStatus)) {
            return res.status(error.uploadStatus).json({ success: false, message: error.message });
        }
        if (error.code === "INVALID_POST_DATA") {
            return res.status(400).json({
                success: false,
                message: "Invalid post data"
            })
        }
        if (error.code === "POST_SLUG_CONFLICT") {
            return res.status(409).json({
                success: false,
                message: 	"Could not generate a unique slug"
            })
        }
        return next(error) ;
    } finally {
        await removeTemporaryImages(req.files);
    }
}



export async function getAdminPost(req, res, next) {
    res.set("Cache-Control", "no-store")
    try {
        const post = await getPostForAdmin(req.params.id) ;
        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            })
        }
        return res.status(200).json({
            success: true,
            post
        })
    } catch (error) {
       if (error.code === "INVALID_POST_ID") {
            return res.status(400).json({
                success: false,
                message: "Invalid post ID"
            })
        }
        return next(error) ;
    }

}

export async function updatePost(req, res, next) {
    res.set("Cache-Control", "no-store");
    try {
        const post = await updatePostService(req.params.id, readPostInput(req), req.files ?? {}, req.auth.id);
        if (!post) return res.status(404).json({ success: false, message: "Post not found" });
        return res.status(200).json({ success: true, post });
    } catch (error) {
        if ([400, 502, 503].includes(error.uploadStatus)) {
            return res.status(error.uploadStatus).json({ success: false, message: error.message });
        }
        if (error.code === "INVALID_POST_ID" || error.code === "INVALID_POST_DATA") {
            return res.status(400).json({
                success: false,
                message: error.code === "INVALID_POST_ID" ? "Invalid post ID" : "Invalid post data"
            });
        }
        if (error.code === "POST_SLUG_CONFLICT") {
            return res.status(409).json({ success: false, message: "A post with this slug already exists" });
        }
        return next(error);
    } finally {
        await removeTemporaryImages(req.files);
    }
}

export async function deletePost(req, res, next) {
    res.set("Cache-Control", "no-store");
    try {
        const result = await deletePostService(req.params.id);
        if (!result) return res.status(404).json({ success: false, message: "Post not found" });
        return res.status(200).json({ success: true, message: "Post and images deleted", ...result });
    } catch (error) {
        const statuses = { INVALID_POST_ID: 400, POST_DELETE_CONFLICT: 409, POST_DELETE_INCOMPLETE: 502 };
        if (Object.hasOwn(statuses, error.code)) {
            return res.status(statuses[error.code]).json({ success: false, message: error.message });
        }
        return next(error);
    }
}



/**
 * Nhận POST /posts/:slug/like: slug lấy từ URL, visitorHash lấy từ middleware.
 * Không nhận hash từ body và không yêu cầu JWT cho khách đọc bài.
 * Trả 200 cho cả like mới/trùng, 404 khi không có bài public, 400 khi slug sai.
 * Các lỗi khác chuyển next(error); return sau khi gửi response để tránh xử lý tiếp.
 */
export async function likePost(req, res, next) {
    res.set("Cache-Control", "no-store");

    try {
      const result = await likePublishedPost(req.params.slug, req.visitorHash) ;

      if (!result) {
        return res.status(404).json({
            success : false ,
            message : "Post not found"
        })
      }
      else{
        return res.status(200).json({
            success : true ,
            ...result
        })
      }
    } catch (error) {
        if (error.code === "INVALID_SLUG") {
           return res.status(400).json({
            success : false ,
            message: "Invalid slug",
        })
        }

        return next(error);
    }
}
