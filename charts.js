/* 真实电商利润台 · 图表：只把数字画成 SVG，不含状态。宽度跟着容器走，字号不随缩放变小。
   分类色全站一致（改这里全站同步）：橙=退货未收款 灰=采购成本 蓝=平台费 紫=广告 粉=达人佣金 靛=退货处理 青=物流包装 黄=工时 绿=净利润 红=亏损 */
(function (root) {
  var C = { ink: "#f5f5f7", mute: "#a1a1a6", dim: "#86868b", grid: "rgba(255,255,255,.09)", line: "rgba(255,255,255,.2)", track: "rgba(255,255,255,.08)",
    up: "#30d158", dn: "#ff453a", orange: "#ff9f0a", returned: "#ff9f0a", cogs: "#8e8e93", platform: "#0a84ff", ads: "#bf5af2", kol: "#ff375f", retLoss: "#7d7aff", logistics: "#64d2ff", labor: "#ffd60a" };
  var NAME = { returned: "退货未收款", cogs: "采购成本", platform: "平台费", ads: "广告", kol: "达人佣金", retLoss: "退货处理", logistics: "物流包装", labor: "工时" };
  var ORDER = ["returned", "cogs", "platform", "ads", "kol", "retLoss", "logistics", "labor"];
  // 仓库评分的四段：键、名称、满分、颜色
  var SCORE = [["fit", "业务适配", 40, C.platform], ["col", "协同", 30, C.logistics], ["run", "追踪恢复", 20, C.ads], ["mt", "维护许可", 10, C.cogs]];
  function f2(n) { return (Math.round(n * 100) / 100).toFixed(2); }
  function num(n) { return (n < 0 ? "−" : "") + Math.abs(n).toFixed(2); } // 金额：负号用 U+2212，和正号同宽
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function svg(cls, w, h, label, anim) { return '<svg class="chart ' + cls + (anim ? " anim" : "") + '" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="' + esc(label) + '">'; }
  function text(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.size || 13) + '" fill="' + (o.fill || C.mute) + '"' + (o.anchor ? ' text-anchor="' + o.anchor + '"' : "") + (o.w ? ' font-weight="' + o.w + '"' : "") + ' class="' + (o.cls || "") + '">' + s + "</text>"; }
  // 一笔利润结果的组成部分：有数的扣除项 + 净利润（排在最后）
  function parts(r) { return ORDER.filter(function (k) { return r[k] > 0; }).map(function (k) { return { k: k, label: NAME[k], v: r[k], color: C[k] }; }).concat(r.net > 0 ? [{ k: "net", label: "净利润", v: r.net, color: C.up }] : []); }

  // 一百格图：每格 = 售价的 1%，按扣除顺序排。不足一格的余数进位到下一格，所以一格可能是左 20% 一种色、右 80% 另一种色，100 格刚好装满
  function waffle(r, price, anim) {
    var ps = parts(r), pos = 0, i, s = svg("waffle", 100, 100, "一百格图，每格是售价的 1%：" + ps.map(function (p) { return p.label + " " + f2(p.v) + " 元"; }).join("，"), anim);
    if (!(price > 0)) price = 1;
    for (i = 0; i < 100; i++) s += '<rect x="' + (i % 10) * 10 + '" y="' + Math.floor(i / 10) * 10 + '" width="9" height="9" rx="2.2" fill="#fff" opacity=".06"/>';
    ps.forEach(function (p) {
      var end = Math.min(100, pos + p.v / price * 100);
      for (i = Math.floor(pos); i < Math.ceil(end) && i < 100; i++) {
        var from = Math.max(pos, i), take = Math.min(end, i + 1) - from, x = (i % 10) * 10 + 9 * (from - i), y = Math.floor(i / 10) * 10;
        s += '<rect class="cell" style="--i:' + Math.round(from) + '" x="' + x.toFixed(2) + '" y="' + y + '" width="' + (9 * take).toFixed(2) + '" height="9" rx="' + Math.min(2.2, 4.5 * take).toFixed(2) + '" fill="' + p.color + '"/>';
      }
      pos = end;
    });
    return s + "</svg>";
  }

  // 利润瀑布：一行一项，条从「还剩多少」往左收；虚线把上一行的终点接到下一行
  function waterfall(r, price, w, anim) {
    var ps = parts(r).filter(function (p) { return p.k !== "net"; }), lo = Math.min(0, r.net), hi = Math.max(price, 1), L = w < 420 ? 84 : 100, R = 70, rowH = 34, H = (ps.length + 2) * rowH + 6, n = 0;
    var x = function (v) { return L + (v - lo) / (hi - lo) * (w - L - R); }, cur = price, y = 4;
    var s = svg("wf", w, H, "利润瀑布图：售价 " + f2(price) + " 元，净利润 " + f2(r.net) + " 元", anim) + '<line x1="' + x(0) + '" y1="0" x2="' + x(0) + '" y2="' + H + '" stroke="' + C.line + '"/>';
    function row(label, a, b, color, val) {
      var xe = Math.max(x(a), x(b)), xb = Math.min(x(a), x(b));
      s += text(L - 12, y + 19, label, { anchor: "end" });
      s += '<rect class="bar" style="--i:' + (n++) + '" x="' + xb.toFixed(1) + '" y="' + y + '" width="' + Math.max(1.5, xe - xb).toFixed(1) + '" height="22" rx="7" fill="' + color + '"/>';
      s += text(xe + 8, y + 19, val, { fill: C.ink, cls: "num" });
      y += rowH;
    }
    function link(v) { s += '<line x1="' + x(v) + '" y1="' + (y - rowH + 22) + '" x2="' + x(v) + '" y2="' + y + '" stroke="' + C.grid + '" stroke-dasharray="2 4"/>'; }
    row("售价", 0, price, C.ink, f2(price));
    ps.forEach(function (p) { link(cur); row(p.label, cur, cur - p.v, p.color, "−" + f2(p.v)); cur -= p.v; });
    link(cur);
    row("净利润", 0, r.net, r.net < 0 ? C.dn : C.up, num(r.net));
    return s + "</svg>";
  }

  // 平台对比：中线是 0，向右赚、向左亏
  function platformBars(rows, w, anim) {
    var L = w < 420 ? 76 : 88, R = 62, rowH = 40, H = rows.length * rowH + 4, plot = w - L - R, mid = L + plot / 2, s = svg("pbars", w, H, "五个平台的净利润：" + rows.map(function (r) { return r.name + " " + num(r.net) + " 元"; }).join("，"), anim);
    var mx = Math.max.apply(null, rows.map(function (r) { return Math.abs(r.net); }).concat([1]));
    s += '<line x1="' + mid + '" y1="0" x2="' + mid + '" y2="' + H + '" stroke="' + C.line + '"/>';
    rows.forEach(function (r, i) {
      var bw = Math.abs(r.net) / mx * (plot / 2 - (w < 420 ? 52 : 66)), y = 4 + i * rowH, neg = r.net < 0, x0 = neg ? mid - bw : mid;
      s += text(L - 12, y + 20, esc(r.name), { anchor: "end" });
      s += '<rect class="bar ' + (neg ? "bar-r" : "bar-l") + '" style="--i:' + i + '" x="' + x0.toFixed(1) + '" y="' + (y + 4) + '" width="' + Math.max(1.5, bw).toFixed(1) + '" height="22" rx="7" fill="' + (neg ? C.dn : C.up) + '"/>';
      s += text(neg ? x0 - 8 : x0 + bw + 8, y + 20, num(r.net), { anchor: neg ? "end" : "start", fill: C.ink, cls: "num" });
    });
    return s + "</svg>";
  }

  // 费率结构：一个平台一行。实色 = 各项最低值相加，半透明 = 最多再加多少；都画在 0–85% 的同一把尺子上
  function feeRanges(S, w) {
    var pay = S.payFee, MAX = 85, L = w < 420 ? 78 : 94, R = w < 420 ? 86 : 104, x = function (v) { return L + v / MAX * (w - L - R); }, r2 = function (v) { return Math.round(v * 100) / 100; };
    var groups = Object.keys(S.platforms).map(function (k) {
      var p = S.platforms[k], base = p.inclPay ? 0 : pay;
      var rows = [
        { lo: p.commission == null ? base : r2(p.commission[0] + base), hi: p.commission == null ? base : r2(p.commission[1] + base), color: C.platform, gap: p.commission == null ? "类目扣点没给" : "" },
        { lo: p.ads ? p.ads[0] : 0, hi: p.ads ? p.ads[1] : 0, color: C.ads, gap: p.ads ? "" : "广告比例没给" },
        { lo: p.kol ? p.kol[0] : 0, hi: p.kol ? p.kol[1] : 0, color: C.kol, gap: "" } // 没给达人佣金的平台和 core.compare 一样按 0 计，不画也不标缺口
      ];
      return { key: k, name: p.name, rows: rows, lo: r2(rows.reduce(function (a, r) { return a + r.lo; }, 0)), hi: r2(rows.reduce(function (a, r) { return a + r.hi; }, 0)), gaps: rows.filter(function (r) { return r.gap; }).map(function (r) { return r.gap; }), claim: p.total || null };
    });
    var y = 6, s = svg("fees", w, 0, "五个平台的费率结构（占成交额的比例）：" + groups.map(function (g) { return g.name + " " + g.lo + "–" + g.hi + "%"; }).join("，"));
    groups.forEach(function (g, i) {
      function seg(r, from, len, faint) { var bw = x(from + len) - x(from); return '<rect class="bar bar-l" style="--i:' + i + '" x="' + x(from).toFixed(1) + '" y="' + (y + 7) + '" width="' + Math.max(1.2, bw).toFixed(1) + '" height="16" rx="4" fill="' + r.color + '"' + (faint ? ' opacity=".42"' : "") + '/>'; }
      s += text(L - 12, y + 20, esc(g.name), { anchor: "end", fill: C.ink }) + (g.gaps.length ? text(L - 12, y + 36, g.gaps.join("、"), { anchor: "end", size: 11, fill: C.dim }) : "");
      s += '<rect x="' + L + '" y="' + (y + 7) + '" width="' + (w - L - R).toFixed(1) + '" height="16" rx="8" fill="' + C.track + '"/>';
      var cur = 0; g.rows.forEach(function (r) { if (r.lo) { s += seg(r, cur, r.lo); cur += r.lo; } }); // 先画各项最低值
      cur = 0; g.rows.forEach(function (r) { if (r.hi > r.lo) { s += seg(r, g.lo + cur, r.hi - r.lo, true); cur += r.hi - r.lo; } }); // 再接半透明的「最多再加多少」
      s += text(w, y + 20, g.lo + "–" + g.hi + "%", { anchor: "end", size: 13, fill: C.ink, cls: "num" });
      y += g.gaps.length ? 52 : 44;
      if (g.claim) { // 对话自己给的「综合」区间：空心斜纹条，和实心合计条对照
        var id = "fr" + i;
        s += '<defs><pattern id="' + id + '" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6 L6 0 M-1 1 L1 -1 M5 7 L7 5" stroke="' + C.dim + '" stroke-width="1"/></pattern></defs>';
        s += '<rect x="' + x(g.claim[0]).toFixed(1) + '" y="' + y + '" width="' + (x(g.claim[1]) - x(g.claim[0])).toFixed(1) + '" height="10" rx="5" fill="url(#' + id + ')" stroke="' + C.dim + '"/>';
        s += text(w < 480 ? L : x(g.claim[1]) + 8, y + (w < 480 ? 24 : 9), "对话称综合 " + g.claim[0] + "–" + g.claim[1] + "%", { size: 11, fill: C.dim });
        y += w < 480 ? 30 : 24;
      }
    });
    return s.replace('viewBox="0 0 ' + w + ' 0"', 'viewBox="0 0 ' + w + " " + (y + 4) + '"') + "</svg>";
  }

  // 保本尺：0–70% 的退货率，绿=现在以前，橙=安全边际，红=过了保本线
  function gauge(cur, be, w) {
    var MAX = 70, H = 96, x = function (v) { return Math.min(MAX, Math.max(0, v)) / MAX * w; }, s = svg("gauge", w, H, "保本退货率：现在 " + cur + "%，保本 " + be + "%"), y = 44, h = 14;
    s += '<rect x="0" y="' + y + '" width="' + w + '" height="' + h + '" rx="7" fill="' + C.track + '"/>';
    if (be > cur) s += '<rect class="bar bar-l" x="0" y="' + y + '" width="' + x(cur).toFixed(1) + '" height="' + h + '" rx="7" fill="' + C.up + '"/><rect class="bar bar-l" x="' + x(cur).toFixed(1) + '" y="' + y + '" width="' + (x(be) - x(cur)).toFixed(1) + '" height="' + h + '" rx="0" fill="' + C.orange + '"/><rect x="' + x(be).toFixed(1) + '" y="' + y + '" width="' + (w - x(be)).toFixed(1) + '" height="' + h + '" rx="7" fill="rgba(255,69,58,.42)"/>';
    else s += '<rect x="0" y="' + y + '" width="' + w + '" height="' + h + '" rx="7" fill="rgba(255,69,58,.42)"/>';
    [0, 10, 20, 30, 40, 50, 60, 70].forEach(function (t) { s += text(x(t), y + h + 18, t + "%", { size: 11, anchor: t ? "middle" : "start", fill: C.dim, cls: "num" }); });
    s += text(Math.min(x(cur), w - 4), 22, "现在 " + cur + "%", { anchor: be > cur ? "end" : "start", fill: C.ink, w: 600 });
    if (be > cur) { s += text(x(be) + 2, 22, "保本 " + be + "%", { fill: C.ink, w: 600 }); s += text(w, 22, "安全边际 " + (Math.round((be - cur) * 100) / 100) + " 个点", { anchor: "end", fill: C.orange }); }
    else if (be <= MAX) s += text(x(be) + 2, 22, "保本 " + be + "%", { fill: C.dn, w: 600 });
    return s + "</svg>";
  }

  // 退货敏感度：净利随退货率 0–70% 的变化；零线上下分绿红两块面积
  function sensitivity(b, w, anim, small) {
    var E = root.EP, pts = E.sensitivity(b, 0, 70, 1), W = w, H = small ? 132 : 300, L = small ? 6 : 48, R = small ? 6 : 14, T = small ? 14 : 30, B = small ? 8 : 34, id = "sn" + Math.random().toString(36).slice(2, 7);
    var ys = pts.map(function (p) { return p.net; }), lo = Math.min.apply(null, ys.concat([0])), hi = Math.max.apply(null, ys.concat([0])); if (hi === lo) hi = lo + 1;
    var x = function (r) { return L + r / 70 * (W - L - R); }, y = function (v) { return T + (hi - v) / (hi - lo) * (H - T - B); };
    var now = E.profit(b).net, be = E.breakEvenReturn(b), line = pts.map(function (p) { return x(p.r).toFixed(1) + "," + y(p.net).toFixed(1); }).join(" "), cur = Math.min(70, b.returnRate);
    var s = svg("sens" + (small ? " sm" : ""), W, H, "净利润随退货率变化的折线图：现在 " + num(now) + " 元，保本退货率 " + be + "%", anim);
    s += '<defs><clipPath id="' + id + 'u"><rect x="0" y="0" width="' + W + '" height="' + y(0).toFixed(1) + '"/></clipPath><clipPath id="' + id + 'd"><rect x="0" y="' + y(0).toFixed(1) + '" width="' + W + '" height="' + (H - y(0)).toFixed(1) + '"/></clipPath>';
    s += '<linearGradient id="' + id + 'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C.up + '" stop-opacity=".38"/><stop offset="1" stop-color="' + C.up + '" stop-opacity=".04"/></linearGradient>';
    s += '<linearGradient id="' + id + 'r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C.dn + '" stop-opacity=".04"/><stop offset="1" stop-color="' + C.dn + '" stop-opacity=".38"/></linearGradient></defs>';
    if (!small) {
      s += '<rect x="' + x(30).toFixed(1) + '" y="' + T + '" width="' + (x(55) - x(30)).toFixed(1) + '" height="' + (H - T - B) + '" fill="' + C.returned + '" opacity=".1"/><rect x="' + x(50).toFixed(1) + '" y="' + T + '" width="' + (x(60) - x(50)).toFixed(1) + '" height="' + (H - T - B) + '" fill="' + C.returned + '" opacity=".16"/>';
      s += text(x(30) + 6, T + 16, "女装 30–55%", { size: 11, fill: C.mute }) + text(x(60) - 6, T + 16, "内容平台 50–60%", { size: 11, fill: C.mute, anchor: "end" });
      for (var i = 0; i <= 4; i++) { var v = lo + (hi - lo) * i / 4; s += '<line x1="' + L + '" y1="' + y(v).toFixed(1) + '" x2="' + (W - R) + '" y2="' + y(v).toFixed(1) + '" stroke="' + C.grid + '"/>' + text(L - 8, y(v) + 4, f2(v), { size: 11, anchor: "end", cls: "num" }); }
      [0, 10, 20, 30, 40, 50, 60, 70].forEach(function (r) { s += text(x(r), H - 12, r + "%", { size: 11, anchor: "middle", cls: "num" }); });
    }
    var area = "0," + y(0).toFixed(1) + " " + line + " " + W + "," + y(0).toFixed(1);
    s += '<polygon class="area" points="' + area + '" fill="url(#' + id + 'g)" clip-path="url(#' + id + 'u)"/><polygon class="area" points="' + area + '" fill="url(#' + id + 'r)" clip-path="url(#' + id + 'd)"/>';
    s += '<line x1="' + L + '" y1="' + y(0).toFixed(1) + '" x2="' + (W - R) + '" y2="' + y(0).toFixed(1) + '" stroke="' + C.line + '"/>';
    if (be != null && be <= 70 && be !== cur) s += '<line class="dash" x1="' + x(be).toFixed(1) + '" y1="' + T + '" x2="' + x(be).toFixed(1) + '" y2="' + (H - B) + '" stroke="' + C.dn + '" stroke-dasharray="3 4" opacity=".8"/>';
    s += '<polyline class="line-draw" pathLength="1" fill="none" stroke="' + C.ink + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="' + line + '"/>';
    if (be != null && be <= 70) s += '<circle cx="' + x(be).toFixed(1) + '" cy="' + y(0).toFixed(1) + '" r="5" fill="' + C.dn + '" stroke="#000" stroke-width="2"/>';
    if (cur <= 70) s += '<circle cx="' + x(cur).toFixed(1) + '" cy="' + y(now).toFixed(1) + '" r="4.5" fill="' + (now < 0 ? C.dn : C.up) + '" stroke="#000" stroke-width="2"/>';
    if (!small) { if (be != null && be <= 70) s += text(x(be), T - 12, "保本 " + be + "%", { size: 12, anchor: "middle", fill: C.dn, w: 600 }); s += text(x(cur), T - 12, "现在 " + cur + "%", { size: 12, anchor: "middle", fill: C.ink, w: 600 }); }
    return s + "</svg>";
  }

  root.EPC = { C: C, NAME: NAME, ORDER: ORDER, SCORE: SCORE, f2: f2, num: num, esc: esc, parts: parts, waffle: waffle, waterfall: waterfall, platformBars: platformBars, feeRanges: feeRanges, gauge: gauge, sensitivity: sensitivity };
})(this);
