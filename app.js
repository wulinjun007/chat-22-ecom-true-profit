(function () {
  var S = window.SEED, E = window.EP;
  function $(s) { return document.querySelector(s); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var LS = "ep22-";
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(LS + k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch (e) {} }
  function download(name, blob) { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); }
  function csv(rows) { return "\ufeff" + rows.map(function (r) { return r.map(function (c) { c = String(c == null ? "" : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(","); }).join("\n"); }
  function f2(n) { return (Math.round(n * 100) / 100).toFixed(2); }
  function sgn(n) { return '<span class="' + (n < 0 ? "dn" : "up") + '">' + (n < 0 ? "▼ " : "▲ ") + f2(n) + "</span>"; }

  // 标签页
  var tabs = Array.prototype.slice.call(document.querySelectorAll("#pt [role=tab]"));
  function sel(t, focus) {
    tabs.forEach(function (b) { var on = b === t; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; document.getElementById(b.getAttribute("aria-controls")).hidden = !on; });
    if (focus) t.focus(); save("tab", t.id); refresh();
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
  var STEPS = [["returned", "退货未收款"], ["cogs", "采购成本"], ["platform", "平台费"], ["ads", "广告"], ["kol", "达人佣金"], ["retLoss", "退货处理"], ["logistics", "物流包装"], ["labor", "工时"]];
  function waterfall(r, price) {
    var lo = Math.min(0, r.net), hi = Math.max(price, 1), W = 560, L = 96, R = 70, rowH = 26, n = STEPS.length + 2, H = n * rowH + 10;
    var x = function (v) { return L + (v - lo) / (hi - lo) * (W - L - R); };
    var s = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="利润瀑布图：售价 ' + f2(price) + " 元，净利润 " + f2(r.net) + ' 元">';
    s += '<line x1="' + x(0) + '" y1="0" x2="' + x(0) + '" y2="' + H + '" stroke="#33302e" stroke-width="1"/>';
    var cur = price, y = 4;
    function bar(label, a, b, cls, val) {
      var x1 = Math.min(x(a), x(b)), w = Math.max(1, Math.abs(x(b) - x(a)));
      s += '<text x="' + (L - 8) + '" y="' + (y + 16) + '" text-anchor="end" font-size="13" fill="#33302e">' + label + "</text>";
      s += '<rect class="' + cls + '" x="' + x1.toFixed(1) + '" y="' + (y + 4) + '" width="' + w.toFixed(1) + '" height="16"/>';
      s += '<text x="' + (Math.max(x(a), x(b)) + 6).toFixed(1) + '" y="' + (y + 16) + '" font-size="12" fill="#33302e" font-family="ui-monospace,monospace">' + val + "</text>";
      y += rowH;
    }
    bar("售价", 0, price, "b-in", f2(price));
    STEPS.forEach(function (k) { var v = r[k[0]]; if (!v) { return; } bar(k[1], cur, cur - v, "b-out", "−" + f2(v)); cur -= v; });
    bar("净利润", 0, r.net, r.net < 0 ? "b-neg" : "b-net", f2(r.net));
    s = s.replace(/viewBox="0 0 (\d+) \d+"/, 'viewBox="0 0 $1 ' + (y + 6) + '"');
    return s + "</svg>";
  }
  function renderOne() {
    var b = base(), r = E.profit(b);
    $("#r-net").innerHTML = sgn(r.net) + ' <small>元</small>';
    $("#r-margin").textContent = "净利率 " + f2(r.margin) + "%（对售价）· 有效收入 " + f2(r.eff) + " 元";
    $("#r-wf").innerHTML = waterfall(r, b.price);
    $("#r-tab").innerHTML = "<tbody>" + [["有效收入", r.eff], ["采购成本", -r.cogs], ["平台费", -r.platform], ["广告", -r.ads], ["达人佣金", -r.kol], ["退货处理", -r.retLoss], ["物流包装", -r.logistics], ["工时", -r.labor], ["净利润", r.net]].map(function (x) { return '<tr><th>' + x[0] + '</th><td>' + f2(x[1]) + "</td></tr>"; }).join("") + "</tbody>";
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
  function renderCmp() {
    var b = base(), fb = Math.max(0, +$("#c-fb").value || 0), rows = E.compare(S, b, { fallbackAds: fb, tmallCat: $("#c-tcat").value });
    $("#c-tab").innerHTML = "<thead><tr><th>平台</th><th>佣金%</th><th>广告%</th><th>达人%</th><th>净利 / 件</th><th>净利率</th><th>说明</th></tr></thead><tbody>" + rows.map(function (r) {
      return '<tr data-k="' + r.key + '"><th>' + esc(r.name) + "</th><td>" + r.commission + "</td><td>" + r.ads + (r.gaps.indexOf("广告") >= 0 ? "*" : "") + "</td><td>" + r.kol + "</td><td>" + sgn(r.net) + "</td><td>" + f2(r.margin) + "%</td><td>" + (r.gaps.length ? "对话没给" + r.gaps.join("、") + (r.gaps.indexOf("广告") >= 0 ? "，广告用补位值 " + fb + "%" : "，佣金按 0") : "对话区间中值") + (r.key === "douyin" ? "；0.6–5% 已含基础费" : "") + "</td></tr>";
    }).join("") + "</tbody>";
    var mx = Math.max.apply(null, rows.map(function (r) { return Math.abs(r.net); }).concat([1])), W = 560, mid = 280;
    $("#c-bars").innerHTML = '<svg viewBox="0 0 ' + W + " " + (rows.length * 30 + 10) + '" role="img" aria-label="五个平台净利润条形图">' + '<line x1="' + mid + '" y1="0" x2="' + mid + '" y2="' + (rows.length * 30 + 10) + '" stroke="#33302e"/>' + rows.map(function (r, i) {
      var w = Math.abs(r.net) / mx * 180, y = 6 + i * 30;
      return '<text x="' + (r.net < 0 ? mid + 8 : mid - 8) + '" y="' + (y + 15) + '" font-size="13" text-anchor="' + (r.net < 0 ? "start" : "end") + '" fill="#33302e">' + esc(r.name) + '</text><rect class="' + (r.net < 0 ? "b-neg" : "b-net") + '" x="' + (r.net < 0 ? mid - w : mid) + '" y="' + (y + 3) + '" width="' + Math.max(1, w).toFixed(1) + '" height="16"/><text x="' + (r.net < 0 ? mid - w - 6 : mid + w + 6).toFixed(1) + '" y="' + (y + 15) + '" font-size="12" text-anchor="' + (r.net < 0 ? "end" : "start") + '" fill="#33302e" font-family="ui-monospace,monospace">' + f2(r.net) + "</text>";
    }).join("") + "</svg>";
  }
  $("#c-fb").addEventListener("input", renderCmp); $("#c-tcat").addEventListener("change", renderCmp);

  // ---------- 退货敏感度 ----------
  function renderRet() {
    var b = base(), pts = E.sensitivity(b, 0, 70, 1), W = 640, H = 280, L = 52, R = 16, T = 16, B = 34;
    var ys = pts.map(function (p) { return p.net; }), lo = Math.min.apply(null, ys.concat([0])), hi = Math.max.apply(null, ys.concat([0]));
    if (hi === lo) hi = lo + 1;
    var x = function (r) { return L + r / 70 * (W - L - R); }, y = function (v) { return T + (hi - v) / (hi - lo) * (H - T - B); };
    var s = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="净利润随退货率变化的折线图">';
    s += '<rect class="band" x="' + x(30) + '" y="' + T + '" width="' + (x(55) - x(30)) + '" height="' + (H - T - B) + '"/><rect class="band2" x="' + x(50) + '" y="' + T + '" width="' + (x(60) - x(50)) + '" height="' + (H - T - B) + '"/>';
    s += '<text x="' + x(30) + '" y="' + (T + 12) + '" font-size="11" fill="#33302e" dx="4">女装 30–55%</text><text x="' + x(60) + '" y="' + (T + 26) + '" font-size="11" fill="#33302e" dx="4">内容平台 50–60%</text>';
    [0, 10, 20, 30, 40, 50, 60, 70].forEach(function (r) { s += '<line x1="' + x(r) + '" y1="' + (H - B) + '" x2="' + x(r) + '" y2="' + (H - B + 4) + '" stroke="#33302e"/><text x="' + x(r) + '" y="' + (H - B + 18) + '" font-size="11" text-anchor="middle" fill="#33302e">' + r + "%</text>"; });
    var ticks = 4; for (var i = 0; i <= ticks; i++) { var v = lo + (hi - lo) * i / ticks; s += '<line x1="' + L + '" y1="' + y(v) + '" x2="' + (W - R) + '" y2="' + y(v) + '" stroke="#ccc1b7" stroke-width="1"/><text x="' + (L - 6) + '" y="' + (y(v) + 4) + '" font-size="11" text-anchor="end" fill="#33302e">' + f2(v) + "</text>"; }
    s += '<line x1="' + L + '" y1="' + y(0) + '" x2="' + (W - R) + '" y2="' + y(0) + '" stroke="#33302e" stroke-width="1.5"/>';
    s += '<polyline fill="none" stroke="#0d7680" stroke-width="2.5" points="' + pts.map(function (p) { return x(p.r).toFixed(1) + "," + y(p.net).toFixed(1); }).join(" ") + '"/>';
    var be = E.breakEvenReturn(b);
    if (be != null && be <= 70) s += '<circle cx="' + x(be) + '" cy="' + y(0) + '" r="5" fill="#990f3d"/><text x="' + x(be) + '" y="' + (y(0) - 10) + '" font-size="12" text-anchor="middle" fill="#990f3d" font-weight="700">保本 ' + be + "%</text>";
    var cur = Math.min(70, b.returnRate); s += '<circle cx="' + x(cur) + '" cy="' + y(E.profit(b).net) + '" r="4" fill="#33302e"/>';
    $("#s-chart").innerHTML = s + "</svg>";
    var p10 = E.profit(Object.assign({}, b, { returnRate: b.returnRate + 10 })).net, now = E.profit(b).net;
    $("#s-sum").innerHTML = "当前退货率 " + b.returnRate + "%：净利 " + f2(now) + " 元；再升 10 个点：" + f2(p10) + " 元（少 " + f2(now - p10) + " 元）。" + (be == null ? "" : "保本退货率 " + be + "%。");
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
  $("#a-out").innerHTML = E.audit(S).map(function (x) { return '<li data-id="' + x.id + '" class="' + (x.ok ? "ok" : "bad") + '">' + esc(x.text) + "</li>"; }).join("");

  function refresh() {
    renderOne();
    if (!$("#p-cmp").hidden) renderCmp();
    if (!$("#p-ret").hidden) renderRet();
  }
  fill();
  var lastTab = document.getElementById(load("tab", "t-one")); sel(lastTab || tabs[0]);
})();
