/* 真实电商利润台 · 图表（纯 SVG / HTML，不依赖第三方库；数值一律来自 lib/core.js）
   颜色全部走 styles.css 里的变量，深色舞台和白色面板共用同一套代码。
   语义：绿 = 留下的钱；灰 = 没收到的钱；其余色相 = 花出去的钱（按类别固定，不随数值变化）；红 = 亏。 */
(function (root) {
  var NAME = { returned: "退货未收款", cogs: "采购成本", platform: "平台费", ads: "广告", kol: "达人佣金", retLoss: "退货处理", logistics: "物流包装", labor: "工时" };
  var VAR = { price: "--ink", returned: "--gray", cogs: "--orange", platform: "--blue-c", ads: "--purple", kol: "--indigo", retLoss: "--pink", logistics: "--teal", labor: "--yellow", net: "--green", loss: "--red" };
  var ORDER = ["returned", "cogs", "platform", "ads", "kol", "retLoss", "logistics", "labor"];
  var uid = 0;
  function f2(n) { return (Math.round(n * 100) / 100).toFixed(2); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function n(v) { return (v < 0 ? "−" : "") + f2(Math.abs(v)); }
  function parts(r) { return ORDER.map(function (k) { return { k: k, v: r[k] || 0 }; }).filter(function (p) { return p.v > 0; }); }
  function fill(k) { return "var(" + VAR[k] + ")"; }

  // 瀑布图：售价 → 逐项扣除 → 净利润。横条，标签在左、数值在右，虚线把每一步的「剩余」连到下一步
  // 三档画布：文字要看得清，viewBox 的宽度必须接近实际渲染宽度，所以按容器宽度选档，而不是一张画布缩到底
  var SIZE = { lg: { W: 880, rowH: 50, L: 108, R: 78, bh: 26, fs: 15 }, md: { W: 540, rowH: 38, L: 92, R: 64, bh: 22, fs: 14 }, sm: { W: 344, rowH: 34, L: 78, R: 54, bh: 18, fs: 12 } };
  function mode(el) { var w = el && el.clientWidth ? el.clientWidth : 880; return w > 700 ? "lg" : w > 430 ? "md" : "sm"; }
  function geo(r, price, m) {
    var s = SIZE[m] || SIZE.lg, W = s.W, rowH = s.rowH, L = s.L, R = s.R, lo = Math.min(0, r.net), hi = Math.max(price, 1), pw = W - L - R;
    var x = function (v) { return L + (v - lo) / (hi - lo) * pw; }, rows = [{ k: "price", label: "售价", a: 0, b: price, v: price }], cur = price;
    parts(r).forEach(function (p) { rows.push({ k: p.k, label: NAME[p.k], a: cur, b: cur - p.v, v: p.v, out: 1 }); cur -= p.v; });
    rows.push({ k: "net", label: "净利润", a: 0, b: r.net, v: r.net, last: 1 });
    return { W: W, rowH: rowH, L: L, R: R, bh: s.bh, fs: s.fs, x: x, rows: rows, H: rows.length * rowH + 4, m: m };
  }
  function waterfall(el, r, price, m) {
    m = m || mode(el);
    var g = geo(r, price, m), s = '<svg viewBox="0 0 ' + g.W + " " + g.H + '" role="img" aria-label="利润瀑布图：售价 ' + f2(price) + " 元，净利润 " + f2(r.net) + ' 元" data-m="' + m + '">';
    s += '<line class="zero" x1="' + g.x(0).toFixed(1) + '" y1="0" x2="' + g.x(0).toFixed(1) + '" y2="' + g.H + '"/>';
    g.rows.forEach(function (q, i) {
      var cy = 2 + i * g.rowH + g.rowH / 2, x1 = Math.min(g.x(q.a), g.x(q.b)), w = Math.max(1.5, Math.abs(g.x(q.b) - g.x(q.a))), strong = q.k === "price" || q.last;
      if (i < g.rows.length - 1) s += '<line class="conn" x1="' + g.x(q.b).toFixed(1) + '" y1="' + cy + '" x2="' + g.x(q.b).toFixed(1) + '" y2="' + (cy + g.rowH) + '"/>';
      s += '<text class="lab' + (strong ? " b" : "") + '" x="' + (g.L - 10) + '" y="' + (cy + g.fs * .36) + '" text-anchor="end">' + q.label + "</text>";
      s += '<rect class="bar" data-k="' + q.k + '" style="--i:' + i + ";fill:" + fill(q.k) + '" x="' + x1.toFixed(1) + '" y="' + (cy - g.bh / 2) + '" width="' + w.toFixed(1) + '" height="' + g.bh + '" rx="' + (g.bh / 2.8).toFixed(1) + '"/>';
      s += '<text class="val' + (strong ? " b" : "") + (q.last ? (r.net < 0 ? " neg" : " pos") : "") + '" data-v="' + q.k + '" x="' + g.W + '" y="' + (cy + g.fs * .36) + '" text-anchor="end" style="font-size:' + (g.fs - 1) + 'px">' + (q.out ? "−" : "") + f2(Math.abs(q.v)) + "</text>";
    });
    el.innerHTML = s + "</svg>";
  }
  // 就地更新：行数没变时只改坐标和文字，CSS 过渡会把变化过程画出来；行数或档位变了才整体重画
  function waterfallUpdate(el, r, price, m) {
    m = m || mode(el);
    var svg = el.querySelector("svg"), g = geo(r, price, m), keys = g.rows.map(function (q) { return q.k; });
    var cur = Array.prototype.map.call(el.querySelectorAll("rect.bar"), function (b) { return b.getAttribute("data-k"); });
    if (!svg || svg.getAttribute("data-m") !== m || cur.join() !== keys.join()) { waterfall(el, r, price, m); return; }
    var rects = el.querySelectorAll("rect.bar"), vals = el.querySelectorAll("text.val"), conns = el.querySelectorAll("line.conn");
    g.rows.forEach(function (q, i) {
      var x1 = Math.min(g.x(q.a), g.x(q.b)), w = Math.max(1.5, Math.abs(g.x(q.b) - g.x(q.a))), v = vals[i];
      rects[i].setAttribute("x", x1.toFixed(1)); rects[i].setAttribute("width", w.toFixed(1)); rects[i].style.fill = fill(q.k);
      v.textContent = (q.out ? "−" : "") + f2(Math.abs(q.v));
      v.setAttribute("class", "val" + (q.k === "price" || q.last ? " b" : "") + (q.last ? (r.net < 0 ? " neg" : " pos") : ""));
      if (i < conns.length) { var cx = g.x(q.b).toFixed(1); conns[i].setAttribute("x1", cx); conns[i].setAttribute("x2", cx); }
    });
    var z = g.x(0).toFixed(1), line = el.querySelector("line.zero"); line.setAttribute("x1", z); line.setAttribute("x2", z);
    svg.setAttribute("aria-label", "利润瀑布图：售价 " + f2(price) + " 元，净利润 " + f2(r.net) + " 元");
  }

  // 「售价去哪了」：一条按比例分段的横条 + 图例。净利为负时各项相加超过售价，改按总流出计
  function moneyBar(bar, legend, r, price) {
    var ps = parts(r).concat(r.net > 0 ? [{ k: "net", v: r.net }] : []);
    var same = bar.children.length === ps.length && Array.prototype.every.call(bar.children, function (c, i) { return c.getAttribute("data-k") === ps[i].k; });
    if (!same) bar.innerHTML = ps.map(function (p) { return '<i data-k="' + p.k + '" style="background:' + fill(p.k) + '"></i>'; }).join("");
    var tot = Math.max(price, ps.reduce(function (a, p) { return a + p.v; }, 0), 1);
    ps.forEach(function (p, i) { bar.children[i].style.width = (p.v / tot * 100).toFixed(2) + "%"; });
    var items = [{ v: r.returned, k: "returned", n: "退货未收款" }].concat(parts(r).filter(function (p) { return p.k !== "returned"; }).map(function (p) { return { v: p.v, k: p.k, n: NAME[p.k] }; }));
    legend.innerHTML = items.map(function (p) { return '<span style="--c:' + fill(p.k) + '"><i></i>' + p.n + " " + f2(p.v) + "</span>"; }).join("") +
      '<span style="--c:' + (r.net < 0 ? "var(--red)" : "var(--green)") + ';font-weight:700"><i></i>' + (r.net < 0 ? "亏损 " : "净利 ") + n(r.net) + "</span>";
  }

  // 平台对比：零线居中的对开条，赚的向右（绿），亏的向左（红）
  function hBars(el, rows) {
    el.innerHTML = '<div class="hb">' + rows.map(function (q) { return '<div class="hbr" data-k="' + q.key + '"><span class="hbn">' + esc(q.name) + '</span><span class="hbt"><span class="hzero"></span><span class="hbb"></span></span><span class="hbv"></span></div>'; }).join("") + "</div>";
    hBarsUpdate(el, rows);
  }
  function hBarsUpdate(el, rows) {
    var lis = el.querySelectorAll(".hbr");
    if (lis.length !== rows.length) { hBars(el, rows); return; }
    var mx = Math.max.apply(null, rows.map(function (q) { return Math.abs(q.net); }).concat([1]));
    rows.forEach(function (q, i) {
      var li = lis[i], cls = q.net < 0 ? "dn" : "up", b = li.querySelector(".hbb"), v = li.querySelector(".hbv");
      b.className = "hbb " + cls; b.style.width = (Math.abs(q.net) / mx * 50).toFixed(2) + "%";
      v.className = "hbv " + cls; v.textContent = (q.net < 0 ? "▼ " : "▲ ") + f2(q.net);
    });
  }

  // 敏感度：退货率 0–70% 的净利曲线；零线以上绿色、以下红色，标出当前点和保本点
  function line(el, pts, opt) {
    var W = 720, H = 320, L = 54, R = 20, T = 18, B = 36, X = opt.to;
    var ys = pts.map(function (p) { return p.net; }), lo = Math.min.apply(null, ys.concat([0])), hi = Math.max.apply(null, ys.concat([0])), pad = (hi - lo) * .12 || 1;
    lo -= pad; hi += pad;
    var x = function (r) { return L + r / X * (W - L - R); }, y = function (v) { return T + (hi - v) / (hi - lo) * (H - T - B); };
    var P = pts.map(function (p) { return x(p.r).toFixed(1) + "," + y(p.net).toFixed(1); }).join(" "), cid = "lc" + (++uid);
    var s = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="净利润随退货率变化的折线图">';
    (opt.bands || []).forEach(function (b) { s += '<rect class="' + (b[2] ? "band2" : "band") + '" x="' + x(b[0]).toFixed(1) + '" y="' + T + '" width="' + (x(b[1]) - x(b[0])).toFixed(1) + '" height="' + (H - T - B) + '"/>'; });
    for (var i = 0; i <= 5; i++) { var v = lo + (hi - lo) * i / 5; s += '<line class="grid" x1="' + L + '" y1="' + y(v).toFixed(1) + '" x2="' + (W - R) + '" y2="' + y(v).toFixed(1) + '"/><text class="ax" x="' + (L - 8) + '" y="' + (y(v) + 4).toFixed(1) + '" text-anchor="end">' + Math.round(v) + "</text>"; }
    for (var r = 0; r <= X; r += 10) s += '<line class="grid" x1="' + x(r).toFixed(1) + '" y1="' + y(0).toFixed(1) + '" x2="' + x(r).toFixed(1) + '" y2="' + (y(0) + 5).toFixed(1) + '"/><text class="ax" x="' + x(r).toFixed(1) + '" y="' + (H - B + 22) + '" text-anchor="middle">' + r + "%</text>";
    s += '<line class="zero" x1="' + L + '" y1="' + y(0).toFixed(1) + '" x2="' + (W - R) + '" y2="' + y(0).toFixed(1) + '"/>';
    s += '<defs><clipPath id="' + cid + 'a"><rect x="0" y="0" width="' + W + '" height="' + y(0).toFixed(1) + '"/></clipPath><clipPath id="' + cid + 'b"><rect x="0" y="' + y(0).toFixed(1) + '" width="' + W + '" height="' + (H - y(0)).toFixed(1) + '"/></clipPath></defs>';
    var area = "M" + P.replace(/ /g, "L") + "L" + x(X).toFixed(1) + "," + y(0).toFixed(1) + "L" + x(pts[0].r).toFixed(1) + "," + y(0).toFixed(1) + "Z";
    s += '<path class="area up" d="' + area + '" clip-path="url(#' + cid + 'a)"/><path class="area dn" d="' + area + '" clip-path="url(#' + cid + 'b)"/>';
    s += '<polyline class="line" pathLength="1" points="' + P + '"/>';
    (opt.bands || []).forEach(function (b) { s += '<text class="bandlab ann" x="' + (x(b[0]) + 5).toFixed(1) + '" y="' + (T + 14 + (b[2] ? 14 : 0)) + '">' + esc(b[3]) + "</text>"; });
    if (opt.be != null && opt.be <= X) s += '<line class="conn ann" x1="' + x(opt.be).toFixed(1) + '" y1="' + y(0).toFixed(1) + '" x2="' + x(opt.be).toFixed(1) + '" y2="' + (H - B) + '"/><circle class="pt" cx="' + x(opt.be).toFixed(1) + '" cy="' + y(0).toFixed(1) + '" r="6" style="fill:var(--red-ink)" stroke="var(--tile-2)" stroke-width="2"/><text class="ann lab neg" x="' + x(opt.be).toFixed(1) + '" y="' + (H - B - 8) + '" text-anchor="end" dx="-8">保本 ' + opt.be + "%</text>";
    if (opt.cur != null) { var cx = x(Math.min(X, opt.cur)), cy = y(opt.net); s += '<line class="conn ann" x1="' + cx.toFixed(1) + '" y1="' + cy.toFixed(1) + '" x2="' + cx.toFixed(1) + '" y2="' + (H - B) + '"/><circle class="pt" cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="6" style="fill:var(--ink)" stroke="var(--tile-2)" stroke-width="2"/><text class="ann val b" x="' + Math.min(W - R, cx + 12).toFixed(1) + '" y="' + Math.max(T + 14, cy - 12).toFixed(1) + '" text-anchor="' + (cx > W - 150 ? "end" : "start") + '" dx="' + (cx > W - 150 ? -24 : 0) + '">当前 ' + opt.cur + "% · " + f2(opt.net) + "</text>"; }
    el.innerHTML = s + "</svg>";
  }

  root.EPC = { waterfall: waterfall, waterfallUpdate: waterfallUpdate, mode: mode, moneyBar: moneyBar, hBars: hBars, hBarsUpdate: hBarsUpdate, line: line, fill: fill, NAME: NAME, f2: f2 };
})(this);
