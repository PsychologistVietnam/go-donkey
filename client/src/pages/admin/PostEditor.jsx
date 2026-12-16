import { useContext, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AdminAuthContext } from "./adminAuthContext";
import { fetchAdminPost } from "./adminApi";
import { createPost, updatePost, deletePost } from "../blog/postApi";
import StoryEditor from "./StoryEditor";

/** URL xem trước chỉ tồn tại trong trình duyệt và được thu hồi khi đổi file. */
function FilePreview({ file }) {
  const imageRef = useRef(null);
  useEffect(() => {
    const url = URL.createObjectURL(file);
    imageRef.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return <img ref={imageRef} alt={`Preview: ${file.name}`} />;
}

/** Giữ mediaId, alt, caption; không gửi URL ảnh và key giao diện về backend. */
function serializeBlocks(blocks) {
  return blocks.map((block) => {
    if (block.type === "images") return { type: "images", layout: block.layout,
      images: block.images.map(({ mediaId, alt, caption }) => ({ mediaId: String(mediaId), alt, ...(caption !== undefined ? { caption } : {}) })) };
    const alignment = block.align ? { align: block.align } : {};
    if (block.type === "list") return { type: "list", items: block.items, ...alignment,
      ...(block.ordered ? { ordered: true } : {}), ...(block.itemRuns ? { itemRuns: block.itemRuns } : {}) };
    return { type: block.type, text: block.text, ...alignment,
      ...(block.runs ? { runs: block.runs } : {}), ...(block.level ? { level: block.level } : {}) };
  });
}

function EditorForm({ post }) {
  const { session, setSession } = useContext(AdminAuthContext);
  const navigate = useNavigate();
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [status, setStatus] = useState(post?.status ?? "draft");
  const [blocks, setBlocks] = useState(post?.content.blocks ?? []);
  const [editorRevision, setEditorRevision] = useState(0);
  const [cover, setCover] = useState(null);
  const [images, setImages] = useState([]);
  const [savedCover, setSavedCover] = useState(post?.image ?? null);
  const [savedMeta, setSavedMeta] = useState({ status: post?.status, slug: post?.slug });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [dirty, setDirty] = useState(false);
  const pending = useRef(false);
  const fileRef = useRef(null);
  const coverRef = useRef(null);
  const snapshot = useRef(post ? JSON.stringify({ title: post.title, slug: post.slug, excerpt: post.excerpt ?? "", status: post.status, content: post.content && { version: 1, blocks: serializeBlocks(post.content.blocks) } }) : null);

  useEffect(() => {
    if (!dirty) return;
    function warnBeforeLeaving(event) { event.preventDefault(); event.returnValue = ""; }
    window.addEventListener("beforeunload", warnBeforeLeaving);
    return () => window.removeEventListener("beforeunload", warnBeforeLeaving);
  }, [dirty]);

  async function save(event) {
    event.preventDefault();
    if (pending.current) return;
    setError(""); setNotice("");
    if (blocks.some((block) => ["paragraph", "heading"].includes(block.type) ? !block.text.trim() : block.type === "list" && block.items.some((item) => !item.trim()))) {
      setError("Fill in or remove any empty content blocks."); return;
    }
    const values = { title: title.trim(), excerpt, content: { version: 1, blocks: serializeBlocks(blocks) } };
    if (post) Object.assign(values, { slug, status });
    // PATCH chỉ gửi field thay đổi; không gửi lại cover hoặc upload cũ.
    const previous = snapshot.current ? JSON.parse(snapshot.current) : {};
    const input = post ? Object.fromEntries(Object.entries(values).filter(([field, value]) => JSON.stringify(value) !== JSON.stringify(previous[field]))) : values;
    if (post && !Object.keys(input).length && !cover && !images.length) { setNotice("There are no changes to save."); return; }
    pending.current = true; setBusy(true);
    try {
      const saved = post ? await updatePost(post.id, input, { cover, images }, session.accessToken)
        : await createPost(input, { cover, images }, session.accessToken);
      if (!post) { setDirty(false); navigate(`/admin/posts/${saved.id}`, { replace: true }); return; }
      setBlocks(saved.content.blocks);
      setEditorRevision((value) => value + 1);
      setSlug(saved.slug); setStatus(saved.status); setTitle(saved.title); setExcerpt(saved.excerpt ?? "");
      snapshot.current = JSON.stringify({ title: saved.title, slug: saved.slug, excerpt: saved.excerpt ?? "", status: saved.status, content: { version: 1, blocks: serializeBlocks(saved.content.blocks) } });
      setCover(null); setImages([]); fileRef.current.value = ""; coverRef.current.value = "";
      setDirty(false); setNotice("Post saved.");
      // Dùng URL cover vừa lưu để cập nhật preview mà không reload trang.
      setSavedCover(saved.image);
      setSavedMeta({ status: saved.status, slug: saved.slug });
    } catch (err) { setError(err.message); }
    finally { pending.current = false; setBusy(false); }
  }

  async function removePost() {
    if (pending.current || !window.confirm(`Permanently delete “${title}” and all its images? This cannot be undone.`)) return;
    pending.current = true; setBusy(true); setError("");
    try {
      await deletePost(post.id, session.accessToken);
      setDirty(false); navigate("/admin/posts", { replace: true });
    } catch (err) { setError(err.message); }
    finally { pending.current = false; setBusy(false); }
  }

  return <>
    <header className="admin-page-heading"><div><Link to="/admin/posts" onClick={(event) => { if (dirty && !window.confirm("Leave the editor and discard unsaved changes?")) event.preventDefault(); }}>Back to posts</Link>
      <h1>{post ? "Edit story" : "A new story"}</h1></div></header>
    <form className="admin-editor" onSubmit={save} onChange={() => { setDirty(true); setNotice(""); }} aria-busy={busy}>
      <fieldset disabled={busy} className="admin-editor__content">
        <label>Title<input className="admin-title-input" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={255} required placeholder="Where does today's story begin?" /></label>
        <label>Excerpt<textarea value={excerpt} onChange={(event) => setExcerpt(event.target.value)} maxLength={2000} rows={3} placeholder="A short introduction for the Blog listing." /></label>
        <div className="admin-section-heading"><h2>Story content</h2></div>
        <p id="story-editor-help" className="admin-muted">Write or paste your story below. Press Enter for a new paragraph. Select an image to edit its layout or position.</p>
        <StoryEditor key={editorRevision} initialBlocks={blocks} disabled={busy} onChange={(value) => { setBlocks(value); setDirty(true); setNotice(""); }} />
        <section className="admin-upload"><h2>Add story images</h2><p>New images appear at the end after saving. Select an image in the story to change its position, caption or layout.</p>
          <label>Choose images<input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => setImages(Array.from(event.target.files))} /></label>
          <div className="admin-image-grid">{images.map((file, index) => <FilePreview key={`${file.name}-${index}`} file={file} />)}</div>
        </section>
      </fieldset>
      <aside className="admin-editor__settings">
        <fieldset disabled={busy}>
          <h2>Publishing</h2>
          {post ? <><label>Status<select value={status} onChange={(event) => setStatus(event.target.value)}><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select></label>
            <label>Slug<input value={slug} maxLength={255} onChange={(event) => setSlug(event.target.value)} required /></label></> : <p>New stories are saved as drafts. You can publish after reviewing the content.</p>}
          <button className="admin-button" type="submit">{busy ? "Saving..." : post ? "Save changes" : "Create draft"}</button>
          {savedMeta.status === "published" && <Link to={`/stories/blog/${savedMeta.slug}`} target="_blank" rel="noreferrer">View published story</Link>}
          <button type="button" className="admin-text-button" onClick={() => setSession(null)}>Sign out</button>
        </fieldset>
        <fieldset disabled={busy}><h2>Cover image</h2><p>Shown at the top of the story and as the thumbnail on Home and Blog.</p>
          {cover ? <FilePreview file={cover} /> : savedCover ? <img src={savedCover} alt="Current cover image" /> : <div className="admin-cover-empty">No cover image yet</div>}
          <label>{savedCover ? "Replace cover image" : "Choose cover image"}<input ref={coverRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setCover(event.target.files[0] ?? null)} /></label>
          <p className="admin-muted">Up to 5 images per save, including the cover. Maximum 5 MB per image.</p>
        </fieldset>
        {post && <button className="admin-danger" type="button" disabled={busy} onClick={removePost}>Delete post permanently</button>}
        <p className="admin-error" role="alert">{error}</p><p className="admin-success" role="status">{notice}</p>
      </aside>
    </form>
  </>;
}

function EditorLoader({ id }) {
  const { session, setSession } = useContext(AdminAuthContext);
  const [post, setPost] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    fetchAdminPost(id, session.accessToken, controller.signal).then((data) => {
      if (!controller.signal.aborted) setPost(data);
    }).catch((err) => {
      if (controller.signal.aborted) return;
      if (err.status === 401 || err.status === 403) setSession(null);
      else setError(err.message);
    });
    return () => controller.abort();
  }, [id, session.accessToken, setSession, attempt]);
  if (!id) return <EditorForm />;
  if (error) return <div className="admin-notice" role="alert"><p>{error}</p><button onClick={() => { setError(""); setAttempt((value) => value + 1); }}>Try again</button><Link to="/admin/posts">Back to posts</Link></div>;
  if (!post) return <p className="admin-notice" role="status">Loading story...</p>;
  return <EditorForm post={post} />;
}

export default function PostEditor() {
  const { id } = useParams();
  return <EditorLoader key={id ?? "new"} id={id} />;
}
