import { findPublishedPosts, countPublishedPosts, findPublishedPost } from "../models/postModel.js";
import { findImagesByIds } from "../models/mediaModel.js";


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
       const error = new Error("Page and limit must be positive integers") ;
       error.code = "INVALID_PAGINATION" ;
       throw error ;
    }

    const number = Number(value) ;
    if (number > maxValue) {
        const error = new Error(`Maximum value for page or limit is ${maxValue}`) ;
        error.code = "INVALID_PAGINATION" ;
        throw error ;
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
    if (block === null || typeof block !== "object" || Array.isArray(block)) {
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
        const error = new Error("Post references an unavailable image");
        error.code = "INVALID_POST_CONTENT";
        throw error;
    }

    return blocks.map((block) => block.type !== "images" ? block : {
        ...block,
        images: block.images.map((image) => ({
            ...image,
            src: imagesById.get(image.mediaId),
        })),
    });
}

/**
 * Lấy bài public theo slug; không tìm thấy thì trả null để Controller trả 404.
 * Parse content từ LONGTEXT thành object và kiểm tra cấu trúc version 1.
 * Lỗi JSON hoặc nội dung lưu sai được chuyển lên error middleware,
 * vì đây là lỗi dữ liệu phía server, không phải lỗi input của người đọc.
 */
export async function getPublishedPost(slug) {
    if(typeof slug !=="string" || slug.length< 1 || slug.length>255) {
        const error = new Error("Invalid slug") ;
        error.code = "INVALID_SLUG" ;
        throw error ;
    }

    const post = await findPublishedPost(slug) ;
    if (!post) {
        return null ;
    }
    const content = JSON.parse(post.content) ;

    // Các điều kiện chạy từ trái sang phải; chỉ gọi every sau khi biết blocks là array.
    if(content === null ||
         typeof content !== "object" ||
          Array.isArray(content) || 
          content.version !== 1 || 
          !Array.isArray(content.blocks)||
        !content.blocks.every(isValidBlock)) {

        const error = new Error("Invalid post content") ;
        error.code = "INVALID_POST_CONTENT" ;
        throw error ;
    }

    const blocks = await resolveImageBlocks(content.blocks);
    return {
        ...post,
        // Ghi đè chuỗi content cũ bằng object đã kiểm tra và bổ sung URL ảnh.
        content: { ...content, blocks }
    } ;
}
