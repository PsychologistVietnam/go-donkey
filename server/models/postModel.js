import db from "../config.js" ;
import { createError } from "../utils/createError.js";
import { warn } from "../utils/logger.js";

/** Danh sách Admin bao gồm cả draft và archived. */
export async function findAdminPosts(limit, offset) {
    const [rows] = await db.execute(`SELECT CAST(p.id AS CHAR) AS id,
        p.title, p.slug, p.status, p.excerpt, p.updated_at AS updatedAt,
        p.published_at AS publishedAt, m.secure_url AS image
        FROM posts p LEFT JOIN media_assets m ON m.id = p.cover_media_id
        AND m.resource_type = 'image'
        ORDER BY p.updated_at DESC, p.id DESC LIMIT ? OFFSET ?`, [limit, offset]);
    return rows;
}

export async function countAdminPosts() {
    const [rows] = await db.execute("SELECT COUNT(*) AS total FROM posts");
    return Number(rows[0].total);
}

/** Chỉ giữ connection trong lúc ghi MySQL, không giữ trong lúc upload Cloudinary. */
export async function withPostTransaction(work) {
    const connection = await db.getConnection();
    let committing = false;
    let reusable = true;
    let createdPost;
    try {
        await connection.beginTransaction();
        createdPost = await work(connection);
        committing = true;
        await connection.commit();
        return createdPost;
    } catch (error) {
        // Mất kết nối lúc COMMIT: không thể chắc DB đã commit hay chưa.
        // Giữ ảnh để tránh xóa cover của bài có thể đã được lưu.
        if (committing) {
            error.preserveUploadedImages = true;
            warn(`[posts] Commit outcome unknown for post ${createdPost?.id}; check before retrying`);
        }
        try { await connection.rollback(); }
        catch {
            reusable = false;
            warn("[posts] Could not confirm transaction rollback; discarding connection");
        }
        throw error;
    } finally {
        if (reusable) connection.release();
        else connection.destroy();
    }
}


export async function findPublishedPosts (limit , offset) {
    const [rows] = await db.execute (
        `SELECT
       p.id ,
       p.slug ,
       p.title,
       p.excerpt,
       p.published_at AS publishedAt,
       m.secure_url AS image,
       m.alt_text AS imageAlt
       FROM posts AS p
       LEFT JOIN media_assets AS m
       ON m.id = p.cover_media_id
       AND m.resource_type = 'image'
       WHERE p.status = 'published'
       AND p.published_at IS NOT NULL
       AND p.published_at <= UTC_TIMESTAMP()
       ORDER BY p.published_at DESC , p.id DESC
       LIMIT ? OFFSET ?`,
       [limit , offset]
    );
    return rows;
}


export async function countPublishedPosts() {
     const [rows] = await db.execute(
        `SELECT COUNT(*) AS total
        FROM posts
        WHERE status = 'published'
         AND published_at IS NOT NULL
         AND published_at <= UTC_TIMESTAMP()`
     );
     return Number(rows[0].total) ;

}


export async function findPublishedPost(slug) {
    const [rows] = await db.execute(
        `SELECT
         p.id,
         p.slug,
         p.title,
         p.excerpt,
         p.content,
         p.published_at AS publishedAt,
         m.secure_url AS image,
         m.alt_text AS imageAlt
         FROM posts AS p
         LEFT JOIN media_assets AS m
         ON m.id = p.cover_media_id
         AND m.resource_type = 'image'
         WHERE p.slug = ?
         AND p.status = 'published'
         AND p.published_at IS NOT NULL
         AND p.published_at <= UTC_TIMESTAMP()
        LIMIT 1`,
        [slug]
    );
    return rows[0] ?? null ;
}


export async function createPost({
    authorId,
    title,
    slug,
    excerpt = null,
    content,
    coverMediaId = null,
}, connection = db) {
    const [result] = await connection.execute(
        `INSERT INTO posts(
            author_id,
            title,
            slug,
            excerpt,
            content,
            cover_media_id,
            status)
            VALUES(?,?,?,?,?,?,'draft')`,
        [authorId, title, slug, excerpt, content, coverMediaId]
    );
    return result;
}



export async function findPostById(postId, connection = db) {
    const [rows] = await connection.execute(
        `SELECT
         CAST(p.id AS CHAR) AS id,
         CAST(p.author_id AS CHAR) AS authorId,
         CAST(p.cover_media_id AS CHAR) AS coverMediaId,
         p.title,
         p.slug,
         p.excerpt,
         p.content,
         p.status,
         p.published_at AS publishedAt,
         m.secure_url AS image,
         m.alt_text AS imageAlt
         FROM posts AS p
         LEFT JOIN media_assets AS m
         ON m.id = p.cover_media_id
         AND m.resource_type = 'image'
         WHERE p.id = ?
        LIMIT 1`,
        [postId]
    );
    return rows[0] ?? null ;
}



/** Chỉ UPDATE các cột được gửi; tên cột lấy từ whitelist, giá trị luôn dùng parameters. */
export async function updatePostById(postId, changes, connection = db) {
    const columns = {
        title: "title",
        slug: "slug",
        excerpt: "excerpt",
        content: "content",
        status: "status",
        coverMediaId: "cover_media_id",
    };
    if (changes === null || typeof changes !== "object" || Array.isArray(changes)) {
        throw createError("Invalid post data", "INVALID_POST_DATA");
    }
    const fields = Object.keys(changes);
    if (fields.length === 0 || fields.some((field) => !Object.hasOwn(columns, field) || changes[field] === undefined)) {
        throw createError("Invalid post data", "INVALID_POST_DATA");
    }

    const assignments = fields.map((field) => `${columns[field]} = ?`);
    const parameters = fields.map((field) => changes[field]);
    if (Object.hasOwn(changes, "status")) {
        assignments.push(`published_at = CASE
            WHEN ? = 'published' AND published_at IS NULL THEN UTC_TIMESTAMP()
            ELSE published_at END`);
        parameters.push(changes.status);
    }
    parameters.push(postId);

    const [result] = await connection.execute(
        `UPDATE posts SET ${assignments.join(", ")} WHERE id = ?`,
        parameters
    );
    return result;
}

export async function deletePostById(postId, connection = db) {
    const [result] = await connection.execute("DELETE FROM posts WHERE id = ?", [postId]);
    return result;
}
