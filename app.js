(function () {
  var S = window.SEED, E = window.EP, C = window.EPC;
  function $(s) { return document.querySelector(s); }
  function $all(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var LS = "ep22-";
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(LS + k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch (e) {} }
  function download(name, blob) { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); }
  function csv(rows) { return "\ufeff" + rows.map(function (r) { return r.map(function (c) { c = String(c == null ? "" : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(","); }).join("\n"); }
  function f2(n) { return (Math.round(n * 100) / 100).toFixed(2); }
  function sgn(n) { return '<span class="' + (n < 0 ? "dn" : "up") + '">' + (n < 0 ? "▼" : "▲") + " " + f2(Math.abs(n)).replace(/^-/, "−") + "</span>"; } // 负号用真正的减号「−」
  var RM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js");

  // 标签页：分段控件，滑块跟着选中项移动；键盘左右键 / Home / End 切换
  var tabs = $all("#pt [role=tab]"), thumb = $(".tabs .thumb");
  function moveThumb() { var t = tabs.filter(function (b) { return b.getAttribute("aria-selected") === "true"; })[0]; if (!t || !thumb) return; thumb.style.width = t.offsetWidth + "px"; thumb.style.transform = "translateX(" + t.offsetLeft + "px)"; }
  function sel(t, focus) {
    tabs.forEach(function (b) { var on = b === t; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; document.getElementById(b.getAttribute("aria-controls")).hidden = !on; });
    if (focus) t.focus(); save("tab", t.id); moveThumb(); refresh();
  }
  tabs.forEach(function (b, i) {
    b.addEventListener("click", function () { sel(b); });
    b.addEventListener("keydown", function (e) {
      var j = e.key === "ArrowRight" ? (i + 1) % tabs.length : e.key === "ArrowLeft" ? (i - 1 + tabs.length) % tabs.length : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : -1;
      if (j >= 0) { e.preventDefault(); sel(tabs[j], true); }
    });
  });
  window.addEventListener("resize", moveThumb);
  // 窗口宽度跨过档位时按新宽度重画图表；首屏图已入场过就标成 live，重画时不重播入场动画
  var rt;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (hw) { hw.classList.add("live"); C.waterfall(hw, ex, EX.price); } refresh(); }, 160); });

  // ---------- 单品利润 ----------
  var EX = S.example;
  var DEF = { price: EX.price, cost: EX.cost, logistics: EX.logistics, returnRate: EX.returnRate, platform: "custom", tmallCat: "服饰", commission: EX.commission, payFee: S.payFee, feeBase: "effective", ads: EX.ads, adsBase: "gmv", kol: 0, resale: 0, returnCost: 0, laborMin: 0, hourly: 0 };
  var NUM = ["price", "cost", "logistics", "returnRate", "commission", "payFee", "ads", "kol", "resale", "returnCost", "laborMin", "hourly"];
  var st = Object.assign({}, DEF, load("form", {}));
  var form = $("#pf"), drawn = { one: false, cmp: false };
  function fill() { Object.keys(st).forEach(function (k) { if (form.elements[k]) form.elements[k].value = st[k]; }); form.querySelector(".tcat").hidden = st.platform !== "tmall"; note(); }
  function readForm() { Object.keys(DEF).forEach(function (k) { var el = form.elements[k]; if (!el) return; st[k] = NUM.indexOf(k) >= 0 ? Math.max(0, +el.value || 0) : el.value; }); save("form", st); }
  function note() {
    var pl = S.platforms[st.platform];
    $("#pf-note").innerHTML = pl ? esc(pl.note) + "。<b>对话原话，未核验。</b>" + (!pl.ads ? " 对话没给广告比例，广告费率保留你当前填的值。" : "") + (!pl.commission ? " 对话没给佣金数字，按 0 计。" : "") : "";
  }
  function applyPlatform() {
    var pl = S.platforms[st.platform]; form.querySelector(".tcat").hidden = st.platform !== "tmall";
    if (pl) {
      st.commission = st.platform === "tmall" ? pl.cats[st.tmallCat] : pl.commission ? E.mid(pl.commission) : 0;
      if (pl.ads) st.ads = E.mid(pl.ads);
      st.kol = pl.kol ? E.mid(pl.kol) : 0;
      st.payFee = pl.inclPay ? 0 : S.payFee;
      ["commission", "ads", "kol", "payFee"].forEach(function (k) { form.elements[k].value = st[k]; });
    }
    save("form", st); note();
  }
  function base() { var b = Object.assign({}, st); delete b.platform; delete b.tmallCat; return b; }
  function tile(cls, label, val, sub) { return '<div class="be ' + cls + '"><small>' + label + "</small><b>" + val + "</b>" + (sub ? '<span class="sub2">' + sub + "</span>" : "") + "</div>"; }
  function beText(ber, bea, r) {
    var a = ber == null ? (r.net >= 0 ? "退货率到 100% 也不亏" : "退货率为 0 也亏") : ber + "%", b = bea == null ? (r.net >= 0 ? "广告到 100% 也不亏" : "不投广告也亏") : bea + "%";
    return [a, b];
  }
  function marginTile(ber, cur) { // 安全边际：当前退货率离保本线还有多远
    if (ber == null) return ["", "", ""];
    var gap = E.r2(ber - cur);
    return gap >= 0 ? ["safe", "离保本还有 " + gap + " 个点"] : ["risk", "已越过保本线 " + f2(-gap) + " 个点"];
  }
  function renderOne() {
    var b = base(), r = E.profit(b), big = $("#r-net");
    big.className = "big " + (r.net < 0 ? "dn" : "up"); big.innerHTML = sgn(r.net) + ' <small>元</small>';
    $("#r-margin").textContent = "净利率 " + f2(r.margin) + "%（对售价）· 有效收入 " + f2(r.eff) + " 元";
    C.moneyBar($("#r-money"), $("#r-legend"), r, b.price);
    var ber = E.breakEvenReturn(b), bea = E.breakEvenAds(b), t = beText(ber, bea, r), m = marginTile(ber, b.returnRate);
    $("#r-be").innerHTML = tile(m[0], "保本退货率", t[0], m[1]) + tile("", "保本广告费率", t[1]);
    if (drawn.one) C.waterfallUpdate($("#r-wf"), r, b.price); else { C.waterfall($("#r-wf"), r, b.price); drawn.one = true; }
    $("#r-tab").innerHTML = "<tbody>" + [["有效收入", r.eff], ["采购成本", -r.cogs], ["平台费", -r.platform], ["广告", -r.ads], ["达人佣金", -r.kol], ["退货处理", -r.retLoss], ["物流包装", -r.logistics], ["工时", -r.labor], ["净利润", r.net]].map(function (x) { return "<tr><th>" + x[0] + '</th><td class="' + (x[0] === "净利润" ? (x[1] < 0 ? "dn" : "up") : "") + '">' + f2(x[1]) + "</td></tr>"; }).join("") + "</tbody>";
  }
  form.addEventListener("input", function (e) {
    readForm();
    if (e.target.name === "platform" || e.target.name === "tmallCat") applyPlatform();
    else if (["commission", "ads", "kol", "payFee"].indexOf(e.target.name) >= 0 && st.platform !== "custom") { st.platform = "custom"; form.elements.platform.value = "custom"; save("form", st); note(); form.querySelector(".tcat").hidden = true; }
    refresh();
  });
  $("#pf-ex").addEventListener("click", function () { st = Object.assign({}, DEF); fill(); save("form", st); refresh(); });
  $("#pf-reset").addEventListener("click", function () { NUM.forEach(function (k) { st[k] = 0; }); st.platform = "custom"; fill(); save("form", st); refresh(); });

  // ---------- 平台对比 ----------
  function renderCmp() {
    var b = base(), fb = Math.max(0, +$("#c-fb").value || 0), rows = E.compare(S, b, { fallbackAds: fb, tmallCat: $("#c-tcat").value });
    if (drawn.cmp) C.hBarsUpdate($("#c-bars"), rows); else { C.hBars($("#c-bars"), rows); drawn.cmp = true; }
    $("#c-tab").innerHTML = "<thead><tr><th>平台</th><th>佣金%</th><th>广告%</th><th>达人%</th><th>净利 / 件</th><th>净利率</th><th>说明</th></tr></thead><tbody>" + rows.map(function (r) {
      return '<tr data-k="' + r.key + '"><th>' + esc(r.name) + "</th><td>" + r.commission + "</td><td>" + r.ads + (r.gaps.indexOf("广告") >= 0 ? "*" : "") + "</td><td>" + r.kol + "</td><td>" + sgn(r.net) + "</td><td>" + f2(r.margin) + "%</td><td>" + (r.gaps.length ? "对话没给" + r.gaps.join("、") + (r.gaps.indexOf("广告") >= 0 ? "，广告用补位值 " + fb + "%" : "，佣金按 0") : "对话区间中值") + (r.key === "douyin" ? "；0.6–5% 已含基础费" : "") + "</td></tr>";
    }).join("") + "</tbody>";
  }
  $("#c-fb").addEventListener("input", renderCmp); $("#c-tcat").addEventListener("change", renderCmp);

  // ---------- 退货敏感度 ----------
  function renderRet() {
    var b = base(), pts = E.sensitivity(b, 0, 70, 1), be = E.breakEvenReturn(b), now = E.profit(b).net, m = marginTile(be, b.returnRate);
    C.line($("#s-chart"), pts, { to: 70, be: be, cur: b.returnRate, net: now, bands: [[30, 55, 0], [50, 60, 1]] });
    $("#s-chart").querySelectorAll("text.bandlab").forEach(function (t, i) { t.textContent = i ? "内容平台 50–60%" : "女装 30–55%"; });
    $("#s-be").innerHTML = tile("", "当前退货率 " + b.returnRate + "%", f2(now) + " 元") + tile("", "保本退货率", be == null ? "不亏" : be + "%") + tile(m[0], "安全边际", m[1]);
    var p10 = E.profit(Object.assign({}, b, { returnRate: b.returnRate + 10 })).net;
    $("#s-sum").innerHTML = "再升 10 个点净利 " + f2(p10) + " 元（<b class=\"" + (p10 < now ? "dn" : "up") + "\">少 " + f2(now - p10) + " 元</b>）。" + (be == null ? "" : "保本退货率 " + be + "%。");
    $("#s-tab").innerHTML = "<thead><tr><th>退货率</th>" + pts.filter(function (p) { return p.r % 10 === 0; }).map(function (p) { return "<th>" + p.r + "%</th>"; }).join("") + "</tr></thead><tbody><tr><th>净利 / 件</th>" + pts.filter(function (p) { return p.r % 10 === 0; }).map(function (p) { return "<td>" + sgn(p.net) + "</td>"; }).join("") + "</tbody>";
  }

  // ---------- SKU 体检 ----------
  var COLS = ["sku", "price", "cost", "qty", "returnRate", "ads", "commission", "logistics"], skuOut = [];
  function parse(txt) {
    var lines = txt.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean); if (!lines.length) return { err: "还没有内容。" };
    var head = lines[0].split(",").map(function (h) { return h.trim(); }), miss = COLS.filter(function (c) { return head.indexOf(c) < 0; });
    if (miss.length) return { err: "表头缺少：" + miss.join("、") };
    var rows = [], bad = [];
    lines.slice(1).forEach(function (l, i) {
      var c = l.split(","), o = {}; COLS.forEach(function (k) { var v = (c[head.indexOf(k)] || "").trim(); o[k] = k === "sku" ? v : +v; });
      if (!o.sku || COLS.slice(1).some(function (k) { return !isFinite(o[k]) || o[k] < 0; })) bad.push(i + 2); else rows.push(o);
    });
    return { rows: rows, bad: bad };
  }
  function runSku() {
    var p = parse($("#k-in").value); save("sku", $("#k-in").value);
    if (p.err) { $("#k-msg").textContent = p.err; $("#k-tab").innerHTML = ""; skuOut = []; return; }
    var th = +$("#k-th").value; save("th", th);
    skuOut = E.skuAudit(p.rows, Object.assign({}, S, { marginLow: th }), base());
    var flagged = skuOut.filter(function (r) { return r.highGmvLowProfit; });
    $("#k-msg").textContent = skuOut.length + " 个 SKU；" + (p.bad.length ? "第 " + p.bad.join("、") + " 行数据不全或不是数字，已跳过；" : "") + "高成交额低利润 " + flagged.length + " 个" + (flagged.length ? "：" + flagged.map(function (r) { return r.sku; }).join("、") : "");
    $("#k-tab").innerHTML = "<thead><tr><th>SKU</th><th>售价</th><th>月销量</th><th>成交额</th><th>净利率</th><th>月净利</th><th>标记</th></tr></thead><tbody>" + skuOut.map(function (r) { return '<tr class="' + (r.highGmvLowProfit ? "flag" : "") + '"><th>' + esc(r.sku) + "</th><td>" + f2(r.price) + "</td><td>" + r.qty + "</td><td>" + f2(r.gmv) + "</td><td>" + f2(r.margin) + "%</td><td>" + sgn(r.netMonth) + "</td><td>" + (r.highGmvLowProfit ? "卖得多、不赚钱" : "") + "</td></tr>"; }).join("") + "</tbody>";
  }
  $("#k-in").value = load("sku", ""); $("#k-th").value = load("th", S.marginLow);
  $("#k-run").addEventListener("click", runSku);
  $("#k-tpl").addEventListener("click", function () { download("SKU模板.csv", new Blob([csv([COLS])], { type: "text/csv;charset=utf-8" })); });
  $("#k-csv").addEventListener("click", function () { if (!skuOut.length) runSku(); if (!skuOut.length) return; download("SKU体检.csv", new Blob([csv([["sku", "售价", "月销量", "成交额", "净利率%", "月净利", "高成交额低利润"]].concat(skuOut.map(function (r) { return [r.sku, r.price, r.qty, r.gmv, r.margin, r.netMonth, r.highGmvLowProfit ? "是" : ""]; })))], { type: "text/csv;charset=utf-8" })); });

  // ---------- Excel ----------
  var B64 = window.XLSX_B64 || "";
  $("#x-size").textContent = B64 ? "约 " + Math.round(B64.length * 3 / 4 / 1024 * 10) / 10 + " KB" : "（文件缺失）";
  $("#x-dl").addEventListener("click", function () {
    var bin = atob(B64), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    download("利润模型.xlsx", new Blob([u], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
  });

  // ---------- 自检 ----------
  var ICON = { ok: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10" fill="currentColor" stroke="none"/><path d="M7.5 12.5l3 3 6-6.5" stroke="#fff"/></svg>', bad: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M8.2 8.2l7.6 7.6M15.8 8.2l-7.6 7.6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>' };
  $("#a-out").innerHTML = E.audit(S).map(function (x, i) { return '<li data-id="' + x.id + '" class="' + (x.ok ? "ok" : "bad") + '" style="--i:' + i + '"><span class="vh">' + (x.ok ? "对得上：" : "对不上：") + "</span>" + ICON[x.ok ? "ok" : "bad"] + "<span>" + esc(x.text) + "</span></li>"; }).join("");

  function refresh() {
    renderOne();
    if (!$("#p-cmp").hidden) renderCmp();
    if (!$("#p-ret").hidden) renderRet();
  }

  // ---------- 首屏：用同一个模型画示例的瀑布图，数字滚动到位 ----------
  var ex = E.profit({ price: EX.price, cost: EX.cost, commission: EX.commission, payFee: S.payFee, ads: EX.ads, adsBase: "gmv", returnRate: EX.returnRate, logistics: EX.logistics });
  var hw = $("#hero-wf"); if (hw) C.waterfall(hw, ex, EX.price);
  var exBe = E.breakEvenReturn({ price: EX.price, cost: EX.cost, commission: EX.commission, payFee: S.payFee, ads: EX.ads, adsBase: "gmv", returnRate: EX.returnRate, logistics: EX.logistics });
  var vals = { net: ex.net, be: exBe, gap: E.r2(exBe - EX.returnRate), drop: E.r2(ex.net - E.profit(Object.assign({}, { price: EX.price, cost: EX.cost, commission: EX.commission, payFee: S.payFee, ads: EX.ads, adsBase: "gmv", returnRate: EX.returnRate + 10, logistics: EX.logistics })).net) };
  $all("[data-count]").forEach(function (el) { var to = vals[el.getAttribute("data-count")]; if (to != null) el.setAttribute("data-to", to); });

  // ---------- 滚动揭示 / 图表入场 / 导航高亮 ----------
  $all("[data-stagger]").forEach(function (box) { $all(".rv", box).forEach(function (el, i) { el.style.setProperty("--d", Math.min(i, 8)); }); });
  function whenIn(els, fn) { if (!("IntersectionObserver" in window)) { els.forEach(fn); return; } var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { fn(e.target); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px", threshold: 0.15 }); els.forEach(function (el) { io.observe(el); }); }
  whenIn($all(".rv"), function (el) { el.classList.add("in"); });
  whenIn($all(".chart"), function (el) { el.classList.add("in"); setTimeout(function () { el.classList.add("live"); }, 1600); }); // 入场播完一次后进入 live：之后只做可打断的过渡
  function count(el) {
    var to = +el.getAttribute("data-to"), dec = +(el.getAttribute("data-dec") || 0), t0 = performance.now(), D = 900;
    if (RM || !isFinite(to)) { el.textContent = to.toFixed(dec); return; }
    (function step(t) { var k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3); el.textContent = (to * e).toFixed(dec); if (k < 1) requestAnimationFrame(step); })(t0);
  }
  whenIn($all("[data-count]"), count);
  var links = $all(".nav nav a"), secMap = {};
  links.forEach(function (a) { var id = a.getAttribute("href").slice(1), s = document.getElementById(id); if (s) secMap[id] = a; });
  if ("IntersectionObserver" in window) {
    var nav = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { links.forEach(function (a) { a.classList.remove("on"); }); var a = secMap[e.target.id]; if (a) { a.classList.add("on"); } } }); }, { rootMargin: "-40% 0px -55% 0px" });
    Object.keys(secMap).forEach(function (id) { nav.observe(document.getElementById(id)); });
  }

  fill();
  var lastTab = document.getElementById(load("tab", "t-one")); sel(lastTab || tabs[0]);
})();
