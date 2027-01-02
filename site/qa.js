(() => {
  "use strict";

  const CONFIG_URL = "data/qa-config.json";
  const PREVIEW_KEY = "group_almanac_qa_preview_v1";
  const PROFILE_KEY = "group_almanac_qa_profile_v1";
  const VOTES_KEY = "group_almanac_qa_votes_v1";
  const FP_KEY = "group_almanac_qa_fp_v1";
  const ADMIN_SESSION_KEY = "group_almanac_qa_admin_pass_v1";
  const PREVIEW_ADMIN_PASS = "preview-admin";

  const CATEGORIES = [
    { id: "all", label: "全部" },
    { id: "beginner", label: "小白入门" },
    { id: "troubleshoot", label: "工具排障" },
    { id: "prompt", label: "提示词与学习" },
    { id: "idea", label: "想法交流" },
  ];

  const CAT_META = {
    beginner: {
      label: "小白入门",
      tone: "cobalt",
      guide: "欢迎零基础提问！建议说说：你想用 AI 做什么、现在卡在哪一步、以及已经试过哪个工具。",
      placeholder: "例如：我是大一文科生，想用 AI 整理期末复习资料，但不确定该用网页版还是客户端，也没有找到好用的入门流程……",
      template: "【我想完成的事情】\n\n【目前卡在哪一步】\n\n【已经试过的工具/办法】\n",
    },
    troubleshoot: {
      label: "工具排障",
      tone: "seal",
      guide: "告别“纯许愿式提问”：写清 ① 软件/模型名 ② 你做了什么操作 ③ 报错或异常现象 ④ 预期效果，大家能更快帮你定位。",
      placeholder: "例如：① 工具：xxx（Windows 版）\n② 操作：导入配置后点击连接\n③ 现象：报错提示……\n④ 预期：希望正常调用模型",
      template: "① 使用的软件/模型：\n② 我做了什么操作：\n③ 报错文字或异常现象：\n④ 预期达到的效果：\n",
    },
    prompt: {
      label: "提示词与学习",
      tone: "amber",
      guide: "贴出你的任务背景和当前提示词（记得删掉隐私信息），以及觉得“哪里输出得不好”，更容易收到好用的改写版本。",
      placeholder: "例如：复习高数/专业课时想让 AI 帮我总结知识点并出题，目前我写的提示词是……但感觉回答太泛了。",
      template: "【课程或任务背景】\n\n【我目前用的提示词】\n\n【对当前回答不满意的地方】\n",
    },
    idea: {
      label: "想法交流",
      tone: "emerald",
      guide: "无论是想做的小工具、看到的 AI 新玩法，还是对学习/校园生活的影响，都欢迎发出来和同学们一起盖楼讨论。",
      placeholder: "例如：想做一个能帮宿舍/社团整理资料的小工具，有没有类似开源项目或者一起尝试的思路？",
      template: "【我的想法/观察】\n\n【想和大家讨论的方向】\n",
    },
  };

  const QUICK_TOOLS = ["WorkBuddy", "GPT", "Gemini", "Claude", "DeepSeek", "Antigravity", "本地模型"];

  const ICONS = {
    plus: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M10 4V16M4 10H16" stroke-linecap="round"/></svg>`,
    shield: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.65"><path d="M10 2.5L16.2 5.1V9.7C16.2 13.5 13.6 16.7 10 17.8C6.4 16.7 3.8 13.5 3.8 9.7V5.1L10 2.5Z" stroke-linejoin="round"/></svg>`,
    search: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.65"><circle cx="8.8" cy="8.8" r="5.4"/><path d="M13 13L16.6 16.6" stroke-linecap="round"/></svg>`,
    refresh: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.65"><path d="M16.2 10A6.2 6.2 0 1 1 14.3 5.6M16.5 3.5V6.8H13.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    reply: `<svg class="icon-xs" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2.8 3.5H13.2C13.8 3.5 14.2 3.9 14.2 4.5V10.5C14.2 11.1 13.8 11.5 13.2 11.5H6.8L3.2 13.8V11.5H2.8C2.2 11.5 1.8 11.1 1.8 10.5V4.5C1.8 3.9 2.2 3.5 2.8 3.5Z" stroke-linejoin="round"/></svg>`,
    thumb: `<svg class="icon-xs" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 7.2V13.2H2.8V7.2H5ZM5 7.2L7.4 2.5C8.3 2.5 9 3.2 9 4.1V6.2H12.5C13.3 6.2 13.9 6.9 13.7 7.7L12.7 12.1C12.5 12.8 11.9 13.2 11.2 13.2H5" stroke-linejoin="round"/></svg>`,
    back: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M12.5 4.8L7.2 10L12.5 15.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    link: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.65"><path d="M8.5 11.5L11.5 8.5M7 9.5L5.4 11.1A2.8 2.8 0 0 0 9.4 15.1L11 13.5M13 10.5L14.6 8.9A2.8 2.8 0 0 0 10.6 4.9L9 6.5" stroke-linecap="round"/></svg>`,
    pin: `<svg class="icon-xs" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M9.8 2.5L13.5 6.2L11.6 7.4L9.2 10.4L8 12.5L5.6 10.1L2.6 13.4M5.6 10.1L3.5 8L5.6 6.8L8.6 4.4L9.8 2.5Z" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    clock: `<svg class="icon-xs" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="8" cy="8" r="5.8"/><path d="M8 4.8V8.1L10.3 9.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    check: `<svg class="icon-xs" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3.2 8.4L6.5 11.6L12.8 4.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    close: `<svg class="icon-md" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 5L15 15M15 5L5 15" stroke-linecap="round"/></svg>`,
    alert: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M10 3.2L17.4 16.2H2.6L10 3.2Z" stroke-linejoin="round"/><path d="M10 8V11.3M10 13.7H10.01" stroke-linecap="round"/></svg>`,
  };

  const state = {
    configLoaded: false,
    config: {
      supabaseUrl: "",
      supabaseAnonKey: "",
      staleDays: 60,
      boardTitle: "同学问答广场",
      boardSubtitle: "免登录自由提问与楼层互答 · 像贴吧一样把用 AI 的疑问和想法留在楼里，大家一起补充最新做法",
    },
    isLive: false,
    container: null,
    postRef: "",
    posts: [],
    repliesByPost: new Map(),
    loading: false,
    loadError: "",
    category: "all",
    status: "all",
    sort: "latest_reply",
    search: "",
    showHidden: true,
    adminPass: loadAdminPass(),
    replyToFloor: null,
    replyToAuthor: "",
    newPostCategory: "troubleshoot",
    modalRoot: null,
    activeModal: null, // "new" | "admin" | null
    submitting: false,
    previewSeq: 10,
  };

  function escHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatBodyHtml(str) {
    return escHtml(str).replace(/\r\n|\r|\n/g, "<br>");
  }

  function toast(msg) {
    if (typeof window.__almanacToast === "function") {
      window.__almanacToast(msg);
    }
  }

  function loadJson(storage, key, fallback) {
    try {
      const raw = storage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(storage, key, value) {
    try {
      storage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore quota or privacy mode errors
    }
  }

  function loadAdminPass() {
    try {
      return sessionStorage.getItem(ADMIN_SESSION_KEY) || "";
    } catch {
      return "";
    }
  }

  function saveAdminPass(pass) {
    state.adminPass = pass || "";
    try {
      if (state.adminPass) sessionStorage.setItem(ADMIN_SESSION_KEY, state.adminPass);
      else sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // Ignore sessionStorage restrictions
    }
  }

  function getProfile() {
    const p = loadJson(localStorage, PROFILE_KEY, null);
    return {
      name: typeof p?.name === "string" ? p.name : "",
      tag: typeof p?.tag === "string" ? p.tag : "",
    };
  }

  function saveProfile(name, tag) {
    saveJson(localStorage, PROFILE_KEY, {
      name: String(name || "").trim().slice(0, 24),
      tag: String(tag || "").trim().slice(0, 24),
    });
  }

  function getVotes() {
    const arr = loadJson(localStorage, VOTES_KEY, []);
    return new Set(Array.isArray(arr) ? arr : []);
  }

  function addVote(key) {
    const votes = getVotes();
    votes.add(key);
    saveJson(localStorage, VOTES_KEY, [...votes].slice(-500));
  }

  function getFingerprint() {
    try {
      let fp = localStorage.getItem(FP_KEY);
      if (!fp) {
        const bytes = new Uint8Array(12);
        if (window.crypto?.getRandomValues) window.crypto.getRandomValues(bytes);
        else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
        fp = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
        localStorage.setItem(FP_KEY, fp);
      }
      return fp;
    } catch {
      return "anon-ephemeral";
    }
  }

  function ageDays(isoStr) {
    if (!isoStr) return 0;
    const ts = Date.parse(isoStr);
    if (!Number.isFinite(ts)) return 0;
    return Math.max(0, Math.floor((Date.now() - ts) / 86400000));
  }

  function formatRelativeTime(isoStr) {
    if (!isoStr) return "";
    const ts = Date.parse(isoStr);
    if (!Number.isFinite(ts)) return String(isoStr).slice(0, 10);
    const diff = Date.now() - ts;
    if (diff < 60 * 1000) return "刚刚";
    if (diff < 60 * 60 * 1000) return `${Math.floor(diff / 60000)} 分钟前`;
    if (diff < 24 * 60 * 60 * 1000) return `${Math.floor(diff / 3600000)} 小时前`;
    const days = Math.floor(diff / 86400000);
    if (days <= 30) return `${days} 天前`;
    const d = new Date(ts);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function formatFullTime(isoStr) {
    if (!isoStr) return "";
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return String(isoStr).slice(0, 16);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `${y}-${m}-${day} ${hh}:${mm}`;
  }

  function isStale(post) {
    const ref = post.last_replied_at || post.created_at;
    return ageDays(ref) >= Number(state.config.staleDays || 60);
  }

  function clientValidateClean(text) {
    const v = String(text || "");
    if (/(^|[^0-9a-fA-F])1[3-9][0-9]{9}([^0-9a-fA-F]|$)/.test(v)) {
      return "内容疑似包含手机号，请删除个人联系方式后再发布";
    }
    if (/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(v)) {
      return "内容疑似包含邮箱地址，请勿在公开问答区留存个人邮箱";
    }
    if (/\bwxid_[A-Za-z0-9_]+|@chatroom\b|(微信号?|QQ号?|QQ\s*群)[:：\s]*[A-Za-z0-9_-]{5,}/i.test(v)) {
      return "内容疑似包含个人微信/QQ号或内部标识，请移除后再发布";
    }
    if (/邀请码|兑换码|加群码/i.test(v) || /\b[A-Z0-9]{4}(?:-[A-Z0-9]{4}){3}\b/.test(v)) {
      return "公开问答区不支持发布邀请码、兑换码或密钥信息";
    }
    if (/刷网课|刷课|白嫖脚本|代装\s*Codex|接码平台/i.test(v)) {
      return "内容包含违反社区规范的关键词，请调整表述后再发布";
    }
    return "";
  }

  /* ==================== CONFIG & DATA ADAPTERS ==================== */
  async function ensureConfig() {
    if (state.configLoaded) return;
    state.configLoaded = true;
    try {
      const res = await fetch(CONFIG_URL, { cache: "no-cache" });
      if (res.ok) {
        const cfg = await res.json();
        state.config = {
          supabaseUrl: String(cfg.supabaseUrl || "").trim().replace(/\/+$/, ""),
          supabaseAnonKey: String(cfg.supabaseAnonKey || "").trim(),
          staleDays: Number(cfg.staleDays) > 0 ? Number(cfg.staleDays) : 60,
          boardTitle: String(cfg.boardTitle || "同学问答广场").trim(),
          boardSubtitle: String(
            cfg.boardSubtitle ||
              "免登录自由提问与楼层互答 · 像贴吧一样把用 AI 的疑问和想法留在楼里，大家一起补充最新做法"
          ).trim(),
        };
      }
    } catch {
      // Fallback to preview mode when qa-config.json is absent
    }
    state.isLive =
      /^https:\/\//i.test(state.config.supabaseUrl) &&
      state.config.supabaseAnonKey.length >= 16;
  }

  function makeSeedPreviewData() {
    const now = Date.now();
    const daysAgo = (d) => new Date(now - d * 86400000).toISOString();
    const p1 = "demo-post-1";
    const p2 = "demo-post-2";
    const p3 = "demo-post-3";
    return {
      nextNo: 4,
      posts: [
        {
          id: p1,
          post_no: 1,
          title: "欢迎来到「同学问答广场」！提问前看这里 3 秒钟",
          body: "这里像贴吧公告板一样，不需要登录 GitHub，填个昵称（也可以直接用「匿名同学」）就能自由提问、分享想法和在楼下互答。\n\n为了让大家更快帮你解决：\n1. 工具报错请写清：软件/模型名 + 操作步骤 + 报错文字。\n2. 涉及个人隐私（手机号、邮箱、微信号、兑换码）请先打码或删除。\n3. AI 工具变化很快，超过 60 天未更新的帖子会自动标注时效提醒，欢迎大家随时盖楼补充最新做法。",
          category: "beginner",
          tool_used: "",
          author_name: "群智图鉴小助手",
          author_tag: "公告",
          status: "open",
          pinned: true,
          hidden: false,
          upvotes: 18,
          reply_count: 1,
          created_at: daysAgo(2),
          last_replied_at: daysAgo(1),
        },
        {
          id: p2,
          post_no: 2,
          title: "零基础复习期末高数/专业课，怎么写提示词才不“泛泛而谈”？",
          body: "我是 26 级新生，之前直接把 PPT 丢给 GPT 说“帮我总结重点并出题”，结果它输出特别笼统，很多题和老师考纲对不上。\n\n大家有没有自己实测好用的复习提问方式？另外如果用免费版工具，长文档怎么切分比较稳？",
          category: "troubleshoot",
          tool_used: "GPT",
          author_name: "南一楼自习人",
          author_tag: "26级新生",
          status: "solved",
          pinned: false,
          hidden: false,
          upvotes: 11,
          reply_count: 2,
          created_at: daysAgo(4),
          last_replied_at: daysAgo(2),
        },
        {
          id: p3,
          post_no: 3,
          title: "【想法讨论】有没有必要建一个文科/非 CS 同学的 AI 小白实操合集？",
          body: "感觉图鉴里的前沿模型实测很有趣，但很多非 CS 同学平时最常用的是整理文献、做汇报 PPT、辅助写作。想听听大家最希望看到哪类入门小案例？",
          category: "prompt",
          tool_used: "Gemini",
          author_name: "东九窗边",
          author_tag: "人文学院",
          status: "open",
          pinned: false,
          hidden: false,
          upvotes: 7,
          reply_count: 0,
          created_at: daysAgo(75),
          last_replied_at: daysAgo(75),
        },
      ],
      replies: [
        {
          id: "demo-reply-1",
          post_id: p1,
          floor_no: 2,
          reply_to_floor: 1,
          body: "太友好了！以前不常爬楼总怕问重复问题，以后遇到小坑直接来这里留楼，方便后面同学搜。",
          author_name: "匿名同学",
          author_tag: "",
          is_accepted: false,
          hidden: false,
          upvotes: 5,
          created_at: daysAgo(1),
        },
        {
          id: "demo-reply-2",
          post_id: p2,
          floor_no: 2,
          reply_to_floor: 1,
          body: "别让 AI 凭空出题，把「历年真题/作业题 + 考纲目录」一起喂进去，加上一句：\n“请先用大白话逐条解释知识点，每条只举 1 个最基础的例题；在我确认理解前不要一次输出太多。最后从我给的真题里挑对应的题让我练。”\n亲测比泛泛总结管用很多。",
          author_name: "电气老油条",
          author_tag: "24级",
          is_accepted: true,
          hidden: false,
          upvotes: 9,
          created_at: daysAgo(3),
        },
        {
          id: "demo-reply-3",
          post_id: p2,
          floor_no: 3,
          reply_to_floor: 2,
          body: "补充一个：如果文档太长，按章节拆成短对话来问，每章总结完让它输出 5 行速记卡，准确率会高不少。",
          author_name: "爱喝美式的同学",
          author_tag: "光电",
          is_accepted: false,
          hidden: false,
          upvotes: 4,
          created_at: daysAgo(2),
        },
      ],
    };
  }

  function loadPreviewStore() {
    const existing = loadJson(localStorage, PREVIEW_KEY, null);
    if (existing && Array.isArray(existing.posts) && Array.isArray(existing.replies)) {
      return existing;
    }
    const seeded = makeSeedPreviewData();
    saveJson(localStorage, PREVIEW_KEY, seeded);
    return seeded;
  }

  function savePreviewStore(store) {
    saveJson(localStorage, PREVIEW_KEY, store);
  }

  async function supaRequest(path, { method = "GET", body = null } = {}) {
    const headers = {
      apikey: state.config.supabaseAnonKey,
      "Content-Type": "application/json",
    };
    if (/^eyJ/.test(state.config.supabaseAnonKey)) {
      headers.Authorization = `Bearer ${state.config.supabaseAnonKey}`;
    }
    const res = await fetch(`${state.config.supabaseUrl}${path}`, {
      method,
      headers,
      body: body !== null ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }
    if (!res.ok) {
      const msg = json?.message || json?.error || json?.details || `请求失败 (${res.status})`;
      throw new Error(msg);
    }
    return json;
  }

  const api = {
    async listPosts() {
      if (!state.isLive) {
        const store = loadPreviewStore();
        const rows = store.posts.filter((p) => (state.adminPass ? true : !p.hidden));
        return rows.sort((a, b) => {
          if (Boolean(b.pinned) !== Boolean(a.pinned)) return b.pinned ? 1 : -1;
          return Date.parse(b.last_replied_at || b.created_at) - Date.parse(a.last_replied_at || a.created_at);
        });
      }
      if (state.adminPass) {
        return (
          (await supaRequest("/rest/v1/rpc/qa_admin_list_posts", {
            method: "POST",
            body: { p_passcode: state.adminPass, p_include_hidden: true },
          })) || []
        );
      }
      return (
        (await supaRequest(
          "/rest/v1/qa_posts?select=*&order=pinned.desc,last_replied_at.desc&limit=200"
        )) || []
      );
    },

    async listReplies(postId) {
      if (!state.isLive) {
        const store = loadPreviewStore();
        return store.replies
          .filter((r) => r.post_id === postId && (state.adminPass ? true : !r.hidden))
          .sort((a, b) => a.floor_no - b.floor_no);
      }
      if (state.adminPass) {
        return (
          (await supaRequest("/rest/v1/rpc/qa_admin_list_replies", {
            method: "POST",
            body: { p_passcode: state.adminPass, p_post_id: postId },
          })) || []
        );
      }
      return (
        (await supaRequest(
          `/rest/v1/qa_replies?post_id=eq.${encodeURIComponent(postId)}&select=*&order=floor_no.asc`
        )) || []
      );
    },

    async createPost(payload) {
      if (!state.isLive) {
        const store = loadPreviewStore();
        const nowIso = new Date().toISOString();
        const post = {
          id: `demo-post-${Date.now()}-${state.previewSeq++}`,
          post_no: store.nextNo++,
          title: payload.title,
          body: payload.body,
          category: payload.category,
          tool_used: payload.tool_used || "",
          author_name: payload.author_name || "匿名同学",
          author_tag: payload.author_tag || "",
          status: "open",
          pinned: false,
          hidden: false,
          upvotes: 0,
          reply_count: 0,
          created_at: nowIso,
          last_replied_at: nowIso,
        };
        store.posts.unshift(post);
        savePreviewStore(store);
        return post;
      }
      return await supaRequest("/rest/v1/rpc/qa_create_post", {
        method: "POST",
        body: {
          p_title: payload.title,
          p_body: payload.body,
          p_category: payload.category,
          p_tool_used: payload.tool_used || "",
          p_author_name: payload.author_name || "匿名同学",
          p_author_tag: payload.author_tag || "",
          p_fingerprint: getFingerprint(),
        },
      });
    },

    async createReply(payload) {
      if (!state.isLive) {
        const store = loadPreviewStore();
        const post = store.posts.find((p) => p.id === payload.post_id);
        if (!post || post.hidden) throw new Error("该帖子不存在或已被隐藏");
        const existing = store.replies.filter((r) => r.post_id === payload.post_id);
        const maxFloor = existing.reduce((m, r) => Math.max(m, Number(r.floor_no) || 1), 1);
        const reply = {
          id: `demo-reply-${Date.now()}-${state.previewSeq++}`,
          post_id: payload.post_id,
          floor_no: maxFloor + 1,
          reply_to_floor: payload.reply_to_floor || null,
          body: payload.body,
          author_name: payload.author_name || "匿名同学",
          author_tag: payload.author_tag || "",
          is_accepted: false,
          hidden: false,
          upvotes: 0,
          created_at: new Date().toISOString(),
        };
        store.replies.push(reply);
        post.reply_count = store.replies.filter((r) => r.post_id === post.id && !r.hidden).length;
        post.last_replied_at = reply.created_at;
        savePreviewStore(store);
        return reply;
      }
      return await supaRequest("/rest/v1/rpc/qa_create_reply", {
        method: "POST",
        body: {
          p_post_id: payload.post_id,
          p_body: payload.body,
          p_author_name: payload.author_name || "匿名同学",
          p_author_tag: payload.author_tag || "",
          p_reply_to_floor: payload.reply_to_floor || null,
          p_fingerprint: getFingerprint(),
        },
      });
    },

    async upvote(targetType, targetId) {
      if (!state.isLive) {
        const store = loadPreviewStore();
        const list = targetType === "post" ? store.posts : store.replies;
        const item = list.find((x) => x.id === targetId);
        if (!item || item.hidden) throw new Error("目标内容不存在或已被隐藏");
        item.upvotes = Number(item.upvotes || 0) + 1;
        savePreviewStore(store);
        return item.upvotes;
      }
      return await supaRequest("/rest/v1/rpc/qa_upvote", {
        method: "POST",
        body: { p_target_type: targetType, p_target_id: targetId },
      });
    },

    async verifyAdmin(passcode) {
      if (!state.isLive) {
        return passcode === PREVIEW_ADMIN_PASS;
      }
      return Boolean(
        await supaRequest("/rest/v1/rpc/qa_verify_admin", {
          method: "POST",
          body: { p_passcode: passcode, p_fingerprint: getFingerprint() },
        })
      );
    },

    async adminAction(action, targetId) {
      if (!state.isLive) {
        if (state.adminPass !== PREVIEW_ADMIN_PASS) return { ok: false, error: "管理员口令错误" };
        const store = loadPreviewStore();
        const post = store.posts.find((p) => p.id === targetId);
        const reply = store.replies.find((r) => r.id === targetId);
        const recalc = (pid) => {
          const p = store.posts.find((x) => x.id === pid);
          if (p) p.reply_count = store.replies.filter((x) => x.post_id === pid && !x.hidden).length;
        };
        if (action === "pin" && post) post.pinned = true;
        else if (action === "unpin" && post) post.pinned = false;
        else if (action === "solve" && post) post.status = "solved";
        else if (action === "reopen" && post) post.status = "open";
        else if (action === "hide_post" && post) post.hidden = true;
        else if (action === "unhide_post" && post) post.hidden = false;
        else if (action === "delete_post") {
          store.posts = store.posts.filter((p) => p.id !== targetId);
          store.replies = store.replies.filter((r) => r.post_id !== targetId);
        } else if (action === "accept_reply" && reply) {
          reply.is_accepted = true;
          const p = store.posts.find((x) => x.id === reply.post_id);
          if (p) p.status = "solved";
        } else if (action === "unaccept_reply" && reply) {
          reply.is_accepted = false;
        } else if (action === "hide_reply" && reply) {
          reply.hidden = true;
          recalc(reply.post_id);
        } else if (action === "unhide_reply" && reply) {
          reply.hidden = false;
          recalc(reply.post_id);
        } else if (action === "delete_reply" && reply) {
          const pid = reply.post_id;
          store.replies = store.replies.filter((r) => r.id !== targetId);
          recalc(pid);
        }
        savePreviewStore(store);
        return { ok: true, action };
      }
      return await supaRequest("/rest/v1/rpc/qa_admin_action", {
        method: "POST",
        body: {
          p_passcode: state.adminPass,
          p_action: action,
          p_target_id: targetId,
          p_fingerprint: getFingerprint(),
        },
      });
    },
  };

  /* ==================== DATA LOADING & FILTERING ==================== */
  async function loadAllPosts() {
    state.loading = true;
    state.loadError = "";
    draw();
    try {
      state.posts = await api.listPosts();
    } catch (err) {
      state.loadError = err?.message || "加载问答列表失败";
      if (state.adminPass && /口令/.test(state.loadError)) {
        saveAdminPass("");
        try {
          state.posts = await api.listPosts();
          toast("管理员会话已失效，已退出管理模式");
          state.loadError = "";
        } catch (err2) {
          state.loadError = err2?.message || "加载问答列表失败";
        }
      }
    } finally {
      state.loading = false;
      draw();
    }
  }

  async function loadRepliesFor(postId) {
    try {
      const list = await api.listReplies(postId);
      state.repliesByPost.set(postId, list);
    } catch (err) {
      toast(err?.message || "加载回复失败");
    }
    draw();
  }

  function findActivePost() {
    if (!state.postRef) return null;
    return (
      state.posts.find(
        (p) => String(p.post_no) === state.postRef || String(p.id) === state.postRef
      ) || null
    );
  }

  function getFilteredPosts() {
    const q = state.search.trim().toLowerCase();
    const list = state.posts.filter((p) => {
      if (p.hidden && (!state.adminPass || !state.showHidden)) return false;
      if (state.category !== "all" && p.category !== state.category) return false;
      if (state.status !== "all" && p.status !== state.status) return false;
      if (q) {
        const hay = `${p.title || ""} ${p.body || ""} ${p.tool_used || ""} ${p.author_name || ""} ${p.author_tag || ""} #${p.post_no || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (Boolean(b.pinned) !== Boolean(a.pinned)) return b.pinned ? 1 : -1;
      if (state.sort === "most_liked") {
        return (Number(b.upvotes) || 0) - (Number(a.upvotes) || 0) ||
          Date.parse(b.last_replied_at || b.created_at) - Date.parse(a.last_replied_at || a.created_at);
      }
      if (state.sort === "newest") {
        return Date.parse(b.created_at) - Date.parse(a.created_at);
      }
      return Date.parse(b.last_replied_at || b.created_at) - Date.parse(a.last_replied_at || a.created_at);
    });
  }

  /* ==================== BADGES & RENDERING ==================== */
  function badgeRowHtml(post) {
    const meta = CAT_META[post.category] || { label: post.category, tone: "cobalt" };
    const stale = isStale(post);
    const parts = [];
    if (post.pinned) {
      parts.push(`<span class="qa-badge qa-badge-pin">${ICONS.pin}<span>置顶</span></span>`);
    }
    if (post.status === "solved") {
      parts.push(`<span class="qa-badge qa-badge-solved">${ICONS.check}<span>已解决</span></span>`);
    } else {
      parts.push(`<span class="qa-badge qa-badge-open">待解答</span>`);
    }
    parts.push(`<span class="qa-badge qa-badge-cat" data-tone="${escHtml(meta.tone)}">${escHtml(meta.label)}</span>`);
    if (post.tool_used) {
      parts.push(`<span class="qa-badge qa-badge-tool">${escHtml(post.tool_used)}</span>`);
    }
    if (stale) {
      parts.push(
        `<span class="qa-badge qa-badge-stale" title="超过 ${state.config.staleDays} 天未更新，结论可能已随 AI 工具迭代而变化">${ICONS.clock}<span>超 ${state.config.staleDays} 天 · 可能已更新</span></span>`
      );
    }
    if (post.hidden) {
      parts.push(`<span class="qa-badge qa-badge-hidden">已隐藏</span>`);
    }
    return parts.join("");
  }

  function previewBannerHtml() {
    if (state.isLive) return "";
    return `
      <div class="qa-preview-banner" role="status">
        <div>
          <strong>本地预览模式：</strong>尚未配置 <code>data/qa-config.json</code>，当前发帖、楼层回复与点赞仅保存在你的浏览器本地。接上 Supabase 后即可全群实时共享。（预览管理口令：<code>${PREVIEW_ADMIN_PASS}</code>）
        </div>
        <button type="button" class="qa-inline-btn" id="qa-reset-demo-btn">重置演示数据</button>
      </div>
    `;
  }

  function headerHtml() {
    const adminOn = Boolean(state.adminPass);
    return `
      <header class="qa-head">
        <div class="qa-head-copy">
          <h1>${escHtml(state.config.boardTitle)}</h1>
          <p>${escHtml(state.config.boardSubtitle)}</p>
        </div>
        <div class="qa-head-actions">
          <button type="button" class="qa-btn qa-btn-ghost ${adminOn ? "is-admin-on" : ""}" id="qa-admin-btn">
            ${ICONS.shield}
            <span>${adminOn ? "管理员模式 ✓" : "管理"}</span>
          </button>
          <button type="button" class="qa-btn qa-btn-primary" id="qa-new-post-btn">
            ${ICONS.plus}
            <span>发起提问 / 想法</span>
          </button>
        </div>
      </header>
    `;
  }

  function renderBoardView(container) {
    const visibleAll = state.posts.filter((p) => (state.adminPass && state.showHidden ? true : !p.hidden));
    const counts = { all: visibleAll.length };
    for (const c of CATEGORIES) {
      if (c.id !== "all") counts[c.id] = visibleAll.filter((p) => p.category === c.id).length;
    }
    const list = getFilteredPosts();

    const tabsHtml = CATEGORIES.map(
      (c) => `
      <button type="button" class="qa-cat-tab ${state.category === c.id ? "active" : ""}" data-qa-cat="${escHtml(c.id)}">
        <span>${escHtml(c.label)}</span>
        <span class="qa-tab-count mono">${counts[c.id] || 0}</span>
      </button>`
    ).join("");

    let bodyHtml = "";
    if (state.loading && !state.posts.length) {
      bodyHtml = `<div class="qa-state-box">正在加载问答列表…</div>`;
    } else if (state.loadError) {
      bodyHtml = `<div class="qa-state-box qa-state-error">加载失败：${escHtml(state.loadError)} <button type="button" class="qa-inline-btn" id="qa-retry-btn">重试</button></div>`;
    } else if (!list.length) {
      bodyHtml = `
        <div class="qa-state-box">
          <p>${state.search ? `没有找到包含「${escHtml(state.search)}」的帖子` : "当前分类还没有帖子，来发第一个问题或想法吧！"}</p>
          <button type="button" class="qa-btn qa-btn-primary" id="qa-empty-new-btn">${ICONS.plus}<span>发起提问 / 想法</span></button>
        </div>`;
    } else {
      bodyHtml = `<div class="qa-thread-list">${list
        .map((p) => {
          const excerpt = String(p.body || "").replace(/\s+/g, " ").trim();
          const authorLine = p.author_tag
            ? `${escHtml(p.author_name || "匿名同学")} <span class="qa-author-tag">${escHtml(p.author_tag)}</span>`
            : escHtml(p.author_name || "匿名同学");
          return `
            <article class="qa-thread-row ${p.pinned ? "is-pinned" : ""} ${p.hidden ? "is-hidden-row" : ""}" data-qa-open="${escHtml(p.post_no)}" tabindex="0" role="button">
              <div class="qa-thread-main">
                <div class="qa-badges">${badgeRowHtml(p)}<span class="qa-post-no mono">#${escHtml(p.post_no)}</span></div>
                <h2 class="qa-thread-title">${escHtml(p.title)}</h2>
                <p class="qa-thread-excerpt">${escHtml(excerpt)}</p>
                <div class="qa-thread-meta">
                  <span class="qa-author">${authorLine}</span>
                  <span>·</span>
                  <span title="发布于 ${escHtml(formatFullTime(p.created_at))}">${escHtml(formatRelativeTime(p.last_replied_at || p.created_at))}活跃</span>
                </div>
              </div>
              <div class="qa-thread-stats mono">
                <div class="qa-stat" title="楼层回复数">${ICONS.reply}<span>${Number(p.reply_count || 0)}</span></div>
                <div class="qa-stat" title="点赞数">${ICONS.thumb}<span>${Number(p.upvotes || 0)}</span></div>
              </div>
            </article>`;
        })
        .join("")}</div>`;
    }

    container.innerHTML = `
      <section class="qa-shell">
        ${previewBannerHtml()}
        ${headerHtml()}
        <div class="qa-toolbar">
          <div class="qa-cat-tabs" role="tablist" aria-label="问答分类">${tabsHtml}</div>
          <div class="qa-filters">
            <div class="qa-search-box">
              ${ICONS.search}
              <input type="text" id="qa-search-input" value="${escHtml(state.search)}" placeholder="搜索标题、报错或工具…" autocomplete="off" />
            </div>
            <select id="qa-status-select" aria-label="筛选状态">
              <option value="all" ${state.status === "all" ? "selected" : ""}>全部状态</option>
              <option value="open" ${state.status === "open" ? "selected" : ""}>待解答</option>
              <option value="solved" ${state.status === "solved" ? "selected" : ""}>已解决</option>
            </select>
            <select id="qa-sort-select" aria-label="排序方式">
              <option value="latest_reply" ${state.sort === "latest_reply" ? "selected" : ""}>最新回复</option>
              <option value="newest" ${state.sort === "newest" ? "selected" : ""}>最新发布</option>
              <option value="most_liked" ${state.sort === "most_liked" ? "selected" : ""}>最多点赞</option>
            </select>
            ${
              state.adminPass
                ? `<label class="qa-check-label"><input type="checkbox" id="qa-show-hidden" ${state.showHidden ? "checked" : ""} /><span>显示隐藏</span></label>`
                : ""
            }
            <button type="button" class="icon-btn" id="qa-refresh-btn" title="刷新列表" aria-label="刷新列表">${ICONS.refresh}</button>
          </div>
        </div>
        ${bodyHtml}
      </section>
    `;

    bindCommonControls(container);
    container.querySelectorAll("[data-qa-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.category = btn.dataset.qaCat || "all";
        draw();
      });
    });
    const searchEl = container.querySelector("#qa-search-input");
    searchEl?.addEventListener("input", (ev) => {
      const pos = ev.target.selectionStart;
      state.search = ev.target.value || "";
      draw();
      const next = container.querySelector("#qa-search-input");
      if (next) {
        next.focus();
        try { next.setSelectionRange(pos, pos); } catch {}
      }
    });
    container.querySelector("#qa-status-select")?.addEventListener("change", (ev) => {
      state.status = ev.target.value;
      draw();
    });
    container.querySelector("#qa-sort-select")?.addEventListener("change", (ev) => {
      state.sort = ev.target.value;
      draw();
    });
    container.querySelector("#qa-show-hidden")?.addEventListener("change", (ev) => {
      state.showHidden = Boolean(ev.target.checked);
      draw();
    });
    container.querySelector("#qa-refresh-btn")?.addEventListener("click", () => loadAllPosts());
    container.querySelector("#qa-retry-btn")?.addEventListener("click", () => loadAllPosts());
    container.querySelector("#qa-empty-new-btn")?.addEventListener("click", () => openNewPostModal());

    container.querySelectorAll("[data-qa-open]").forEach((row) => {
      const go = () => {
        state.replyToFloor = null;
        state.replyToAuthor = "";
        location.hash = `#qa/${row.dataset.qaOpen}`;
      };
      row.addEventListener("click", go);
      row.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          go();
        }
      });
    });
  }

  function renderDetailView(container) {
    const post = findActivePost();
    if (!post) {
      container.innerHTML = `
        <section class="qa-shell">
          ${previewBannerHtml()}
          <div class="qa-detail-top">
            <a class="qa-btn qa-btn-ghost" href="#qa">${ICONS.back}<span>返回问答广场</span></a>
          </div>
          <div class="qa-state-box">
            <p>${state.loading ? "正在读取帖子…" : "没有找到该帖子（可能已被隐藏或删除）。"}</p>
            ${state.loading ? "" : `<a class="qa-btn qa-btn-primary" href="#qa">回到问答广场</a>`}
          </div>
        </section>
      `;
      bindCommonControls(container);
      return;
    }

    const replies = (state.repliesByPost.get(post.id) || []).filter(
      (r) => state.adminPass || !r.hidden
    );
    const votes = getVotes();
    const postVoted = votes.has(`post:${post.id}`);
    const profile = getProfile();
    const stale = isStale(post);

    const adminPostBar = state.adminPass
      ? `
        <div class="qa-admin-bar">
          <span class="qa-admin-label">管理操作：</span>
          <button type="button" class="qa-inline-btn" data-qa-admin="${post.pinned ? "unpin" : "pin"}" data-qa-target="${escHtml(post.id)}">${post.pinned ? "取消置顶" : "置顶"}</button>
          <button type="button" class="qa-inline-btn" data-qa-admin="${post.status === "solved" ? "reopen" : "solve"}" data-qa-target="${escHtml(post.id)}">${post.status === "solved" ? "重开讨论" : "标为已解决"}</button>
          <button type="button" class="qa-inline-btn" data-qa-admin="${post.hidden ? "unhide_post" : "hide_post"}" data-qa-target="${escHtml(post.id)}">${post.hidden ? "恢复显示" : "隐藏此帖"}</button>
          <button type="button" class="qa-inline-btn is-danger" data-qa-admin="delete_post" data-qa-target="${escHtml(post.id)}">删除</button>
        </div>`
      : "";

    const repliesHtml = replies.length
      ? replies
          .map((r) => {
            const voted = votes.has(`reply:${r.id}`);
            const quoteHtml = r.reply_to_floor
              ? `<div class="qa-quote-chip">回复 ${escHtml(r.reply_to_floor)}F</div>`
              : "";
            const rAuthor = r.author_tag
              ? `${escHtml(r.author_name || "匿名同学")} <span class="qa-author-tag">${escHtml(r.author_tag)}</span>`
              : escHtml(r.author_name || "匿名同学");
            const adminReplyBar = state.adminPass
              ? `
                <div class="qa-admin-bar qa-admin-bar-reply">
                  <button type="button" class="qa-inline-btn" data-qa-admin="${r.is_accepted ? "unaccept_reply" : "accept_reply"}" data-qa-target="${escHtml(r.id)}">${r.is_accepted ? "取消采纳" : "采纳回答"}</button>
                  <button type="button" class="qa-inline-btn" data-qa-admin="${r.hidden ? "unhide_reply" : "hide_reply"}" data-qa-target="${escHtml(r.id)}">${r.hidden ? "恢复楼层" : "隐藏楼层"}</button>
                  <button type="button" class="qa-inline-btn is-danger" data-qa-admin="delete_reply" data-qa-target="${escHtml(r.id)}">删除</button>
                </div>`
              : "";
            return `
              <article class="qa-floor ${r.is_accepted ? "is-accepted" : ""} ${r.hidden ? "is-hidden-row" : ""}" id="qa-floor-${escHtml(r.floor_no)}">
                <div class="qa-floor-side">
                  <span class="qa-floor-num mono">${escHtml(r.floor_no)}F</span>
                  ${r.is_accepted ? `<span class="qa-badge qa-badge-solved">${ICONS.check}<span>已采纳</span></span>` : ""}
                  ${r.hidden ? `<span class="qa-badge qa-badge-hidden">已隐藏</span>` : ""}
                </div>
                <div class="qa-floor-content">
                  <div class="qa-floor-head">
                    <span class="qa-author">${rAuthor}</span>
                    <span class="qa-time mono" title="${escHtml(formatFullTime(r.created_at))}">${escHtml(formatFullTime(r.created_at))}</span>
                  </div>
                  ${quoteHtml}
                  <div class="qa-floor-body">${formatBodyHtml(r.body)}</div>
                  <div class="qa-floor-actions">
                    <button type="button" class="qa-act-btn ${voted ? "is-voted" : ""}" data-qa-vote="reply" data-qa-id="${escHtml(r.id)}">
                      ${ICONS.thumb}<span>${Number(r.upvotes || 0)}</span>
                    </button>
                    <button type="button" class="qa-act-btn" data-qa-quote-floor="${escHtml(r.floor_no)}" data-qa-quote-author="${escHtml(r.author_name || "匿名同学")}">
                      ${ICONS.reply}<span>回复 TA</span>
                    </button>
                  </div>
                  ${adminReplyBar}
                </div>
              </article>`;
          })
          .join("")
      : `<div class="qa-empty-replies">还没有人回答，来做 2F 抢沙发吧！</div>`;

    const quoteBanner = state.replyToFloor
      ? `<div class="qa-composer-quote"><span>正在引用回复 <strong>${escHtml(state.replyToFloor)}F</strong>（${escHtml(state.replyToAuthor || "楼主")}）</span><button type="button" class="qa-inline-btn" id="qa-clear-quote-btn">取消引用</button></div>`
      : "";

    const pAuthor = post.author_tag
      ? `${escHtml(post.author_name || "匿名同学")} <span class="qa-author-tag">${escHtml(post.author_tag)}</span>`
      : escHtml(post.author_name || "匿名同学");

    container.innerHTML = `
      <section class="qa-shell">
        ${previewBannerHtml()}
        <div class="qa-detail-top">
          <a class="qa-btn qa-btn-ghost" href="#qa">${ICONS.back}<span>返回问答广场</span></a>
          <div class="qa-detail-top-right">
            <button type="button" class="qa-btn qa-btn-ghost ${state.adminPass ? "is-admin-on" : ""}" id="qa-admin-btn">
              ${ICONS.shield}<span>${state.adminPass ? "管理员模式 ✓" : "管理"}</span>
            </button>
            <button type="button" class="qa-btn qa-btn-ghost" id="qa-copy-link-btn">
              ${ICONS.link}<span>复制直链</span>
            </button>
          </div>
        </div>

        <article class="qa-floor qa-floor-op ${post.hidden ? "is-hidden-row" : ""}">
          <div class="qa-floor-side">
            <span class="qa-floor-num qa-floor-op-num mono">1F</span>
            <span class="qa-op-label">楼主</span>
          </div>
          <div class="qa-floor-content">
            <div class="qa-badges">${badgeRowHtml(post)}<span class="qa-post-no mono">#${escHtml(post.post_no)}</span></div>
            <h1 class="qa-detail-title">${escHtml(post.title)}</h1>
            <div class="qa-floor-head">
              <span class="qa-author">${pAuthor}</span>
              <span class="qa-time mono">${escHtml(formatFullTime(post.created_at))}</span>
            </div>
            ${
              stale
                ? `<div class="qa-stale-callout">${ICONS.alert}<span>AI 工具与模型迭代较快，本帖已超过 <strong>${state.config.staleDays} 天</strong>未更新，结论可能已发生变化，欢迎在楼下补充最新情况。</span></div>`
                : ""
            }
            <div class="qa-floor-body">${formatBodyHtml(post.body)}</div>
            <div class="qa-floor-actions">
              <button type="button" class="qa-act-btn ${postVoted ? "is-voted" : ""}" data-qa-vote="post" data-qa-id="${escHtml(post.id)}">
                ${ICONS.thumb}<span>点赞 ${Number(post.upvotes || 0)}</span>
              </button>
              <button type="button" class="qa-act-btn" data-qa-quote-floor="1" data-qa-quote-author="${escHtml(post.author_name || "楼主")}">
                ${ICONS.reply}<span>回复楼主</span>
              </button>
            </div>
            ${adminPostBar}
          </div>
        </article>

        <div class="qa-replies-section">
          <div class="qa-replies-head">
            <span>全部回复</span>
            <span class="mono">${replies.length} 条</span>
          </div>
          <div class="qa-replies-list">${repliesHtml}</div>
        </div>

        <form class="qa-composer" id="qa-reply-form">
          <div class="qa-composer-head">
            <strong>跟帖回复</strong>
            <span class="qa-composer-hint">免登录 · 写下你的经验、思路或追问</span>
          </div>
          ${quoteBanner}
          <div class="qa-field-row">
            <input type="text" id="qa-reply-name" maxlength="24" value="${escHtml(profile.name)}" placeholder="昵称（选填，默认匿名同学）" />
            <input type="text" id="qa-reply-tag" maxlength="24" value="${escHtml(profile.tag)}" placeholder="年级/专业标签（选填，如 26级光电）" />
          </div>
          <textarea id="qa-reply-body" rows="4" maxlength="3000" placeholder="写下你的回答或补充，支持多行；请勿留手机号、微信号、邮箱或兑换码…"></textarea>
          <div class="qa-form-error hidden" id="qa-reply-error"></div>
          <div class="qa-composer-foot">
            <span class="qa-privacy-note">公开页面会自动拦截明显个人联系方式与违规信息</span>
            <button type="submit" class="qa-btn qa-btn-primary" id="qa-reply-submit">发布回复</button>
          </div>
        </form>
      </section>
    `;

    bindCommonControls(container);

    container.querySelector("#qa-copy-link-btn")?.addEventListener("click", async () => {
      const url = new URL(`#qa/${post.post_no}`, location.href).href;
      try {
        await navigator.clipboard.writeText(url);
        toast("已复制帖子直链，可直接发回群里");
      } catch {
        window.prompt("复制以下链接：", url);
      }
    });

    container.querySelectorAll("[data-qa-vote]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const type = btn.dataset.qaVote;
        const id = btn.dataset.qaId;
        const voteKey = `${type}:${id}`;
        if (getVotes().has(voteKey)) {
          toast("你已经赞过这条啦");
          return;
        }
        btn.disabled = true;
        try {
          const nextVotes = await api.upvote(type, id);
          addVote(voteKey);
          if (type === "post") post.upvotes = nextVotes;
          else {
            const list = state.repliesByPost.get(post.id) || [];
            const r = list.find((x) => x.id === id);
            if (r) r.upvotes = nextVotes;
          }
          draw();
        } catch (err) {
          btn.disabled = false;
          toast(err?.message || "点赞失败");
        }
      });
    });

    container.querySelectorAll("[data-qa-quote-floor]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.replyToFloor = Number(btn.dataset.qaQuoteFloor) || null;
        state.replyToAuthor = btn.dataset.qaQuoteAuthor || "";
        draw();
        const box = container.querySelector("#qa-reply-body");
        if (box) {
          box.scrollIntoView({ behavior: "smooth", block: "center" });
          setTimeout(() => box.focus(), 180);
        }
      });
    });

    container.querySelector("#qa-clear-quote-btn")?.addEventListener("click", () => {
      state.replyToFloor = null;
      state.replyToAuthor = "";
      draw();
    });

    container.querySelectorAll("[data-qa-admin]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const action = btn.dataset.qaAdmin;
        const targetId = btn.dataset.qaTarget;
        if (action.startsWith("delete_") && !window.confirm("确定永久删除吗？此操作无法撤销，建议优先使用「隐藏」。")) {
          return;
        }
        btn.disabled = true;
        try {
          const res = await api.adminAction(action, targetId);
          if (!res?.ok) {
            toast(res?.error || "管理操作失败");
            return;
          }
          toast("操作已生效");
          if (action === "delete_post") {
            state.posts = await api.listPosts();
            location.hash = "#qa";
            return;
          }
          state.posts = await api.listPosts();
          await loadRepliesFor(post.id);
        } catch (err) {
          toast(err?.message || "操作失败");
        } finally {
          btn.disabled = false;
        }
      });
    });

    const form = container.querySelector("#qa-reply-form");
    form?.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      if (state.submitting) return;
      const nameVal = (container.querySelector("#qa-reply-name")?.value || "").trim() || "匿名同学";
      const tagVal = (container.querySelector("#qa-reply-tag")?.value || "").trim();
      const bodyVal = (container.querySelector("#qa-reply-body")?.value || "").trim();
      const errBox = container.querySelector("#qa-reply-error");
      const showErr = (m) => {
        if (!errBox) return;
        errBox.textContent = m;
        errBox.classList.remove("hidden");
      };

      if (bodyVal.length < 2) return showErr("回复至少需要 2 个字");
      if (nameVal.length > 24 || tagVal.length > 24) return showErr("昵称或标签不能超过 24 字");
      const bad = clientValidateClean(`${nameVal}\n${tagVal}\n${bodyVal}`);
      if (bad) return showErr(bad);

      errBox?.classList.add("hidden");
      state.submitting = true;
      const submitBtn = container.querySelector("#qa-reply-submit");
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "提交中…";
      }
      try {
        saveProfile(nameVal === "匿名同学" ? "" : nameVal, tagVal);
        const created = await api.createReply({
          post_id: post.id,
          body: bodyVal,
          author_name: nameVal,
          author_tag: tagVal,
          reply_to_floor: state.replyToFloor,
        });
        state.replyToFloor = null;
        state.replyToAuthor = "";
        state.posts = await api.listPosts();
        await loadRepliesFor(post.id);
        toast(`已发布到 ${created?.floor_no || ""}F`);
      } catch (err) {
        showErr(err?.message || "回复失败，请稍后重试");
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "发布回复";
        }
      } finally {
        state.submitting = false;
      }
    });
  }

  function bindCommonControls(container) {
    container.querySelector("#qa-new-post-btn")?.addEventListener("click", () => openNewPostModal());
    container.querySelector("#qa-admin-btn")?.addEventListener("click", () => openAdminModal());
    container.querySelector("#qa-reset-demo-btn")?.addEventListener("click", () => {
      if (!window.confirm("确定重置本地预览的演示数据吗？")) return;
      savePreviewStore(makeSeedPreviewData());
      state.repliesByPost.clear();
      loadAllPosts();
      toast("已重置演示数据");
    });
  }

  /* ==================== MODALS ==================== */
  function ensureModalRoot() {
    if (!state.modalRoot) {
      const el = document.createElement("div");
      el.id = "qa-modal-root";
      document.body.appendChild(el);
      state.modalRoot = el;
    }
    return state.modalRoot;
  }

  function closeModals() {
    state.activeModal = null;
    if (state.modalRoot) state.modalRoot.innerHTML = "";
  }

  function isModalOpen() {
    return Boolean(state.activeModal);
  }

  function openNewPostModal() {
    const root = ensureModalRoot();
    state.activeModal = "new";
    const profile = getProfile();
    const curCat = state.newPostCategory || "troubleshoot";
    const meta = CAT_META[curCat] || CAT_META.troubleshoot;

    root.innerHTML = `
      <div class="qa-modal-backdrop" id="qa-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="qa-new-title">
        <div class="qa-modal">
          <div class="qa-modal-head">
            <h2 id="qa-new-title">发起提问 / 分享想法</h2>
            <button type="button" class="icon-btn" id="qa-modal-close" aria-label="关闭">${ICONS.close}</button>
          </div>
          <form class="qa-modal-form" id="qa-new-post-form">
            <div class="qa-field-group">
              <label>选择分类</label>
              <div class="qa-cat-pickers">
                ${Object.entries(CAT_META)
                  .map(
                    ([id, info]) =>
                      `<button type="button" class="qa-pick-btn ${curCat === id ? "active" : ""}" data-qa-pick-cat="${id}">${escHtml(info.label)}</button>`
                  )
                  .join("")}
              </div>
            </div>

            <div class="qa-guide-box" id="qa-guide-box">
              <p id="qa-guide-text">${escHtml(meta.guide)}</p>
              <button type="button" class="qa-inline-btn" id="qa-fill-tpl-btn">填入引导模板</button>
            </div>

            <div class="qa-field-group">
              <label for="qa-post-title">一句话标题</label>
              <input type="text" id="qa-post-title" maxlength="80" placeholder="简明写清问题或想法（2–80 字）" required />
            </div>

            <div class="qa-field-group">
              <label for="qa-post-tool">涉及工具 / 模型（选填）</label>
              <input type="text" id="qa-post-tool" maxlength="60" placeholder="点选下方标签或手动输入" />
              <div class="qa-tool-chips">
                ${QUICK_TOOLS.map((t) => `<button type="button" class="qa-chip-btn" data-qa-tool="${escHtml(t)}">${escHtml(t)}</button>`).join("")}
              </div>
            </div>

            <div class="qa-field-group">
              <label for="qa-post-body">详细说明</label>
              <textarea id="qa-post-body" rows="6" maxlength="4000" placeholder="${escHtml(meta.placeholder)}" required></textarea>
            </div>

            <div class="qa-field-row">
              <div class="qa-field-group">
                <label for="qa-post-author">昵称（选填）</label>
                <input type="text" id="qa-post-author" maxlength="24" value="${escHtml(profile.name)}" placeholder="默认匿名同学" />
              </div>
              <div class="qa-field-group">
                <label for="qa-post-tag">年级/专业标签（选填）</label>
                <input type="text" id="qa-post-tag" maxlength="24" value="${escHtml(profile.tag)}" placeholder="如 26级中文 / 研一" />
              </div>
            </div>

            <div class="qa-form-error hidden" id="qa-new-error"></div>

            <div class="qa-modal-foot">
              <span class="qa-privacy-note">请勿填写手机号、微信号、邮箱、兑换码等隐私信息</span>
              <div class="qa-modal-foot-btns">
                <button type="button" class="qa-btn qa-btn-ghost" id="qa-cancel-new">取消</button>
                <button type="submit" class="qa-btn qa-btn-primary" id="qa-submit-new">立即发帖</button>
              </div>
            </div>
          </form>
        </div>
      </div>
    `;

    root.querySelector("#qa-modal-close")?.addEventListener("click", closeModals);
    root.querySelector("#qa-cancel-new")?.addEventListener("click", closeModals);
    root.querySelector("#qa-modal-backdrop")?.addEventListener("click", (ev) => {
      if (ev.target.id === "qa-modal-backdrop") closeModals();
    });

    root.querySelectorAll("[data-qa-pick-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.newPostCategory = btn.dataset.qaPickCat || "troubleshoot";
        const info = CAT_META[state.newPostCategory];
        root.querySelectorAll("[data-qa-pick-cat]").forEach((b) =>
          b.classList.toggle("active", b === btn)
        );
        const guideEl = root.querySelector("#qa-guide-text");
        const bodyEl = root.querySelector("#qa-post-body");
        if (guideEl) guideEl.textContent = info.guide;
        if (bodyEl) bodyEl.placeholder = info.placeholder;
      });
    });

    root.querySelector("#qa-fill-tpl-btn")?.addEventListener("click", () => {
      const bodyEl = root.querySelector("#qa-post-body");
      const info = CAT_META[state.newPostCategory] || CAT_META.troubleshoot;
      if (!bodyEl) return;
      if (bodyEl.value.trim() && !window.confirm("用该分类引导模板覆盖当前正文内容？")) return;
      bodyEl.value = info.template;
      bodyEl.focus();
    });

    root.querySelectorAll("[data-qa-tool]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const toolEl = root.querySelector("#qa-post-tool");
        if (toolEl) toolEl.value = btn.dataset.qaTool || "";
      });
    });

    root.querySelector("#qa-new-post-form")?.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      if (state.submitting) return;
      const title = (root.querySelector("#qa-post-title")?.value || "").trim();
      const tool_used = (root.querySelector("#qa-post-tool")?.value || "").trim();
      const body = (root.querySelector("#qa-post-body")?.value || "").trim();
      const author_name = (root.querySelector("#qa-post-author")?.value || "").trim() || "匿名同学";
      const author_tag = (root.querySelector("#qa-post-tag")?.value || "").trim();
      const errEl = root.querySelector("#qa-new-error");
      const showErr = (m) => {
        if (!errEl) return;
        errEl.textContent = m;
        errEl.classList.remove("hidden");
      };

      if (title.length < 2) return showErr("标题至少需要 2 个字");
      if (body.length < 4) return showErr("正文至少需要 4 个字");
      const bad = clientValidateClean(`${title}\n${body}\n${tool_used}\n${author_name}\n${author_tag}`);
      if (bad) return showErr(bad);

      errEl?.classList.add("hidden");
      state.submitting = true;
      const submitBtn = root.querySelector("#qa-submit-new");
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "发布中…";
      }
      try {
        saveProfile(author_name === "匿名同学" ? "" : author_name, author_tag);
        const created = await api.createPost({
          title,
          body,
          category: state.newPostCategory,
          tool_used,
          author_name,
          author_tag,
        });
        closeModals();
        toast("发帖成功！");
        state.posts = await api.listPosts();
        location.hash = `#qa/${created.post_no}`;
      } catch (err) {
        showErr(err?.message || "发帖失败，请稍后重试");
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "立即发帖";
        }
      } finally {
        state.submitting = false;
      }
    });

    setTimeout(() => root.querySelector("#qa-post-title")?.focus(), 40);
  }

  function openAdminModal() {
    const root = ensureModalRoot();
    state.activeModal = "admin";
    const isOn = Boolean(state.adminPass);

    root.innerHTML = `
      <div class="qa-modal-backdrop" id="qa-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="qa-admin-title">
        <div class="qa-modal qa-modal-sm">
          <div class="qa-modal-head">
            <h2 id="qa-admin-title">${isOn ? "管理员模式已开启" : "进入管理员模式"}</h2>
            <button type="button" class="icon-btn" id="qa-modal-close" aria-label="关闭">${ICONS.close}</button>
          </div>
          ${
            isOn
              ? `<div class="qa-modal-form">
                  <p class="qa-admin-desc">当前已启用管理权限，可在列表中查看已隐藏内容，并在帖子内一键置顶、标为已解决、采纳回答或隐藏/删除违规内容。口令仅存于当前标签页会话中。</p>
                  <div class="qa-modal-foot-btns" style="justify-content:flex-end;">
                    <button type="button" class="qa-btn qa-btn-ghost" id="qa-admin-cancel">保持开启</button>
                    <button type="button" class="qa-btn qa-btn-danger" id="qa-admin-logout">退出管理</button>
                  </div>
                </div>`
              : `<form class="qa-modal-form" id="qa-admin-form">
                  <p class="qa-admin-desc">${
                    state.isLive
                      ? "输入初始化建表时设置的管理员口令；验证在服务端 bcrypt 校验，前端不保存明文配置。"
                      : `当前为本地预览模式，请输入演示口令 <code>${PREVIEW_ADMIN_PASS}</code> 体验管理员功能。`
                  }</p>
                  <div class="qa-field-group">
                    <label for="qa-admin-input">管理员口令</label>
                    <input type="password" id="qa-admin-input" placeholder="输入管理口令" autocomplete="off" required />
                  </div>
                  <div class="qa-form-error hidden" id="qa-admin-error"></div>
                  <div class="qa-modal-foot-btns" style="justify-content:flex-end;">
                    <button type="button" class="qa-btn qa-btn-ghost" id="qa-admin-cancel">取消</button>
                    <button type="submit" class="qa-btn qa-btn-primary" id="qa-admin-submit">验证进入</button>
                  </div>
                </form>`
          }
        </div>
      </div>
    `;

    root.querySelector("#qa-modal-close")?.addEventListener("click", closeModals);
    root.querySelector("#qa-admin-cancel")?.addEventListener("click", closeModals);
    root.querySelector("#qa-modal-backdrop")?.addEventListener("click", (ev) => {
      if (ev.target.id === "qa-modal-backdrop") closeModals();
    });

    root.querySelector("#qa-admin-logout")?.addEventListener("click", () => {
      saveAdminPass("");
      closeModals();
      toast("已退出管理员模式");
      loadAllPosts();
    });

    root.querySelector("#qa-admin-form")?.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const val = root.querySelector("#qa-admin-input")?.value || "";
      const errEl = root.querySelector("#qa-admin-error");
      const btn = root.querySelector("#qa-admin-submit");
      if (btn) {
        btn.disabled = true;
        btn.textContent = "验证中…";
      }
      try {
        const ok = await api.verifyAdmin(val);
        if (!ok) {
          if (errEl) {
            errEl.textContent = "口令错误或错误次数过多，请稍后再试";
            errEl.classList.remove("hidden");
          }
          if (btn) {
            btn.disabled = false;
            btn.textContent = "验证进入";
          }
          return;
        }
        saveAdminPass(val);
        closeModals();
        toast("已进入管理员模式");
        await loadAllPosts();
        const post = findActivePost();
        if (post) await loadRepliesFor(post.id);
      } catch (err) {
        if (errEl) {
          errEl.textContent = err?.message || "验证失败";
          errEl.classList.remove("hidden");
        }
        if (btn) {
          btn.disabled = false;
          btn.textContent = "验证进入";
        }
      }
    });

    setTimeout(() => root.querySelector("#qa-admin-input")?.focus(), 40);
  }

  /* ==================== ENTRYPOINT ==================== */
  function draw() {
    if (!state.container) return;
    if (state.postRef) renderDetailView(state.container);
    else renderBoardView(state.container);
  }

  async function render(container, postRef = "") {
    state.container = container;
    state.postRef = String(postRef || "").trim();
    await ensureConfig();
    if (!state.posts.length) {
      await loadAllPosts();
    } else {
      draw();
    }
    if (state.postRef) {
      const post = findActivePost();
      if (post) await loadRepliesFor(post.id);
      else if (!state.loading) {
        await loadAllPosts();
        const refreshed = findActivePost();
        if (refreshed) await loadRepliesFor(refreshed.id);
      }
    }
  }

  window.AlmanacQA = {
    render,
    closeModals,
    isModalOpen,
  };
})();
