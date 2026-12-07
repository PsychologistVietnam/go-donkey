

export async function fetchPost(slug, signal) {
    const response = await fetch(
         `/posts/${encodeURIComponent(slug)}`,
            { signal }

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
    const response = await fetch(`/posts?${query}`, { signal });
    if (!response.ok) throw new Error("Could not load stories");
    return response.json();
}

/** Gửi file từ máy đến Express; token Admin chỉ gửi cho backend cùng origin. */
export async function uploadPostImages(files, accessToken, signal) {
    const selected = Array.from(files);
    if (selected.length < 1 || selected.length > 5) {
        throw new Error("Choose 1 to 5 images");
    }
    if (selected.some((file) => file.size < 1 || file.size > 5 * 1024 * 1024)) {
        throw new Error("Each image must be non-empty and at most 5 MB");
    }
    if (!accessToken) throw new Error("Admin login required");

    const body = new FormData();
    for (const file of selected) body.append("images", file);
    const response = await fetch("/posts/images", {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}` },
        body,
        signal,
    });
    const data = await response.json();
    // Giữ kết quả từng ảnh, kể cả khi một phần hoặc toàn bộ lô upload lỗi.
    if (Array.isArray(data.results)) return data.results;
    if (!response.ok) throw new Error(data.message || "Could not upload images");
    throw new Error("Invalid image upload response");
}
