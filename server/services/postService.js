import {
    findAdminPosts,
    countAdminPosts,
    findPublishedPosts,
    countPublishedPosts,
    findPublishedPost,
    createPost,
    findPostById,
    updatePostById,
    withPostTransaction,
    deletePostById
} from "../models/postModel.js";
import {
    findImagesByIds, createImage, findImageAssetsByIds, deleteImageAssetsByIds
} from "../models/mediaModel.js";


import { countLikesByPostId, addLike, hasLikedPost } from "../models/postLikeModel.js";
import { uploadPostImages, removeCloudinaryImages } from "./mediaService.js";
import { createSlug} from "../utils/slug.js" ;
import { createError } from "../utils/createError.js";
import { warn } from "../utils/logger.js";
import { isValidBlockFormatting } from "../../shared/postFormatting.js";

/**
 * Chuyển query string thành số nguyên dương để dùng cho phân trang.
 * Không truyền giá trị thì dùng defaultValue; sai định dạng hoặc vượt
 * maxValue thì throw INVALID_PAGINATION để Controller trả HTTP 400.
 */
function parsePositiveInt(value, defaultValue , maxValue) {
    if (value === undefined) {
        return defaultValue ;
    }

    const validFormat = typeof value === "string" && /^[1-9]\d*$/.test(value) ;

    if (!validFormat) {
       throw createError("Page and limit must be positive integers", "INVALID_PAGINATION");
    }

    const number = Number(value) ;
    if (number > maxValue) {
        throw createError(`Maximum value for page or limit is ${maxValue}`, "INVALID_PAGINATION");
    }

    return number ;
}

/**
 * Lấy danh sách bài public và thông tin phân trang từ Model.
 * Service xử lý dữ liệu; Controller chịu trách nhiệm trả HTTP response.
 */
export async function listPublishedPosts(pageValue, limitValue) {
    const page = parsePositiveInt(pageValue, 1, 1000) ;
    const limit = parsePositiveInt(limitValue, 6, 50) ;
    // offset là số bài cần bỏ qua trước khi lấy trang hiện tại.
    const offset = (page - 1) * limit ;
    const total = await countPublishedPosts() ;
    const posts = await findPublishedPosts(limit, offset) ;
    const totalPages = Math.ceil(total / limit) ;
   

    return {
        posts,
        pagination : {
            page,
            limit,
            total,
            totalPages
        }
    } ;
}

/** Chỉ route có requireAdmin được gọi service liệt kê này. */
export async function listAdminPosts(pageValue, limitValue) {
    const page = parsePositiveInt(pageValue, 1, 1000);
    const limit = parsePositiveInt(limitValue, 12, 50);
    const [posts, total] = await Promise.all([
        findAdminPosts(limit, (page - 1) * limit), countAdminPosts(),
    ]);
    return { posts, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}


/**
 * Kiểm tra metadata của một ảnh: mediaId là chuỗi số nguyên dương,
 * alt là string tối đa 255 ký tự, caption tùy chọn tối đa 1.000 ký tự.
 * Trả boolean; chưa xác minh media có tồn tại hoặc được phép sử dụng.
 * Layout được kiểm tra ở block chứa ảnh, không nằm trong helper này.
 */
function isValidImage(image) {
    if (image === null || typeof image !== "object" || Array.isArray(image)) {
        return false;
    }

    return typeof image.mediaId === "string" && /^[1-9]\d*$/.test(image.mediaId) &&
        typeof image.alt === "string" && image.alt.length <= 255 &&
        (image.caption === undefined ||
            (typeof image.caption === "string" && image.caption.length <= 1000));
}


/**
 * Kiểm tra một block theo type: paragraph, heading, list hoặc images.
 * Trả false cho dữ liệu sai cấu trúc hoặc loại block chưa hỗ trợ.
 */
function isValidBlock(block) {
    if (block === null || typeof block !== "object" || Array.isArray(block) || !isValidBlockFormatting(block)) {
        return false;
    }

    if (block.type === "paragraph" || block.type === "heading") {
        return typeof block.text === "string" && block.text.trim().length > 0;
    }

    if (block.type === "list") {
        return Array.isArray(block.items) && block.items.length > 0 &&
            block.items.every((item) => typeof item === "string" && item.trim().length > 0);
    }
    if (block.type === "images") {
        // Xác nhận là array trước; every gọi isValidImage cho từng ảnh.
        if (!Array.isArray(block.images) || !block.images.every(isValidImage)) {
            return false;
        }

        const count = block.images.length;
        // normal/wide dành cho ảnh đơn; gallery dành cho nhóm 2–20 ảnh.
        if (block.layout === "normal" || block.layout === "wide") {
            return count === 1;
        }

        return block.layout === "gallery" && count >= 2 && count <= 20;
    }
    return false;
}


function isValidContent(content) {
    return content !== null && typeof content === "object" && !Array.isArray(content) &&
        content.version === 1 && Array.isArray(content.blocks) && content.blocks.every(isValidBlock);
}

/** Mỗi validator nhận một giá trị và trả giá trị đã chuẩn hóa. */
const postFieldValidators = {
    title(value) {
        if (typeof value !== "string" || value.trim().length < 1 || value.trim().length > 255) {
            throw createError("Invalid title", "INVALID_POST_DATA");
        }
        return value.trim();
    },
    slug(value) {
        if (typeof value !== "string") throw createError("Invalid slug", "INVALID_POST_DATA");
        const slug = createSlug(value);
        if (!slug || slug.length > 255) throw createError("Invalid slug", "INVALID_POST_DATA");
        return slug;
    },
    excerpt(value) {
        if (value !== null && (typeof value !== "string" || value.length > 2000)) {
            throw createError("Invalid excerpt", "INVALID_POST_DATA");
        }
        return value;
    },
    content(value) {
        if (!isValidContent(value)) throw createError("Invalid post content", "INVALID_POST_DATA");
        return value;
    },
    status(value) {
        if (!["draft", "published", "archived"].includes(value)) {
            throw createError("Invalid post status", "INVALID_POST_DATA");
        }
        return value;
    }
};

/** Chỉ xử lý field có trong request. Create dùng mặc định; PATCH không điền field thiếu. */
function validatePostFields(input, { creating = false, allowEmpty = false } = {}) {
    if (input === null || typeof input !== "object" || Array.isArray(input)) {
        throw createError("Invalid post data", "INVALID_POST_DATA");
    }
    const entries = Object.entries(input);
    if (entries.length === 0 && !allowEmpty) {
        throw createError("Invalid post data", "INVALID_POST_DATA");
    }

    const changes = {};
    for (const [field, value] of entries) {
        // Object.hasOwn loại cả những tên kế thừa như constructor và __proto__.
        if (!Object.hasOwn(postFieldValidators, field) ||
            (creating && ["slug", "status"].includes(field))) {
            throw createError("Invalid post field", "INVALID_POST_DATA");
        }
        changes[field] = postFieldValidators[field](value);
    }
    if (!creating) return changes;
    if (!Object.hasOwn(changes, "title")) throw createError("Title is required", "INVALID_POST_DATA");
    return { excerpt: null, content: { version: 1, blocks: [] }, ...changes };
}

/**
 * Gom ID ảnh từ các block đã validate, bỏ ID trùng và lấy URL bằng một query.
 * Ghép theo ID thay vì thứ tự rows SQL để giữ đúng thứ tự ảnh trong bài.
 */
async function resolveImageBlocks(blocks) {
    const mediaIds = [...new Set(
        blocks.filter((block) => block.type === "images")
            .flatMap((block) => block.images.map((image) => image.mediaId))
    )];
    if (mediaIds.length === 0) return blocks;

    const media = await findImagesByIds(mediaIds);
    const imagesById = new Map(media.map((image) => [image.id, image.src]));

    // ID không tồn tại hoặc trỏ đến video/raw là tham chiếu sai trong nội dung lưu.
    if (mediaIds.some((id) => !imagesById.has(id))) {
        throw createError("Post references an unavailable image", "INVALID_POST_CONTENT");
    }

    return blocks.map((block) => block.type !== "images" ? block : {
        ...block,
        images: block.images.map((image) => ({
            ...image,
            src: imagesById.get(image.mediaId),
        })),
    });
}


//Admin cần nhận content dạng object để chỉnh sửa.
//  API public cũng đang parse và kiểm tra nội dung, nên ta tách phần dùng chung để tránh viết lặp.
function parseStoredContent(value) {
    const content = JSON.parse(value) ;
    if (!isValidContent(content)) {
        throw createError("Invalid post content", "INVALID_POST_CONTENT");
    }
    return content ;
}

/** Chuyển lỗi tham chiếu media từ nội dung client thành lỗi input, giữ nguyên lỗi DB. */
async function validateImageReferences(content) {
    try {
        return await resolveImageBlocks(content.blocks);
    } catch (error) {
        if (error.code === "INVALID_POST_CONTENT") error.code = "INVALID_POST_DATA";
        throw error;
    }
}


/**
 * Lấy bài public theo slug; không tìm thấy thì trả null để Controller trả 404.
 * Parse content từ LONGTEXT thành object và kiểm tra cấu trúc version 1.
 * visitorHash do middleware tạo để trả liked theo cookie của khách hiện tại.
 * Lỗi JSON hoặc nội dung lưu sai được chuyển lên error middleware,
 * vì đây là lỗi dữ liệu phía server, không phải lỗi input của người đọc.
 */
export async function getPublishedPost(slug, visitorHash) {
    if(typeof slug !=="string" || slug.length< 1 || slug.length>255) {
        throw createError("Invalid slug", "INVALID_SLUG");
    }

    if (!Buffer.isBuffer(visitorHash) || visitorHash.length !== 32) {
        throw createError("Invalid visitor identity", "INVALID_VISITOR");
    }

    const post = await findPublishedPost(slug) ;
    if (!post) {
        return null ;
    }
    const content = parseStoredContent(post.content) ;

    const blocks = await resolveImageBlocks(content.blocks);

    // Trả tổng like thật từ post_likes cùng dữ liệu bài, không dùng số mock ở frontend.
    const likeCount = await countLikesByPostId(post.id) ;
    const liked = await hasLikedPost(post.id, visitorHash);
    return {
        ...post,
        // Ghi đè chuỗi content cũ bằng object đã kiểm tra và bổ sung URL ảnh.
        likeCount,
        liked,
        content: { ...content, blocks }
    } ;
}


/** Retry riêng INSERT bài khi trùng slug, không upload hay INSERT metadata lại. */
async function insertDraftWithUniqueSlug(data, baseSlug, connection) {
    for (let attempt = 0; attempt < 100; attempt++) {
        const suffix = attempt === 0 ? "" : `-${attempt}`;
        const slug = baseSlug.slice(0, 255 - suffix.length).replace(/-+$/, "") + suffix;
        try {
            const result = await createPost({ ...data, slug }, connection);
            return { id: String(result.insertId), title: data.title, slug, status: "draft" };
        } catch (error) {
            const slugConflict = error.code === "ER_DUP_ENTRY" &&
                /\buq_posts_slug\b/i.test(error.sqlMessage ?? "");
            if (!slugConflict) throw error;
        }
    }
    throw createError("Could not create a unique slug. Please use a different title", "POST_SLUG_CONFLICT");
}

/** cover là ảnh bìa; images chỉ là ảnh nội dung. Không đoán vai trò theo thứ tự file. */
function getPostUploads(files) {
    if (!files || typeof files !== "object" || Array.isArray(files) ||
        Object.keys(files).some((key) => !["cover", "images"].includes(key))) {
        throw createError("Invalid images", "INVALID_POST_DATA");
    }
    const cover = files.cover ?? [];
    const images = files.images ?? [];
    if (!Array.isArray(cover) || !Array.isArray(images) || cover.length > 1 || cover.length + images.length > 5) {
        throw createError("Invalid images", "INVALID_POST_DATA");
    }
    return { hasCover: cover.length === 1, files: [...cover, ...images] };
}

/** Ghép ảnh nội dung vào cuối bài; chỉ lưu ID, không lưu lại URL do client gửi. */
function appendPostImages(content, media, alt) {
    if (!media.length) return content;
    return { ...content, blocks: [...content.blocks, {
        type: "images", layout: media.length === 1 ? "normal" : "gallery",
        images: media.map(({ mediaId }) => ({ mediaId, alt })),
    }] };
}

/** Dùng chung cho POST/PATCH: upload trước, metadata + bài cùng transaction, dọn khi lỗi. */
async function saveWithPostImages(uploads, uploadedBy, alt, save) {
    if (!uploads.files.length) return save([]);
    if (typeof uploadedBy !== "string" || !/^[1-9]\d*$/.test(uploadedBy)) {
        throw createError("Invalid uploader", "INVALID_POST_DATA");
    }
    const assets = await uploadPostImages(uploads.files);
    try {
        return await withPostTransaction(async (connection) => {
            const media = [];
            for (const asset of assets) {
                media.push(await createImage({ uploadedBy, ...asset, alt }, connection));
            }
            return save(media, connection);
        });
    } catch (error) {
        if (error.preserveUploadedImages) {
            warn(`[posts] Reconcile uploaded images: ${assets.map((asset) => asset.publicId).join(", ")}`);
        } else await removeCloudinaryImages(assets);
        throw error;
    }
}

/** Tạo bài với cover và ảnh nội dung trong cùng request. */
export async function createDraftPost(authorId, input, files = {}) {
    const { title, excerpt, content } = validatePostFields(input, { creating: true });
    const baseSlug = createSlug(title);
    if (!baseSlug || baseSlug.length > 255) {
        throw createError("Generated slug is invalid", "INVALID_POST_DATA");
    }
    const resolvedBlocks = await validateImageReferences(content);
    const uploads = getPostUploads(files);
    return saveWithPostImages(uploads, authorId, title, async (media, connection) => {
        const cover = uploads.hasCover ? media[0] : null;
        const savedContent = appendPostImages(content, media.slice(uploads.hasCover ? 1 : 0), title);
        const post = await insertDraftWithUniqueSlug({
            authorId, title, excerpt, content: JSON.stringify(savedContent),
            coverMediaId: cover?.mediaId ?? null,
        }, baseSlug, connection);
        if (!media.length) return post;

        const imageUrls = new Map([
            ...resolvedBlocks.flatMap((block) => block.type === "images"
                ? block.images.map((image) => [image.mediaId, image.src]) : []),
            ...media.map((image) => [image.mediaId, image.src]),
        ]);
        return { ...post, image: cover?.src ?? null, imageAlt: cover ? title : null, content: {
            ...savedContent,
            blocks: savedContent.blocks.map((block) => block.type !== "images" ? block : {
                ...block,
                images: block.images.map((image) => ({ ...image, src: imageUrls.get(image.mediaId) })),
            }),
        } };
    });
}


export async function getPostForAdmin(postId) {
    if(typeof postId !=="string" || !/^[1-9]\d{0,19}$/.test(postId)) {
        throw createError("Invalid post ID", "INVALID_POST_ID");
    }
    const post = await findPostById(postId) ;
    if (!post) {
        return null ;
    }
    const content = parseStoredContent(post.content) ;
    const blocks = await resolveImageBlocks(content.blocks);
    return {
        ...post,
        content: { ...content, blocks }
    } ;
}


/** Chỉ cập nhật field được gửi; cover thay ảnh bìa, images thêm vào nội dung hiện tại. */
export async function updatePost(postId, input, files = {}, uploadedBy) {
    if (typeof postId !== "string" || !/^[1-9]\d{0,19}$/.test(postId)) {
        throw createError("Invalid post ID", "INVALID_POST_ID");
    }

    const uploads = getPostUploads(files);
    const changes = validatePostFields(input, { allowEmpty: uploads.files.length > 0 });
    if (Object.hasOwn(changes, "content")) {
        await validateImageReferences(changes.content);
    }
    const existingPost = await findPostById(postId);
    if (!existingPost) return null;
    const title = changes.title ?? existingPost.title;
    // Chỉ đọc/ghi content khi client sửa content hoặc gửi ảnh nội dung, không ghi lại khi chỉ thay cover.
    const content = Object.hasOwn(changes, "content") ? changes.content
        : files.images?.length ? parseStoredContent(existingPost.content) : null;

    try {
        await saveWithPostImages(uploads, uploadedBy, title, async (media, connection) => {
            // Nếu bài bị xóa sau lúc kiểm tra, rollback metadata và dọn ảnh mới.
            if (connection && !await findPostById(postId, connection)) {
                throw createError("Post not found", "POST_NOT_FOUND");
            }
            if (uploads.hasCover) changes.coverMediaId = media[0].mediaId;
            if (content) {
                changes.content = JSON.stringify(appendPostImages(content, media.slice(uploads.hasCover ? 1 : 0), title));
            }
            await updatePostById(postId, changes, connection);
            return { id: postId };
        });
    } catch (error) {
        if (error.code === "POST_NOT_FOUND") return null;
        if (error.code === "ER_DUP_ENTRY" && /\buq_posts_slug\b/i.test(error.sqlMessage ?? "")) {
            throw createError("A post with this slug already exists", "POST_SLUG_CONFLICT");
        }
        throw error;
    }
    // Đọc sau commit; lỗi đọc response không được xóa những ảnh đã lưu thành công.
    return getPostForAdmin(postId);
}


export async function deletePost(postId) {
    if (typeof postId !== "string" || !/^[1-9]\d{0,19}$/.test(postId)) {
        throw createError("Invalid post ID", "INVALID_POST_ID");
    }
    const post = await findPostById(postId);
    if (!post) return null;
    const content = parseStoredContent(post.content);
    const ids = new Set();
    if (post.coverMediaId) ids.add(post.coverMediaId);
    for (const block of content.blocks) {
        if (block.type === "images") {
            for (const image of block.images) ids.add(image.mediaId);
        }
    }
    const mediaIds = [...ids];
    const assets = await findImageAssetsByIds(mediaIds);
    if (assets.length !== mediaIds.length) {
        throw createError("Missing image metadata; cannot identify every Cloudinary file", "POST_DELETE_CONFLICT");
    }

    const results = await removeCloudinaryImages(assets);
    if (results.some((result) => !result.success)) {
        throw createError("Image deletion incomplete. Retry DELETE", "POST_DELETE_INCOMPLETE");
    }
    // Chỉ mất dấu publicId sau khi Cloudinary xác nhận ok/not found cho tất cả ảnh.
    await withPostTransaction(async (connection) => {
        await deletePostById(postId, connection);
        await deleteImageAssetsByIds(mediaIds, connection);
        return { id: postId };
    });
    return { id: postId, deletedImages: assets.length };
}



/**
 * Xử lý like không đăng nhập: kiểm tra slug và hash do middleware cung cấp.
 * findPublishedPost chỉ trả bài published đã đến ngày xuất bản; không có thì null.
 * Thêm like trước rồi đếm lại tổng. Like trùng không tăng số và vẫn trả liked: true,
 * nghĩa là khách đang thích bài, không có nghĩa request này vừa tạo thêm một like.
 * Service chỉ xử lý nghiệp vụ, không đọc req hoặc gửi HTTP response.
 */
export async function likePublishedPost(slug, visitorHash) {
     if (typeof slug !== "string" || slug.length < 1 || slug.length > 255) {
        throw createError("Invalid slug", "INVALID_SLUG");
    }

    if (!Buffer.isBuffer(visitorHash) || visitorHash.length !== 32) {
        throw createError("Invalid visitor identity", "INVALID_VISITOR");
    }

    const post = await findPublishedPost(slug) ;

    if (!post) {
        return null
    }

    await addLike(post.id, visitorHash);


    const likeCount = await countLikesByPostId(post.id) ;

    return {
        liked : true ,
        likeCount,
    } ;
}
