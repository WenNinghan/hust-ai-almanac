(() => {
  "use strict";

  const THEME_KEY = "group_almanac_theme";
  const BOOKMARK_KEY = "group_almanac_bookmarks";
  const GALLERY_PAGE_SIZE = 24;
  const ALMANAC_PAGE_SIZE = 60;
  const VAULT_PAGE_SIZE = 36;

  const ICONS = {
    bookmark: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.65"><path d="M5.5 3.2H14.5C15.1 3.2 15.5 3.6 15.5 4.2V16.8L10 13.5L4.5 16.8V4.2C4.5 3.6 4.9 3.2 5.5 3.2Z" stroke-linejoin="round"/></svg>`,
    copy: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.65"><rect x="7" y="7" width="9.5" height="9.5" rx="1.6"/><path d="M13 7V5C13 4.2 12.3 3.5 11.5 3.5H5C4.2 3.5 3.5 4.2 3.5 5V11.5C3.5 12.3 4.2 13 5 13H7"/></svg>`,
    check: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M4.5 10.5L8.2 14.2L15.5 6.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    arrowUpRight: `<svg class="icon-xs" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65"><path d="M4.5 11.5L11.5 4.5M6 4.5H11.5V10" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    arrowRight: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4.5 10H15.5M11 5.5L15.5 10L11 14.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    alert: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M10 3.2L17.4 16.2H2.6L10 3.2Z" stroke-linejoin="round"/><path d="M10 8.2V11.4M10 13.8H10.01" stroke-linecap="round"/></svg>`,
  };

  const CAT_ICONS = {
    all: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="6" height="6" rx="1.4"/><rect x="11" y="3" width="6" height="6" rx="1.4"/><rect x="3" y="11" width="6" height="6" rx="1.4"/><rect x="11" y="11" width="6" height="6" rx="1.4"/></svg>`,
    safety: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M10 2.5L16.5 5.2V9.8C16.5 13.7 13.7 16.9 10 18C6.3 16.9 3.5 13.7 3.5 9.8V5.2L10 2.5Z"/><path d="M10 7.2V10.6M10 13.2H10.01" stroke-linecap="round"/></svg>`,
    perks: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M10 2.8L12.1 7.1L16.8 7.8L13.4 11.1L14.2 15.8L10 13.6L5.8 15.8L6.6 11.1L3.2 7.8L7.9 7.1L10 2.8Z" stroke-linejoin="round"/></svg>`,
    qa: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 4.5H16C16.8 4.5 17.5 5.2 17.5 6V13.2C17.5 14 16.8 14.7 16 14.7H8.5L4.5 17.5V14.7H4C3.2 14.7 2.5 14 2.5 13.2V6C2.5 5.2 3.2 4.5 4 4.5Z" stroke-linejoin="round"/></svg>`,
    tools: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12.2 4.3A4.5 4.5 0 0 0 7.1 10.6L3.4 14.3L5.7 16.6L9.4 12.9A4.5 4.5 0 0 0 15.7 7.8L13.2 10.3L10.7 7.8L12.2 4.3Z" stroke-linejoin="round"/></svg>`,
    builders: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M7 6.2L3.2 10L7 13.8M13 6.2L16.8 10L13 13.8M11 4.5L9 15.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    deep: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10" cy="10" r="6.5"/><circle cx="10" cy="10" r="2.2"/><path d="M10 3.5V6M10 14V16.5M3.5 10H6M14 10H16.5" stroke-linecap="round"/></svg>`,
    chronicle: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 3.5V16.5M5 5.5H15.5M5 10H13.5M5 14.5H11" stroke-linecap="round"/></svg>`,
    events: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3.2" y="4.5" width="13.6" height="12.5" rx="2"/><path d="M3.2 8.8H16.8M7 2.8V5.5M13 2.8V5.5" stroke-linecap="round"/></svg>`,
  };

  const VAULT_ICONS = {
    all: CAT_ICONS.all,
    paper: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5.5 2.8H12L15.5 6.3V16.5C15.5 17 15.1 17.4 14.5 17.4H5.5C4.9 17.4 4.5 17 4.5 16.5V3.7C4.5 3.2 4.9 2.8 5.5 2.8Z" stroke-linejoin="round"/><path d="M11.8 3V6.5H15.3M7.5 10H12.5M7.5 13H11" stroke-linecap="round"/></svg>`,
    github: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="6.2" cy="5" r="2"/><circle cx="6.2" cy="15" r="2"/><circle cx="14" cy="7.5" r="2"/><path d="M6.2 7V13M14 9.5C14 12.2 10 12.2 6.2 13" stroke-linecap="round"/></svg>`,
    model: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="5.5" y="5.5" width="9" height="9" rx="1.6"/><path d="M8 2.8V5.5M12 2.8V5.5M8 14.5V17.2M12 14.5V17.2M2.8 8H5.5M2.8 12H5.5M14.5 8H17.2M14.5 12H17.2" stroke-linecap="round"/></svg>`,
    article: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3.5 4.5C3.5 3.9 4 3.5 4.6 3.5H9.2V16.5H4.6C4 16.5 3.5 16.1 3.5 15.5V4.5ZM10.8 3.5H15.4C16 3.5 16.5 3.9 16.5 4.5V15.5C16.5 16.1 16 16.5 15.4 16.5H10.8V3.5Z" stroke-linejoin="round"/></svg>`,
    tool: CAT_ICONS.tools,
    file: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3.2 5.2C3.2 4.5 3.8 4 4.5 4H8.4L10 5.8H15.5C16.2 5.8 16.8 6.4 16.8 7.1V14.8C16.8 15.5 16.2 16 15.5 16H4.5C3.8 16 3.2 15.5 3.2 14.8V5.2Z" stroke-linejoin="round"/></svg>`,
  };

  const VAULT_TYPES = [
    { id: "all", name: "全部资源" },
    { id: "paper", name: "学术论文" },
    { id: "github", name: "GitHub 仓库" },
    { id: "model", name: "模型与评测" },
    { id: "article", name: "深度长文" },
    { id: "tool", name: "工具与文档" },
    { id: "file", name: "群共享文件" },
  ];

  const VAULT_META = {
    paper: { label: "论文", status: "danger" },
    github: { label: "GitHub", status: "success" },
    model: { label: "模型", status: "info" },
    article: { label: "文章", status: "warning" },
    tool: { label: "文档", status: "info" },
    file: { label: "文件", status: "muted" },
  };

  const FILE_CAT_FILTERS = [
    { id: "all", name: "全部精选", icon: VAULT_ICONS.all },
    { id: "model_test", name: "模型测试", icon: CAT_ICONS.deep },
    { id: "paper_report", name: "论文与报告", icon: VAULT_ICONS.paper },
    { id: "guide_note", name: "笔记与资料", icon: VAULT_ICONS.article },
  ];

  const state = {
    data: null,
    groupMap: new Map(),
    catMap: new Map(),
    entryMap: new Map(),
    group: "all",
    view: "archive",
    layout: "gallery",
    scope: "active",
    sort: "priority",
    category: "all",
    vaultType: "all",
    fileExt: "all",
    fileModel: "all",
    tags: new Set(),
    limit: GALLERY_PAGE_SIZE,
    bookmarks: loadBookmarks(),
    latestDate: "",
    selectedPulseIdx: 0,
    pulsePts: [],
    drawerOrder: [],
    activeDrawerId: null,
    cmdOpen: false,
    cmdItems: [],
    cmdCols: [],
    cmdActiveIdx: -1,
    highlightMatrixScenario: null,
    highlightTimer: null,
    toastTimer: null,
  };

  const $ = (id) => document.getElementById(id);

  function loadBookmarks() {
    try {
      const raw = localStorage.getItem(BOOKMARK_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(arr) ? arr : []);
    } catch {
      return new Set();
    }
  }

  function saveBookmarks() {
    try {
      localStorage.setItem(BOOKMARK_KEY, JSON.stringify([...state.bookmarks]));
    } catch {
      // Ignore storage quota errors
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

  function isReadableFile(r) {
    return Boolean(r && r.type === "file" && /^files\//i.test(safeUrl(r.url)));
  }

  function formatBytes(bytes) {
    const n = Number(bytes || 0);
    if (!n) return "";
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  }

  function getFileReadKey(r) {
    const u = safeUrl(r?.url);
    const m = /^files\/([a-f0-9]{12})\./i.exec(u);
    return m ? m[1] : String(r?.id || "");
  }

  function formatNum(n) {
    return Number(n || 0).toLocaleString("en-US");
  }

  function showToast(msg) {
    const el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      el.classList.add("hidden");
    }, 2200);
  }
  window.__almanacToast = showToast;

  function triggerCopyMicro(el, labelHtml = ICONS.check) {
    if (!el) return;
    if (!el.dataset.origHtml) {
      el.dataset.origHtml = el.innerHTML;
    }
    clearTimeout(el._copyTimer);
    el.innerHTML = labelHtml;
    el.classList.add("is-copied");
    el._copyTimer = setTimeout(() => {
      el.innerHTML = el.dataset.origHtml || "";
      el.classList.remove("is-copied");
    }, 1400);
  }

  async function copyText(text, triggerEl = null, labelHtml = ICONS.check) {
    const value = String(text ?? "");
    if (!value) return;
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
        ok = true;
      }
    } catch {
      // Fallback below
    }
    if (!ok) {
      const ta = document.createElement("textarea");
      ta.value = value;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      document.body.removeChild(ta);
    }
    if (ok) {
      if (triggerEl) triggerCopyMicro(triggerEl, labelHtml);
      else showToast("已复制");
    } else {
      showToast("复制失败");
    }
  }

  function initTheme() {
    let saved = "paper";
    try {
      const v = localStorage.getItem(THEME_KEY);
      if (v === "obsidian" || v === "paper") saved = v;
    } catch {
      // ignore
    }
    applyTheme(saved, false);

    $("theme-toggle-btn")?.addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme");
      applyTheme(cur === "obsidian" ? "paper" : "obsidian", true);
    });
  }

  function applyTheme(theme, persist) {
    const t = theme === "obsidian" ? "obsidian" : "paper";
    document.documentElement.setAttribute("data-theme", t);
    const btn = $("theme-toggle-btn");
    if (btn) {
      btn.title = t === "obsidian" ? "切换浅色主题" : "切换深色主题";
    }
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, t);
      } catch {
        // ignore
      }
    }
  }

  function toggleBookmark(id) {
    if (!id) return;
    if (state.bookmarks.has(id)) {
      state.bookmarks.delete(id);
      showToast("已取消收藏");
    } else {
      state.bookmarks.add(id);
      showToast("已收藏");
    }
    saveBookmarks();
    updateSavedBadge();
    renderWorkspace();
    if (state.activeDrawerId === id) {
      syncDrawerBookmark(id);
    }
  }

  function updateSavedBadge() {
    const badge = $("saved-count-badge");
    if (badge) {
      badge.textContent = String(state.bookmarks.size);
      badge.classList.toggle("hidden", state.bookmarks.size === 0);
    }
    const navSaved = $("nav-saved-btn");
    if (navSaved) {
      const isSavedMode = state.scope === "saved" && state.view === "archive";
      navSaved.classList.toggle("active", isSavedMode);
    }
  }

  function parseIsoDateUtc(str) {
    if (typeof str !== "string") return NaN;
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str.trim());
    if (!m) return NaN;
    return Date.UTC(+m[1], +m[2] - 1, +m[3]);
  }

  function daysSince(refDate, targetDate) {
    const refMs = parseIsoDateUtc(refDate);
    const tgtMs = parseIsoDateUtc(targetDate);
    if (Number.isNaN(refMs) || Number.isNaN(tgtMs)) return Infinity;
    return Math.round((refMs - tgtMs) / 86400000);
  }

  function isEntryExpired(entry) {
    return Boolean(
      entry?.deadline &&
        /^\d{4}-\d{2}-\d{2}$/.test(entry.deadline) &&
        state.latestDate &&
        entry.deadline < state.latestDate
    );
  }

  function getRecencyBoost(entry) {
    const age = daysSince(state.latestDate, entry?.date);
    if (age <= 0) return 38;
    if (age === 1) return 28;
    if (age === 2) return 16;
    if (age === 3) return 8;
    return 0;
  }

  function getEffectiveScore(entry) {
    return (Number(entry?.priority) || 75) + (entry?.featured ? 18 : 0) + getRecencyBoost(entry);
  }

  function freshTagHtml(dateStr) {
    const age = daysSince(state.latestDate, dateStr);
    if (age <= 0) return `<span class="fresh-tag">今日</span>`;
    if (age === 1) return `<span class="fresh-tag is-recent">近期</span>`;
    return "";
  }

  function hydrateMeta() {
    const { meta, daily_series, entries } = state.data;
    if (meta?.title) {
      document.title = meta.title;
      const shortTitle = String(meta.title).split("·")[0].trim() || meta.title;
      if ($("site-title")) $("site-title").textContent = shortTitle;
    }

    const series = daily_series || [];
    let maxDate = "";
    for (const d of series) {
      if (typeof d?.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d.date) && d.date > maxDate) {
        maxDate = d.date;
      }
    }
    for (const e of entries || []) {
      if (typeof e?.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(e.date) && e.date > maxDate) {
        maxDate = e.date;
      }
    }
    state.latestDate = maxDate;

    const peakDay = series.reduce(
      (best, d, i) => (!best || d.member_messages > best.val ? { idx: i, val: d.member_messages } : best),
      null
    );
    state.selectedPulseIdx = peakDay ? peakDay.idx : Math.max(0, series.length - 1);
    updateSavedBadge();
  }

  /* ==================== SECONDARY FILTER POPOVER & SIDEBAR ==================== */
  function renderGroupRibbon() {
    const container = $("group-ribbon");
    if (!container || !state.data) return;

    const { entries, resources, groups } = state.data;
    const isVault = state.view === "vault";
    const singleGroup = (groups || []).length <= 1;
    const facetWrap = container.closest(".facet-group");
    if (facetWrap) facetWrap.classList.toggle("hidden", singleGroup);
    if (singleGroup) {
      state.group = "all";
      container.innerHTML = "";
      return;
    }

    const entryCounts = new Map();
    const resCounts = new Map();
    entries.forEach((e) => entryCounts.set(e.group, (entryCounts.get(e.group) || 0) + 1));
    resources.forEach((r) => resCounts.set(r.group, (resCounts.get(r.group) || 0) + 1));

    const items = [
      {
        id: "all",
        name: "全部",
        accent: "all",
        count: isVault ? resources.length : entries.length,
      },
      ...groups.map((g) => ({
        id: g.id,
        name: g.short || g.name,
        accent: g.accent || "pine",
        count: isVault ? resCounts.get(g.id) || 0 : entryCounts.get(g.id) || 0,
      })),
    ];

    container.innerHTML = items
      .map(
        (p) => `
      <button type="button" class="facet-item ${state.group === p.id ? "active" : ""}" data-group-id="${escHtml(p.id)}">
        <span class="facet-item-left">
          <span class="group-dot dot-${escHtml(p.accent)}"></span>
          <span>${escHtml(p.name)}</span>
        </span>
        <span class="facet-count">${p.count}</span>
      </button>
    `
      )
      .join("");

    container.querySelectorAll("[data-group-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.group = btn.dataset.groupId || "all";
        state.tags.clear();
        resetPageLimit();
        renderWorkspace();
      });
    });
  }

  function updateFilterPopoverMeta() {
    const isResView = state.view === "vault" || state.view === "files";
    const count =
      (state.group !== "all" ? 1 : 0) +
      (!isResView && state.scope !== "active" ? 1 : 0) +
      (!isResView ? state.tags.size : 0);

    const groupWrap = $("filter-trigger-group");
    const badge = $("filter-active-badge");
    const toggleBtn = $("filter-toggle-btn");
    const resetBtn = $("popover-reset-btn");
    if (groupWrap) groupWrap.classList.toggle("has-active", count > 0);
    if (badge) {
      badge.textContent = String(count);
      badge.classList.toggle("hidden", count === 0);
    }
    if (toggleBtn) toggleBtn.classList.toggle("active", count > 0);
    if (resetBtn) resetBtn.classList.toggle("hidden", count === 0);
  }

  function setFilterPopoverOpen(open) {
    const pop = $("filter-popover");
    const btn = $("filter-toggle-btn");
    if (!pop || !btn) return;
    if (open) {
      setMoreMenuOpen(false);
      setMobileCatMenuOpen(false);
      setSortMenuOpen(false);
    }
    pop.classList.toggle("hidden", !open);
    btn.setAttribute("aria-expanded", String(open));
  }

  function setMoreMenuOpen(open) {
    const menu = $("more-views-menu");
    const btn = $("more-views-btn");
    if (!menu || !btn) return;
    if (open) {
      setFilterPopoverOpen(false);
      setMobileCatMenuOpen(false);
      setSortMenuOpen(false);
    }
    menu.classList.toggle("hidden", !open);
    btn.setAttribute("aria-expanded", String(open));
  }

  function setMobileCatMenuOpen(open) {
    const menu = $("mobile-cat-menu");
    const btn = $("mobile-cat-btn");
    if (!menu || !btn) return;
    if (open) {
      setFilterPopoverOpen(false);
      setMoreMenuOpen(false);
      setSortMenuOpen(false);
    }
    menu.classList.toggle("hidden", !open);
    btn.setAttribute("aria-expanded", String(open));
  }

  function setSortMenuOpen(open) {
    const menu = $("sort-menu");
    const btn = $("sort-btn");
    if (!menu || !btn) return;
    if (open) {
      setFilterPopoverOpen(false);
      setMoreMenuOpen(false);
      setMobileCatMenuOpen(false);
    }
    menu.classList.toggle("hidden", !open);
    btn.setAttribute("aria-expanded", String(open));
  }

  function renderFacetMenuItems(items) {
    return items
      .map(
        (item) => `
      <button type="button" class="facet-item ${item.active ? "active" : ""}" data-facet-id="${escHtml(item.id)}" role="menuitem">
        <span class="facet-item-left">
          ${item.icon}
          <span>${escHtml(item.name)}</span>
        </span>
        <span class="facet-count">${item.count}</span>
      </button>
    `
      )
      .join("");
  }

  function bindFacetMenuClicks(root, mode, closeMobile) {
    if (!root) return;
    root.querySelectorAll("[data-facet-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = btn.dataset.facetId || "all";
        if (mode === "vault" || mode === true) {
          state.vaultType = chosen;
        } else if (mode === "files") {
          state.fileExt = chosen;
          if (chosen !== "model_test" && chosen !== "all") state.fileModel = "all";
        } else {
          state.category = chosen;
          state.tags.clear();
        }
        if (closeMobile) setMobileCatMenuOpen(false);
        resetPageLimit();
        renderWorkspace();
      });
    });
  }

  function syncMobileCatTrigger(items) {
    const activeItem = items.find((x) => x.active) || items[0];
    if (!activeItem) return;
    const iconEl = $("mobile-cat-icon");
    const labelEl = $("mobile-cat-label");
    if (iconEl) iconEl.innerHTML = activeItem.icon;
    if (labelEl) labelEl.textContent = activeItem.name;
  }

  function renderCategoryBar() {
    const bar = $("category-bar");
    const vBar = $("vault-type-bar");
    const fBar = $("file-ext-bar");
    const mobileMenu = $("mobile-cat-menu");
    const tagBar = $("tag-filter-bar");
    const scopeGroup = $("scope-group");
    const isVault = state.view === "vault";
    const isFiles = state.view === "files";
    const isResView = isVault || isFiles;

    if (bar) bar.classList.toggle("hidden", isResView);
    if (tagBar) tagBar.classList.toggle("hidden", isResView);
    if (scopeGroup) scopeGroup.classList.toggle("hidden", isResView);
    if (vBar) vBar.classList.toggle("hidden", !isVault);
    if (fBar) fBar.classList.toggle("hidden", !isFiles);

    if (isFiles) {
      const baseFiles = getFilteredFiles(false, false);
      const counts = new Map();
      baseFiles.forEach((r) => {
        const fc = r.file_category || (r.file_ext === "html" ? "model_test" : "paper_report");
        counts.set(fc, (counts.get(fc) || 0) + 1);
      });
      const items = FILE_CAT_FILTERS.map((ft) => ({
        id: ft.id,
        name: ft.name,
        icon: ft.icon,
        count: ft.id === "all" ? baseFiles.length : counts.get(ft.id) || 0,
        active: state.fileExt === ft.id,
      }));
      const html = renderFacetMenuItems(items);
      if (fBar) {
        fBar.innerHTML = html;
        bindFacetMenuClicks(fBar, "files", false);
      }
      if (mobileMenu) {
        mobileMenu.innerHTML = html;
        bindFacetMenuClicks(mobileMenu, "files", true);
      }
      syncMobileCatTrigger(items);
      return;
    }

    if (isVault) {
      const baseRes = getFilteredResources(false);
      const counts = new Map();
      baseRes.forEach((r) => counts.set(r.type, (counts.get(r.type) || 0) + 1));

      const items = VAULT_TYPES.map((vt) => ({
        id: vt.id,
        name: vt.name,
        icon: VAULT_ICONS[vt.id] || VAULT_ICONS.all,
        count: vt.id === "all" ? baseRes.length : counts.get(vt.id) || 0,
        active: state.vaultType === vt.id,
      }));
      const html = renderFacetMenuItems(items);
      if (vBar) {
        vBar.innerHTML = html;
        bindFacetMenuClicks(vBar, "vault", false);
      }
      if (mobileMenu) {
        mobileMenu.innerHTML = html;
        bindFacetMenuClicks(mobileMenu, "vault", true);
      }
      syncMobileCatTrigger(items);
      return;
    }

    const baseEntries = getEntriesByBase(false);
    const catCounts = new Map();
    baseEntries.forEach((e) => catCounts.set(e.category, (catCounts.get(e.category) || 0) + 1));

    const items = (state.data?.categories || []).map((c) => ({
      id: c.id,
      name: c.name,
      icon: CAT_ICONS[c.id] || CAT_ICONS.all,
      count: c.id === "all" ? baseEntries.length : catCounts.get(c.id) || 0,
      active: state.category === c.id,
    }));
    const html = renderFacetMenuItems(items);
    if (bar) {
      bar.innerHTML = html;
      bindFacetMenuClicks(bar, false, false);
    }
    if (mobileMenu) {
      mobileMenu.innerHTML = html;
      bindFacetMenuClicks(mobileMenu, false, true);
    }
    syncMobileCatTrigger(items);

    const entriesForTags =
      state.category === "all"
        ? baseEntries
        : baseEntries.filter((e) => e.category === state.category);
    const tagFreq = new Map();
    entriesForTags.forEach((e) => {
      (e.tags || []).forEach((t) => {
        tagFreq.set(t, (tagFreq.get(t) || 0) + 1);
      });
    });

    const topTags = [...tagFreq.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 12);

    for (const st of [...state.tags].reverse()) {
      if (!topTags.some(([t]) => t === st)) {
        topTags.unshift([st, tagFreq.get(st) || 0]);
      }
    }

    const tagsWrap = $("tag-pills");
    if (tagsWrap) {
      tagsWrap.innerHTML = topTags
        .map(([t, cnt]) => {
          const active = state.tags.has(t);
          return `<button type="button" class="tag-pill ${active ? "active" : ""}" data-tag="${escHtml(t)}" aria-pressed="${active}">#${escHtml(t)} <span class="tag-count">${cnt}</span></button>`;
        })
        .join("");

      tagsWrap.querySelectorAll("[data-tag]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const chosen = btn.dataset.tag;
          if (!chosen) return;
          if (state.tags.has(chosen)) state.tags.delete(chosen);
          else state.tags.add(chosen);
          resetPageLimit();
          renderWorkspace();
        });
      });
    }
  }

  /* ==================== FILTERING & SORTING ==================== */
  function getEntriesByBase(includeCatAndTag = true) {
    return (state.data?.entries || []).filter((e) => {
      if (state.group !== "all" && e.group !== state.group) return false;
      if (state.scope === "active" && (!e.active || isEntryExpired(e))) return false;
      if (state.scope === "saved" && !state.bookmarks.has(e.id)) return false;
      if (includeCatAndTag) {
        if (state.category !== "all" && e.category !== state.category) return false;
        if (state.tags.size > 0 && !(e.tags || []).some((t) => state.tags.has(t))) return false;
      }
      return true;
    });
  }

  function sortEntries(list) {
    const arr = [...list];
    if (state.sort === "newest") {
      arr.sort((a, b) => (b.date || "").localeCompare(a.date || "") || (b.priority || 0) - (a.priority || 0));
    } else if (state.sort === "oldest") {
      arr.sort((a, b) => (a.date || "").localeCompare(b.date || "") || (b.priority || 0) - (a.priority || 0));
    } else {
      arr.sort((a, b) => {
        const scoreDiff = getEffectiveScore(b) - getEffectiveScore(a);
        if (scoreDiff !== 0) return scoreDiff;
        const dateDiff = (b.date || "").localeCompare(a.date || "");
        if (dateDiff !== 0) return dateDiff;
        return (b.priority || 0) - (a.priority || 0);
      });
    }
    return arr;
  }

  function getFilteredResources(includeType = true) {
    const arr = (state.data?.resources || []).filter((r) => {
      if (state.group !== "all" && r.group !== state.group) return false;
      if (includeType && state.vaultType !== "all" && r.type !== state.vaultType) return false;
      return true;
    });

    if (state.sort === "oldest") {
      arr.sort((a, b) => (a.date || "").localeCompare(b.date || ""));
    } else {
      arr.sort((a, b) => (b.date || "").localeCompare(a.date || "") || (a.title || "").localeCompare(b.title || ""));
    }
    return arr;
  }

  function getFilteredFiles(includeCat = true, includeModel = true) {
    const arr = (state.data?.resources || []).filter((r) => {
      if (!isReadableFile(r)) return false;
      if (state.group !== "all" && r.group !== state.group) return false;
      const fc = r.file_category || (r.file_ext === "html" ? "model_test" : "paper_report");
      if (includeCat && state.fileExt !== "all" && fc !== state.fileExt) return false;
      if (includeModel && state.fileModel !== "all" && (r.tested_model || "") !== state.fileModel) return false;
      return true;
    });

    if (state.sort === "oldest") {
      arr.sort((a, b) => (a.date || "").localeCompare(b.date || ""));
    } else {
      arr.sort((a, b) => (b.date || "").localeCompare(a.date || "") || (a.title || "").localeCompare(b.title || ""));
    }
    return arr;
  }

  function getFilteredMatrixRows() {
    return state.data?.tool_matrix || [];
  }

  function resetPageLimit() {
    if (state.view === "vault" || state.view === "files") state.limit = VAULT_PAGE_SIZE;
    else if (state.layout === "almanac") state.limit = ALMANAC_PAGE_SIZE;
    else state.limit = GALLERY_PAGE_SIZE;
  }

  /* ==================== HELPERS FOR CLEAN INLINE UI ==================== */
  function groupInlineHtml(groupId) {
    const grp = state.groupMap.get(groupId);
    const accent = grp?.accent || "pine";
    const label = grp?.short || groupId;
    return `<span class="group-inline"><span class="group-dot dot-${escHtml(accent)}"></span><span>${escHtml(label)}</span></span>`;
  }

  function statusInlineHtml(text, type) {
    const t = ["danger", "warning", "success", "info", "muted"].includes(type) ? type : "info";
    const icon = t === "danger" ? ICONS.alert : `<span class="status-dot"></span>`;
    return `<span class="status-inline status-${t}">${icon}<span>${escHtml(text || "有效")}</span></span>`;
  }

  /* ==================== WORKSPACE RENDERING ==================== */
  function syncViewAndScopeUI() {
    document.querySelectorAll("[data-view]").forEach((el) => {
      const active = el.dataset.view === state.view;
      el.classList.toggle("active", active);
      if (el.hasAttribute("aria-selected")) {
        el.setAttribute("aria-selected", String(active));
      }
    });

    document.querySelectorAll("[data-layout]").forEach((btn) => {
      const active = btn.dataset.layout === state.layout;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    const inMore = state.view === "matrix" || state.view === "pulse";
    const isSecondaryView = inMore || state.view === "daily" || state.view === "qa";
    const moreBtn = $("more-views-btn");
    const moreLbl = $("more-views-label");
    if (moreBtn) moreBtn.classList.toggle("active", inMore);
    if (moreLbl) {
      moreLbl.textContent =
        state.view === "pulse" ? "活跃趋势" : state.view === "matrix" ? "选型矩阵" : "更多";
    }

    if (state.view !== "daily" && location.hash.startsWith("#daily")) {
      history.replaceState(null, "", location.pathname + location.search);
    }
    if (state.view !== "qa" && location.hash.startsWith("#qa")) {
      history.replaceState(null, "", location.pathname + location.search);
    }
    const shell = $("app-shell");
    if (shell) shell.classList.toggle("is-fullwidth", isSecondaryView);

    const workspaceTop = $("workspace-top");
    if (workspaceTop) workspaceTop.classList.toggle("hidden", isSecondaryView);

    const layoutSwitch = $("layout-switcher");
    if (layoutSwitch) layoutSwitch.classList.toggle("hidden", state.view !== "archive");

    const singleGroup = (state.data?.groups || []).length <= 1;
    const isResView = state.view === "vault" || state.view === "files";
    const hideFilter = isSecondaryView || (isResView && singleGroup);
    const filterWrap = $("filter-popover-wrap");
    if (filterWrap) filterWrap.classList.toggle("hidden", hideFilter);
    if (hideFilter) {
      setFilterPopoverOpen(false);
    }
    if (isSecondaryView) {
      setMobileCatMenuOpen(false);
      setSortMenuOpen(false);
    }

    const sortWrap = $("sort-menu-wrap");
    if (sortWrap) sortWrap.classList.toggle("hidden", isSecondaryView);
    const sortLabels = { priority: "默认", newest: "最新", oldest: "最早" };
    if ($("sort-label")) $("sort-label").textContent = sortLabels[state.sort] || "默认";
    document.querySelectorAll("[data-sort]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.sort === state.sort);
    });

    document.querySelectorAll(".scope-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.scope === state.scope);
    });

    updateFilterPopoverMeta();
    updateSavedBadge();
  }

  function renderFreshnessPill() {
    const pill = $("freshness-pill");
    if (!pill) return;

    if (state.view !== "archive" || !state.latestDate) {
      pill.classList.add("hidden");
      return;
    }

    const activeEntries = (state.data?.entries || []).filter((e) => e.active && !isEntryExpired(e));
    let todayCount = 0;
    let recentCount = 0;
    for (const e of activeEntries) {
      const age = daysSince(state.latestDate, e.date);
      if (age <= 0) todayCount += 1;
      if (age <= 2) recentCount += 1;
    }

    const mmdd = state.latestDate.slice(5);
    const suffix =
      todayCount > 0
        ? `<span class="freshness-sep">·</span><span>今日 +${todayCount}</span>`
        : recentCount > 0
          ? `<span class="freshness-sep">·</span><span>近 3 日 +${recentCount}</span>`
          : "";

    pill.innerHTML = `<span class="freshness-dot" aria-hidden="true"></span><span>更新至 ${escHtml(mmdd)}</span>${suffix}`;
    pill.classList.toggle("active", state.sort === "newest");
    pill.setAttribute("aria-pressed", String(state.sort === "newest"));
    pill.classList.remove("hidden");
  }

  function renderWorkspace() {
    if (!state.data) return;
    syncViewAndScopeUI();
    renderFreshnessPill();

    const feed = $("archive-feed");
    const emptyEl = $("empty-state");
    const loadWrap = $("load-more-wrap");
    const loadBtn = $("load-more-btn");
    if (!feed) return;

    if (state.view === "daily") {
      emptyEl?.classList.add("hidden");
      loadWrap?.classList.add("hidden");
      renderDaily(feed);
      return;
    }

    if (state.view === "qa") {
      emptyEl?.classList.add("hidden");
      loadWrap?.classList.add("hidden");
      window.AlmanacQA?.render(feed, state.qaPostRef || "");
      return;
    }

    if (state.view === "pulse") {
      if (emptyEl) emptyEl.classList.add("hidden");
      if (loadWrap) loadWrap.classList.add("hidden");
      renderPulseView(feed);
      return;
    }

    if (state.view === "matrix") {
      const rows = getFilteredMatrixRows();
      if (loadWrap) loadWrap.classList.add("hidden");

      if (!rows.length) {
        feed.innerHTML = "";
        if (emptyEl) emptyEl.classList.remove("hidden");
        return;
      }

      if (emptyEl) emptyEl.classList.add("hidden");
      renderMatrixView(feed, rows);
      return;
    }

    renderGroupRibbon();
    renderCategoryBar();

    if (state.view === "vault" || state.view === "files") {
      const list = state.view === "files" ? getFilteredFiles(true) : getFilteredResources(true);

      if (!list.length) {
        feed.innerHTML = "";
        if (emptyEl) emptyEl.classList.remove("hidden");
        if (loadWrap) loadWrap.classList.add("hidden");
        return;
      }

      if (emptyEl) emptyEl.classList.add("hidden");
      const visible = list.slice(0, state.limit);
      renderVaultView(feed, visible, list);

      if (loadWrap && loadBtn) {
        const remaining = list.length - visible.length;
        loadWrap.classList.toggle("hidden", remaining <= 0);
        if (remaining > 0) {
          loadBtn.textContent = `加载更多（+${remaining}）`;
        }
      }
      return;
    }

    let entries = sortEntries(getEntriesByBase(true));
    if (state.layout === "chronicle" && state.sort === "priority") {
      entries = [...entries].sort((a, b) => (b.date || "").localeCompare(a.date || "") || (b.priority || 0) - (a.priority || 0));
    }

    state.drawerOrder = entries.map((e) => e.id);

    if (!entries.length) {
      feed.innerHTML = "";
      if (emptyEl) emptyEl.classList.remove("hidden");
      if (loadWrap) loadWrap.classList.add("hidden");
      return;
    }

    if (emptyEl) emptyEl.classList.add("hidden");

    const visible = state.layout === "chronicle" ? entries : entries.slice(0, state.limit);
    if (state.layout === "almanac") {
      renderAlmanacView(feed, visible);
    } else if (state.layout === "chronicle") {
      renderChronicleView(feed, visible);
    } else {
      renderGalleryView(feed, visible);
    }

    if (loadWrap && loadBtn) {
      const remaining = state.layout === "chronicle" ? 0 : entries.length - visible.length;
      loadWrap.classList.toggle("hidden", remaining <= 0);
      if (remaining > 0) {
        loadBtn.textContent = `加载更多（+${remaining}）`;
      }
    }
  }

  function renderGalleryView(container, list) {
    container.innerHTML = `<div class="cards-grid">${list
      .map((e) => {
        const isSaved = state.bookmarks.has(e.id);
        const catName = state.catMap.get(e.category)?.name || e.category;
        const linksHtml = (e.links || [])
          .slice(0, 2)
          .map((lnk) => {
            const href = safeUrl(lnk.url);
            if (!href) return "";
            return `<a class="inline-ext-link" href="${escHtml(href)}" target="_blank" rel="noopener noreferrer" title="${escHtml(lnk.label || "打开")}">${escHtml(lnk.label || "链接")}${ICONS.arrowUpRight}</a>`;
          })
          .join("");
        const displayTags = [...new Set([catName, ...(e.tags || [])].filter(Boolean))].slice(0, 5);
        const tagsHtml = displayTags
          .map((t) => `<span class="mini-tag">#${escHtml(t)}</span>`)
          .join("");

        return `
          <article class="dossier-card ${e.active ? "" : "is-archived"}" data-open-entry="${escHtml(e.id)}" tabindex="0">
            <div class="card-body">
              <div class="card-header">
                <div class="card-id-wrap">
                  ${groupInlineHtml(e.group)}
                </div>
                <div class="card-header-right">
                  ${statusInlineHtml(e.status, e.status_type)}
                  <button type="button" class="icon-btn ${isSaved ? "saved" : ""}" data-bookmark-id="${escHtml(e.id)}" title="${isSaved ? "取消收藏" : "收藏"}" aria-label="收藏">
                    ${ICONS.bookmark}
                  </button>
                </div>
              </div>

              <h3 class="dossier-title">${escHtml(e.title)}</h3>
              <p class="dossier-summary">${escHtml(e.summary)}</p>
            </div>

            <div class="card-tags">${tagsHtml}</div>

            <div class="card-actions">
              <div class="card-action-icons">${linksHtml}</div>
              <span class="card-date-wrap">${freshTagHtml(e.date)}<span class="card-date">${escHtml(e.date || "")}</span></span>
            </div>
          </article>
        `;
      })
      .join("")}</div>`;

    bindFeedCardEvents(container);
  }

  function renderAlmanacView(container, list) {
    container.innerHTML = `
      <div class="table-wrap">
        <table class="clean-table almanac-table">
          <thead>
            <tr>
              <th>来源 / 分类</th>
              <th>标题与摘要</th>
              <th>状态</th>
              <th>日期</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            ${list
              .map((e) => {
                const isSaved = state.bookmarks.has(e.id);
                const catName = state.catMap.get(e.category)?.name || e.category;
                return `
                  <tr class="almanac-row" data-open-entry="${escHtml(e.id)}">
                    <td>
                      <div class="almanac-source">
                        ${groupInlineHtml(e.group)}
                        <span class="almanac-cat">${escHtml(catName)}</span>
                      </div>
                    </td>
                    <td>
                      <span class="almanac-title">${escHtml(e.title)}</span>
                      <span class="almanac-sub">${escHtml(e.summary)}</span>
                    </td>
                    <td>${statusInlineHtml(e.status || "参考", e.status_type)}</td>
                    <td><span class="card-date-wrap">${freshTagHtml(e.date)}<span class="mono almanac-date">${escHtml(e.date || "")}</span></span></td>
                    <td>
                      <div class="almanac-actions">
                        <button type="button" class="icon-btn ${isSaved ? "saved" : ""}" data-bookmark-id="${escHtml(e.id)}" title="收藏" aria-label="收藏">
                          ${ICONS.bookmark}
                        </button>
                        <button type="button" class="icon-btn" data-open-entry="${escHtml(e.id)}" title="打开" aria-label="打开">
                          ${ICONS.arrowRight}
                        </button>
                      </div>
                    </td>
                  </tr>
                `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    `;

    bindFeedCardEvents(container);
  }

  function renderVaultView(container, list, fullList = list) {
    const readablePool = fullList.filter(isReadableFile);
    const byId = new Map(list.map((r) => [r.id, r]));

    let ribbonHtml = "";
    if (state.view === "files" && (state.fileExt === "model_test" || state.fileExt === "all")) {
      const modelPool = getFilteredFiles(true, false).filter((r) => r.tested_model);
      if (modelPool.length) {
        const mCounts = new Map();
        modelPool.forEach((r) => {
          const m = r.tested_model;
          mCounts.set(m, (mCounts.get(m) || 0) + 1);
        });
        const sortedModels = [...mCounts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
        const totalTested = modelPool.length;
        ribbonHtml = `
          <div class="model-filter-ribbon" id="file-model-ribbon" role="group" aria-label="按测试模型筛选">
            <button type="button" class="tag-pill ${state.fileModel === "all" ? "active" : ""}" data-file-model="all">
              <span>${state.fileExt === "model_test" ? "全部测试模型" : "全部"}</span>
              <span class="tag-count">${state.fileExt === "model_test" ? totalTested : getFilteredFiles(true, false).length}</span>
            </button>
            ${sortedModels
              .map(
                ([m, cnt]) => `
              <button type="button" class="tag-pill ${state.fileModel === m ? "active" : ""}" data-file-model="${escHtml(m)}">
                ${modelBrandIconHtml(m)}<span>${escHtml(m)}</span>
                <span class="tag-count">${cnt}</span>
              </button>
            `
              )
              .join("")}
          </div>
        `;
      }
    }

    container.innerHTML = `${ribbonHtml}<div class="vault-grid">${list
      .map((r) => {
        const readable = isReadableFile(r);
        const vm = VAULT_META[r.type] || { label: r.type, status: "muted" };
        const icon = VAULT_ICONS[r.type] || VAULT_ICONS.file;
        const href = safeUrl(r.url);
        const ext = (r.file_ext || "").toLowerCase();
        const metaStats = [];
        if (r.pages) metaStats.push(`${r.pages} 页`);
        const szStr = formatBytes(r.file_size);
        if (szStr) metaStats.push(szStr);

        let leftBadgeHtml = `<span class="vault-type-badge status-${vm.status}" title="${escHtml(vm.label)}" aria-label="${escHtml(vm.label)}">${icon}</span>`;
        if (readable && ext) {
          const vendor = r.tested_model ? getModelVendor(r.tested_model) : "";
          leftBadgeHtml = `<span class="file-ext-chip mono" data-ext="${escHtml(ext)}">${escHtml(ext.toUpperCase())}</span>${
            r.tested_model
              ? `<span class="file-model-chip" data-vendor="${escHtml(vendor)}" title="测试模型">${modelBrandIconHtml(r.tested_model)}<span>${escHtml(r.tested_model)}</span></span>`
              : ""
          }${metaStats.length ? `<span class="file-meta-pill mono">${escHtml(metaStats.join(" · "))}</span>` : ""}`;
        }

        const noteOrExcerpt = r.test_note || r.excerpt;

        const copyVal = readable
          ? `${window.location.origin}${window.location.pathname}#read=${encodeURIComponent(getFileReadKey(r))}`
          : href || r.title;

        const footerLeft = readable
          ? `<button type="button" class="vault-read-btn" data-read-id="${escHtml(r.id)}">
              <span>${ext === "html" ? "交互运行" : "在线阅读"}</span>
              ${ICONS.arrowRight}
            </button>`
          : href
            ? `<a class="inline-ext-link" href="${escHtml(href)}" target="_blank" rel="noopener noreferrer" title="打开链接">${escHtml(r.host || "打开")}${ICONS.arrowUpRight}</a>`
            : `<span class="vault-host-plain">${escHtml(r.host || "群文件")}</span>`;

        const footerActions = readable
          ? `<div class="vault-actions-row">
              <a class="icon-btn" href="${escHtml(href)}" download="${escHtml(r.filename || r.title)}" title="下载原文件" aria-label="下载文件" onclick="event.stopPropagation()">
                <svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.65"><path d="M10 3.5V12.5M6.6 9.3L10 12.8L13.4 9.3M4.5 15.8H15.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </a>
              <button type="button" class="icon-btn" data-copy-raw="${escHtml(copyVal)}" title="复制阅读直链" aria-label="复制阅读直链">
                ${ICONS.copy}
              </button>
            </div>`
          : `<button type="button" class="icon-btn" data-copy-raw="${escHtml(copyVal)}" title="${href ? "复制链接" : "复制名称"}" aria-label="复制">
              ${ICONS.copy}
            </button>`;

        return `
          <article class="vault-card ${readable ? "is-readable" : ""}" ${readable ? `data-read-card="${escHtml(r.id)}" tabindex="0"` : ""}>
            <div class="vault-body">
              <div class="vault-top">
                <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
                  ${leftBadgeHtml}
                </div>
                <span class="card-date">${escHtml(r.date || "")}</span>
              </div>
              <h3 class="vault-title">${escHtml(r.title)}</h3>
              ${readable && noteOrExcerpt ? `<p class="vault-excerpt">${escHtml(noteOrExcerpt)}</p>` : ""}
            </div>

            <div class="vault-footer">
              ${footerLeft}
              ${footerActions}
            </div>
          </article>
        `;
      })
      .join("")}</div>`;

    container.querySelectorAll("[data-file-model]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.fileModel = btn.dataset.fileModel || "all";
        resetPageLimit();
        renderWorkspace();
      });
    });

    container.querySelectorAll("[data-copy-raw]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        copyText(btn.dataset.copyRaw || "", btn);
      });
    });

    const openFile = (id) => {
      const target = byId.get(id);
      if (target && window.AlmanacReader) {
        window.AlmanacReader.open(target, readablePool);
      }
    };

    container.querySelectorAll("[data-read-id]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        openFile(btn.dataset.readId);
      });
    });

    container.querySelectorAll("[data-read-card]").forEach((card) => {
      card.addEventListener("click", (ev) => {
        if (ev.target.closest("a, button")) return;
        openFile(card.dataset.readCard);
      });
      card.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          openFile(card.dataset.readCard);
        }
      });
    });
  }

  function renderChronicleView(container, list) {
    container.innerHTML = `<div class="timeline-list">${list
      .map((e) => {
        const catName = state.catMap.get(e.category)?.name || e.category;
        const bullets = (e.details || [])
          .slice(0, 3)
          .map((d) => `<li>${escHtml(d)}</li>`)
          .join("");
        return `
          <article class="timeline-item" data-open-entry="${escHtml(e.id)}" tabindex="0">
            <span class="timeline-node" aria-hidden="true"></span>
            <div class="timeline-head">
              <div class="card-id-wrap">
                <span class="card-date" style="font-weight:500;color:var(--text);">${escHtml(e.date || "")}</span>
                ${groupInlineHtml(e.group)}
                <span>${escHtml(catName)}</span>
              </div>
              ${statusInlineHtml(e.status || "归档", e.status_type)}
            </div>
            <h3>${escHtml(e.title)}</h3>
            <p style="margin:0;color:var(--text-muted);font-size:13.5px;">${escHtml(e.summary)}</p>
            ${bullets ? `<ul class="timeline-bullets">${bullets}</ul>` : ""}
          </article>
        `;
      })
      .join("")}</div>`;

    bindFeedCardEvents(container);
  }

  function renderMatrixView(container, rows) {
    container.innerHTML = `
      <div class="table-wrap">
        <table class="clean-table matrix-table">
          <thead>
            <tr>
              <th>场景</th>
              <th>首选方案</th>
              <th>备选方案</th>
              <th>避坑提示</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map((r) => {
                const isHit = Boolean(state.highlightMatrixScenario && r.scenario === state.highlightMatrixScenario);
                return `
              <tr${isHit ? ' data-highlight="true"' : ""}>
                <td>${escHtml(r.scenario)}</td>
                <td data-label="首选"><strong>${escHtml(r.recommend)}</strong></td>
                <td data-label="备选">${escHtml(r.alternative)}</td>
                <td data-label="避坑">${escHtml(r.caveat)}</td>
              </tr>
            `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    `;

    const hitRow = container.querySelector('tr[data-highlight="true"]');
    if (hitRow) {
      requestAnimationFrame(() => {
        hitRow.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }
  }

  /* ==================== PULSE CHART VIEW ==================== */
  function renderPulseView(container) {
    const series = state.data?.daily_series || [];
    if (!series.length) {
      container.innerHTML = `<div class="empty-state"><p>暂无活跃趋势数据</p></div>`;
      return;
    }

    const peakDay = series.reduce(
      (best, d) => (!best || d.member_messages > best.member_messages ? d : best),
      null
    );
    const axisDates = [
      series[0]?.date?.slice(5) || "",
      series[Math.floor(series.length * 0.25)]?.date?.slice(5) || "",
      series[Math.floor(series.length * 0.5)]?.date?.slice(5) || "",
      series[Math.floor(series.length * 0.75)]?.date?.slice(5) || "",
      series[series.length - 1]?.date?.slice(5) || "",
    ];
    const milestones = series
      .map((d, i) => ({ d, i }))
      .filter((x) => x.d.milestone || x.d.is_peak)
      .reverse();

    container.innerHTML = `
      <div class="pulse-view">
        <div class="pulse-main-col">
          <div class="pulse-panel">
            <div class="pulse-head">
              <h2>${series.length} 日活跃曲线</h2>
              ${peakDay ? `<span class="mono pulse-peak-tag">峰值 ${formatNum(peakDay.member_messages)}</span>` : ""}
            </div>

            <div>
              <svg id="pulse-svg" viewBox="0 0 560 176" preserveAspectRatio="none" role="img" aria-label="每日消息趋势"></svg>
              <div class="pulse-axis mono">
                ${axisDates.map((d) => `<span>${escHtml(d)}</span>`).join("")}
              </div>
            </div>

            <div class="pulse-readout">
              <div class="readout-top">
                <span class="mono readout-date" id="readout-date">--</span>
                <div class="readout-nums mono">
                  <span id="readout-msgs">--</span>
                  <span id="readout-active">--</span>
                </div>
              </div>
              <p class="readout-milestone" id="readout-milestone"></p>
            </div>
          </div>

          <div class="hourly-panel" id="hourly-panel">
            <div class="hourly-head">
              <div class="hourly-head-left">
                <h3>00:00–24:00 时段分布</h3>
                <span class="mono hourly-date-tag" id="hourly-date-tag">--</span>
              </div>
              <span class="mono hourly-readout-tag" id="hourly-readout-tag">--</span>
            </div>

            <div class="hourly-chart-wrap" id="hourly-chart-wrap">
              <svg id="hourly-svg" viewBox="0 0 560 144" preserveAspectRatio="none" role="img" aria-label="当日 0 点到 24 点群消息分布"></svg>
              <div class="pulse-axis hourly-axis mono">
                <span>00:00</span>
                <span>04:00</span>
                <span>08:00</span>
                <span>12:00</span>
                <span>16:00</span>
                <span>20:00</span>
                <span>24:00</span>
              </div>
            </div>

            <div class="hourly-periods" id="hourly-periods"></div>
          </div>
        </div>

        <aside class="milestone-panel">
          <div class="milestone-panel-title">关键节点 (${milestones.length})</div>
          ${milestones
            .map(
              ({ d, i }) => `
            <button type="button" class="milestone-item ${state.selectedPulseIdx === i ? "active" : ""}" data-ms-idx="${i}">
              <div class="milestone-item-top">
                <span>${escHtml(d.date)}</span>
                <span>${formatNum(d.member_messages)} 条</span>
              </div>
              <div class="milestone-item-text">${escHtml(d.milestone || "活跃峰值")}</div>
            </button>
          `
            )
            .join("")}
        </aside>
      </div>
    `;

    drawPulseSvg();

    container.querySelectorAll("[data-ms-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectPulseDay(Number(btn.dataset.msIdx));
      });
    });
  }

  function drawPulseSvg() {
    const svg = $("pulse-svg");
    const series = state.data?.daily_series || [];
    if (!svg || !series.length) return;

    const W_VIEW = 560;
    const H_VIEW = 176;
    const padL = 8;
    const padR = 8;
    const padT = 16;
    const padB = 14;
    const chartW = W_VIEW - padL - padR;
    const chartH = H_VIEW - padT - padB;
    const baseY = padT + chartH;

    const n = series.length;
    const maxVal = Math.max(...series.map((d) => d.member_messages), 1);
    const step = chartW / n;
    const barW = Math.max(4, step * 0.56);

    const pts = series.map((d, i) => {
      const x = padL + (i + 0.5) * step;
      const ratio = d.member_messages / maxVal;
      const y = baseY - ratio * (chartH - 6);
      return { x, y, d, i };
    });
    state.pulsePts = pts;

    function buildSmoothPath(points) {
      if (points.length === 1) return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
      let path = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
      for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[Math.max(0, i - 1)];
        const p1 = points[i];
        const p2 = points[i + 1];
        const p3 = points[Math.min(points.length - 1, i + 2)];
        const tension = 0.16;
        const cp1x = p1.x + (p2.x - p0.x) * tension;
        const cp1y = Math.min(baseY, Math.max(padT, p1.y + (p2.y - p0.y) * tension));
        const cp2x = p2.x - (p3.x - p1.x) * tension;
        const cp2y = Math.min(baseY, Math.max(padT, p2.y - (p3.y - p1.y) * tension));
        path += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
      }
      return path;
    }

    const linePath = buildSmoothPath(pts);
    const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${baseY} L ${pts[0].x.toFixed(1)} ${baseY} Z`;

    const gridYs = [0.25, 0.5, 0.75, 1].map((r) => (baseY - r * (chartH - 6)).toFixed(1));
    const gridHtml = gridYs
      .map(
        (gy) =>
          `<line x1="${padL}" y1="${gy}" x2="${W_VIEW - padR}" y2="${gy}" stroke="var(--border)" stroke-width="0.9" stroke-dasharray="3 3" />`
      )
      .join("");

    const barsHtml = pts
      .map((p) => {
        const h = Math.max(2, baseY - p.y);
        const isPeak = Boolean(p.d.is_peak);
        const fill = isPeak ? "var(--accent-seal)" : "var(--accent-pine)";
        const opacity = isPeak ? "0.42" : "0.22";
        return `<rect class="pulse-bar" data-pulse-idx="${p.i}" x="${(p.x - barW / 2).toFixed(1)}" y="${p.y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${fill}" fill-opacity="${opacity}" />`;
      })
      .join("");

    const pinsHtml = pts
      .filter((p) => p.d.is_peak || p.d.milestone)
      .map((p) => {
        const color = p.d.is_peak ? "var(--accent-seal)" : "var(--accent-amber)";
        return `<rect x="${(p.x - 3).toFixed(1)}" y="${(p.y - 3).toFixed(1)}" width="6" height="6" rx="1" transform="rotate(45 ${p.x.toFixed(1)} ${p.y.toFixed(1)})" fill="${color}" stroke="var(--surface)" stroke-width="1.2" pointer-events="none" />`;
      })
      .join("");

    const hitHtml = pts
      .map((p) => {
        const hx = padL + p.i * step;
        return `<rect class="pulse-hit" data-hit-idx="${p.i}" x="${hx.toFixed(1)}" y="0" width="${step.toFixed(1)}" height="${H_VIEW}" fill="transparent" tabindex="0" role="button" aria-label="${escHtml(p.d.date)} ${p.d.member_messages}条" />`;
      })
      .join("");

    const initPt = pts[state.selectedPulseIdx] || pts[0];

    svg.innerHTML = `
      <defs>
        <linearGradient id="pulseAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--accent-pine)" stop-opacity="0.24" />
          <stop offset="100%" stop-color="var(--accent-pine)" stop-opacity="0.01" />
        </linearGradient>
      </defs>
      ${gridHtml}
      <line x1="${padL}" y1="${baseY}" x2="${W_VIEW - padR}" y2="${baseY}" stroke="var(--border)" stroke-width="1" />
      <path d="${areaPath}" fill="url(#pulseAreaGrad)" pointer-events="none" />
      ${barsHtml}
      <path d="${linePath}" fill="none" stroke="var(--accent-pine)" stroke-width="1.8" stroke-linejoin="round" pointer-events="none" />
      ${pinsHtml}
      <line id="pulse-crosshair" x1="${initPt.x.toFixed(1)}" y1="${padT - 6}" x2="${initPt.x.toFixed(1)}" y2="${baseY}" stroke="var(--accent-seal)" stroke-width="1.1" stroke-dasharray="3 2" pointer-events="none" />
      <circle id="pulse-active-halo" cx="${initPt.x.toFixed(1)}" cy="${initPt.y.toFixed(1)}" r="7" fill="var(--accent-seal)" fill-opacity="0.22" pointer-events="none" />
      <circle id="pulse-active-dot" cx="${initPt.x.toFixed(1)}" cy="${initPt.y.toFixed(1)}" r="3.8" fill="var(--accent-seal)" stroke="var(--surface)" stroke-width="1.5" pointer-events="none" />
      ${hitHtml}
    `;

    svg.querySelectorAll(".pulse-hit").forEach((el) => {
      const idx = Number(el.dataset.hitIdx);
      el.addEventListener("mouseenter", () => selectPulseDay(idx));
      el.addEventListener("focus", () => selectPulseDay(idx));
      el.addEventListener("click", () => selectPulseDay(idx));
    });

    selectPulseDay(state.selectedPulseIdx);
  }

  function selectPulseDay(idx) {
    const series = state.data?.daily_series || [];
    if (!series[idx]) return;
    state.selectedPulseIdx = idx;
    const item = series[idx];

    if ($("readout-date")) $("readout-date").textContent = item.date;
    if ($("readout-msgs")) $("readout-msgs").textContent = `${formatNum(item.member_messages)} 条消息`;
    if ($("readout-active")) $("readout-active").textContent = `${item.active_accounts} 人活跃`;

    const msEl = $("readout-milestone");
    if (msEl) {
      msEl.textContent = item.milestone || "";
      msEl.classList.toggle("hidden", !item.milestone);
    }

    const pt = state.pulsePts[idx];
    if (pt) {
      const line = $("pulse-crosshair");
      const halo = $("pulse-active-halo");
      const dot = $("pulse-active-dot");
      if (line) {
        line.setAttribute("x1", pt.x.toFixed(1));
        line.setAttribute("x2", pt.x.toFixed(1));
      }
      if (halo) {
        halo.setAttribute("cx", pt.x.toFixed(1));
        halo.setAttribute("cy", pt.y.toFixed(1));
      }
      if (dot) {
        dot.setAttribute("cx", pt.x.toFixed(1));
        dot.setAttribute("cy", pt.y.toFixed(1));
      }
    }

    const svg = $("pulse-svg");
    if (svg) {
      svg.querySelectorAll(".pulse-bar").forEach((bar) => {
        const bIdx = Number(bar.dataset.pulseIdx);
        const isPeak = Boolean(series[bIdx]?.is_peak);
        if (bIdx === idx) {
          bar.setAttribute("fill", "var(--accent-seal)");
          bar.setAttribute("fill-opacity", "0.86");
        } else {
          bar.setAttribute("fill", isPeak ? "var(--accent-seal)" : "var(--accent-pine)");
          bar.setAttribute("fill-opacity", isPeak ? "0.42" : "0.22");
        }
      });
    }

    document.querySelectorAll("[data-ms-idx]").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.msIdx) === idx);
    });

    renderHourlyChart(item);
  }

  function renderHourlyChart(item) {
    const svg = $("hourly-svg");
    const dateTag = $("hourly-date-tag");
    const readoutTag = $("hourly-readout-tag");
    const periodsEl = $("hourly-periods");
    if (!svg || !item) return;

    if (dateTag) dateTag.textContent = item.date || "--";

    const rawHourly = Array.isArray(item.hourly) && item.hourly.length === 24 ? item.hourly : null;
    if (!rawHourly) {
      svg.innerHTML = "";
      if (readoutTag) readoutTag.textContent = "暂无分时数据";
      if (periodsEl) periodsEl.innerHTML = "";
      return;
    }

    const hourly = rawHourly.map((v) => Number(v) || 0);
    const total = hourly.reduce((acc, v) => acc + v, 0);
    const maxVal = Math.max(...hourly, 1);

    let peakHour = 0;
    for (let h = 1; h < 24; h++) {
      if (hourly[h] > hourly[peakHour]) peakHour = h;
    }

    const pad2 = (h) => String(h).padStart(2, "0");
    const fmtPct = (v) => (total > 0 ? ((v / total) * 100).toFixed(1) : "0.0");

    const W_VIEW = 560;
    const H_VIEW = 144;
    const padL = 8;
    const padR = 8;
    const padT = 14;
    const padB = 12;
    const chartW = W_VIEW - padL - padR;
    const chartH = H_VIEW - padT - padB;
    const baseY = padT + chartH;
    const step = chartW / 24;
    const barW = Math.max(8, step * 0.62);

    const pts = hourly.map((val, h) => {
      const x = padL + (h + 0.5) * step;
      const y = total > 0 ? baseY - (val / maxVal) * (chartH - 6) : baseY;
      return { x, y, val, h };
    });

    let linePath = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const tension = 0.16;
      const cp1x = p1.x + (p2.x - p0.x) * tension;
      const cp1y = Math.min(baseY, Math.max(padT, p1.y + (p2.y - p0.y) * tension));
      const cp2x = p2.x - (p3.x - p1.x) * tension;
      const cp2y = Math.min(baseY, Math.max(padT, p2.y - (p3.y - p1.y) * tension));
      linePath += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    const areaPath = `${linePath} L ${pts[23].x.toFixed(1)} ${baseY} L ${pts[0].x.toFixed(1)} ${baseY} Z`;

    const gridYs = [0.25, 0.5, 0.75, 1].map((r) => (baseY - r * (chartH - 6)).toFixed(1));
    const gridHtml = gridYs
      .map(
        (gy) =>
          `<line x1="${padL}" y1="${gy}" x2="${W_VIEW - padR}" y2="${gy}" stroke="var(--border)" stroke-width="0.9" stroke-dasharray="3 3" />`
      )
      .join("");

    const barsHtml = pts
      .map((p) => {
        const hBar = p.val > 0 ? Math.max(3, baseY - p.y) : 2;
        const yBar = p.val > 0 ? p.y : baseY - 2;
        const isPeak = total > 0 && p.h === peakHour;
        const fill = isPeak ? "var(--accent-seal)" : "var(--accent-cobalt)";
        const opacity = p.val === 0 ? "0.14" : isPeak ? "0.78" : "0.28";
        return `<rect class="hourly-bar" data-hour-idx="${p.h}" x="${(p.x - barW / 2).toFixed(1)}" y="${yBar.toFixed(1)}" width="${barW.toFixed(1)}" height="${hBar.toFixed(1)}" rx="2.5" fill="${fill}" fill-opacity="${opacity}" />`;
      })
      .join("");

    const hitHtml = pts
      .map((p) => {
        const hx = padL + p.h * step;
        return `<rect class="hourly-hit" data-hour-hit="${p.h}" x="${hx.toFixed(1)}" y="0" width="${step.toFixed(1)}" height="${H_VIEW}" fill="transparent" tabindex="0" role="button" aria-label="${pad2(p.h)}:00–${pad2(p.h + 1)}:00 ${p.val} 条" />`;
      })
      .join("");

    const initPt = pts[peakHour];
    svg.innerHTML = `
      <defs>
        <linearGradient id="hourlyAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--accent-cobalt)" stop-opacity="0.22" />
          <stop offset="100%" stop-color="var(--accent-cobalt)" stop-opacity="0.01" />
        </linearGradient>
      </defs>
      ${gridHtml}
      <line x1="${padL}" y1="${baseY}" x2="${W_VIEW - padR}" y2="${baseY}" stroke="var(--border)" stroke-width="1" />
      ${total > 0 ? `<path d="${areaPath}" fill="url(#hourlyAreaGrad)" pointer-events="none" />` : ""}
      ${barsHtml}
      ${total > 0 ? `<path d="${linePath}" fill="none" stroke="var(--accent-cobalt)" stroke-width="1.65" stroke-linejoin="round" pointer-events="none" />` : ""}
      <line id="hourly-crosshair" x1="${initPt.x.toFixed(1)}" y1="${padT - 4}" x2="${initPt.x.toFixed(1)}" y2="${baseY}" stroke="var(--accent-seal)" stroke-width="1.05" stroke-dasharray="3 2" pointer-events="none" ${total === 0 ? 'opacity="0"' : ""} />
      <circle id="hourly-active-dot" cx="${initPt.x.toFixed(1)}" cy="${initPt.y.toFixed(1)}" r="3.4" fill="var(--accent-seal)" stroke="var(--surface)" stroke-width="1.4" pointer-events="none" ${total === 0 ? 'opacity="0"' : ""} />
      ${hitHtml}
    `;

    const highlightHour = (h, isHover) => {
      const pt = pts[h];
      if (!pt) return;
      if (readoutTag) {
        if (total === 0) {
          readoutTag.textContent = "当日暂无消息";
        } else if (isHover) {
          readoutTag.textContent = `${pad2(h)}:00–${pad2(h + 1)}:00 · ${formatNum(pt.val)} 条 (${fmtPct(pt.val)}%)`;
        } else {
          readoutTag.textContent = `峰值 ${pad2(h)}:00–${pad2(h + 1)}:00 · ${formatNum(pt.val)} 条 (${fmtPct(pt.val)}%)`;
        }
      }
      const line = $("hourly-crosshair");
      const dot = $("hourly-active-dot");
      if (line && total > 0) {
        line.setAttribute("x1", pt.x.toFixed(1));
        line.setAttribute("x2", pt.x.toFixed(1));
      }
      if (dot && total > 0) {
        dot.setAttribute("cx", pt.x.toFixed(1));
        dot.setAttribute("cy", pt.y.toFixed(1));
      }
      svg.querySelectorAll(".hourly-bar").forEach((bar) => {
        const bh = Number(bar.dataset.hourIdx);
        const bVal = hourly[bh] || 0;
        if (total > 0 && bh === h) {
          bar.setAttribute("fill", "var(--accent-seal)");
          bar.setAttribute("fill-opacity", "0.86");
        } else {
          bar.setAttribute("fill", "var(--accent-cobalt)");
          bar.setAttribute("fill-opacity", bVal === 0 ? "0.14" : "0.28");
        }
      });
    };

    highlightHour(peakHour, false);

    svg.querySelectorAll(".hourly-hit").forEach((el) => {
      const h = Number(el.dataset.hourHit);
      el.addEventListener("mouseenter", () => highlightHour(h, true));
      el.addEventListener("focus", () => highlightHour(h, true));
      el.addEventListener("click", () => highlightHour(h, true));
    });
    svg.onmouseleave = () => highlightHour(peakHour, false);

    if (periodsEl) {
      const slices = [
        { label: "凌晨 00–06", sum: hourly.slice(0, 6).reduce((a, b) => a + b, 0) },
        { label: "上午 06–12", sum: hourly.slice(6, 12).reduce((a, b) => a + b, 0) },
        { label: "下午 12–18", sum: hourly.slice(12, 18).reduce((a, b) => a + b, 0) },
        { label: "晚间 18–24", sum: hourly.slice(18, 24).reduce((a, b) => a + b, 0) },
      ];
      const maxSlice = Math.max(...slices.map((s) => s.sum), 0);
      periodsEl.innerHTML = slices
        .map((s) => {
          const isTop = total > 0 && s.sum === maxSlice;
          return `
            <div class="hourly-period-card ${isTop ? "is-top" : ""}">
              <span class="hourly-period-label">${s.label}</span>
              <span class="mono hourly-period-val">${formatNum(s.sum)} 条 <small>${fmtPct(s.sum)}%</small></span>
            </div>
          `;
        })
        .join("");
    }
  }

  function bindFeedCardEvents(container) {
    container.querySelectorAll("[data-bookmark-id]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        toggleBookmark(btn.dataset.bookmarkId);
      });
    });

    container.querySelectorAll("[data-open-entry]").forEach((el) => {
      el.addEventListener("click", (ev) => {
        if (ev.target.closest("a") || ev.target.closest("button[data-bookmark-id]")) {
          return;
        }
        openDrawer(el.dataset.openEntry);
      });
      el.addEventListener("keydown", (ev) => {
        if ((ev.key === "Enter" || ev.key === " ") && ev.target === el) {
          ev.preventDefault();
          openDrawer(el.dataset.openEntry);
        }
      });
    });
  }

  function getModelVendor(modelName) {
    const s = String(modelName || "").toLowerCase();
    if (!s) return "";
    if (/gemini/.test(s)) return "gemini";
    if (/claude|opus|fable|sonnet|haiku/.test(s)) return "claude";
    if (/gpt|openai|codex|astra|sol/.test(s)) return "openai";
    if (/glm|zhipu|chatglm/.test(s)) return "zhipu";
    if (/minimax/.test(s)) return "minimax";
    if (/step/.test(s)) return "stepfun";
    if (/deepseek/.test(s)) return "deepseek";
    if (/qwen/.test(s)) return "qwen";
    if (/kimi|moonshot/.test(s)) return "kimi";
    if (/hy4|hunyuan|混元/.test(s)) return "hunyuan";
    return "";
  }

  function modelBrandIconHtml(modelName) {
    const vendor = getModelVendor(modelName);
    if (!vendor) return `<span class="model-brand-fallback" aria-hidden="true"></span>`;
    return `<img class="model-brand-icon" data-vendor="${escHtml(vendor)}" src="vendor/model-icons/${escHtml(vendor)}.svg" alt="" aria-hidden="true" />`;
  }

  window.AlmanacModelIcons = {
    getVendor: getModelVendor,
    iconHtml: modelBrandIconHtml,
  };

  /* ==================== READING DRAWER ==================== */
  function openDrawer(id) {
    const entry = state.entryMap.get(id);
    if (!entry) return;
    state.activeDrawerId = id;

    const grp = state.groupMap.get(entry.group);
    const catName = state.catMap.get(entry.category)?.name || entry.category;

    if ($("drawer-group")) {
      const accent = grp?.accent || "pine";
      $("drawer-group").innerHTML = `<span class="group-dot dot-${escHtml(accent)}"></span><span>${escHtml(grp?.short || grp?.name || entry.group)}</span>`;
    }
    if ($("drawer-cat")) $("drawer-cat").textContent = catName;

    const statusEl = $("drawer-status");
    if (statusEl) {
      const t = ["danger", "warning", "success", "info", "muted"].includes(entry.status_type)
        ? entry.status_type
        : "info";
      statusEl.className = `status-inline status-${t}`;
      statusEl.innerHTML = `${t === "danger" ? ICONS.alert : '<span class="status-dot"></span>'}<span>${escHtml(entry.status || "有效")}</span>`;
    }

    syncDrawerBookmark(id);

    if ($("drawer-title")) $("drawer-title").textContent = entry.title || "";
    if ($("drawer-summary")) $("drawer-summary").textContent = entry.summary || "";

    const caveatBox = $("drawer-caveat");
    const caveatText = $("drawer-caveat-text");
    if (caveatBox && caveatText) {
      if (entry.caveat) {
        caveatText.textContent = entry.caveat;
        caveatBox.classList.remove("hidden");
      } else {
        caveatBox.classList.add("hidden");
      }
    }

    const detailsEl = $("drawer-details");
    if (detailsEl) {
      detailsEl.innerHTML = (entry.details || [])
        .map((line) => `<li>${escHtml(line)}</li>`)
        .join("");
    }

    const copyBox = $("drawer-copy-box");
    const copyValEl = $("drawer-copy-value");
    const copyBtn = $("drawer-copy-btn");
    const copyHeadLabel = $("drawer-copy-label");
    if (copyBox && copyValEl) {
      if (entry.copy_value) {
        if (copyHeadLabel) copyHeadLabel.textContent = entry.copy_label || "快捷复制";
        copyValEl.textContent = entry.copy_value;
        if (copyBtn) {
          copyBtn.onclick = () => copyText(entry.copy_value, copyBtn);
        }
        copyBox.classList.remove("hidden");
      } else {
        copyBox.classList.add("hidden");
      }
    }

    const linksSec = $("drawer-links-section");
    const linksEl = $("drawer-links");
    if (linksSec && linksEl) {
      const validLinks = (entry.links || []).filter((l) => safeUrl(l.url));
      if (validLinks.length) {
        linksEl.innerHTML = validLinks
          .map(
            (l) =>
              `<a class="inline-ext-link" href="${escHtml(safeUrl(l.url))}" target="_blank" rel="noopener noreferrer">${escHtml(l.label || "打开链接")}${ICONS.arrowUpRight}</a>`
          )
          .join("");
        linksSec.classList.remove("hidden");
      } else {
        linksSec.classList.add("hidden");
      }
    }

    const tagsEl = $("drawer-tags");
    if (tagsEl) {
      tagsEl.innerHTML = (entry.tags || [])
        .map(
          (t) =>
            `<button type="button" class="tag-pill" data-drawer-tag="${escHtml(t)}">#${escHtml(t)}</button>`
        )
        .join("");
      tagsEl.querySelectorAll("[data-drawer-tag]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const chosen = btn.dataset.drawerTag;
          state.tags.clear();
          if (chosen) state.tags.add(chosen);
          state.view = "archive";
          resetPageLimit();
          closeDrawer();
          renderWorkspace();
        });
      });
    }

    if ($("drawer-date")) $("drawer-date").textContent = entry.date || "";

    const idx = state.drawerOrder.indexOf(id);
    if ($("drawer-prev-btn")) $("drawer-prev-btn").disabled = idx <= 0;
    if ($("drawer-next-btn")) {
      $("drawer-next-btn").disabled = idx < 0 || idx >= state.drawerOrder.length - 1;
    }

    const backdrop = $("detail-drawer");
    if (backdrop) {
      backdrop.classList.add("is-open");
      backdrop.setAttribute("aria-hidden", "false");
    }
  }

  function syncDrawerBookmark(id) {
    const isSaved = state.bookmarks.has(id);
    const btn = $("drawer-bookmark-btn");
    if (btn) {
      btn.classList.toggle("active", isSaved);
      btn.title = isSaved ? "取消收藏" : "收藏";
    }
  }

  function closeDrawer() {
    const backdrop = $("detail-drawer");
    if (!backdrop) return;
    backdrop.classList.remove("is-open");
    backdrop.setAttribute("aria-hidden", "true");
    state.activeDrawerId = null;
  }

  function stepDrawer(delta) {
    if (!state.activeDrawerId || !state.drawerOrder.length) return;
    const idx = state.drawerOrder.indexOf(state.activeDrawerId);
    const nextIdx = idx + delta;
    if (nextIdx >= 0 && nextIdx < state.drawerOrder.length) {
      openDrawer(state.drawerOrder[nextIdx]);
    }
  }

  function copyWeChatForward(id, triggerEl) {
    const e = state.entryMap.get(id);
    if (!e) return;
    const grp = state.groupMap.get(e.group)?.short || e.group;
    const lines = [
      `【${grp}】${e.title}`,
      `${e.status || "参考"} · ${e.date || ""}`,
      e.summary,
    ];
    if (e.details && e.details.length) {
      lines.push("要点：");
      e.details.forEach((d) => lines.push(`- ${d}`));
    }
    if (e.caveat) lines.push(`避坑：${e.caveat}`);
    if (e.copy_value) lines.push(`${e.copy_label || "内容"}：${e.copy_value}`);
    const urls = (e.links || []).map((l) => (safeUrl(l.url) ? `${l.label}: ${safeUrl(l.url)}` : "")).filter(Boolean);
    if (urls.length) lines.push(`链接：${urls.join(" | ")}`);
    copyText(lines.join("\n"), triggerEl, `${ICONS.check}<span>已复制</span>`);
  }

  /* ==================== FULLSCREEN SEARCH OVERLAY ==================== */
  function syncPaletteClearBtn(value) {
    const clearBtn = $("cmd-clear-btn");
    if (clearBtn) clearBtn.classList.toggle("hidden", !(value || "").length);
  }

  function openPalette() {
    const pal = $("cmd-palette");
    const input = $("cmd-input");
    if (!pal || !input) return;
    setFilterPopoverOpen(false);
    setMoreMenuOpen(false);
    setMobileCatMenuOpen(false);
    setSortMenuOpen(false);
    state.cmdOpen = true;
    pal.classList.remove("hidden");
    input.value = "";
    syncPaletteClearBtn("");
    renderPaletteResults("");
    requestAnimationFrame(() => input.focus());
  }

  function closePalette() {
    const pal = $("cmd-palette");
    if (!pal) return;
    state.cmdOpen = false;
    pal.classList.add("hidden");
  }

  function scoreMatch(text, q) {
    if (!q) return 1;
    const lower = text.toLowerCase();
    const tokens = q.toLowerCase().split(/\s+/).filter(Boolean);
    let score = 0;
    for (const tok of tokens) {
      const idx = lower.indexOf(tok);
      if (idx < 0) return 0;
      score += idx === 0 ? 5 : 2;
    }
    return score;
  }

  function renderPaletteResults(rawQuery) {
    const container = $("cmd-results");
    if (!container || !state.data) return;
    const q = rawQuery.trim();
    const box = container.closest(".palette-box");
    const foot = box?.querySelector(".palette-foot");

    if (!q) {
      state.cmdItems = [];
      state.cmdCols = [];
      state.cmdActiveIdx = -1;
      container.innerHTML = "";
      container.classList.add("hidden");
      if (foot) foot.classList.add("hidden");
      if (box) {
        box.dataset.cols = "1";
        box.dataset.empty = "true";
      }
      return;
    }

    container.classList.remove("hidden");
    if (foot) foot.classList.remove("hidden");
    if (box) box.dataset.empty = "false";

    const matchedEntries = state.data.entries
      .map((e) => {
        const grp = state.groupMap.get(e.group);
        return {
          e,
          s:
            scoreMatch(e.title || "", q) * 4 +
            scoreMatch(`${e.summary || ""} ${(e.tags || []).join(" ")}`, q) * 2 +
            scoreMatch(`${e.caveat || ""} ${e.date || ""} ${(e.details || []).join(" ")} ${grp?.name || ""} ${grp?.short || ""}`, q),
        };
      })
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 12)
      .map((x) => x.e);

    const matchedResources = state.data.resources
      .map((r) => {
        const grpShort = state.groupMap.get(r.group)?.short || "";
        return {
          r,
          s: scoreMatch(`${r.title || ""} ${r.tested_model || ""} ${r.test_note || ""} ${r.host || ""} ${r.type || ""} ${r.url || ""} ${r.date || ""} ${grpShort}`, q),
        };
      })
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 10)
      .map((x) => x.r);

    const matchedMatrix = (state.data.tool_matrix || [])
      .map((row) => ({
        row,
        s: scoreMatch(`${row.scenario || ""} ${row.recommend || ""} ${row.alternative || ""} ${row.caveat || ""}`, q),
      }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 6)
      .map((x) => x.row);

    const flatItems = [];
    const cmdCols = [];
    const cols = [];

    function pushPaletteColumn(title, rows, kind, buildInner) {
      if (!rows.length) return;
      const colIdx = cmdCols.length;
      const start = flatItems.length;
      let inner = `<div class="pal-group-label">${escHtml(title)} (${rows.length})</div>`;
      rows.forEach((row, rIdx) => {
        const idx = flatItems.length;
        flatItems.push({ kind, item: row, col: colIdx, row: rIdx });
        inner += `<button type="button" class="pal-item" data-pal-idx="${idx}">${buildInner(row)}</button>`;
      });
      cmdCols.push({ start, count: rows.length });
      cols.push(`<div class="pal-col">${inner}</div>`);
    }

    pushPaletteColumn("档案", matchedEntries, "entry", (e) => {
      const grpShort = state.groupMap.get(e.group)?.short || e.group;
      return `
        <div class="pal-item-main">
          <div class="pal-item-title">${escHtml(e.title)}</div>
          <div class="pal-item-sub">${escHtml(grpShort)} · ${escHtml(e.summary)}</div>
        </div>
        <span style="color:var(--text-faint);display:inline-flex;flex-shrink:0;">${ICONS.arrowRight}</span>
      `;
    });

    pushPaletteColumn("资源", matchedResources, "resource", (r) => {
      const vm = VAULT_META[r.type] || { label: r.type, status: "muted" };
      const icon = VAULT_ICONS[r.type] || VAULT_ICONS.file;
      const readable = isReadableFile(r);
      const subParts = [];
      if (r.tested_model) subParts.push(r.tested_model);
      subParts.push(r.host || "群文件");
      if (r.date) subParts.push(r.date);
      return `
        <div class="pal-item-main">
          <div class="pal-item-title" style="display:flex;align-items:center;gap:6px;"><span class="status-${vm.status}" style="display:inline-flex;flex-shrink:0;">${icon}</span><span style="overflow:hidden;text-overflow:ellipsis;">${escHtml(r.title)}</span></div>
          <div class="pal-item-sub">${escHtml(subParts.join(" · "))}</div>
        </div>
        <span style="color:var(--text-faint);display:inline-flex;flex-shrink:0;">${readable ? ICONS.arrowRight : safeUrl(r.url) ? ICONS.arrowUpRight : ICONS.copy}</span>
      `;
    });

    pushPaletteColumn("选型矩阵", matchedMatrix, "matrix", (row) => `
      <div class="pal-item-main">
        <div class="pal-item-title">${escHtml(row.scenario)} · ${escHtml(row.recommend)}</div>
        <div class="pal-item-sub">${escHtml(row.alternative || "")}${row.caveat ? ` · ${escHtml(row.caveat)}` : ""}</div>
      </div>
      <span style="color:var(--text-faint);display:inline-flex;flex-shrink:0;">${ICONS.arrowRight}</span>
    `);

    if (box) box.dataset.cols = String(cols.length || 1);

    const html = flatItems.length
      ? cols.join("")
      : `<div class="pal-empty">没有匹配「${escHtml(q)}」的结果</div>`;

    state.cmdItems = flatItems;
    state.cmdCols = cmdCols;
    state.cmdActiveIdx = -1;
    container.innerHTML = html;

    container.querySelectorAll("[data-pal-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        executePaletteItem(Number(btn.dataset.palIdx));
      });
    });
  }

  function highlightPaletteIdx(nextIdx) {
    if (!state.cmdItems.length) return;
    const total = state.cmdItems.length;
    state.cmdActiveIdx = ((nextIdx % total) + total) % total;
    const items = $("cmd-results")?.querySelectorAll("[data-pal-idx]") || [];
    items.forEach((el, i) => {
      const isAct = i === state.cmdActiveIdx;
      el.classList.toggle("active", isAct);
      if (isAct) el.scrollIntoView({ block: "nearest" });
    });
  }

  function isPaletteMultiCol() {
    return state.cmdCols.length > 1 && window.innerWidth > 720;
  }

  function stepPaletteRow(delta) {
    if (!state.cmdItems.length) return;
    if (!isPaletteMultiCol()) {
      const fallback = delta > 0 ? 0 : state.cmdItems.length - 1;
      highlightPaletteIdx(state.cmdActiveIdx < 0 ? fallback : state.cmdActiveIdx + delta);
      return;
    }
    if (state.cmdActiveIdx < 0) {
      const firstCol = state.cmdCols[0];
      highlightPaletteIdx(delta > 0 ? firstCol.start : firstCol.start + firstCol.count - 1);
      return;
    }
    const cur = state.cmdItems[state.cmdActiveIdx];
    const colMeta = state.cmdCols[cur.col];
    if (!colMeta) return;
    const nextRow = ((cur.row + delta) % colMeta.count + colMeta.count) % colMeta.count;
    highlightPaletteIdx(colMeta.start + nextRow);
  }

  function stepPaletteCol(delta, ev) {
    if (!state.cmdItems.length || !isPaletteMultiCol()) return;
    const input = $("cmd-input");
    if (state.cmdActiveIdx < 0) {
      if (input && document.activeElement === input) {
        const atStart = input.selectionStart === 0 && input.selectionEnd === 0;
        const atEnd = input.selectionStart === input.value.length && input.selectionEnd === input.value.length;
        if (delta > 0 && !atEnd) return;
        if (delta < 0 && !atStart) return;
      }
      ev.preventDefault();
      const targetColIdx = delta > 0 ? 1 : state.cmdCols.length - 1;
      highlightPaletteIdx(state.cmdCols[targetColIdx].start);
      return;
    }
    ev.preventDefault();
    const cur = state.cmdItems[state.cmdActiveIdx];
    const totalCols = state.cmdCols.length;
    const nextCol = ((cur.col + delta) % totalCols + totalCols) % totalCols;
    const target = state.cmdCols[nextCol];
    const nextRow = Math.min(cur.row, target.count - 1);
    highlightPaletteIdx(target.start + nextRow);
  }

  function executePaletteItem(idx) {
    const target = state.cmdItems[idx];
    if (!target) return;
    closePalette();
    if (target.kind === "entry") {
      if (!state.drawerOrder.includes(target.item.id)) {
        state.drawerOrder = [target.item.id, ...state.drawerOrder];
      }
      openDrawer(target.item.id);
    } else if (target.kind === "matrix") {
      clearTimeout(state.highlightTimer);
      state.highlightMatrixScenario = target.item.scenario || null;
      state.view = "matrix";
      setMoreMenuOpen(false);
      resetPageLimit();
      renderWorkspace();
      if (state.highlightMatrixScenario) {
        state.highlightTimer = setTimeout(() => {
          state.highlightMatrixScenario = null;
          document.querySelectorAll('tr[data-highlight="true"]').forEach((el) => {
            el.removeAttribute("data-highlight");
          });
        }, 3200);
      }
    } else if (isReadableFile(target.item) && window.AlmanacReader) {
      const pool = (state.data?.resources || []).filter(isReadableFile);
      window.AlmanacReader.open(target.item, pool);
    } else {
      const href = safeUrl(target.item.url);
      if (href) {
        window.open(href, "_blank", "noopener,noreferrer");
      } else {
        copyText(target.item.title || "");
      }
    }
  }

  /* ==================== GLOBAL EVENTS & BOOT ==================== */
  function bindEvents() {
    $("nav-saved-btn")?.addEventListener("click", () => {
      state.view = "archive";
      state.scope = state.scope === "saved" ? "active" : "saved";
      resetPageLimit();
      renderWorkspace();
    });

    document.querySelectorAll("[data-view]").forEach((tab) => {
      tab.addEventListener("click", () => {
        clearTimeout(state.highlightTimer);
        state.highlightMatrixScenario = null;
        if (tab.dataset.view === "daily") {
          setMoreMenuOpen(false);
          location.hash = "#daily/frontier";
          return;
        }
        if (tab.dataset.view === "qa") {
          setMoreMenuOpen(false);
          if (location.hash === "#qa") {
            state.view = "qa";
            state.qaPostRef = "";
            renderWorkspace();
          } else {
            location.hash = "#qa";
          }
          return;
        }
        state.view = tab.dataset.view || "archive";
        setMoreMenuOpen(false);
        resetPageLimit();
        renderWorkspace();
      });
    });

    document.querySelectorAll("[data-layout]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.view = "archive";
        state.layout = btn.dataset.layout || "gallery";
        resetPageLimit();
        renderWorkspace();
      });
    });

    $("more-views-btn")?.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const menu = $("more-views-menu");
      setMoreMenuOpen(Boolean(menu && menu.classList.contains("hidden")));
    });

    document.querySelectorAll(".scope-btn[data-scope]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.view = "archive";
        state.scope = btn.dataset.scope || "active";
        resetPageLimit();
        renderWorkspace();
      });
    });

    $("mobile-cat-btn")?.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const menu = $("mobile-cat-menu");
      setMobileCatMenuOpen(Boolean(menu && menu.classList.contains("hidden")));
    });

    $("mobile-cat-menu")?.addEventListener("click", (ev) => {
      ev.stopPropagation();
    });

    $("filter-toggle-btn")?.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const pop = $("filter-popover");
      setFilterPopoverOpen(Boolean(pop && pop.classList.contains("hidden")));
    });

    $("filter-popover")?.addEventListener("click", (ev) => {
      ev.stopPropagation();
    });

    $("popover-reset-btn")?.addEventListener("click", (ev) => {
      ev.stopPropagation();
      state.group = "all";
      state.scope = "active";
      state.tags.clear();
      resetPageLimit();
      renderWorkspace();
    });

    document.addEventListener("click", (ev) => {
      const pop = $("filter-popover");
      if (pop && !pop.classList.contains("hidden") && !ev.target.closest("#filter-popover-wrap")) {
        setFilterPopoverOpen(false);
      }
      const moreMenu = $("more-views-menu");
      if (moreMenu && !moreMenu.classList.contains("hidden") && !ev.target.closest("#more-menu-wrap")) {
        setMoreMenuOpen(false);
      }
      const mobileCatMenu = $("mobile-cat-menu");
      if (mobileCatMenu && !mobileCatMenu.classList.contains("hidden") && !ev.target.closest("#mobile-cat-wrap")) {
        setMobileCatMenuOpen(false);
      }
      const sortMenu = $("sort-menu");
      if (sortMenu && !sortMenu.classList.contains("hidden") && !ev.target.closest("#sort-menu-wrap")) {
        setSortMenuOpen(false);
      }
    });

    $("sort-btn")?.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const menu = $("sort-menu");
      setSortMenuOpen(Boolean(menu && menu.classList.contains("hidden")));
    });

    document.querySelectorAll("[data-sort]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.sort = btn.dataset.sort || "priority";
        setSortMenuOpen(false);
        renderWorkspace();
      });
    });

    $("freshness-pill")?.addEventListener("click", () => {
      state.sort = state.sort === "newest" ? "priority" : "newest";
      resetPageLimit();
      renderWorkspace();
      showToast(state.sort === "newest" ? "已按最新日期排序" : "已恢复默认综合排序（近 3 日加权）");
    });

    $("load-more-btn")?.addEventListener("click", () => {
      const step = state.view === "vault" || state.view === "files" ? VAULT_PAGE_SIZE : state.layout === "almanac" ? ALMANAC_PAGE_SIZE : GALLERY_PAGE_SIZE;
      state.limit += step;
      renderWorkspace();
    });

    $("reset-filters")?.addEventListener("click", () => {
      state.group = "all";
      state.category = "all";
      state.vaultType = "all";
      state.fileExt = "all";
      state.fileModel = "all";
      state.tags.clear();
      state.scope = "all";
      resetPageLimit();
      renderWorkspace();
    });

    $("drawer-close-btn")?.addEventListener("click", closeDrawer);
    $("detail-drawer")?.addEventListener("click", (ev) => {
      if (ev.target === $("detail-drawer")) closeDrawer();
    });
    $("drawer-bookmark-btn")?.addEventListener("click", () => {
      if (state.activeDrawerId) toggleBookmark(state.activeDrawerId);
    });
    $("drawer-prev-btn")?.addEventListener("click", () => stepDrawer(-1));
    $("drawer-next-btn")?.addEventListener("click", () => stepDrawer(1));
    $("drawer-wechat-copy")?.addEventListener("click", (ev) => {
      if (state.activeDrawerId) copyWeChatForward(state.activeDrawerId, ev.currentTarget);
    });

    $("cmd-trigger-btn")?.addEventListener("click", openPalette);
    $("cmd-close-btn")?.addEventListener("click", closePalette);
    $("cmd-clear-btn")?.addEventListener("click", () => {
      const input = $("cmd-input");
      if (!input) return;
      input.value = "";
      syncPaletteClearBtn("");
      renderPaletteResults("");
      input.focus();
    });
    $("cmd-palette")?.addEventListener("click", (ev) => {
      if (ev.target === $("cmd-palette")) closePalette();
    });
    $("cmd-input")?.addEventListener("input", (ev) => {
      const val = ev.target.value || "";
      syncPaletteClearBtn(val);
      renderPaletteResults(val);
    });

    document.addEventListener("keydown", (ev) => {
      const isCmdK = (ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === "k";
      if (isCmdK) {
        ev.preventDefault();
        if (state.cmdOpen) closePalette();
        else openPalette();
        return;
      }

      if (state.cmdOpen) {
        if (ev.key === "Escape") {
          ev.preventDefault();
          closePalette();
        } else if (ev.key === "ArrowDown") {
          ev.preventDefault();
          stepPaletteRow(1);
        } else if (ev.key === "ArrowUp") {
          ev.preventDefault();
          stepPaletteRow(-1);
        } else if (ev.key === "ArrowRight") {
          stepPaletteCol(1, ev);
        } else if (ev.key === "ArrowLeft") {
          stepPaletteCol(-1, ev);
        } else if (ev.key === "Enter") {
          ev.preventDefault();
          executePaletteItem(state.cmdActiveIdx >= 0 ? state.cmdActiveIdx : 0);
        }
        return;
      }

      if (ev.key === "/" && !ev.metaKey && !ev.ctrlKey && !ev.altKey) {
        const tag = document.activeElement?.tagName;
        if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT" && !document.activeElement?.isContentEditable) {
          ev.preventDefault();
          openPalette();
          return;
        }
      }

      if (ev.key === "Escape") {
        if (window.AlmanacQA?.isModalOpen?.()) {
          window.AlmanacQA.closeModals();
          return;
        }
        if (window.AlmanacReader?.isOpen?.()) return;
        setFilterPopoverOpen(false);
        setMoreMenuOpen(false);
        setMobileCatMenuOpen(false);
        setSortMenuOpen(false);
        if (state.activeDrawerId) closeDrawer();
        return;
      }

      if (state.activeDrawerId) {
        if (ev.key === "ArrowLeft") stepDrawer(-1);
        else if (ev.key === "ArrowRight") stepDrawer(1);
      }
    });
  }

  // Two independently dated editions. An undated link always selects the latest issue.
  function readDailyRoute() {
    const route = /^#daily(?:\/(frontier|group)(?:\/(\d{4}-\d{2}-\d{2}))?)?$/.exec(location.hash);
    if (!route) return false;
    state.view = "daily";
    state.edition = route[1] || "frontier";
    state.issueDate = route[2] || "";
    return true;
  }

  function readQaRoute() {
    const route = /^#qa(?:\/([A-Za-z0-9-]+))?$/.exec(location.hash);
    if (!route) return false;
    state.view = "qa";
    state.qaPostRef = route[1] || "";
    return true;
  }

  function renderDaily(feed) {
    const e = escHtml;
    const group = state.edition === "group";
    const title = group ? "每日群消息总结" : "全球 AI 前沿日报";
    const list = group ? state.data.daily_series.filter(d => d.milestone) : (state.daily?.frontier || []);
    const issues = [...list].sort((a,b) => b.date.localeCompare(a.date));
    const issue = state.issueDate ? issues.find(d => d.date === state.issueDate) : issues[0];
    const link = (date) => "#daily/" + state.edition + "/" + date;
    const tabs = ["frontier","group"].map((key,i) =>
      `<a href="#daily/${key}" aria-current="${key === state.edition ? "page" : "false"}">${i ? "群消息总结" : "AI 前沿日报"}</a>`).join("");
    const picker = issues.map(d => `<option ${d === issue ? "selected" : ""}>${e(d.date)}</option>`).join("");
    let body = "", share = "";
    if (issue) {
      const stats = group ? `${formatNum(issue.member_messages)} 条成员消息 · ${issue.active_accounts} 个发言账号` : issue.label;
      const intro = group ? issue.milestone : issue.intro;
      const items = group ? issue.points || [] : issue.stories;
      const art = !group && /^\d{4}-\d{2}-\d{2}\.(png|webp|jpg)$/.test(issue.cover)
        ? `<img class="gaz-art" src="daily/${issue.cover}" alt="" fetchpriority="high">` : "";
      const rows = items.map((item,i) => {
        const source = !group && /^https:\/\//i.test(item.url)
          ? `<a href="${e(item.url)}" target="_blank" rel="noopener noreferrer">${e(item.source)} ↗</a> · ${e(item.published)}` : "";
        return `<article><span class="gaz-num mono">${String(i+1).padStart(2,"0")}</span>
          <div><h3>${e(item.title)}</h3><p>${e(item.text)}</p>${source ? `<footer>${source}</footer>` : ""}</div></article>`;
      }).join("");
      body = `<header><div><span class="gaz-meta">${e(issue.date)}　/　${e(stats)}</span><h1>${title}</h1>
        <p>${e(intro)}</p></div>${art}</header>
        <div class="gaz-tools"><span>${group ? (items.length ? "主群讨论选编 · 不含系统通知与拍一拍" : "主群历史摘要 · 归档时统计") : "来源日期见各条原文"}</span>
        <button type="button" id="gaz-copy">${ICONS.copy} 复制群聊文案</button></div>
        <div class="gaz-list">${rows}</div>`;
      share = [`【${title} · ${issue.date}】`, group ? stats : "", intro, "",
        ...items.map((item,i) => `${i+1}. ${group ? item.text : item.title}`),
        "", (group ? "讨论选编 " : "详情与原文 ") + new URL(link(issue.date), location.href).href
      ].filter((v, i) => i !== 1 || v).join("\n");
    } else {
      body = '<p>该期暂不可用。可选择其他日期，或稍后刷新。</p>';
    }
    feed.innerHTML = `<section class="gaz"><div class="gaz-nav"><nav aria-label="日报栏目">${tabs}</nav>
      ${picker ? `<select aria-label="选择日报日期" id="gaz-day">${issue ? "" : '<option selected disabled>选择日期</option>'}${picker}</select>` : ""}
      </div>${body}</section>`;
    $("gaz-day")?.addEventListener("change", ev => { location.hash = link(ev.target.value); });
    $("gaz-copy")?.addEventListener("click", ev => copyText(share, ev.currentTarget, "已复制"));
  }

  async function loadDaily(data) {
    try {
      const res = await fetch("data/daily.json", {cache:"no-cache"});
      if (!res.ok) return;
      const daily = await res.json();
      const days = new Map(data.daily_series.map(day => [day.date, day]));
      for (const day of daily.group) days.set(day.date, day);
      data.daily_series = [...days.values()].sort((a,b) => a.date.localeCompare(b.date));
      state.daily = daily;
    } catch {
      // Keep the knowledge base and its historical summaries accessible offline.
    }
  }


  async function boot() {
    initTheme();
    bindEvents();

    try {
      const res = await fetch("data/kb-data.json", { cache: "no-cache" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      state.data = data;
      state.groupMap = new Map((data.groups || []).map((g) => [g.id, g]));
      state.catMap = new Map((data.categories || []).map((c) => [c.id, c]));
      state.entryMap = new Map((data.entries || []).map((e) => [e.id, e]));

      await loadDaily(data);
      hydrateMeta();
      readDailyRoute() || readQaRoute();
      window.addEventListener("hashchange", () => {
        if (!readDailyRoute() && !readQaRoute()) {
          if (state.view !== "daily" && state.view !== "qa") return;
          state.view = "archive";
        }
        renderWorkspace();
        window.scrollTo(0,0);
      });
      renderWorkspace();

      const readMatch = /^#read=(.+)$/i.exec(window.location.hash || "");
      if (readMatch && window.AlmanacReader) {
        const rk = decodeURIComponent(readMatch[1]);
        const pool = (data.resources || []).filter(isReadableFile);
        const found = pool.find((r) => r.id === rk || getFileReadKey(r) === rk);
        if (found) {
          state.view = "files";
          resetPageLimit();
          renderWorkspace();
          window.AlmanacReader.open(found, pool);
        }
      }
    } catch (err) {
      const feed = $("archive-feed");
      if (feed) {
        feed.innerHTML = `
          <div class="empty-state">
            <p>无法加载 data/kb-data.json（${escHtml(err?.message || err)}）</p>
            <p style="font-size:12.5px;">请通过 HTTP 服务打开，如 <code>python -m http.server 8800 -d site</code></p>
          </div>
        `;
      }
    }
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
