/** Request đọc của Admin luôn kèm Bearer token và không dùng cache. */
async function readAdmin(path, token, signal) {
  const response = await fetch(path, {
    headers: { Authorization: `Bearer ${token}` }, cache: "no-store", signal,
  });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.message || "Could not load data. Please try again.");
    error.status = response.status;
    throw error;
  }
  return data;
}

export function fetchAdminPosts(page, token, signal) {
  return readAdmin(`/posts/admin?page=${page}&limit=12`, token, signal);
}

export async function fetchAdminPost(id, token, signal) {
  const data = await readAdmin(`/posts/admin/${encodeURIComponent(id)}`, token, signal);
  return data.post;
}
