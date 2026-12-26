/* noll-ui docs language: English by default, Chinese on request.
   Client-side, keyed on exact text so it never touches code samples. */
(() => {
  const KEY = "noll-lang";
  const zh = {
    /* chrome */
    "Skip to content": "跳到正文",
    "Search components": "搜索组件",
    "Search": "搜索",
    "No components match.": "没有匹配的组件",
    "Introduction": "简介",
    "Examples": "示例",
    "Theme Playground": "主题广场",
    "Theme": "主题",
    "Make your own →": "自己做一个 →",
    "Copy": "复制",
    "Copied": "已复制",
    "Copy CSS": "复制 CSS",
    "Reset": "重置",
    "Dark neutral": "深色中性",
    /* component names */
    "Banner": "横幅", "Button": "按钮", "Card": "卡片", "Checkbox": "复选框",
    "Code": "代码", "Details": "详情", "Dialog": "对话框", "Drawer": "抽屉",
    "Dropdown": "下拉框", "File": "文件", "Form": "表单", "Text": "文本输入",
    "Popover": "浮层", "Pre": "代码块", "Progress": "进度条", "Radio": "单选",
    "Range": "滑块", "Spinner": "加载", "Table": "表格", "Tabs": "标签页",
    "Tag": "标签", "Tone": "色调", "Tooltip": "提示", "Typography": "排版",
    "Utilities": "工具类", "Input": "输入",
    /* common table headings */
    "Structure": "结构", "Variants": "变体", "States": "状态", "Usage": "用法",
    "Class": "类名", "Description": "说明", "Example": "示例", "Property": "属性",
    "Default": "默认", "Type": "类型", "Basic": "基础", "Sizes": "尺寸",
    "Disabled": "禁用", "Attribute": "属性", "Data attribute": "数据属性",
    /* homepage */
    "A minimal, themeable CSS component library.": "极简、可主题化的 CSS 组件库。",
    "Write plain HTML with no classes and it’s styled. Add a class when you want a variant or more control.": "写普通的 HTML，不加类名就有样式；需要变体或更多控制时，再加一个类。",
    "Try a theme": "换个主题",
    "These are stock components, and each theme only changes a handful of CSS variables.": "这些是现成组件，主题只是改了少数几个 CSS 变量。",
    "It’s mostly HTML": "大多只是 HTML",
    "Write normal HTML, and add a class when you want a variant.": "写普通 HTML，需要变体时再加一个类。",
    "Make a page": "拼一个页面",
    "Add some blocks, pick a theme, and copy the HTML.": "选几个区块，挑个主题，复制 HTML。",
    "Using it with AI": "交给 AI 一起用",
    "If an AI is writing your front end, give it something small and predictable to build on.": "如果 AI 在写你的前端，给它一个小而可预测的基础。",
    "Build a page": "拼一个页面",
    "Star on GitHub": "在 GitHub 点星",
    "or read the llms.txt": "或读 llms.txt",
    "Install": "安装", "Open source": "开源", "How it works": "工作原理",
    "Example pages": "示例页面", "No JavaScript required": "无需 JavaScript",
  };

  /* Component page leads, keyed by slug: innerHTML so <code> survives. */
  const zhLeads = {
    banner: "全宽消息条，用于 Cookie 同意、提示与公告。可随页面流排布、吸附在区块顶部或底部，或固定在视口上。色调类（<code>.mdst-danger</code> 等）为整块染色，而不是画一条边线；显示由 <code>data-state</code> 驱动。",
    button: "按钮，支持实心与无边框变体、任意色调（<code>.mdst-danger</code> 等）、切换与禁用状态，以及三种尺寸。变体只是一组变量，你也可以自定义。",
    card: "用于分组内容的容器，可选头部、主体与底部区段。",
    checkbox: "复选框，以及 <code>role=\"switch\"</code> 的开关。支持标签、选中与禁用状态。",
    code: "在文本中显示代码片段的内联代码组件。",
    details: "可展开的详情/手风琴组件，带区块变体。",
    dialog: "模态对话框组件，包含头部、主体、底部结构，以及多种尺寸。",
    drawer: "基于原生 <code>&lt;dialog&gt;</code> 的侧边面板。自带遮罩、焦点陷阱、Esc 关闭与无障碍。",
    dropdown: "原生 <code>&lt;select&gt;</code>，提供无边框与内联变体和多种尺寸。",
    "file-input": "原生文件输入框，带样式化的“选择文件”按钮。无需 JavaScript。",
    form: "普通表单的结构层：字段在标签下堆叠，fieldset 有边框与 legend，无效字段及其后的 <code>&lt;small&gt;</code> 显示错误色。零优先级，你自己的样式永远胜出。",
    input: "文本、email、number、search、tel 与 url 输入框，以及 textarea。无类名或 <code>.mdst-input</code> 均可样式化，支持无边框、聚焦与无效状态。",
    popover: "用于菜单、选择器和其他浮层内容的面板，使用原生 Popover API。<code>.mdst-ui</code> 内任何带 <code>[popover]</code> 属性的元素无需类名即可样式化；其他位置用 <code>.mdst-popover</code>。用 <code>popovertarget</code> 或 <code>command</code> 打开，无需 JavaScript。",
    pre: "预格式化的代码块组件，用于显示多行代码。",
    progress: "为原生 <code>&lt;progress&gt;</code> 元素提供样式，带尺寸变体与任意色调（<code>.mdst-danger</code> 等）。",
    radio: "单选按钮，支持标签、分组布局与可选卡片。",
    range: "与库中其他组件风格一致的滑块。",
    spinner: "使用 CSS 边框与旋转的加载动画。继承上下文颜色，带尺寸变体。",
    table: "表格组件，带弱化标题、加粗合计页脚，以及有边框、条纹、小号、等宽与堆叠变体。",
    tabs: "由 <code>data-state</code> 驱动的标签页界面，带药丸、垂直与小号变体。",
    tag: "用于状态、分类与元数据的内联标签。支持实心、浅色与无边框变体、任意色调（<code>.mdst-danger</code> 等），以及可选的关闭按钮。",
    tone: "一套状态类，适用于所有带颜色的组件：<code>.mdst-danger</code>、<code>.mdst-success</code>、<code>.mdst-warning</code>、<code>.mdst-info</code>。可用于按钮、标签、横幅与进度条。设置 <code>--mdst-tone</code> 自定义。",
    tooltip: "基于原生 Popover API 与 CSS 锚点定位的提示组件。",
    typography: "标题、正文、内联元素、引用与列表，以及无类名的描述列表、figure、标题组与导航中的当前链接。",
    utilities: "用于常见文本模式的小工具类：仅屏幕阅读器可见、截断、弱化与等宽。",
  };

  const ATTRS = ["placeholder", "aria-label", "title"];
  const SKIP = /^(SCRIPT|STYLE|TEXTAREA|CODE|PRE)$/;
  const savedAttr = new WeakMap();

  function currentLang() {
    const q = new URLSearchParams(location.search).get("lang");
    if (q === "zh" || q === "en") return q;
    try { return localStorage.getItem(KEY) || "en"; } catch { return "en"; }
  }

  function eachText(root, fn) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const p = node.parentElement;
        if (!p || SKIP.test(p.tagName)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(fn);
  }

  function slug() {
    const base = (window.SITE_BASE || "/noll-ui").replace(/\/$/, "");
    let path = location.pathname;
    if (path.startsWith(base)) path = path.slice(base.length);
    return path.split("/").filter(Boolean)[0] || "";
  }

  function apply(lang) {
    const on = lang === "zh";
    document.documentElement.lang = on ? "zh-CN" : "en";
    eachText(document.body, (node) => {
      if (node.__en === undefined) node.__en = node.nodeValue;
      const raw = node.__en;
      const key = raw.trim();
      const hit = on ? zh[key] : undefined;
      node.nodeValue = hit ? raw.replace(key, hit) : raw;
    });
    document.querySelectorAll("[placeholder],[aria-label],[title]").forEach((el) => {
      let saved = savedAttr.get(el);
      if (!saved) {
        saved = {};
        ATTRS.forEach((a) => { if (el.hasAttribute(a)) saved[a] = el.getAttribute(a); });
        savedAttr.set(el, saved);
      }
      ATTRS.forEach((a) => {
        if (saved[a] == null) return;
        el.setAttribute(a, on && zh[saved[a]] ? zh[saved[a]] : saved[a]);
      });
    });
    const lead = document.querySelector(".component-lead");
    if (lead) {
      if (lead.__en === undefined) lead.__en = lead.innerHTML;
      const t = on && zhLeads[slug()];
      lead.innerHTML = t || lead.__en;
    }
    const title = document.querySelector("title");
    if (title && title.__en === undefined) title.__en = title.textContent;
    if (title) {
      const parts = title.__en.split(" | ");
      const head = parts[0];
      parts[0] = on && zh[head] ? zh[head] : head;
      title.textContent = parts.join(" | ");
    }
    const btn = document.getElementById("lang-toggle");
    if (btn) {
      btn.textContent = on ? "EN" : "中文";
      btn.setAttribute("aria-label", on ? "Switch to English" : "切换到中文");
    }
  }

  function setLang(lang) {
    try { localStorage.setItem(KEY, lang); } catch {}
    apply(lang);
  }

  function init() {
    const btn = document.getElementById("lang-toggle");
    if (btn) btn.addEventListener("click", () => setLang(currentLang() === "zh" ? "en" : "zh"));
    apply(currentLang());
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
