import db from "../config.js"


export async function  countLikesByPostId(postId) {
    const [rows] = await db.execute(
        `SELECT COUNT(*) AS likeCount
        FROM post_likes
        WHERE post_id = ?`,
        [postId]
    )

    return Number(rows[0].likeCount)
}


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