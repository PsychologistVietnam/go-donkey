import db from "../config.js"


/**
 * Đếm các bản ghi like của một bài; không tăng hay thay đổi dữ liệu.
 * postId được truyền bằng parameter để không nối trực tiếp vào SQL.
 * COUNT(*) luôn có một kết quả, kể cả khi tổng bằng 0; trả về Number cho API.
 */
export async function  countLikesByPostId(postId) {
    const [rows] = await db.execute(
        `SELECT COUNT(*) AS likeCount
        FROM post_likes
        WHERE post_id = ?`,
        [postId]
    )

    return Number(rows[0].likeCount)
}

/**
 * Kiểm tra định danh khách hiện tại đã like bài chưa bằng primary key hai cột.
 * Chỉ đọc SELECT, không thêm like; trả boolean thay vì gửi hash ra API.
 */
export async function hasLikedPost(postId, visitorHash) {
    const [rows] = await db.execute(
        `SELECT 1 FROM post_likes
         WHERE post_id = ? AND visitor_hash = ?
         LIMIT 1`,
        [postId, visitorHash]
    );
    return rows.length > 0;
}


/**
 * Ghi một lượt like với visitorHash là Buffer 32 byte do backend tạo.
 * Primary key (post_id, visitor_hash) bảo đảm mỗi định danh chỉ có một like/bài.
 * Trả true khi thêm mới, false khi trùng; lỗi database khác được throw tiếp.
 * Không coi tất cả lỗi SQL là like trùng, vì sẽ che lỗi kết nối hoặc foreign key.
 */
export async function addLike(postId, visitorHash) {
    try {
        await db.execute(
            `INSERT INTO post_likes (post_id , visitor_hash)
            VALUE(?,?)`,
            [postId, visitorHash]
        )

        return true ;
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return false;
        }
        throw error ;
    }
}
