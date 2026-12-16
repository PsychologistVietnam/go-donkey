function nodePath(root, node) {
  if (!node || !root.contains(node)) return null;
  const path = [];
  while (node && node !== root) {
    path.unshift(Array.prototype.indexOf.call(node.parentNode.childNodes, node));
    node = node.parentNode;
  }
  return node === root ? path : null;
}

export function captureStory(root, images) {
  const selection = window.getSelection();
  let bookmark = null;
  if (selection.rangeCount) {
    const range = selection.getRangeAt(0);
    const start = nodePath(root, range.startContainer);
    const end = nodePath(root, range.endContainer);
    if (start && end) bookmark = { start, end, startOffset: range.startOffset, endOffset: range.endOffset };
  }
  return { dom: root.cloneNode(true), images: new Map(images), bookmark };
}

export function restoreStory(root, snapshot) {
  root.replaceChildren(...Array.from(snapshot.dom.childNodes, (node) => node.cloneNode(true)));
  root.focus();
  const range = document.createRange();
  const find = (path) => path.reduce((node, index) => node.childNodes[index], root);
  if (snapshot.bookmark) {
    const { start, end, startOffset, endOffset } = snapshot.bookmark;
    range.setStart(find(start), startOffset); range.setEnd(find(end), endOffset);
  } else { range.selectNodeContents(root); range.collapse(false); }
  const selection = window.getSelection();
  selection.removeAllRanges(); selection.addRange(range);
}
