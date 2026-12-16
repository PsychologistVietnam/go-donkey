import { useLayoutEffect, useRef, useState } from "react";
import { POST_FONTS, POST_FONT_SIZES, POST_ALIGNMENTS, isSafePostLink } from "../../../../shared/postFormatting.js";
import { appendFormattedText, normalizeColor, readInlineRuns, splitTextRuns } from "./storyFormatting";
import { captureStory, restoreStory } from "./storyHistory";

/** Đọc DOM thành cấu trúc JSON; chỉ giữ định dạng có hỗ trợ, không lưu raw HTML. */
function readDocument(root, imageBlocks) {
  const blocks = [];
  function appendText(runs, type = "paragraph", formatting = {}) {
    for (const line of splitTextRuns(runs)) blocks.push({ type, ...line, ...formatting });
  }
  function readNode(node) {
    if (node.nodeType === Node.TEXT_NODE) { appendText([{ text: node.textContent }]); return; }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (node.dataset.storyImage) {
      const block = imageBlocks.get(node.dataset.storyImage);
      if (block) blocks.push(block);
      return;
    }
    if (["UL", "OL"].includes(node.tagName)) {
      const items = Array.from(node.children).filter((item) => item.tagName === "LI")
        .map((item) => splitTextRuns(readInlineRuns(item)))
        .flat();
      if (items.length) blocks.push({ type: "list", items: items.map((item) => item.text),
        ...(items.some((item) => item.runs) ? { itemRuns: items.map((item) => item.runs ?? [{ text: item.text }]) } : {}),
        ...(node.tagName === "OL" ? { ordered: true } : {}),
        ...(POST_ALIGNMENTS.includes(node.style.textAlign) ? { align: node.style.textAlign } : {}),
      });
      return;
    }
    if (node.querySelector("p,div,h1,h2,h3,h4,h5,h6,ul,ol,figure")) {
      node.childNodes.forEach(readNode); return;
    }
    appendText(readInlineRuns(node), /^H[1-6]$/.test(node.tagName) ? "heading" : "paragraph", {
      ...(["H3", "H4"].includes(node.tagName) ? { level: Number(node.tagName.slice(1)) } : {}),
      ...(POST_ALIGNMENTS.includes(node.style.textAlign) ? { align: node.style.textAlign } : {}),
    });
  }
  root.childNodes.forEach(readNode);
  return blocks;
}

function renderImage(block, key) {
  const figure = document.createElement("figure");
  figure.dataset.storyImage = key;
  figure.dataset.layout = block.layout;
  figure.contentEditable = "false";
  figure.tabIndex = 0;
  figure.setAttribute("role", "button");
  figure.setAttribute("aria-label", "Edit story image");
  const grid = document.createElement("div");
  grid.className = "admin-story__images";
  for (const asset of block.images) {
    const item = document.createElement("div");
    const image = document.createElement("img");
    image.src = asset.src;
    image.alt = asset.alt || "Story image";
    item.append(image);
    if (asset.caption) {
      const caption = document.createElement("p");
      caption.textContent = asset.caption;
      item.append(caption);
    }
    grid.append(item);
  }
  figure.append(grid);
  return figure;
}

/** Một vùng viết duy nhất. React chỉ khởi tạo DOM; gõ chữ không thay DOM/caret. */
export default function StoryEditor({ initialBlocks, onChange, disabled }) {
  const [initial] = useState(initialBlocks);
  const rootRef = useRef(null);
  const imageBlocks = useRef(new Map());
  const selectionRef = useRef(null);
  const [selected, setSelected] = useState(null);
  const [toolbar, setToolbar] = useState({});
  const [message, setMessage] = useState("");
  const historyRef = useRef({ past: [], current: null, future: [], typedAt: 0 });

  useLayoutEffect(() => {
    const root = rootRef.current;
    const nodes = initial.map((block) => {
      if (block.type === "images") {
        const key = crypto.randomUUID();
        imageBlocks.current.set(key, block);
        return renderImage(block, key);
      }
      const node = document.createElement(block.type === "heading" ? `h${block.level || 2}` : block.type === "list" ? block.ordered ? "ol" : "ul" : "p");
      if (POST_ALIGNMENTS.includes(block.align)) node.style.textAlign = block.align;
      if (block.type === "list") {
        block.items.forEach((text, index) => { const item = document.createElement("li"); appendFormattedText(item, text, block.itemRuns?.[index]); node.append(item); });
      } else appendFormattedText(node, block.text, block.runs);
      return node;
    });
    // Một đoạn trống cuối bài cho phép tiếp tục gõ sau ảnh.
    if (!nodes.length || nodes.at(-1).tagName === "FIGURE") {
      const paragraph = document.createElement("p"); paragraph.append(document.createElement("br")); nodes.push(paragraph);
    }
    root.replaceChildren(...nodes);
    root.dataset.empty = String(!initial.length);
    historyRef.current = { past: [], current: captureStory(root, imageBlocks.current), future: [], typedAt: 0 };
  }, [initial]);

  function rememberSelection() {
    const selection = window.getSelection();
    if (selection.rangeCount && rootRef.current.contains(selection.anchorNode) && rootRef.current.contains(selection.focusNode)) {
      selectionRef.current = selection.getRangeAt(0).cloneRange();
      let node = selection.anchorNode;
      if (node.nodeType === Node.ELEMENT_NODE) {
        node = node.childNodes[selection.anchorOffset] ?? node;
        while (node.firstChild) node = node.firstChild;
      }
      const element = node.nodeType === Node.TEXT_NODE ? node.parentElement : node;
      const style = window.getComputedStyle(element);
      const family = String(document.queryCommandValue("fontName") || style.fontFamily).split(",")[0].replace(/["']/g, "").trim();
      const font = POST_FONTS.find((item) => item.toLowerCase() === family.toLowerCase()) ?? "";
      const size = POST_FONT_SIZES[Number(document.queryCommandValue("fontSize")) - 1] ?? "";
      setToolbar({ ...Object.fromEntries(["bold", "italic", "underline", "strikeThrough", "insertUnorderedList", "insertOrderedList", "justifyLeft", "justifyCenter", "justifyRight", "justifyFull"].map((command) => [command, document.queryCommandState(command)])),
        font, size, color: normalizeColor(style.color) || "#243b2c", block: String(document.queryCommandValue("formatBlock") || "p").toLowerCase(),
      });
    }
  }

  function notifyChange(event) {
    const blocks = readDocument(rootRef.current, imageBlocks.current);
    rootRef.current.dataset.empty = String(!blocks.length);
    if (event !== false) {
      const history = historyRef.current;
      const snapshot = captureStory(rootRef.current, imageBlocks.current);
      if (!history.current?.dom.isEqualNode(snapshot.dom)) {
        const typing = event?.nativeEvent?.inputType === "insertText";
        if (!typing || Date.now() - history.typedAt > 750) history.past.push(history.current);
        history.past = history.past.filter(Boolean).slice(-60);
        history.current = snapshot; history.future = [];
        history.typedAt = typing ? Date.now() : 0;
      }
    }
    onChange(blocks);
    rememberSelection();
  }

  function travelHistory(direction) {
    const history = historyRef.current;
    const from = direction === "undo" ? history.past : history.future;
    if (!from.length) return;
    const to = direction === "undo" ? history.future : history.past;
    to.push(history.current);
    const snapshot = from.pop();
    history.current = snapshot; history.typedAt = 0;
    imageBlocks.current = new Map(snapshot.images);
    restoreStory(rootRef.current, snapshot);
    setSelected(null);
    notifyChange(false);
  }

  function format(command, value) {
    setMessage("");
    if (command === "undo" || command === "redo") { travelHistory(command); return; }
    const root = rootRef.current;
    root.focus();
    const selection = window.getSelection();
    const range = selectionRef.current;
    if (range && root.contains(range.commonAncestorContainer)) {
      selection.removeAllRanges(); selection.addRange(range);
    }
    // Một lần bấm toolbar là một bước Undo hoàn chỉnh, kể cả Clear formatting.
    historyRef.current.current = captureStory(root, imageBlocks.current);
    historyRef.current.typedAt = 0;
    document.execCommand(command, false, value);
    notifyChange();
  }

  function insertLink() {
    const href = window.prompt("Enter a link (https://, mailto: or a page path):", "https://");
    if (href === null) return;
    const value = href.trim();
    if (!isSafePostLink(value)) { setMessage("Enter a valid https://, http://, mailto: or site-relative link."); return; }
    if (!selectionRef.current || selectionRef.current.collapsed) { setMessage("Select the text you want to link first."); return; }
    format("createLink", value);
  }

  function handlePaste(event) {
    event.preventDefault();
    // Dán chữ thuần, tránh đưa HTML, event handler hoặc style bên ngoài vào editor.
    document.execCommand("insertText", false, event.clipboardData.getData("text/plain"));
    notifyChange();
  }

  function selectImage(event) {
    const figure = event.target.closest("[data-story-image]");
    if (figure) setSelected({ key: figure.dataset.storyImage, block: imageBlocks.current.get(figure.dataset.storyImage) });
    else setSelected(null);
  }

  function imageElement() {
    return Array.from(rootRef.current.querySelectorAll("[data-story-image]")).find((node) => node.dataset.storyImage === selected?.key);
  }

  function updateImage(block) {
    const figure = imageElement();
    if (!figure) return;
    imageBlocks.current.set(selected.key, block);
    figure.replaceWith(renderImage(block, selected.key));
    setSelected({ ...selected, block });
    notifyChange();
  }

  function moveImage(direction) {
    const figure = imageElement();
    const sibling = direction < 0 ? figure?.previousElementSibling : figure?.nextElementSibling;
    if (!sibling) return;
    if (direction < 0) sibling.before(figure); else sibling.after(figure);
    notifyChange();
  }

  return <div className="admin-story">
    <div className="admin-story__toolbar" role="group" aria-label="Text formatting">
      <label className="admin-story__format-select">Format<select aria-label="Paragraph format" disabled={disabled} value={toolbar.block || "p"} onMouseDown={rememberSelection} onChange={(event) => format("formatBlock", event.target.value)}>
        <option value="p">Paragraph</option><option value="h2">Heading 2</option><option value="h3">Heading 3</option><option value="h4">Heading 4</option>
      </select></label>
      <label className="admin-story__format-select">Font<select aria-label="Font family" disabled={disabled} value={toolbar.font || ""} onMouseDown={rememberSelection} onChange={(event) => format("fontName", event.target.value)}>
        <option value="" disabled>Default font</option>{POST_FONTS.map((font) => <option key={font} value={font}>{font}</option>)}
      </select></label>
      <label className="admin-story__format-select">Size<select aria-label="Font size" disabled={disabled} value={toolbar.size || ""} onMouseDown={rememberSelection} onChange={(event) => format("fontSize", String(POST_FONT_SIZES.indexOf(Number(event.target.value)) + 1))}>
        <option value="" disabled>Default size</option>{POST_FONT_SIZES.map((size) => <option key={size} value={size}>{size}px</option>)}
      </select></label>
      <div className="admin-story__tool-group">{[
        ["bold", "Bold", "fa-bold"], ["italic", "Italic", "fa-italic"], ["underline", "Underline", "fa-underline"], ["strikeThrough", "Strikethrough", "fa-strikethrough"],
      ].map(([command, label, icon]) => <button key={command} type="button" aria-label={label} title={label} aria-pressed={Boolean(toolbar[command])} disabled={disabled} onMouseDown={(event) => event.preventDefault()} onClick={() => format(command)}><i className={`fa-solid ${icon}`} aria-hidden="true" /></button>)}</div>
      <div className="admin-story__tool-group">{[
        ["insertUnorderedList", "Bullet list", "fa-list-ul"], ["insertOrderedList", "Numbered list", "fa-list-ol"],
        ["justifyLeft", "Align left", "fa-align-left"], ["justifyCenter", "Align center", "fa-align-center"], ["justifyRight", "Align right", "fa-align-right"], ["justifyFull", "Justify text", "fa-align-justify"],
      ].map(([command, label, icon]) => <button key={command} type="button" aria-label={label} title={label} aria-pressed={Boolean(toolbar[command])} disabled={disabled} onMouseDown={(event) => event.preventDefault()} onClick={() => format(command)}><i className={`fa-solid ${icon}`} aria-hidden="true" /></button>)}</div>
      <label className="admin-story__color">Text color<input type="color" value={toolbar.color || "#243b2c"} aria-label="Text color" disabled={disabled} onMouseDown={rememberSelection} onChange={(event) => format("foreColor", event.target.value)} /></label>
      <div className="admin-story__tool-group">
        <button type="button" aria-label="Link" title="Link" disabled={disabled} onMouseDown={(event) => event.preventDefault()} onClick={insertLink}><i className="fa-solid fa-link" aria-hidden="true" /></button>
        <button type="button" aria-label="Unlink" title="Unlink" disabled={disabled} onMouseDown={(event) => event.preventDefault()} onClick={() => format("unlink")}><i className="fa-solid fa-link-slash" aria-hidden="true" /></button>
        <button type="button" aria-label="Clear formatting" title="Clear formatting" disabled={disabled} onMouseDown={(event) => event.preventDefault()} onClick={() => format("removeFormat")}><i className="fa-solid fa-eraser" aria-hidden="true" /></button>
        <button type="button" aria-label="Undo" title="Undo" disabled={disabled} onMouseDown={(event) => event.preventDefault()} onClick={() => format("undo")}><i className="fa-solid fa-rotate-left" aria-hidden="true" /></button>
        <button type="button" aria-label="Redo" title="Redo" disabled={disabled} onMouseDown={(event) => event.preventDefault()} onClick={() => format("redo")}><i className="fa-solid fa-rotate-right" aria-hidden="true" /></button>
      </div>
    </div>
    {message && <p className="admin-story__message" role="alert">{message}</p>}
    <div ref={rootRef} className="admin-story__document" contentEditable={!disabled} suppressContentEditableWarning
      role="textbox" aria-label="Story content" aria-multiline="true" aria-describedby="story-editor-help" aria-disabled={disabled}
      onInput={notifyChange} onPaste={handlePaste} onClick={selectImage} onMouseUp={rememberSelection} onKeyUp={rememberSelection}
      onFocus={() => { document.execCommand("defaultParagraphSeparator", false, "p"); document.execCommand("styleWithCSS", false, true); }}
      onDrop={(event) => event.preventDefault()}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) return;
        if ((event.ctrlKey || event.metaKey) && ["z", "y"].includes(event.key.toLowerCase())) {
          event.preventDefault();
          travelHistory(event.key.toLowerCase() === "y" || event.shiftKey ? "redo" : "undo");
        }
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); rememberSelection(); insertLink(); }
        if (event.key === "Enter" && event.target.closest("[data-story-image]")) { event.preventDefault(); selectImage(event); }
      }} />
    {selected && <fieldset className="admin-story__image-settings" disabled={disabled}>
      <div className="admin-section-heading"><h3>Image settings</h3><button type="button" onClick={() => setSelected(null)}>Close</button></div>
      <label>Layout<select value={selected.block.layout} onChange={(event) => updateImage({ ...selected.block, layout: event.target.value })}>
        {selected.block.images.length === 1 ? <><option value="normal">Standard</option><option value="wide">Wide</option></> : <option value="gallery">Gallery</option>}
      </select></label>
      {selected.block.images.map((image, index) => <div className="admin-story__image-fields" key={`${image.mediaId}-${index}`}>
        <label>Alt text<input value={image.alt} maxLength={255} onChange={(event) => updateImage({ ...selected.block, images: selected.block.images.map((item, i) => i === index ? { ...item, alt: event.target.value } : item) })} /></label>
        <label>Caption<input value={image.caption ?? ""} maxLength={1000} onChange={(event) => updateImage({ ...selected.block, images: selected.block.images.map((item, i) => i === index ? { ...item, caption: event.target.value } : item) })} /></label>
      </div>)}
      <div className="admin-add-block">
        <button type="button" onClick={() => moveImage(-1)}>Move image up</button>
        <button type="button" onClick={() => moveImage(1)}>Move image down</button>
        <button type="button" onClick={() => { if (window.confirm("Remove this image from the story?")) { imageElement()?.remove(); setSelected(null); notifyChange(); } }}>Remove image</button>
      </div>
    </fieldset>}
  </div>;
}
