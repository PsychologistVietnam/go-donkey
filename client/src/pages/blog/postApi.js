

export async function fetchPost(slug, signal) {
    const response = await fetch(
         `/posts/${encodeURIComponent(slug)}`,
            { signal, credentials: "same-origin", cache: "no-store" }

    )
    if (response.status=== 404) {
        return null ;
    } else if (!response.ok) {
        throw new Error("Could not load the post");

    }
    const data = await response.json() ;
    return data.post ;

}

/** Lấy danh sách public; ảnh thumbnail dùng cùng cover với trang chi tiết. */
export async function fetchPosts(page, limit, signal) {
    const query = new URLSearchParams({ page: String(page), limit: String(limit) });
    const response = await fetch(`/posts?${query}`, { signal, cache: "no-store" });
    if (!response.ok) throw new Error("Could not load stories");
    return response.json();
}

/** Gửi cookie HttpOnly tự động cùng request; chỉ nhận số đếm đã xác nhận từ backend. */
export async function likePost(slug, signal) {
    const response = await fetch(`/posts/${encodeURIComponent(slug)}/like`, {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        signal,
    });
    if (!response.ok) {
        const error = new Error("Could not save your like");
        error.status = response.status;
        throw error;
    }
    const data = await response.json();
    if (data.success !== true || data.liked !== true || !Number.isSafeInteger(data.likeCount) || data.likeCount < 0) {
        throw new Error("Invalid like response");
    }
    return { liked: data.liked, likeCount: data.likeCount };
}

/** Field cover thay ảnh bìa; images thêm ảnh nội dung. Không tự đoán theo thứ tự file. */
async function writePost(method, url, input, { cover, images = [] } = {}, accessToken, signal) {
    const selected = [...(cover ? [cover] : []), ...Array.from(images)];
    if (selected.length > 5) {
        throw new Error("Choose at most 5 images");
    }
    if (selected.some((file) => file.size < 1 || file.size > 5 * 1024 * 1024)) {
        throw new Error("Each image must be non-empty and at most 5 MB");
    }
    if (!accessToken) throw new Error("Admin login required");

    const body = new FormData();
    for (const [field, value] of Object.entries(input)) {
        if (value !== undefined) body.append(field, field === "content" ? JSON.stringify(value) : value ?? "");
    }
    if (cover) body.append("cover", cover);
    for (const file of images) body.append("images", file);
    // JSON cho request không có file để giữ nguyên null, boolean và object.
    const response = await fetch(url, {
        method,
        headers: {
            Authorization: `Bearer ${accessToken}`,
            ...(selected.length ? {} : { "Content-Type": "application/json" }),
        },
        body: selected.length ? body : JSON.stringify(input),
        signal,
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Could not save post");
    return data.post;
}

export function createPost(input, files, accessToken, signal) {
    return writePost("POST", "/posts", input, files, accessToken, signal);
}

export function updatePost(postId, input, files, accessToken, signal) {
    return writePost("PATCH", `/posts/${encodeURIComponent(postId)}`, input, files, accessToken, signal);
}

/** Xóa vĩnh viễn bài cùng các ảnh riêng của bài. */
export async function deletePost(postId, accessToken, signal) {
    if (!accessToken) throw new Error("Admin login required");
    const response = await fetch(`/posts/${encodeURIComponent(postId)}`, {
        method: "DELETE", headers: { Authorization: `Bearer ${accessToken}` }, signal,
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Could not delete post");
    return data;
}
