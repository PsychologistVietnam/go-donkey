// Kiểm tra UI với API giả hoàn toàn; không đăng nhập hay ghi dữ liệu production.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, mkdtemp, rm, writeFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import { once } from "node:events";
import path from "node:path";
import os from "node:os";

const dist = path.resolve("client/dist");
const server = createServer(async (req, res) => {
  let file = path.resolve(dist, `.${new URL(req.url, "http://local").pathname}`);
  if (!file.startsWith(dist + path.sep) || !path.extname(file)) file = path.join(dist, "index.html");
  try {
    const data = await readFile(file);
    const mime = { ".js": "application/javascript", ".css": "text/css", ".png": "image/png", ".html": "text/html" };
    res.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" }); res.end(data);
  } catch { res.writeHead(404); res.end(); }
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
const origin = `http://127.0.0.1:${server.address().port}`;
const profile = await mkdtemp(path.join(os.tmpdir(), "go-donkey-admin-browser-"));
const browser = spawn(process.env.ADMIN_TEST_CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe", [
  "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
  "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank",
], { windowsHide: true, stdio: ["ignore", "ignore", "pipe"] });
let socket;
const errors = [];
try {
  const address = await new Promise((resolve, reject) => {
    let text = "";
    const timer = setTimeout(() => reject(new Error("Chrome startup timeout")), 20000);
    browser.on("error", reject);
    browser.stderr.on("data", (chunk) => {
      text += chunk;
      const match = text.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (match) { clearTimeout(timer); resolve(match[1]); }
    });
  });
  socket = new WebSocket(address);
  await once(socket, "open");
  let sequence = 0;
  const pending = new Map();
  socket.addEventListener("message", (event) => {
    const data = JSON.parse(event.data);
    if (data.method === "Runtime.exceptionThrown") errors.push(data.params.exceptionDetails.text);
    if (data.id && pending.has(data.id)) {
      const { resolve, reject, timer } = pending.get(data.id);
      pending.delete(data.id); clearTimeout(timer);
      if (data.error) reject(new Error(data.error.message)); else resolve(data.result);
    }
  });
  function send(method, params = {}, sessionId) {
    return new Promise((resolve, reject) => {
      const id = ++sequence;
      const timer = setTimeout(() => { pending.delete(id); reject(new Error(`Timeout: ${method}`)); }, 15000);
      pending.set(id, { resolve, reject, timer });
      socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
  }
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const call = (method, params) => send(method, params, sessionId);
  await call("Page.enable"); await call("Runtime.enable");
  await call("Emulation.setDeviceMetricsOverride", { width: 1360, height: 1000, deviceScaleFactor: 1, mobile: false });
  await call("Page.addScriptToEvaluateOnNewDocument", { source: `
    window.__requests = [];
    window.confirm = () => true;
    const image = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="300" height="200" fill="#b3c7a5"/></svg>');
    let posts = [{id:'1',title:'The Beginning of Our Journey for HOPE',slug:'journey-for-hope',excerpt:'Stories from our journey through Vietnam.',status:'draft',updatedAt:'2026-12-16T03:00:00Z',image,content:{version:1,blocks:[{type:'paragraph',text:'A journey for HOPE.'},{type:'images',layout:'normal',images:[{mediaId:'7',alt:'Donkey',src:image}]}]}}];
    const nativeFetch = window.fetch;
    window.fetch = async (input, options = {}) => {
      const url = new URL(input, location.href);
      if (url.pathname === '/api/health') return new Response(JSON.stringify({success:true}),{headers:{'Content-Type':'application/json'}});
      if (!url.pathname.startsWith('/posts') && !url.pathname.startsWith('/auth')) return nativeFetch(input, options);
      const method = options.method || 'GET';
      window.__requests.push({path:url.pathname,method});
      const json = (data,status=200) => new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json'}});
      if(url.pathname === '/auth/login') {
        const body = JSON.parse(options.body); window.__role = body.username === 'tracker' ? 'tracker' : 'admin';
        return body.password === 'wrong' ? json({message:'Invalid username or password'},401) : json({accessToken:'browser-fixture',user:{username:body.username}});
      }
      if(url.pathname === '/auth/me') {
        const token = new Headers(options.headers).get('Authorization');
        if(token === 'Bearer expired-fixture') return json({message:'Invalid or expired token'},401);
        return json({user:{id:'1',username:'admin',roles:[token === 'Bearer tracker-fixture' ? 'tracker' : window.__role || 'admin']}});
      }
      if(url.pathname === '/posts' && method === 'GET') return json({posts:posts.filter(p=>p.status==='published'),pagination:{page:1,total:0,totalPages:0}});
      if(method === 'GET' && url.pathname.startsWith('/posts/') && !url.pathname.startsWith('/posts/admin')) {
        const post = posts.find(p=>p.slug===url.pathname.split('/').pop() && p.status==='published');
        return post ? json({post:{...post,likeCount:0,liked:false,publishedAt:'2026-12-16T03:00:00Z'}}) : json({message:'Post not found'},404);
      }
      if(new Headers(options.headers).get('Authorization') !== 'Bearer browser-fixture') throw new Error('Missing Bearer header in Admin request');
      if(url.pathname === '/posts/admin') return json({posts,pagination:{page:1,total:posts.length,totalPages:1}});
      if(url.pathname.startsWith('/posts/admin/')) return json({post:posts.find(p=>p.id===url.pathname.split('/').pop())});
      const body = options.body instanceof FormData ? Object.fromEntries(options.body) : JSON.parse(options.body || '{}');
      if(typeof body.content === 'string') body.content = JSON.parse(body.content);
      if(method === 'POST') { window.__lastCreated = body; const post = {...body,id:'2',slug:'new-story',status:'draft',updatedAt:new Date().toISOString()}; posts.push(post); return json({post},201); }
      const index = posts.findIndex(p=>p.id===url.pathname.split('/').pop());
      if(method === 'DELETE') { posts.splice(index,1); return json({success:true}); }
      if(method === 'PATCH') {
        window.__lastPatch = {fields:Object.keys(body), content:body.content};
        posts[index] = {...posts[index],...body};
        if (body.content) posts[index].content.blocks = posts[index].content.blocks.map(block => block.type !== 'images' ? block : {...block,images:block.images.map(asset=>({...asset,src:image}))});
        if(body.cover) posts[index].image = image;
        if(body.images) posts[index].content.blocks.push({type:'images',layout:'normal',images:[{mediaId:'8',alt:'Uploaded image',src:image}]});
        return json({post:posts[index]});
      }
      throw new Error('Unexpected mock API call');
    };
  ` });
  async function evaluate(expression) {
    const result = await call("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    return result.result.value;
  }
  async function waitFor(expression) {
    for (let n = 0; n < 80; n++) {
      if (await evaluate(expression)) return;
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    throw new Error(`UI condition failed: ${expression}; ${await evaluate("location.pathname + ': ' + document.body.innerText.slice(0,500)")}`);
  }
  async function fill(selector, value) {
    await evaluate(`(()=>{const el=document.querySelector(${JSON.stringify(selector)}); if(!el) throw new Error('Missing input'); const proto=el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(proto,'value').set.call(el,${JSON.stringify(value)}); el.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  }
  await call("Page.navigate", { url: `${origin}/admin/posts` });
  await waitFor("!!document.querySelector('#username')");
  assert.match(await evaluate("location.pathname"), /admin\/login/);
  await fill("#username", "admin"); await fill("#password", "wrong");
  await evaluate("document.querySelector('form').requestSubmit()");
  await waitFor("document.body.textContent.includes('Invalid username or password')");
  await fill("#username", "tracker"); await fill("#password", "fixture-password");
  await evaluate("document.querySelector('form').requestSubmit()");
  await waitFor("document.body.textContent.includes('does not have Admin access')");
  await fill("#username", "admin"); await evaluate("document.querySelector('form').requestSubmit()");
  await waitFor("!!document.querySelector('.admin-post-row')");
  assert.equal(await evaluate("document.querySelector('.admin-post-row h2').textContent"), "The Beginning of Our Journey for HOPE");
  assert.equal(await evaluate("!!sessionStorage.getItem('go-donkey.admin.accessToken')"), true);
  // Đi qua route public làm unmount AdminLayout nhưng không được làm mất phiên.
  await evaluate("document.querySelector('.admin-sidebar a[href=\"/\"]').click()");
  await waitFor("location.pathname==='/' && !document.querySelector('.admin-sidebar')");
  await evaluate("history.back()");
  await waitFor("location.pathname==='/admin/posts' && !!document.querySelector('.admin-post-row')");
  assert.equal(await evaluate("window.__requests.filter(r=>r.path==='/auth/login').length"), 3);
  // Reload thật: xác minh token đã lưu qua /auth/me, không gọi login lại.
  await call("Page.reload");
  await waitFor("location.pathname==='/admin/posts' && !!document.querySelector('.admin-post-row')");
  assert.equal(await evaluate("window.__requests.filter(r=>r.path==='/auth/login').length"), 0);
  assert.ok(await evaluate("window.__requests.some(r=>r.path==='/auth/me')"));
  const desktopShot = path.join(os.tmpdir(), "go-donkey-admin-desktop.png");
  await writeFile(desktopShot, Buffer.from((await call("Page.captureScreenshot", { format: "png" })).data, "base64"));
  await evaluate("document.querySelector('.admin-post-row h2 a').click()");
  await waitFor("!!document.querySelector('.admin-editor')");
  assert.equal(await evaluate("document.querySelectorAll('.admin-story__document').length"), 1);
  assert.equal(await evaluate("document.querySelectorAll('.admin-block').length"), 0);
  assert.equal(await evaluate("document.querySelector('.admin-story__document p').textContent"), "A journey for HOPE.");
  await fill(".admin-title-input", "Edited story");
  await evaluate("document.querySelector('.admin-story__document figure').click()");
  await evaluate("Array.from(document.querySelectorAll('.admin-story__image-settings button')).find(el=>el.textContent==='Move image up').click()");
  await evaluate("document.querySelector('.admin-editor').requestSubmit()");
  await waitFor("document.body.textContent.includes('Post saved.')");
  assert.deepEqual(await evaluate("window.__lastPatch.fields.sort()"), ["content", "title"]);
  assert.equal(await evaluate("window.__lastPatch.content.blocks[0].type"), "images");
  // Chỉ đổi trạng thái không được gửi lại ảnh hay content.
  await evaluate("(()=>{const el=document.querySelector('.admin-editor__settings select'); el.value='published'; el.dispatchEvent(new Event('change',{bubbles:true}));})()");
  await evaluate("document.querySelector('.admin-editor').requestSubmit()");
  await waitFor("window.__lastPatch.fields.length===1 && window.__lastPatch.fields[0]==='status'");
  // Upload ảnh bằng file giả trong memory, chỉ API mock nhận dữ liệu.
  await evaluate("(()=>{const el=document.querySelector('.admin-editor__content input[type=file]');const dt=new DataTransfer();dt.items.add(new File(['fixture'],'test.png',{type:'image/png'}));el.files=dt.files;el.dispatchEvent(new Event('change',{bubbles:true}));})()");
  await evaluate("document.querySelector('.admin-editor').requestSubmit()");
  await waitFor("window.__lastPatch.fields.includes('images') && document.querySelectorAll('.admin-story__document figure').length===2");
  await call("Emulation.setDeviceMetricsOverride", { width: 375, height: 900, deviceScaleFactor: 1, mobile: false });
  assert.equal(await evaluate("document.documentElement.scrollWidth <= innerWidth"), true);
  const mobileShot = path.join(os.tmpdir(), "go-donkey-admin-mobile.png");
  await writeFile(mobileShot, Buffer.from((await call("Page.captureScreenshot", { format: "png", captureBeyondViewport: true })).data, "base64"));
  await evaluate("document.querySelector('.admin-danger').click()");
  await waitFor("location.pathname==='/admin/posts' && document.body.textContent.includes('No stories here yet')");
  await evaluate("document.querySelector('a[href=\"/admin/posts/new\"]').click()");
  await waitFor("!!document.querySelector('.admin-title-input')");
  await fill(".admin-title-input", "New story");
  await evaluate("(()=>{const el=document.querySelector('.admin-story__document');el.focus();const range=document.createRange();range.selectNodeContents(el);range.collapse(false);const selection=getSelection();selection.removeAllRanges();selection.addRange(range);})()");
  await call("Input.insertText", { text: "First paragraph" });
  await call("Input.dispatchKeyEvent", { type: "keyDown", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, text: "\r" });
  await call("Input.dispatchKeyEvent", { type: "keyUp", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13 });
  await call("Input.insertText", { text: "Second paragraph" });
  assert.deepEqual(await evaluate("Array.from(document.querySelectorAll('.admin-story__document p')).map(el=>el.textContent).filter(Boolean)"), ["First paragraph", "Second paragraph"]);
  // Dán text nhiều dòng, bỏ toàn bộ HTML clipboard và không thực thi handler.
  await evaluate("(()=>{const editor=document.querySelector('.admin-story__document');const data=new DataTransfer();data.setData('text/plain','\\nThird paragraph\\nFourth paragraph');data.setData('text/html','<img src=x onerror=\"window.__unsafePaste=true\">');editor.dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,bubbles:true,cancelable:true}));})()");
  assert.equal(await evaluate("!!window.__unsafePaste"), false);
  // Toolbar chuyển đoạn đầu sang heading ngay trong cùng vùng viết.
  await evaluate("(()=>{const el=document.querySelector('.admin-story__document');const range=document.createRange();range.selectNodeContents(el.querySelector('p'));const selection=getSelection();selection.removeAllRanges();selection.addRange(range);el.dispatchEvent(new MouseEvent('mouseup',{bubbles:true}));const format=document.querySelector('select[aria-label=\"Paragraph format\"]');format.value='h2';format.dispatchEvent(new Event('change',{bubbles:true}));})()");
  assert.equal(await evaluate("document.querySelector('.admin-story__document h2').textContent"), "First paragraph");
  await evaluate("document.querySelector('.admin-editor').requestSubmit()");
  await waitFor("location.pathname==='/admin/posts/2' && !!document.querySelector('.admin-danger')");
  assert.deepEqual(await evaluate("window.__lastCreated.content.blocks"), [
    { type: "heading", text: "First paragraph" },
    { type: "paragraph", text: "Second paragraph" },
    { type: "paragraph", text: "Third paragraph" },
    { type: "paragraph", text: "Fourth paragraph" },
  ]);
  async function selectText(selector) {
    await evaluate(`(()=>{const editor=document.querySelector('.admin-story__document');const el=editor.querySelector(${JSON.stringify(selector)});editor.focus();const range=document.createRange();range.selectNodeContents(el);const selection=getSelection();selection.removeAllRanges();selection.addRange(range);editor.dispatchEvent(new MouseEvent('mouseup',{bubbles:true}));})()`);
  }
  async function clickTool(label) {
    await evaluate(`document.querySelector('.admin-story__toolbar button[aria-label=${JSON.stringify(label)}]').click()`);
  }
  async function selectTool(label, value) {
    await evaluate(`(()=>{const select=document.querySelector('.admin-story__toolbar select[aria-label=${JSON.stringify(label)}]');select.value=${JSON.stringify(value)};select.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  }
  await selectText("p");
  for (const label of ["Bold", "Italic", "Underline", "Strikethrough"]) await clickTool(label);
  await selectTool("Font family", "Georgia");
  await selectTool("Font size", "24");
  await fill("input[aria-label=\"Text color\"]", "#225588");
  await clickTool("Align center");
  await evaluate("window.prompt=()=> 'https://example.com/hope'; document.querySelector('.admin-story__toolbar button[aria-label=\"Link\"]').click()");
  // Chọn hai đoạn cuối và đổi từ bullet sang numbered list.
  await evaluate("(()=>{const editor=document.querySelector('.admin-story__document');const paras=editor.querySelectorAll('p');const range=document.createRange();range.setStartBefore(paras[1]);range.setEndAfter(paras[2]);const selection=getSelection();selection.removeAllRanges();selection.addRange(range);editor.dispatchEvent(new MouseEvent('mouseup',{bubbles:true}));})()");
  await clickTool("Bullet list");
  assert.equal(await evaluate("document.querySelectorAll('.admin-story__document ul li').length"), 2);
  await clickTool("Numbered list");
  assert.equal(await evaluate("document.querySelectorAll('.admin-story__document ol li').length"), 2);
  await selectText("h2"); await selectTool("Paragraph format", "h3");
  await selectText("p");
  await clickTool("Clear formatting");
  assert.notEqual(await evaluate("getComputedStyle(document.createTreeWalker(document.querySelector('.admin-story__document p'),NodeFilter.SHOW_TEXT).nextNode().parentElement).fontSize"), "24px");
  await clickTool("Undo");
  assert.equal(await evaluate("getComputedStyle(document.createTreeWalker(document.querySelector('.admin-story__document p'),NodeFilter.SHOW_TEXT).nextNode().parentElement).fontSize"), "24px");
  await clickTool("Redo");
  await clickTool("Undo");
  await evaluate("document.querySelector('.admin-editor').requestSubmit()");
  await waitFor("document.body.textContent.includes('Post saved.')");
  const rich = await evaluate("window.__lastPatch.content.blocks");
  assert.equal(rich[0].level, 3);
  assert.equal(rich[1].align, "center");
  assert.equal(rich[1].text, "Second paragraph");
  assert.ok(rich[1].runs.every(run=>run.bold && run.italic && run.underline && run.strike && run.font==='Georgia' && run.size===24 && run.href==='https://example.com/hope' && run.color==='#225588'), JSON.stringify(rich[1]));
  assert.equal(rich[2].ordered, true);
  assert.deepEqual(rich[2].items, ["Third paragraph", "Fourth paragraph"]);
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.admin-story__document p span')).fontSize"), "24px");
  await call("Emulation.setDeviceMetricsOverride", { width: 1360, height: 1100, deviceScaleFactor: 1, mobile: false });
  await evaluate("window.scrollTo(0,0)");
  const classicShot = path.join(os.tmpdir(), "go-donkey-classic-editor.png");
  await writeFile(classicShot, Buffer.from((await call("Page.captureScreenshot", { format: "png", captureBeyondViewport: true })).data, "base64"));
  // Public renderer phải hiển thị đúng cùng dữ liệu được lưu.
  await evaluate("(()=>{const select=document.querySelector('.admin-editor__settings select');select.value='published';select.dispatchEvent(new Event('change',{bubbles:true}));})()");
  await evaluate("document.querySelector('.admin-editor').requestSubmit()");
  await waitFor("!!document.querySelector('a[href=\"/stories/blog/new-story\"]')");
  await evaluate("history.pushState(null,'','/stories/blog/new-story');dispatchEvent(new PopStateEvent('popstate'))");
  await waitFor("!!document.querySelector('.single-post__body ol')");
  assert.equal(await evaluate("document.querySelector('.single-post__body h3').textContent"), "First paragraph");
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.single-post__body p')).textAlign"), "center");
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.single-post__body p a span')).fontSize"), "24px");
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.single-post__body p a span')).fontFamily"), "Georgia");
  assert.equal(await evaluate("document.querySelector('.single-post__body p a').getAttribute('href')"), "https://example.com/hope");
  await evaluate("history.back()");
  await waitFor("!!document.querySelector('.admin-editor')");
  await evaluate("document.querySelector('.admin-sidebar__account button').click()");
  await waitFor("location.pathname==='/admin/login'");
  assert.equal(await evaluate("sessionStorage.getItem('go-donkey.admin.accessToken')"), null);
  await call("Page.reload");
  await waitFor("!!document.querySelector('#username')");
  assert.equal(await evaluate("document.querySelector('h2').textContent"), "Welcome back");
  // Token hết hạn hoặc tài khoản đổi sang tracker đều phải bị xoá khi khôi phục.
  for (const fixture of ["expired-fixture", "tracker-fixture"]) {
    await evaluate(`sessionStorage.setItem('go-donkey.admin.accessToken',${JSON.stringify(fixture)})`);
    await call("Page.navigate", { url: `${origin}/admin/posts` });
    await waitFor("location.pathname==='/admin/login' && !!document.querySelector('#username')");
    assert.equal(await evaluate("sessionStorage.getItem('go-donkey.admin.accessToken')"), null);
    assert.equal(await evaluate("window.__requests.some(r=>r.path==='/posts/admin')"), false);
  }
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ passed: ["protected route", "wrong password", "tracker denied", "admin login", "public navigation preserves session", "reload revalidates session", "real-shaped list", "continuous editor", "Enter creates paragraphs", "plain text paste", "inline heading", "image reposition", "partial status update", "multipart upload", "mobile overflow", "delete confirmation", "create draft", "font family", "font size", "bold/italic/underline/strike", "text color", "alignment", "links", "bullet list", "numbered list", "clear formatting", "undo", "redo", "saved formatting restores", "public formatting renderer", "logout clears storage", "logout survives reload", "expired token rejected", "changed role rejected", "English UI"], screenshots: [desktopShot, mobileShot, classicShot] }));
} finally {
  socket?.close();
  browser.kill();
  await new Promise((resolve) => server.close(resolve));
  // Chỉ dọn profile tạm được tạo bởi script này, không đụng profile cá nhân.
  if (path.dirname(profile) === os.tmpdir() && path.basename(profile).startsWith("go-donkey-admin-browser-")) {
    await rm(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 200 });
  }
}
