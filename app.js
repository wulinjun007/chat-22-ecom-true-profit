(function () {
  var S = window.SEED, E = window.EP, C = window.EPC;
  function $(s) { return document.querySelector(s); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var LS = "ep22-";
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(LS + k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch (e) {} }
  function download(name, blob) { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); }
  function csv(rows) { return "\ufeff" + rows.map(function (r) { return r.map(function (c) { c = String(c == null ? "" : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(","); }).join("\n"); }
  function f2(n) { return (Math.round(n * 100) / 100).toFixed(2); }
  function money(n) { return (n < 0 ? "−" : "") + Math.abs(n).toFixed(2); } // 负号用 U+2212，和图表一致
  function sgn(n) { return '<span class="' + (n < 0 ? "dn" : "up") + '"><i>' + (n < 0 ? "▼" : "▲") + "</i>" + money(n) + "</span>"; }
  function W(el) { return Math.max(280, Math.floor(el.clientWidth)); } // 图表宽度跟容器走，字号不随缩放变小

  // 标签页：iOS 分段控件，滑块跟着选中的标签走
  var tabs = Array.prototype.slice.call(document.querySelectorAll("#pt [role=tab]")), thumb = $("#pt .tab-thumb");
  function move(t) { if (!t) return; thumb.style.width = t.offsetWidth + "px"; thumb.style.transform = "translateX(" + t.offsetLeft + "px)"; }
  function sel(t, focus, anim) {
    tabs.forEach(function (b) { var on = b === t; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; document.getElementById(b.getAttribute("aria-controls")).hidden = !on; });
    if (focus) t.focus();
    save("tab", t.id); move(t); refresh(anim);
  }
  tabs.forEach(function (b, i) {
    b.addEventListener("click", function () { sel(b); });
    b.addEventListener("keydown", function (e) {
      var j = e.key === "ArrowRight" ? (i + 1) % tabs.length : e.key === "ArrowLeft" ? (i - 1 + tabs.length) % tabs.length : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : -1;
      if (j >= 0) { e.preventDefault(); sel(tabs[j], true); }
    });
  });

  // ---------- 单品利润 ----------
  var EX = S.example;
  var DEF = { price: EX.price, cost: EX.cost, logistics: EX.logistics, returnRate: EX.returnRate, platform: "custom", tmallCat: "服饰", commission: EX.commission, payFee: S.payFee, feeBase: "effective", ads: EX.ads, adsBase: "gmv", kol: 0, resale: 0, returnCost: 0, laborMin: 0, hourly: 0 };
  var NUM = ["price", "cost", "logistics", "returnRate", "commission", "payFee", "ads", "kol", "resale", "returnCost", "laborMin", "hourly"];
  var st = Object.assign({}, DEF, load("form", {}));
  var form = $("#pf");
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
  function renderOne(anim) {
    var b = base(), r = E.profit(b);
    $("#r-net").innerHTML = sgn(r.net) + ' <small>元</small>';
    $("#r-margin").textContent = "净利率 " + f2(r.margin) + "%（对售价）· 有效收入 " + f2(r.eff) + " 元";
    $("#r-waffle").innerHTML = C.waffle(r, b.price, anim);
    $("#r-wf").innerHTML = C.waterfall(r, b.price, W($("#r-wf")), anim);
    $("#r-tab").innerHTML = "<tbody>" + [["有效收入", r.eff], ["采购成本", -r.cogs], ["平台费", -r.platform], ["广告", -r.ads], ["达人佣金", -r.kol], ["退货处理", -r.retLoss], ["物流包装", -r.logistics], ["工时", -r.labor], ["净利润", r.net]].map(function (x) { return '<tr><th>' + x[0] + '</th><td>' + money(x[1]) + "</td></tr>"; }).join("") + "</tbody>";
    var ber = E.breakEvenReturn(b), bea = E.breakEvenAds(b);
    $("#r-be").innerHTML = "保本退货率：<b>" + (ber == null ? (r.net >= 0 ? "退货率到 100% 也不亏" : "退货率为 0 也亏") : ber + "%") + "</b>　保本广告费率：<b>" + (bea == null ? (r.net >= 0 ? "广告到 100% 也不亏" : "不投广告也亏") : bea + "%") + "</b>";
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
  function renderCmp(anim) {
    var b = base(), fb = Math.max(0, +$("#c-fb").value || 0), rows = E.compare(S, b, { fallbackAds: fb, tmallCat: $("#c-tcat").value });
    $("#c-tab").innerHTML = "<thead><tr><th>平台</th><th>佣金%</th><th>广告%</th><th>达人%</th><th>净利 / 件</th><th>净利率</th><th>说明</th></tr></thead><tbody>" + rows.map(function (r) {
      return '<tr data-k="' + r.key + '"><th>' + esc(r.name) + "</th><td>" + r.commission + "</td><td>" + r.ads + (r.gaps.indexOf("广告") >= 0 ? "*" : "") + "</td><td>" + r.kol + "</td><td>" + sgn(r.net) + "</td><td>" + f2(r.margin) + "%</td><td>" + (r.gaps.length ? "对话没给" + r.gaps.join("、") + (r.gaps.indexOf("广告") >= 0 ? "，广告用补位值 " + fb + "%" : "，佣金按 0") : "对话区间中值") + (r.key === "douyin" ? "；0.6–5% 已含基础费" : "") + "</td></tr>";
    }).join("") + "</tbody>";
    $("#c-bars").innerHTML = C.platformBars(rows, W($("#c-bars")), anim);
  }
  $("#c-fb").addEventListener("input", renderCmp); $("#c-tcat").addEventListener("change", renderCmp);

  // ---------- 退货敏感度 ----------
  function renderRet(anim) {
    var b = base(), now = E.profit(b).net, be = E.breakEvenReturn(b), p10 = E.profit(Object.assign({}, b, { returnRate: b.returnRate + 10 })).net;
    $("#s-chart").innerHTML = C.sensitivity(b, W($("#s-chart")), anim);
    $("#s-sum").innerHTML = "当前退货率 " + b.returnRate + "%：净利 " + f2(now) + " 元；再升 10 个点：" + f2(p10) + " 元（少 " + money(now - p10) + " 元）。" + (be == null ? "" : "保本退货率 " + be + "%。");
    $("#s-tab").innerHTML = "<thead><tr><th>退货率</th>" + E.sensitivity(b, 0, 70, 10).map(function (p) { return "<th>" + p.r + "%</th>"; }).join("") + "</tr></thead><tbody><tr><th>净利 / 件</th>" + E.sensitivity(b, 0, 70, 10).map(function (p) { return "<td>" + sgn(p.net) + "</td>"; }).join("") + "</tr></tbody>";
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
  $("#a-out").innerHTML = E.audit(S).map(function (x) { return '<li data-id="' + x.id + '" class="' + (x.ok ? "ok" : "bad") + '"><b class="' + (x.ok ? "ok" : "bad") + '">' + (x.ok ? "对得上" : "对不上") + "</b>" + esc(x.text) + "</li>"; }).join("");

  function refresh(anim) {
    renderOne(anim);
    if (!$("#p-cmp").hidden) renderCmp(anim);
    if (!$("#p-ret").hidden) renderRet(anim);
  }
  // 图表第一次进入视口时带一次动画（page.js 派发）；之后改宽度只重画、不重播
  var seen = false;
  document.addEventListener("ep:seen", function () { if (!seen) { seen = true; refresh(true); } });
  var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { move(tabs.filter(function (b) { return b.getAttribute("aria-selected") === "true"; })[0]); refresh(); }, 150); });
  fill();
  var lastTab = document.getElementById(load("tab", "t-one"));
  thumb.style.transition = "none"; sel(lastTab || tabs[0]); // 第一帧直接到位，不从左侧滑过来
  requestAnimationFrame(function () { requestAnimationFrame(function () { thumb.style.transition = ""; }); });
})();
