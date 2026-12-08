(() => {
  "use strict";

  const READER_PREF_KEY = "group_almanac_reader_prefs";

  let pdfjsModulePromise = null;
  function loadPdfJs() {
    if (!pdfjsModulePromise) {
      pdfjsModulePromise = import("./vendor/pdfjs/pdf.min.mjs").then((mod) => {
        mod.GlobalWorkerOptions.workerSrc = new URL(
          "./vendor/pdfjs/pdf.worker.min.mjs",
          window.location.href
        ).href;
        return mod;
      });
    }
    return pdfjsModulePromise;
  }

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(READER_PREF_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function savePrefs(patch) {
    try {
      const next = Object.assign({}, loadPrefs(), patch);
      localStorage.setItem(READER_PREF_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
  }

  function escHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(raw) {
    if (!raw || typeof raw !== "string") return "";
    const trimmed = raw.trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    if (/^files\/[a-f0-9]{12}\.(pdf|html|htm|md|txt|png|jpg|jpeg|webp|svg)$/i.test(trimmed)) {
      return trimmed;
    }
    return "";
  }

  function formatBytes(bytes) {
    const n = Number(bytes || 0);
    if (!n) return "";
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(2)} MB`;
  }

  function detectFileKind(item) {
    const ext = (item.file_ext || "").toLowerCase();
    if (ext) return ext;
    const target = `${item.url || ""} ${item.filename || ""} ${item.title || ""}`.toLowerCase();
    if (/\.pdf($|\?)/.test(target)) return "pdf";
    if (/\.html?($|\?)/.test(target)) return "html";
    if (/\.md($|\?)/.test(target)) return "md";
    if (/\.txt($|\?)/.test(target)) return "txt";
    if (/\.(png|jpe?g|webp|svg)($|\?)/.test(target)) return "image";
    return "txt";
  }

  // Safe Markdown-to-HTML renderer (escapes HTML first, renders editorial blocks cleanly)
  function renderMarkdown(mdText) {
    const src = String(mdText || "").replace(/\r\n?/g, "\n");
    const blocks = [];
    const fencedRe = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
    let lastIdx = 0;
    let match;
    while ((match = fencedRe.exec(src)) !== null) {
      if (match.index > lastIdx) {
        blocks.push({ type: "prose", text: src.slice(lastIdx, match.index) });
      }
      blocks.push({ type: "code", lang: match[1] || "", code: match[2] });
      lastIdx = fencedRe.lastIndex;
    }
    if (lastIdx < src.length) {
      blocks.push({ type: "prose", text: src.slice(lastIdx) });
    }

    function inlineFmt(raw) {
      let s = escHtml(raw);
      s = s.replace(/`([^`]+)`/g, (_, c) => `<code class="md-inline-code">${c}</code>`);
      s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
      s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
        const cleanHref = /^https?:\/\//i.test(href.trim()) ? href.trim() : "";
        return cleanHref
          ? `<a href="${escHtml(cleanHref)}" target="_blank" rel="noopener noreferrer">${label}</a>`
          : label;
      });
      return s;
    }

    const htmlParts = [];
    for (const blk of blocks) {
      if (blk.type === "code") {
        htmlParts.push(
          `<div class="md-code-wrap">${blk.lang ? `<span class="md-code-lang mono">${escHtml(blk.lang)}</span>` : ""}<pre class="mono"><code>${escHtml(blk.code.replace(/\n$/, ""))}</code></pre></div>`
        );
        continue;
      }

      const lines = blk.text.split("\n");
      let i = 0;
      while (i < lines.length) {
        const line = lines[i];
        if (!line.trim()) {
          i++;
          continue;
        }
        const hMatch = /^(#{1,4})\s+(.+)$/.exec(line);
        if (hMatch) {
          const lvl = hMatch[1].length;
          htmlParts.push(`<h${lvl}>${inlineFmt(hMatch[2].trim())}</h${lvl}>`);
          i++;
          continue;
        }
        if (/^---+$|^\*\*\*+$/.test(line.trim())) {
          htmlParts.push("<hr />");
          i++;
          continue;
        }
        if (/^>\s?/.test(line)) {
          const quoteLines = [];
          while (i < lines.length && /^>\s?/.test(lines[i])) {
            quoteLines.push(lines[i].replace(/^>\s?/, ""));
            i++;
          }
          htmlParts.push(`<blockquote>${inlineFmt(quoteLines.join("<br />"))}</blockquote>`);
          continue;
        }
        if (/^\s*[-*+]\s+/.test(line)) {
          const items = [];
          while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
            items.push(`<li>${inlineFmt(lines[i].replace(/^\s*[-*+]\s+/, ""))}</li>`);
            i++;
          }
          htmlParts.push(`<ul>${items.join("")}</ul>`);
          continue;
        }
        if (/^\s*\d+\.\s+/.test(line)) {
          const items = [];
          while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
            items.push(`<li>${inlineFmt(lines[i].replace(/^\s*\d+\.\s+/, ""))}</li>`);
            i++;
          }
          htmlParts.push(`<ol>${items.join("")}</ol>`);
          continue;
        }
        // Paragraph
        const paraLines = [];
        while (
          i < lines.length &&
          lines[i].trim() &&
          !/^(#{1,4}\s+|>\s?|[-*+]\s+|\d+\.\s+|---+$|\*\*\*+$)/.test(lines[i])
        ) {
          paraLines.push(lines[i].trim());
          i++;
        }
        htmlParts.push(`<p>${inlineFmt(paraLines.join(" "))}</p>`);
      }
    }
    return htmlParts.join("\n");
  }

  const prefs = loadPrefs();
  const rState = {
    open: false,
    item: null,
    list: [],
    kind: "",
    sessionToken: 0,
    pdfDoc: null,
    pdfLoadingTask: null,
    numPages: 0,
    currentPage: 1,
    zoomMode: "fit-width", // "fit-width" | "fit-page" | "custom"
    scale: 1.25,
    baseViewport: null,
    tint: prefs.tint || "original", // "original" | "warm" | "night"
    sidebarOpen: typeof prefs.sidebarOpen === "boolean" ? prefs.sidebarOpen : window.innerWidth >= 980,
    sidebarTab: "outline", // "outline" | "thumbs"
    hasOutline: false,
    pageObserver: null,
    thumbObserver: null,
    pageTasks: new Map(),
    renderedPages: new Set(),
    htmlMode: "preview", // "preview" | "source"
    htmlViewport: "full", // "full" | "tablet" | "mobile"
    mdMode: "rendered", // "rendered" | "raw"
    mdFontSize: prefs.mdFontSize || 16,
    mdSerif: Boolean(prefs.mdSerif),
    imgZoom: 1,
    cachedSourceText: null,
    previousFocus: null,
  };

  const $ = (id) => document.getElementById(id);

  function notify(msg) {
    if (typeof window.__almanacToast === "function") {
      window.__almanacToast(msg);
    }
  }

  async function copyStr(txt, toastMsg = "已复制到剪贴板") {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(txt);
      } else {
        const ta = document.createElement("textarea");
        ta.value = txt;
        ta.style.cssText = "position:fixed;opacity:0;";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      notify(toastMsg);
    } catch {
      notify("复制失败，请手动复制");
    }
  }

  function getReadKey(item) {
    if (!item) return "";
    const m = /^files\/([a-f0-9]{12})\./i.exec(String(item.url || "").trim());
    return m ? m[1] : String(item.id || "");
  }

  function updateHash(item) {
    try {
      const url = new URL(window.location.href);
      const rk = getReadKey(item);
      url.hash = rk ? `read=${encodeURIComponent(rk)}` : "";
      window.history.replaceState(null, "", url.toString());
    } catch {
      // Ignore history errors
    }
  }

  function cleanupSession() {
    rState.sessionToken++;
    if (rState.pageObserver) {
      rState.pageObserver.disconnect();
      rState.pageObserver = null;
    }
    if (rState.thumbObserver) {
      rState.thumbObserver.disconnect();
      rState.thumbObserver = null;
    }
    for (const task of rState.pageTasks.values()) {
      try {
        task.cancel();
      } catch {
        // ignore
      }
    }
    rState.pageTasks.clear();
    rState.renderedPages.clear();
    if (rState.pdfLoadingTask) {
      try {
        rState.pdfLoadingTask.destroy();
      } catch {
        // ignore
      }
      rState.pdfLoadingTask = null;
    }
    if (rState.pdfDoc) {
      try {
        rState.pdfDoc.destroy();
      } catch {
        // ignore
      }
      rState.pdfDoc = null;
    }
    rState.cachedSourceText = null;
    rState.baseViewport = null;
    rState.numPages = 0;
    rState.currentPage = 1;
  }

  function buildMetaLine(item, kind) {
    const parts = [];
    if (item.pages) parts.push(`${item.pages} 页`);
    const sz = formatBytes(item.file_size);
    if (sz) parts.push(sz);
    if (item.date) parts.push(item.date);
    if (!parts.length) parts.push(kind.toUpperCase());
    return parts.join(" · ");
  }

  function renderHeaderControls() {
    const box = $("reader-center-controls");
    if (!box) return;
    if (rState.kind === "pdf") {
      const zoomPct = rState.baseViewport ? `${Math.round(rState.scale * 100)}%` : "…";
      box.innerHTML = `
        <div class="reader-ctrl-group">
          <button type="button" class="icon-btn ${rState.sidebarOpen ? "active" : ""}" id="rc-sidebar-btn" title="切换目录与缩略图" aria-label="目录侧栏">
            <svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.65">
              <rect x="2.8" y="3.5" width="14.4" height="13" rx="1.8" />
              <path d="M7.5 3.5V16.5" />
            </svg>
          </button>
        </div>
        <div class="reader-ctrl-group">
          <button type="button" class="icon-btn" id="rc-prev-page" title="上一页" aria-label="上一页">
            <svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12.5 5L7.5 10L12.5 15" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          <label class="reader-page-box mono">
            <input type="number" id="rc-page-input" min="1" max="${Math.max(1, rState.numPages)}" value="${rState.currentPage}" aria-label="当前页码" />
            <span>/ ${rState.numPages || "…"}</span>
          </label>
          <button type="button" class="icon-btn" id="rc-next-page" title="下一页" aria-label="下一页">
            <svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M7.5 5L12.5 10L7.5 15" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
        </div>
        <div class="reader-ctrl-group">
          <button type="button" class="icon-btn" id="rc-zoom-out" title="缩小 (-)" aria-label="缩小">
            <svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M5 10H15" stroke-linecap="round"/></svg>
          </button>
          <button type="button" class="ghost-btn reader-zoom-btn mono" id="rc-zoom-fit" title="切换适合宽度/整页">${zoomPct}</button>
          <button type="button" class="icon-btn" id="rc-zoom-in" title="放大 (+)" aria-label="放大">
            <svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M10 5V15M5 10H15" stroke-linecap="round"/></svg>
          </button>
        </div>
        <div class="reader-ctrl-group reader-tint-pills" role="group" aria-label="纸张护眼模式">
          <button type="button" class="scope-btn ${rState.tint === "original" ? "active" : ""}" data-tint="original">原色</button>
          <button type="button" class="scope-btn ${rState.tint === "warm" ? "active" : ""}" data-tint="warm">暖纸</button>
          <button type="button" class="scope-btn ${rState.tint === "night" ? "active" : ""}" data-tint="night">夜读</button>
        </div>
      `;
      bindPdfToolbarEvents();
    } else if (rState.kind === "html") {
      box.innerHTML = `
        <div class="reader-ctrl-group" role="group" aria-label="视图模式">
          <button type="button" class="scope-btn ${rState.htmlMode === "preview" ? "active" : ""}" data-html-mode="preview">交互运行</button>
          <button type="button" class="scope-btn ${rState.htmlMode === "source" ? "active" : ""}" data-html-mode="source">源码查看</button>
        </div>
        ${
          rState.htmlMode === "preview"
            ? `<div class="reader-ctrl-group reader-vp-pills" role="group" aria-label="预览视口">
                <button type="button" class="scope-btn ${rState.htmlViewport === "full" ? "active" : ""}" data-html-vp="full">全宽</button>
                <button type="button" class="scope-btn ${rState.htmlViewport === "tablet" ? "active" : ""}" data-html-vp="tablet">平板</button>
                <button type="button" class="scope-btn ${rState.htmlViewport === "mobile" ? "active" : ""}" data-html-vp="mobile">手机</button>
              </div>`
            : `<button type="button" class="ghost-btn" id="rc-copy-source">复制完整源码</button>`
        }
      `;
      bindHtmlToolbarEvents();
    } else if (rState.kind === "md" || rState.kind === "txt") {
      box.innerHTML = `
        ${
          rState.kind === "md"
            ? `<div class="reader-ctrl-group">
                <button type="button" class="scope-btn ${rState.mdMode === "rendered" ? "active" : ""}" data-md-mode="rendered">排版</button>
                <button type="button" class="scope-btn ${rState.mdMode === "raw" ? "active" : ""}" data-md-mode="raw">原文</button>
              </div>`
            : ""
        }
        <div class="reader-ctrl-group">
          <button type="button" class="ghost-btn" id="rc-font-dec" title="减小字号">A−</button>
          <span class="mono reader-font-size">${rState.mdFontSize}px</span>
          <button type="button" class="ghost-btn" id="rc-font-inc" title="增大字号">A+</button>
          <button type="button" class="scope-btn ${rState.mdSerif ? "active" : ""}" id="rc-font-serif" title="切换楷体衬线">楷体</button>
        </div>
      `;
      bindTextToolbarEvents();
    } else if (rState.kind === "image") {
      box.innerHTML = `
        <div class="reader-ctrl-group">
          <button type="button" class="ghost-btn" id="rc-img-out">缩小</button>
          <button type="button" class="ghost-btn mono" id="rc-img-reset">${Math.round(rState.imgZoom * 100)}%</button>
          <button type="button" class="ghost-btn" id="rc-img-in">放大</button>
        </div>
      `;
      $("rc-img-out")?.addEventListener("click", () => setImgZoom(rState.imgZoom / 1.25));
      $("rc-img-in")?.addEventListener("click", () => setImgZoom(rState.imgZoom * 1.25));
      $("rc-img-reset")?.addEventListener("click", () => setImgZoom(1));
    } else {
      box.innerHTML = "";
    }
  }

  /* ==================== PDF READER ==================== */
  function applyPdfTint() {
    const stage = $("reader-stage");
    if (!stage) return;
    stage.dataset.pdfTint = rState.tint;
  }

  function applyPdfSidebar() {
    const body = $("reader-body");
    const btn = $("rc-sidebar-btn");
    if (body) body.classList.toggle("sidebar-collapsed", !rState.sidebarOpen || rState.kind !== "pdf");
    if (btn) btn.classList.toggle("active", rState.sidebarOpen);
  }

  function updatePdfPageUI(pageNum) {
    rState.currentPage = pageNum;
    const inp = $("rc-page-input");
    if (inp && document.activeElement !== inp) {
      inp.value = String(pageNum);
    }
    const bar = $("reader-progress-fill");
    if (bar && rState.numPages > 0) {
      bar.style.width = `${Math.min(100, Math.max(0, (pageNum / rState.numPages) * 100))}%`;
    }
    document.querySelectorAll(".pdf-thumb-item").forEach((el) => {
      el.classList.toggle("active", Number(el.dataset.page) === pageNum);
    });
  }

  function computeFitScale(mode) {
    if (!rState.baseViewport) return 1.2;
    const stage = $("reader-stage");
    const availW = Math.max(320, (stage?.clientWidth || window.innerWidth) - 56);
    const availH = Math.max(360, (stage?.clientHeight || window.innerHeight) - 48);
    if (mode === "fit-page") {
      return Math.min(availW / rState.baseViewport.width, availH / rState.baseViewport.height, 2.4);
    }
    const targetW = Math.min(availW, 980);
    return Math.max(0.5, Math.min(targetW / rState.baseViewport.width, 2.4));
  }

  function jumpToPdfPage(pageNum) {
    const p = Math.max(1, Math.min(rState.numPages || 1, Number(pageNum) || 1));
    const slot = document.querySelector(`.pdf-page-slot[data-page="${p}"]`);
    if (slot) {
      slot.scrollIntoView({ behavior: "smooth", block: "start" });
      updatePdfPageUI(p);
    }
  }

  async function renderPdfPage(slot, token) {
    const pageNum = Number(slot.dataset.page);
    if (!rState.pdfDoc || token !== rState.sessionToken) return;
    if (rState.renderedPages.has(pageNum) || rState.pageTasks.has(pageNum)) return;

    try {
      const page = await rState.pdfDoc.getPage(pageNum);
      if (token !== rState.sessionToken) return;
      const viewport = page.getViewport({ scale: rState.scale });
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const canvas = document.createElement("canvas");
      canvas.className = "pdf-page-canvas";
      canvas.width = Math.floor(viewport.width * dpr);
      canvas.height = Math.floor(viewport.height * dpr);
      canvas.style.width = `${Math.floor(viewport.width)}px`;
      canvas.style.height = `${Math.floor(viewport.height)}px`;

      const ctx = canvas.getContext("2d", { alpha: false });
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      slot.style.width = `${Math.floor(viewport.width)}px`;
      slot.style.height = `${Math.floor(viewport.height)}px`;
      slot.innerHTML = "";
      slot.appendChild(canvas);

      const task = page.render({ canvasContext: ctx, viewport });
      rState.pageTasks.set(pageNum, task);
      await task.promise;
      rState.pageTasks.delete(pageNum);
      if (token !== rState.sessionToken) return;
      rState.renderedPages.add(pageNum);
      slot.classList.add("rendered");
    } catch (err) {
      rState.pageTasks.delete(pageNum);
      if (err?.name !== "RenderingCancelledException" && token === rState.sessionToken) {
        slot.innerHTML = `<div class="pdf-page-err">第 ${pageNum} 页渲染失败</div>`;
      }
    }
  }

  function rebuildPdfPagesLayout() {
    const stack = $("pdf-pages-stack");
    const stage = $("reader-stage");
    if (!stack || !stage || !rState.pdfDoc || !rState.baseViewport) return;

    if (rState.pageObserver) {
      rState.pageObserver.disconnect();
    }
    for (const t of rState.pageTasks.values()) {
      try { t.cancel(); } catch {}
    }
    rState.pageTasks.clear();
    rState.renderedPages.clear();

    const w = Math.floor(rState.baseViewport.width * rState.scale);
    const h = Math.floor(rState.baseViewport.height * rState.scale);

    const anchorPage = rState.currentPage || 1;
    stack.innerHTML = "";
    const frag = document.createDocumentFragment();
    for (let p = 1; p <= rState.numPages; p++) {
      const slot = document.createElement("div");
      slot.className = "pdf-page-slot";
      slot.dataset.page = String(p);
      slot.style.width = `${w}px`;
      slot.style.height = `${h}px`;
      slot.innerHTML = `<span class="pdf-page-skeleton mono">第 ${p} / ${rState.numPages} 页</span>`;
      frag.appendChild(slot);
    }
    stack.appendChild(frag);

    const token = rState.sessionToken;
    const visRatios = new Map();
    rState.pageObserver = new IntersectionObserver(
      (entries) => {
        if (token !== rState.sessionToken) return;
        for (const ent of entries) {
          const pNum = Number(ent.target.dataset.page);
          if (ent.isIntersecting) {
            renderPdfPage(ent.target, token);
            visRatios.set(pNum, ent.intersectionRatio);
          } else {
            visRatios.delete(pNum);
          }
        }
        if (visRatios.size) {
          let bestPage = rState.currentPage;
          let bestRatio = -1;
          for (const [pNum, ratio] of visRatios.entries()) {
            if (ratio > bestRatio) {
              bestRatio = ratio;
              bestPage = pNum;
            }
          }
          if (bestPage !== rState.currentPage) {
            updatePdfPageUI(bestPage);
          }
        }
      },
      { root: stage, rootMargin: "700px 0px", threshold: [0, 0.25, 0.55, 0.85] }
    );
    stack.querySelectorAll(".pdf-page-slot").forEach((slot) => rState.pageObserver.observe(slot));

    const anchorSlot = stack.querySelector(`.pdf-page-slot[data-page="${anchorPage}"]`);
    if (anchorSlot && anchorPage > 1) {
      anchorSlot.scrollIntoView({ block: "start" });
    }
    renderHeaderControls();
  }

  async function resolvePdfDestPage(dest) {
    if (!rState.pdfDoc || !dest) return null;
    let resolved = dest;
    if (typeof dest === "string") {
      resolved = await rState.pdfDoc.getDestination(dest);
    }
    if (Array.isArray(resolved) && resolved[0]) {
      const idx = await rState.pdfDoc.getPageIndex(resolved[0]);
      return idx + 1;
    }
    return null;
  }

  async function renderPdfOutline(token) {
    const pane = $("pdf-outline-pane");
    if (!pane || !rState.pdfDoc) return;
    try {
      const outline = await rState.pdfDoc.getOutline();
      if (token !== rState.sessionToken) return;
      if (!outline || !outline.length) {
        rState.hasOutline = false;
        pane.innerHTML = `<div class="reader-side-empty">该 PDF 未内嵌书签目录，可切换至「缩略图」快速定位页面。</div>`;
        return;
      }
      rState.hasOutline = true;
      function buildTree(nodes, depth = 0) {
        return `<ul class="outline-list depth-${Math.min(depth, 3)}">${nodes
          .map((n, idx) => {
            const key = `${depth}-${idx}`;
            return `<li>
              <button type="button" class="outline-btn" data-outline-key="${key}">${escHtml(n.title || "章节")}</button>
              ${n.items && n.items.length ? buildTree(n.items, depth + 1) : ""}
            </li>`;
          })
          .join("")}</ul>`;
      }
      const flatDestMap = new Map();
      function walkCollect(nodes, depth = 0) {
        nodes.forEach((n, idx) => {
          flatDestMap.set(`${depth}-${idx}`, n.dest);
          if (n.items && n.items.length) walkCollect(n.items, depth + 1);
        });
      }
      walkCollect(outline);
      pane.innerHTML = buildTree(outline);
      pane.querySelectorAll("[data-outline-key]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const pageNum = await resolvePdfDestPage(flatDestMap.get(btn.dataset.outlineKey));
          if (pageNum) {
            jumpToPdfPage(pageNum);
            if (window.innerWidth < 860) {
              rState.sidebarOpen = false;
              applyPdfSidebar();
            }
          }
        });
      });
    } catch {
      pane.innerHTML = `<div class="reader-side-empty">无法读取文档目录</div>`;
    }
  }

  async function renderThumbItem(itemEl, token) {
    if (itemEl.dataset.rendered === "1" || !rState.pdfDoc || token !== rState.sessionToken) return;
    itemEl.dataset.rendered = "1";
    const pNum = Number(itemEl.dataset.page);
    try {
      const page = await rState.pdfDoc.getPage(pNum);
      if (token !== rState.sessionToken) return;
      const vp1 = page.getViewport({ scale: 1 });
      const thumbScale = 128 / vp1.width;
      const vp = page.getViewport({ scale: thumbScale });
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const canvas = document.createElement("canvas");
      canvas.width = Math.floor(vp.width * dpr);
      canvas.height = Math.floor(vp.height * dpr);
      canvas.style.width = `${Math.floor(vp.width)}px`;
      canvas.style.height = `${Math.floor(vp.height)}px`;
      const ctx = canvas.getContext("2d", { alpha: false });
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      if (token !== rState.sessionToken) return;
      const box = itemEl.querySelector(".pdf-thumb-box");
      if (box) {
        box.innerHTML = "";
        box.appendChild(canvas);
      }
    } catch {
      // ignore thumb failure
    }
  }

  function renderPdfThumbs(token) {
    const pane = $("pdf-thumbs-pane");
    if (!pane || !rState.numPages) return;
    if (rState.thumbObserver) rState.thumbObserver.disconnect();
    pane.innerHTML = Array.from({ length: rState.numPages }, (_, idx) => {
      const p = idx + 1;
      return `<button type="button" class="pdf-thumb-item ${p === rState.currentPage ? "active" : ""}" data-page="${p}">
        <div class="pdf-thumb-box"><span class="mono">${p}</span></div>
        <span class="pdf-thumb-num mono">${p}</span>
      </button>`;
    }).join("");

    pane.querySelectorAll(".pdf-thumb-item").forEach((el) => {
      el.addEventListener("click", () => {
        jumpToPdfPage(Number(el.dataset.page));
        if (window.innerWidth < 860) {
          rState.sidebarOpen = false;
          applyPdfSidebar();
        }
      });
    });

    rState.thumbObserver = new IntersectionObserver(
      (entries) => {
        for (const ent of entries) {
          if (ent.isIntersecting) renderThumbItem(ent.target, token);
        }
      },
      { root: pane, rootMargin: "240px 0px" }
    );
    pane.querySelectorAll(".pdf-thumb-item").forEach((el) => rState.thumbObserver.observe(el));
  }

  function setSidebarTab(tab) {
    rState.sidebarTab = tab;
    document.querySelectorAll("[data-side-tab]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.sideTab === tab);
    });
    $("pdf-outline-pane")?.classList.toggle("hidden", tab !== "outline");
    $("pdf-thumbs-pane")?.classList.toggle("hidden", tab !== "thumbs");
  }

  function bindPdfToolbarEvents() {
    $("rc-sidebar-btn")?.addEventListener("click", () => {
      rState.sidebarOpen = !rState.sidebarOpen;
      savePrefs({ sidebarOpen: rState.sidebarOpen });
      applyPdfSidebar();
      if (rState.zoomMode !== "custom") {
        rState.scale = computeFitScale(rState.zoomMode);
        rebuildPdfPagesLayout();
      }
    });
    $("rc-prev-page")?.addEventListener("click", () => jumpToPdfPage(rState.currentPage - 1));
    $("rc-next-page")?.addEventListener("click", () => jumpToPdfPage(rState.currentPage + 1));
    const inp = $("rc-page-input");
    inp?.addEventListener("change", () => jumpToPdfPage(inp.value));
    inp?.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") {
        ev.preventDefault();
        jumpToPdfPage(inp.value);
        inp.blur();
      }
    });
    $("rc-zoom-out")?.addEventListener("click", () => {
      rState.zoomMode = "custom";
      rState.scale = Math.max(0.5, Number((rState.scale - 0.2).toFixed(2)));
      rebuildPdfPagesLayout();
    });
    $("rc-zoom-in")?.addEventListener("click", () => {
      rState.zoomMode = "custom";
      rState.scale = Math.min(2.6, Number((rState.scale + 0.2).toFixed(2)));
      rebuildPdfPagesLayout();
    });
    $("rc-zoom-fit")?.addEventListener("click", () => {
      rState.zoomMode = rState.zoomMode === "fit-width" ? "fit-page" : "fit-width";
      rState.scale = computeFitScale(rState.zoomMode);
      rebuildPdfPagesLayout();
    });
    document.querySelectorAll("[data-tint]").forEach((btn) => {
      btn.addEventListener("click", () => {
        rState.tint = btn.dataset.tint || "original";
        savePrefs({ tint: rState.tint });
        applyPdfTint();
        renderHeaderControls();
      });
    });
  }

  async function openPdfContent(url, token) {
    const stage = $("reader-stage");
    if (!stage) return;
    stage.innerHTML = `
      <div class="reader-loading" id="pdf-loading-card">
        <div class="reader-spinner"></div>
        <p class="reader-loading-title">正在载入 PDF 文档…</p>
        <div class="reader-loading-bar"><div class="reader-loading-fill" id="pdf-dl-fill"></div></div>
        <p class="reader-loading-sub mono" id="pdf-dl-sub">准备离线 PDF.js 渲染引擎</p>
      </div>
      <div class="pdf-pages-stack hidden" id="pdf-pages-stack"></div>
    `;
    applyPdfTint();
    applyPdfSidebar();

    try {
      const pdfjsLib = await loadPdfJs();
      if (token !== rState.sessionToken) return;

      const task = pdfjsLib.getDocument({
        url,
        cMapUrl: "./vendor/pdfjs/cmaps/",
        cMapPacked: true,
        enableXfa: false,
      });
      rState.pdfLoadingTask = task;
      task.onProgress = (prog) => {
        const sub = $("pdf-dl-sub");
        const fill = $("pdf-dl-fill");
        if (prog.total > 0) {
          const pct = Math.min(100, Math.round((prog.loaded / prog.total) * 100));
          if (fill) fill.style.width = `${pct}%`;
          if (sub) sub.textContent = `${formatBytes(prog.loaded)} / ${formatBytes(prog.total)} (${pct}%)`;
        } else if (prog.loaded > 0 && sub) {
          sub.textContent = `已下载 ${formatBytes(prog.loaded)}`;
        }
      };

      const pdfDoc = await task.promise;
      if (token !== rState.sessionToken) {
        try { pdfDoc.destroy(); } catch {}
        return;
      }
      rState.pdfDoc = pdfDoc;
      rState.numPages = pdfDoc.numPages;
      const firstPage = await pdfDoc.getPage(1);
      if (token !== rState.sessionToken) return;
      rState.baseViewport = firstPage.getViewport({ scale: 1 });
      rState.zoomMode = "fit-width";
      rState.scale = computeFitScale("fit-width");

      $("pdf-loading-card")?.remove();
      $("pdf-pages-stack")?.classList.remove("hidden");

      rebuildPdfPagesLayout();
      renderPdfOutline(token).then(() => {
        if (token === rState.sessionToken && !rState.hasOutline) {
          setSidebarTab("thumbs");
        }
      });
      renderPdfThumbs(token);
      updatePdfPageUI(1);
    } catch (err) {
      if (token !== rState.sessionToken) return;
      stage.innerHTML = `
        <div class="reader-error-card">
          <p>PDF 在线渲染遇到问题：${escHtml(err?.message || "加载失败")}</p>
          <div class="reader-error-actions">
            <a class="ghost-btn" href="${escHtml(url)}" target="_blank" rel="noopener noreferrer">新标签打开</a>
            <a class="ghost-btn" href="${escHtml(url)}" download>下载文件</a>
          </div>
        </div>
      `;
    }
  }

  /* ==================== HTML INTERACTIVE VIEWER ==================== */
  function bindHtmlToolbarEvents() {
    document.querySelectorAll("[data-html-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        rState.htmlMode = btn.dataset.htmlMode || "preview";
        renderHeaderControls();
        renderHtmlStage();
      });
    });
    document.querySelectorAll("[data-html-vp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        rState.htmlViewport = btn.dataset.htmlVp || "full";
        renderHeaderControls();
        const frame = document.querySelector(".reader-iframe-wrap");
        if (frame) frame.dataset.viewport = rState.htmlViewport;
      });
    });
    $("rc-copy-source")?.addEventListener("click", () => {
      if (rState.cachedSourceText !== null) {
        copyStr(rState.cachedSourceText, "已复制 HTML 完整源码");
      }
    });
  }

  async function renderHtmlStage() {
    const stage = $("reader-stage");
    const url = safeUrl(rState.item?.url);
    if (!stage || !url) return;

    if (rState.htmlMode === "preview") {
      stage.innerHTML = `
        <div class="reader-iframe-wrap" data-viewport="${escHtml(rState.htmlViewport)}">
          <iframe
            class="reader-iframe"
            src="${escHtml(url)}"
            sandbox="allow-scripts allow-pointer-lock allow-downloads"
            referrerpolicy="no-referrer"
            title="${escHtml(rState.item?.title || "交互预览")}"
          ></iframe>
        </div>
      `;
      return;
    }

    const token = rState.sessionToken;
    stage.innerHTML = `<div class="reader-loading"><div class="reader-spinner"></div><p class="reader-loading-title">正在读取源码…</p></div>`;
    try {
      if (rState.cachedSourceText === null) {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        rState.cachedSourceText = await res.text();
      }
      if (token !== rState.sessionToken) return;
      const lines = rState.cachedSourceText.split("\n").length;
      stage.innerHTML = `
        <div class="reader-prose-card reader-source-card">
          <div class="reader-source-meta mono">HTML 源代码 · ${lines.toLocaleString()} 行 · ${formatBytes(rState.item?.file_size)}</div>
          <pre class="mono reader-source-pre"><code>${escHtml(rState.cachedSourceText)}</code></pre>
        </div>
      `;
    } catch (err) {
      if (token !== rState.sessionToken) return;
      stage.innerHTML = `<div class="reader-error-card"><p>无法读取源码：${escHtml(err?.message || err)}</p></div>`;
    }
  }

  /* ==================== MARKDOWN / TEXT READER ==================== */
  function bindTextToolbarEvents() {
    document.querySelectorAll("[data-md-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        rState.mdMode = btn.dataset.mdMode || "rendered";
        renderHeaderControls();
        renderTextStageBody();
      });
    });
    $("rc-font-dec")?.addEventListener("click", () => {
      rState.mdFontSize = Math.max(13, rState.mdFontSize - 1);
      savePrefs({ mdFontSize: rState.mdFontSize });
      renderHeaderControls();
      const card = document.querySelector(".reader-prose-card");
      if (card) card.style.fontSize = `${rState.mdFontSize}px`;
    });
    $("rc-font-inc")?.addEventListener("click", () => {
      rState.mdFontSize = Math.min(22, rState.mdFontSize + 1);
      savePrefs({ mdFontSize: rState.mdFontSize });
      renderHeaderControls();
      const card = document.querySelector(".reader-prose-card");
      if (card) card.style.fontSize = `${rState.mdFontSize}px`;
    });
    $("rc-font-serif")?.addEventListener("click", () => {
      rState.mdSerif = !rState.mdSerif;
      savePrefs({ mdSerif: rState.mdSerif });
      renderHeaderControls();
      const card = document.querySelector(".reader-prose-card");
      if (card) card.classList.toggle("is-serif", rState.mdSerif);
    });
  }

  function renderTextStageBody() {
    const stage = $("reader-stage");
    if (!stage || rState.cachedSourceText === null) return;
    const isRendered = rState.kind === "md" && rState.mdMode === "rendered";
    const inner = isRendered
      ? `<article class="md-article">${renderMarkdown(rState.cachedSourceText)}</article>`
      : `<pre class="mono reader-source-pre">${escHtml(rState.cachedSourceText)}</pre>`;
    stage.innerHTML = `
      <div class="reader-prose-card ${rState.mdSerif ? "is-serif" : ""}" style="font-size:${rState.mdFontSize}px;">
        ${inner}
      </div>
    `;
  }

  async function openTextContent(url, token) {
    const stage = $("reader-stage");
    if (!stage) return;
    stage.innerHTML = `<div class="reader-loading"><div class="reader-spinner"></div><p class="reader-loading-title">正在读取文本内容…</p></div>`;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      rState.cachedSourceText = await res.text();
      if (token !== rState.sessionToken) return;
      renderTextStageBody();
    } catch (err) {
      if (token !== rState.sessionToken) return;
      stage.innerHTML = `<div class="reader-error-card"><p>读取文本失败：${escHtml(err?.message || err)}</p></div>`;
    }
  }

  /* ==================== IMAGE LIGHTBOX ==================== */
  function setImgZoom(z) {
    rState.imgZoom = Math.max(0.25, Math.min(4, Number(z.toFixed(2))));
    const img = document.querySelector(".reader-lightbox-img");
    if (img) img.style.transform = `scale(${rState.imgZoom})`;
    renderHeaderControls();
  }

  function openImageContent(url) {
    const stage = $("reader-stage");
    if (!stage) return;
    rState.imgZoom = 1;
    stage.innerHTML = `
      <div class="reader-lightbox-stage">
        <img class="reader-lightbox-img" src="${escHtml(url)}" alt="${escHtml(rState.item?.title || "预览图片")}" />
      </div>
    `;
  }

  /* ==================== READER SHELL LIFECYCLE ==================== */
  function updateBottomNav() {
    const prevBtn = $("reader-prev-file");
    const nextBtn = $("reader-next-file");
    const counter = $("reader-file-pos");
    const idx = rState.list.findIndex((x) => x.id === rState.item?.id);
    if (counter) {
      counter.textContent = idx >= 0 ? `${idx + 1} / ${rState.list.length}` : "1 / 1";
    }
    if (prevBtn) prevBtn.disabled = idx <= 0;
    if (nextBtn) nextBtn.disabled = idx < 0 || idx >= rState.list.length - 1;
  }

  function stepFile(delta) {
    const idx = rState.list.findIndex((x) => x.id === rState.item?.id);
    if (idx < 0) return;
    const nextItem = rState.list[idx + delta];
    if (nextItem) open(nextItem, rState.list);
  }

  function open(item, list = null) {
    const overlay = $("file-reader");
    const url = safeUrl(item?.url);
    if (!overlay || !url) {
      notify("该文件暂未同步在线资源");
      return;
    }

    cleanupSession();
    const token = rState.sessionToken;

    rState.previousFocus = rState.open ? rState.previousFocus : document.activeElement;
    rState.open = true;
    rState.item = item;
    rState.list = Array.isArray(list) && list.length ? list : [item];
    rState.kind = detectFileKind(item);
    rState.htmlMode = "preview";
    rState.mdMode = "rendered";

    const badge = $("reader-type-badge");
    if (badge) {
      badge.textContent = rState.kind.toUpperCase();
      badge.dataset.ext = rState.kind;
    }
    const modelBadge = $("reader-model-badge");
    if (modelBadge) {
      if (item.tested_model) {
        const vendor = window.AlmanacModelIcons?.getVendor(item.tested_model) || "";
        modelBadge.dataset.vendor = vendor;
        modelBadge.innerHTML = "";
        if (vendor) {
          const img = document.createElement("img");
          img.className = "model-brand-icon";
          img.dataset.vendor = vendor;
          img.src = `vendor/model-icons/${vendor}.svg`;
          img.alt = "";
          img.setAttribute("aria-hidden", "true");
          modelBadge.appendChild(img);
        }
        const txt = document.createElement("span");
        txt.textContent = item.tested_model;
        modelBadge.appendChild(txt);
        modelBadge.classList.remove("hidden");
      } else {
        delete modelBadge.dataset.vendor;
        modelBadge.textContent = "";
        modelBadge.classList.add("hidden");
      }
    }
    const titleEl = $("reader-title");
    if (titleEl) titleEl.textContent = item.title || item.filename || "文件预览";
    const metaEl = $("reader-subtitle");
    if (metaEl) {
      const baseMeta = buildMetaLine(item, rState.kind);
      metaEl.textContent = item.test_note ? `${item.test_note} · ${baseMeta}` : baseMeta;
    }

    const newTab = $("reader-open-tab");
    if (newTab) newTab.href = url;
    const dlLink = $("reader-download-btn");
    if (dlLink) {
      dlLink.href = url;
      dlLink.setAttribute("download", item.filename || `${item.title || "file"}.${rState.kind}`);
    }

    const bar = $("reader-progress-fill");
    if (bar) bar.style.width = "0%";

    $("reader-stage")?.scrollTo(0, 0);
    renderHeaderControls();
    applyPdfSidebar();
    updateBottomNav();

    overlay.classList.remove("hidden");
    overlay.setAttribute("aria-hidden", "false");
    document.documentElement.classList.add("reader-open");
    updateHash(item);

    if (rState.kind === "pdf") {
      openPdfContent(url, token);
    } else if (rState.kind === "html") {
      renderHtmlStage();
    } else if (rState.kind === "md" || rState.kind === "txt") {
      openTextContent(url, token);
    } else {
      openImageContent(url);
    }
  }

  function close() {
    const overlay = $("file-reader");
    if (!overlay || !rState.open) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    cleanupSession();
    rState.open = false;
    rState.item = null;
    overlay.classList.add("hidden");
    overlay.setAttribute("aria-hidden", "true");
    document.documentElement.classList.remove("reader-open");
    updateHash(null);
    if (rState.previousFocus && typeof rState.previousFocus.focus === "function") {
      rState.previousFocus.focus();
    }
  }

  function bindStaticEvents() {
    $("reader-close-btn")?.addEventListener("click", close);
    $("reader-copy-link")?.addEventListener("click", () => {
      if (!rState.item) return;
      const u = new URL(window.location.href);
      u.hash = `read=${encodeURIComponent(getReadKey(rState.item))}`;
      copyStr(u.toString(), "已复制阅读直链");
    });
    $("reader-fullscreen-btn")?.addEventListener("click", () => {
      const overlay = $("file-reader");
      if (!overlay) return;
      if (!document.fullscreenElement) {
        overlay.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    });
    $("reader-prev-file")?.addEventListener("click", () => stepFile(-1));
    $("reader-next-file")?.addEventListener("click", () => stepFile(1));

    document.querySelectorAll("[data-side-tab]").forEach((btn) => {
      btn.addEventListener("click", () => setSidebarTab(btn.dataset.sideTab || "outline"));
    });

    document.addEventListener("keydown", (ev) => {
      if (!rState.open) return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (ev.key === "Escape") {
        ev.preventDefault();
        close();
      } else if (rState.kind === "pdf") {
        if (ev.key === "ArrowLeft" || ev.key === "PageUp") {
          ev.preventDefault();
          jumpToPdfPage(rState.currentPage - 1);
        } else if (ev.key === "ArrowRight" || ev.key === "PageDown") {
          ev.preventDefault();
          jumpToPdfPage(rState.currentPage + 1);
        } else if (ev.key === "=" || ev.key === "+") {
          ev.preventDefault();
          rState.zoomMode = "custom";
          rState.scale = Math.min(2.6, Number((rState.scale + 0.2).toFixed(2)));
          rebuildPdfPagesLayout();
        } else if (ev.key === "-") {
          ev.preventDefault();
          rState.zoomMode = "custom";
          rState.scale = Math.max(0.5, Number((rState.scale - 0.2).toFixed(2)));
          rebuildPdfPagesLayout();
        } else if (ev.key === "0") {
          ev.preventDefault();
          rState.zoomMode = "fit-width";
          rState.scale = computeFitScale("fit-width");
          rebuildPdfPagesLayout();
        }
      }
    });

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      if (!rState.open || rState.kind !== "pdf" || rState.zoomMode === "custom") return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (!rState.open || rState.kind !== "pdf" || !rState.pdfDoc) return;
        const next = computeFitScale(rState.zoomMode);
        if (Math.abs(next - rState.scale) > 0.04) {
          rState.scale = next;
          rebuildPdfPagesLayout();
        }
      }, 180);
    });
  }

  document.addEventListener("DOMContentLoaded", bindStaticEvents);

  window.AlmanacReader = {
    open,
    close,
    isOpen: () => rState.open,
  };
})();
