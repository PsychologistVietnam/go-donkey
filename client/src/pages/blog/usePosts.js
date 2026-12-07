import { useEffect, useState } from "react";
import { fetchPosts } from "./postApi";

/** Đọc danh sách thật, hủy request cũ khi đổi trang; không dùng bài mẫu làm fallback. */
export function usePosts(page = 1, limit = 4) {
  const key = `${page}:${limit}`;
  const [result, setResult] = useState({ key: null, posts: [], pagination: null, error: null });

  useEffect(() => {
    const controller = new AbortController();
    fetchPosts(page, limit, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setResult({ key, posts: data.posts, pagination: data.pagination, error: null });
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setResult({ key, posts: [], pagination: null, error: error.message });
        }
      });
    return () => controller.abort();
  }, [page, limit, key]);

  const loading = result.key !== key;
  return {
    posts: loading ? [] : result.posts,
    pagination: loading ? null : result.pagination,
    error: loading ? null : result.error,
    loading,
  };
}
