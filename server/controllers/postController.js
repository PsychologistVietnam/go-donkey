

import {listPublishedPosts, getPublishedPost} from "../services/postService.js" ;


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
    try {
        const post = await getPublishedPost(req.params.slug) ;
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


