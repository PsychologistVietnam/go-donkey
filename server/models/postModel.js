import db from "../config.js" ;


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