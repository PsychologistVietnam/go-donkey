import db from "../config.js";

/** Lấy metadata nhiều ảnh bằng một query; không gọi DB nếu không có ID. */
export async function findImagesByIds(mediaIds) {
    if (mediaIds.length === 0) return [];

    // Chỉ tạo dấu ? động; các ID được truyền riêng qua parameters.
    const placeholders = mediaIds.map(() => "?").join(", ");
    const [rows] = await db.execute(
        `SELECT CAST(id AS CHAR) AS id, secure_url AS src
         FROM media_assets
         WHERE resource_type = 'image'
           AND id IN (${placeholders})`,
        mediaIds
    );

    return rows;
}

/** Ghi metadata ảnh, không lưu file trong MySQL. ID được đọc dạng string. */
export async function createImage({ uploadedBy, publicId, src }) {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        await connection.execute(
            `INSERT INTO media_assets
             (uploaded_by, cloudinary_public_id, resource_type, secure_url)
             VALUES (?, ?, 'image', ?)`,
            [uploadedBy, publicId, src]
        );
        const [rows] = await connection.execute(
            `SELECT CAST(id AS CHAR) AS mediaId, secure_url AS src
             FROM media_assets
             WHERE cloudinary_public_id = ? AND resource_type = 'image'`,
            [publicId]
        );
        await connection.commit();
        return rows[0];
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}
