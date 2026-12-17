/* 真实电商利润台 · 核心（浏览器与 Node 共用） */
(function (root) {
  function r2(x) { return Math.round(x * 100) / 100; }
  function mid(a) { return a ? (a[0] + a[1]) / 2 : null; }
  // p: price,cost,commission,payFee,feeBase('effective'|'gmv'),ads,adsBase('gmv'|'effective'),kol,returnRate,resale,returnCost,logistics,laborMin,hourly
  function profit(p) {
    var r = (p.returnRate || 0) / 100;
    var eff = p.price * (1 - r);
    var feeBase = p.feeBase === "gmv" ? p.price : eff;
    var platform = feeBase * ((p.commission || 0) + (p.payFee === undefined ? 0.6 : p.payFee)) / 100;
    var ads = (p.adsBase === "effective" ? eff : p.price) * (p.ads || 0) / 100;
    var kol = eff * (p.kol || 0) / 100;
    var cogs = p.cost - p.cost * r * (p.resale || 0) / 100;
    var retLoss = r * (p.returnCost || 0);
    var labor = (p.laborMin || 0) / 60 * (p.hourly || 0);
    var net = eff - cogs - platform - ads - kol - retLoss - (p.logistics || 0) - labor;
    return { eff: r2(eff), returned: r2(p.price - eff), cogs: r2(cogs), platform: r2(platform), ads: r2(ads), kol: r2(kol), retLoss: r2(retLoss), logistics: r2(p.logistics || 0), labor: r2(labor), net: r2(net), raw: net, margin: p.price ? r2(net / p.price * 100) : 0 };
  }
  function solve(f, lo, hi) { // f 单调，找 f=0
    var flo = f(lo), fhi = f(hi); if (flo * fhi > 0) return null;
    for (var i = 0; i < 60; i++) { var m = (lo + hi) / 2, fm = f(m); if (flo * fm <= 0) { hi = m; fhi = fm; } else { lo = m; flo = fm; } }
    return r2((lo + hi) / 2);
  }
  function breakEvenReturn(p) { return solve(function (x) { return profit(Object.assign({}, p, { returnRate: x })).raw; }, 0, 100); }
  function breakEvenAds(p) { return solve(function (x) { return profit(Object.assign({}, p, { ads: x })).raw; }, 0, 100); }
  function sensitivity(p, from, to, step) {
    var out = []; for (var x = from; x <= to + 1e-9; x += step) out.push({ r: r2(x), net: profit(Object.assign({}, p, { returnRate: x })).net }); return out;
  }
  // 平台对比：用对话区间中值（建议值）；对话没给的项用 fallback 并标出
  function compare(S, base, opt) {
    return Object.keys(S.platforms).map(function (k) {
      var pl = S.platforms[k], gaps = [];
      var com = pl.commission ? mid(pl.commission) : (gaps.push("佣金"), 0);
      if (k === "tmall" && opt && opt.tmallCat) com = pl.cats[opt.tmallCat];
      var ads = pl.ads ? mid(pl.ads) : (gaps.push("广告"), opt && opt.fallbackAds !== undefined ? opt.fallbackAds : 0);
      var kol = pl.kol ? mid(pl.kol) : 0;
      var res = profit(Object.assign({}, base, { commission: com, ads: ads, kol: kol }, pl.inclPay ? { payFee: 0 } : {}));
      return { key: k, name: pl.name, commission: com, ads: ads, kol: kol, gaps: gaps, net: res.net, margin: res.margin };
    });
  }
  // SKU 体检：rows = [{sku, price, cost, qty, returnRate, ads, commission, logistics}]
  function skuAudit(rows, S, base) {
    var out = rows.map(function (r) {
      var x = profit(Object.assign({}, base, r));
      return Object.assign({}, r, { gmv: r2(r.price * r.qty), netMonth: r2(x.net * r.qty), margin: x.margin });
    });
    var sorted = out.slice().sort(function (a, b) { return b.gmv - a.gmv; }), top = Math.max(1, Math.ceil(out.length / 3));
    var topSet = sorted.slice(0, top).map(function (x) { return x.sku; });
    out.forEach(function (x) { x.highGmvLowProfit = topSet.indexOf(x.sku) >= 0 && x.margin < S.marginLow; });
    return out;
  }
  function audit(S) {
    var e = S.example, f = [];
    var a = profit({ price: e.price, cost: e.cost, commission: e.commission, payFee: S.payFee, ads: e.ads, adsBase: "gmv", returnRate: e.returnRate, logistics: e.logistics });
    var b = profit({ price: e.price, cost: e.cost, commission: e.commission, payFee: S.payFee, ads: e.ads, adsBase: "effective", returnRate: e.returnRate, logistics: e.logistics });
    f.push({ id: "EX", ok: false, text: "对话示例（售价 100、采购 40、佣金 5%、广告 15%、退货率 25%、物流 8 元）没给最终结果。按它的公式算：广告按成交额算时净利润 " + a.net + " 元（" + a.margin + "%）；广告按有效收入算时 " + b.net + " 元。公式没写清广告的基数" });
    var be = breakEvenReturn({ price: e.price, cost: e.cost, commission: e.commission, payFee: S.payFee, ads: e.ads, adsBase: "gmv", returnRate: e.returnRate, logistics: e.logistics });
    var per10 = r2(a.net - profit({ price: e.price, cost: e.cost, commission: e.commission, payFee: S.payFee, ads: e.ads, adsBase: "gmv", returnRate: e.returnRate + 10, logistics: e.logistics }).net);
    f.push({ id: "RET10", ok: per10 >= a.net, text: "「退货率每升 10 个点可能吃掉全部利润」：示例里每升 10 个点净利润少 " + per10 + " 元，大于当前的 " + a.net + " 元；退货率到 " + be + "% 就亏，从 25% 只要再升 " + r2(be - e.returnRate) + " 个点。这一条在示例里成立" });
    f.push({ id: "COGS", ok: false, text: "公式按「有效收入 = 售价 ×（1−退货率）」只算没退的那部分收入，却扣了全额采购成本 40 元，等于假设退回的货全部报废；同时又在「退货损失」里写了「二次销售损耗」。两处口径重叠，退回的货如果能再卖，利润会被低估" });
    var d = S.platforms.douyin, lo = r2(d.commission[0] + d.ads[0] + d.kol[0]), hi = r2(d.commission[1] + d.ads[1] + d.kol[1]);
    f.push({ id: "DY", ok: lo >= d.total[0] && hi <= d.total[1], text: "抖音小店：技术服务费 " + d.commission.join("–") + "% + 千川 " + d.ads.join("–") + "% + 达人 " + d.kol.join("–") + "% 相加是 " + lo + "–" + hi + "%，对话写的「综合 30–60%」两头都对不上" });
    var t = S.platforms.tmall, j = S.platforms.jd;
    f.push({ id: "FEES", ok: true, text: "天猫平台费合计 " + r2(S.payFee + t.commission[0]) + "–" + r2(S.payFee + t.commission[1]) + "%，京东 POP " + r2(S.payFee + j.commission[0]) + "–" + r2(S.payFee + j.commission[1]) + "%（只做加法，费率本身未核验）" });
    f.push({ id: "BASE", ok: false, text: "对话把平台费写成「有效收入 ×（佣金率 + 0.6%）」，即退货部分不收费；不同平台对退款订单是否退服务费规则不同，本站把计费基数做成可切换" });
    f.push({ id: "XLSX", ok: false, text: S.attachment });
    return f;
  }
  var API = { profit: profit, breakEvenReturn: breakEvenReturn, breakEvenAds: breakEvenAds, sensitivity: sensitivity, compare: compare, skuAudit: skuAudit, audit: audit, r2: r2, mid: mid };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else root.EP = API;
})(this);
