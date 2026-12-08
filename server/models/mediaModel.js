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

/** Ghi metadata bằng transaction của bài; không tự commit từng ảnh riêng lẻ. */
export async function createImage({ uploadedBy, publicId, src, alt = "" }, connection) {
    await connection.execute(
        `INSERT INTO media_assets
         (uploaded_by, cloudinary_public_id, resource_type, secure_url, alt_text)
         VALUES (?, ?, 'image', ?, ?)`,
        [uploadedBy, publicId, src, alt]
    );
    const [rows] = await connection.execute(
        `SELECT CAST(id AS CHAR) AS mediaId, secure_url AS src
         FROM media_assets
         WHERE cloudinary_public_id = ? AND resource_type = 'image'`,
        [publicId]
    );
    return rows[0];
}

/** Đọc đúng ảnh được bài tham chiếu; không quét xóa toàn bộ thư viện. */
export async function findImageAssetsByIds(mediaIds, connection = db) {
    if (!mediaIds.length) return [];
    const placeholders = mediaIds.map(() => "?").join(", ");
    const [rows] = await connection.execute(
        `SELECT CAST(id AS CHAR) AS id, cloudinary_public_id AS publicId
         FROM media_assets WHERE resource_type = 'image' AND id IN (${placeholders})`,
        mediaIds
    );
    return rows;
}

export async function deleteImageAssetsByIds(mediaIds, connection) {
    if (!mediaIds.length) return;
    const placeholders = mediaIds.map(() => "?").join(", ");
    await connection.execute(
        `DELETE FROM media_assets WHERE resource_type = 'image' AND id IN (${placeholders})`, mediaIds
    );
}
