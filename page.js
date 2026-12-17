/* 页面层：头版与「一页看懂」的图、仓库清单、进场动效、导航。计算在 lib/core.js，工具状态在 app.js。 */
(function () {
  var S = window.SEED, E = window.EP, C = window.EPC, R = window.EP_REPOS || [], X = window.EP_EXTRA || [], G = window.EP_GLOBAL || null, D = window.EP_DESIGN || null;
  var doc = document, root = doc.documentElement;
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  var W = function (el) { return Math.max(280, Math.floor(el.clientWidth)); };
  var esc = C.esc, reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasIO = "IntersectionObserver" in window;
  // 例子的数字：头版和「一页看懂」都从这一个算出来，和工具同源
  var EX = Object.assign({ payFee: S.payFee }, S.example);
  var BASE = Object.assign({}, EX, { feeBase: "effective", adsBase: "gmv", kol: 0, resale: 0, returnCost: 0, laborMin: 0, hourly: 0 });
  var R0 = E.profit(EX), BE = E.breakEvenReturn(EX), ROWS = E.compare(S, BASE, { fallbackAds: 15, tmallCat: "服饰" });

  // ---------- 进入视口才画的图：第一次带动画，之后（改宽度）直接重画 ----------
  var PAINT = {
    waffle: function (w, a) { return C.waffle(R0, EX.price, a); },
    waterfall: function (w, a) { return C.waterfall(R0, EX.price, w, a); },
    gauge: function (w) { return C.gauge(EX.returnRate, BE, w); },
    spark: function (w, a) { return C.sensitivity(BASE, w, a, true); },
    plat: function (w, a) { return C.platformBars(ROWS, w, a); },
    fees: function (w) { return C.feeRanges(S, w); }
  };
  function paintAll() {
    $$("[data-paint]").forEach(function (el) {
      var fn = PAINT[el.dataset.paint]; if (!fn) return;
      var first = !el.dataset.done, go = function (a) { el.innerHTML = fn(W(el), a); };
      if (!first || reduce || !hasIO) { go(false); el.dataset.done = 1; return; }
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { go(true); el.dataset.done = 1; io.disconnect(); } }); }, { rootMargin: "0px 0px -8% 0px" });
      io.observe(el);
    });
  }

  // ---------- 数字：从 0 数到位，只用一次 ----------
  function count(el) {
    var to = +el.dataset.count, dec = (String(el.dataset.count).split(".")[1] || "").length, t0 = null, dur = 900;
    if (reduce || !window.requestAnimationFrame) { el.textContent = to.toFixed(dec); return; }
    el.textContent = (0).toFixed(dec);
    function step(t) { if (t0 == null) t0 = t; var p = Math.min(1, (t - t0) / dur), k = 1 - Math.pow(1 - p, 3); // 减速曲线，和 --ease-decel 同向
      el.textContent = (to * k).toFixed(dec); if (p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }

  // ---------- 仓库：Top 3 放大，其余可筛选、可排序 ----------
  function renderRepos() {
    var top = $("#repo-top"), list = $("#repo-list"), chips = $("#repo-chips"); if (!top || !R.length) return;
    var fmt = function (n) { return n.toLocaleString("en-US"); };
    function bar(r) { return '<span class="sbar" aria-hidden="true">' + C.SCORE.map(function (s) { return '<i style="--c:' + s[3] + ";--w:" + r[s[0]] + '"></i>'; }).join("") + "</span>"; }
    function lic(r) { return '<span class="pill plain ' + (r.licClass === "permissive" ? "ok" : r.licClass === "copyleft" ? "warn" : "bad") + '">' + esc(r.licShort) + "</span>"; }
    function scoreText(r) { return r.extra ? "补充候选：只核对了元数据，未评分、未试跑" : r.total + " / 100（适配 " + r.fit + "、协同 " + r.col + "、追踪 " + r.run + "、维护 " + r.mt + "）"; }
    function scCell(r) { return r.extra ? '<span class="note sc-na">未评分</span>' : bar(r) + "<b>" + r.total + "</b>"; }
    top.innerHTML = R.filter(function (r) { return r.tested; }).slice(0, 3).map(function (r) {
      return '<article class="tile repo rv"><p class="tile-k"><span class="rank">#' + (r.rank < 10 ? "0" : "") + r.rank + '</span><span class="pill ok">实测通过</span></p><p class="name"><a href="https://github.com/' + r.name + '">' + esc(r.name) + "</a></p><p>" + esc(r.mech) + '</p><div class="total"><b>' + r.total + '</b><span>/ 100</span></div>' + bar(r) + '<p class="note">' + esc(r.note.replace(/^t\d：/, "")) + "</p><p class=\"note\">" + esc(r.licShort) + " · ★ " + fmt(r.stars) + " · 最新提交 " + r.date + "</p></article>";
    }).join("");
    var all = R.slice(3).map(function (r, i) { return [r, r.rank]; }).concat(X.map(function (r) { return [r, "补"]; })); // 「补」= 补充候选（未评分、未试跑）
    list.innerHTML = all.map(function (p) {
      var r = p[0], n = p[1], url = "https://github.com/" + r.name;
      return '<div class="rrow" data-cat="' + esc(r.cat) + '" data-lic="' + r.licClass + '" data-test="' + (r.tested ? 1 : 0) + '" data-score="' + r.total + '" data-stars="' + r.stars + '" data-extra="' + (r.extra ? 1 : 0) + '"><span class="rank">' + (typeof n === "number" ? (n < 10 ? "0" : "") + n : n) + '</span><div class="id"><span class="nm"><a href="' + url + '">' + esc(r.name) + '</a></span><span class="mech">' + esc(r.mech) + (r.tip ? " · " + esc(r.tip) : "") + '</span></div><div class="sc" title="' + scoreText(r) + '">' + scCell(r) + "</div><div class=\"meta\">" + lic(r) + '<span>★ ' + fmt(r.stars) + "</span><span>" + (r.extra ? "补充候选 · 元数据已核对" : r.tested ? "实测通过" : "未试跑") + " · " + r.date + "</span></div></div>";
    }).join("");
    var cats = []; R.concat(X).forEach(function (r) { if (cats.indexOf(r.cat) < 0) cats.push(r.cat); });
    var cat = "全部", sort = "score";
    chips.innerHTML = [["全部", "全部"], ["已评分", "已评分"], ["补充候选", "补充候选"]].concat(cats.map(function (c) { return [c, c]; })).concat([["非宽松许可", "非宽松许可"]]).map(function (c) { return '<button type="button" class="chip" data-cat="' + esc(c[0]) + '" aria-pressed="' + (c[0] === cat) + '">' + esc(c[1]) + "</button>"; }).join("") + '<span class="chip-gap" aria-hidden="true"></span><button type="button" class="chip" data-sort="score" aria-pressed="true">按评分</button><button type="button" class="chip" data-sort="stars" aria-pressed="false">按星数</button>';
    function apply() {
      var n = 0, rows = $$(".rrow", list);
      rows.forEach(function (el) { var ok = cat === "全部" || (cat === "已评分" ? el.dataset.extra !== "1" : cat === "补充候选" ? el.dataset.extra === "1" : cat === "非宽松许可" ? el.dataset.lic !== "permissive" : el.dataset.cat === cat); el.dataset.hit = ok ? 1 : 0; if (ok) n++; });
      rows.sort(function (a, b) { return (+b.dataset[sort]) - (+a.dataset[sort]); }).forEach(function (el) { list.appendChild(el); });
      $("#repo-count").textContent = "显示 " + n + " 个";
      $$("[data-cat]", chips).forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.cat === cat); });
      $$("[data-sort]", chips).forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.sort === sort); });
    }
    chips.addEventListener("click", function (e) { var b = e.target.closest(".chip"); if (!b) return; if (b.dataset.cat) cat = b.dataset.cat; if (b.dataset.sort) sort = b.dataset.sort; apply(); });
    apply();
  }

  // ---------- 全球对照（数据来自 data/global.js，全部带来源） ----------
  function renderGlobal() {
    var box = $("#global-bento"); if (!box || !G) return;
    var P = G.platforms, MAX = 20;
    var rows = P.map(function (p) {
      var a = p.lo / MAX * 100, b = p.hi / MAX * 100, t = p.typical / MAX * 100;
      return '<div class="gr"><span class="gr-n">' + esc(p.name) + '</span><span class="gr-t" aria-hidden="true"><i class="gr-r" style="--a:' + a.toFixed(1) + ';--b:' + b.toFixed(1) + '"></i><i class="gr-d" style="--t:' + t.toFixed(1) + '"></i></span><b class="num">' + esc(p.headline) + '</b></div>';
    }).join("");
    var srcList = P.map(function (p) {
      return '<li><div><a href="' + p.url + '" target="_blank" rel="noopener">' + esc(p.name) + " · " + esc(p.src) + "</a><p>" + esc(p.detail) + " 不含：" + esc(p.excludes) + '</p></div><span>官方页面 · ' + esc(G.queried_at) + "</span></li>";
    }).join("");
    box.innerHTML =
      '<article class="tile t-7 rv"><h3 class="tile-k">平台先拿走多少 <span class="pill ok">官方页面已核</span></h3>' +
      '<div class="gr-legend"><span><i class="lg-r" aria-hidden="true"></i>常见区间</span><span><i class="lg-d" aria-hidden="true"></i>典型值 / 最低档</span><span>刻度 0–20%，按成交价计</span></div>' +
      '<div class="gr-wrap">' + rows + '</div>' +
      '<p>均不含广告、物流仓储与退货。eBay 另加每单 $0.40（订单 &gt; $10）；Etsy 另加支付处理费；Shopify 是自建站工具（0% 佣金，刷卡特 2.9% + $0.30 起）；Stripe 只负责收款。' + esc(G.chinaRef) + '——两列不是同一把尺子，不能直接相减。</p></article>' +
      '<article class="tile t-5 rv"><h3 class="tile-k">口径提醒 <span class="pill warn">6 条</span></h3><ul class="caveat">' + G.caveats.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul></article>" +
      G.benchmarks.map(function (b, i) {
        return '<article class="tile t-3 stat rv"><p class="tile-k">' + esc(b.title) + '</p><p class="big' + (b.big.length > 5 ? ' long' : '') + '">' + esc(b.big) + '<small>' + esc(b.unit) + '</small></p><p>' + esc(b.text) + '</p><p class="note">' + (b.url ? '<a href="' + b.url + '" target="_blank" rel="noopener">' + esc(b.src) + "</a>" : esc(b.src)) + "</p></article>";
      }).join("") +
      '<article class="tile t-12 rv"><h3 class="tile-k">全球对照 · 来源明细 <span class="pill plain">2026-12-18 抓取</span></h3><ul class="src-list">' + srcList + '</ul></article>';
  }

  // ---------- 设计依据（数据来自 data/design.js） ----------
  function renderDesign() {
    var box = $("#design-body"); if (!box || !D) return;
    var T = D.top50, doms = [];
    T.forEach(function (r) { if (doms.indexOf(r.domain) < 0) doms.push(r.domain); });
    var motion = D.motion.map(function (m) {
      return '<div class="mt"><div class="mt-h"><b>' + esc(m.sys) + '</b><span>' + esc(m.repo) + " · <code>" + esc(m.file) + "</code></span></div><p><i>时长</i>" + esc(m.durations) + "</p><p><i>缓动</i>" + esc(m.easings) + "</p></div>";
    }).join("");
    var rules = D.rules.map(function (r) { return '<div class="tile rule rv"><i>' + esc(r.n) + "</i><b>" + esc(r.t) + "</b><p>" + esc(r.d) + '</p><p class="note">依据：' + esc(r.s) + "</p></div>"; }).join("");
    var ds = T.map(function (r) {
      return '<div class="dsr" data-dom="' + esc(r.domain) + '"><span class="rank">' + String(r.rank).padStart(2, "0") + '</span><a class="nm" href="https://github.com/' + r.name + '" target="_blank" rel="noopener">' + esc(r.name) + '</a><span class="ds-what">' + esc(r.what) + '</span><span class="ds-lic">' + esc(r.lic) + '</span><b class="num">' + r.stars.toLocaleString("en-US") + "</b></div>";
    }).join("");
    var chips = ['<button type="button" class="chip" data-dom="全部" aria-pressed="true">全部 50</button>'].concat(doms.map(function (d) { return '<button type="button" class="chip" data-dom="' + esc(d) + '" aria-pressed="false">' + esc(d) + " " + T.filter(function (r) { return r.domain === d; }).length + "</button>"; })).join("");
    box.innerHTML =
      '<div class="tile rv" style="margin-bottom:var(--gap)"><h3 class="tile-k">动效令牌：摘自各设计系统的源码令牌文件 <span class="pill plain">原样抄录</span></h3><div class="motion">' + motion + "</div></div>" +
      '<div class="rules">' + rules + "</div>" +
      '<div class="tile rv" style="margin-top:var(--gap)"><h3 class="tile-k">GitHub 上星数最高的 50 个设计系统 / 组件库 / UI 框架 <span class="pill plain">查于 2026-12-18</span></h3>' +
      '<p class="note">按星数排序，排除已归档仓库与空仓库。另有核实但未进前 50：Tencent/tdesign-vue-next、primer/react、primer/primitives、radix-ui/colors、kiwicom/orbit、patternfly/patternfly、salesforce/design-system-react。</p>' +
      '<div class="chips" id="ds-chips" role="group" aria-label="按类别筛选设计系统">' + chips + '</div>' +
      '<div class="ds-list" id="ds-list">' + ds + "</div></div>";
    var cl = $("#ds-chips"), list = $("#ds-list");
    cl.addEventListener("click", function (e) { var b = e.target.closest(".chip"); if (!b) return; $$("[data-dom]", cl).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); $$(".dsr", list).forEach(function (r) { r.hidden = !(b.dataset.dom === "全部" || r.dataset.dom === b.dataset.dom); }); });
  }

  // ---------- 对话自检（短标签版） ----------
  var SHORT = { EX: "示例没给结果，复算为 7.8 元", RET10: "「每升 10 个点吃掉全部利润」成立", COGS: "采购成本与二次销售损耗重叠", DY: "抖音三项相加，对不上「综合 30–60%」", FEES: "天猫 1.1–5.6%、京东 1.6–8.6%（只做加法）", BASE: "平台费基数没写清", XLSX: "附件 xlsx 拿不到" };
  var au = $("#b-aud"); if (au) au.innerHTML = E.audit(S).map(function (x) { return '<li class="' + (x.ok ? "ok" : "bad") + '">' + esc(SHORT[x.id] || x.id) + "</li>"; }).join("");

  // ---------- 进场：格子按顺序淡入上移，一次性 ----------
  function initReveal() {
    $$(".bento, .qa, .risks, .models, .reqs, .tiers, .rounds, .stats, .trials, .repo-top, .rules").forEach(function (g) { $$(".rv", g).forEach(function (el, i) { el.style.setProperty("--n", Math.min(i, 11)); }); });
    if (reduce || !hasIO) { $$(".rv").forEach(function (el) { el.classList.add("in"); }); return; }
    var ro = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); ro.unobserve(e.target); } }); }, { rootMargin: "0px 0px -6% 0px", threshold: 0.04 });
    $$(".rv").forEach(function (el) { ro.observe(el); });
  }

  // ---------- 导航：当前章节、阅读进度、手机目录、带标签的深链接 ----------
  function initNav() {
    var links = $$(".nav-links a"), secs = links.map(function (a) { return doc.getElementById(a.getAttribute("href").slice(1)); }), bar = $("#progress"), ticking = false;
    function onScroll() {
      ticking = false; var h = root.scrollHeight - innerHeight;
      bar.style.setProperty("--p", (h > 0 ? Math.min(1, scrollY / h) : 0).toFixed(4));
      var cur = -1; secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= 150) cur = i; });
      links.forEach(function (a, i) { a.classList.toggle("on", i === cur); });
    }
    function req() { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }
    addEventListener("scroll", req, { passive: true }); addEventListener("resize", req); onScroll();
    var mb = $(".menu-btn"), menu = $("#menu");
    function setMenu(open) { menu.hidden = !open; mb.setAttribute("aria-expanded", open); }
    mb.addEventListener("click", function () { setMenu(menu.hidden); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { setMenu(false); mb.focus(); } });
    $$("[data-tab]").forEach(function (a) { a.addEventListener("click", function () { var b = doc.getElementById(a.dataset.tab); if (b) b.click(); }); });
  }

  // ---------- 改宽度：只重画，不重播动画 ----------
  var rt; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(paintAll, 150); });
  // 工具第一次进入视口时，让它的图带一次动画
  renderRepos(); renderGlobal(); renderDesign(); paintAll(); initReveal(); initNav();
  $$("[data-count]").forEach(count);
  var tool = $("#tool");
  if (tool && hasIO && !reduce) { var to = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { doc.dispatchEvent(new Event("ep:seen")); to.disconnect(); } }); }, { rootMargin: "0px 0px -15% 0px" }); to.observe(tool); }
})();
