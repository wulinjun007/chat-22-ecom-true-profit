// 图表测试：node tests/charts.test.js —— 检查 charts.js 输出的 SVG 结构合法、数字与 lib/core.js 一致
const fs = require("fs"), vm = require("vm"), path = require("path"), os = require("os"), { execFileSync } = require("child_process");
const E = require("../lib/core.js"), S = require("../data/seed.js");
const ctx = { EP: E, Math, console }; vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../charts.js"), "utf8"), ctx); const C = ctx.EPC;
let bad = 0; const res = []; const t = (n, ok, info) => { if (!ok) bad++; res.push({ name: n, ok: !!ok }); console.log((ok ? "PASS " : "FAIL ") + n + (info !== undefined && info !== "" ? "  · " + info : "")); };
const ex = Object.assign({ payFee: S.payFee }, S.example), r = E.profit(ex);
function xml(one) { // 用 xmllint 校验：写临时文件，单独给 svg 补上命名空间
  const p = path.join(os.tmpdir(), "ep22-chart-check.svg"); fs.writeFileSync(p, one.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"'));
  try { execFileSync("xmllint", ["--noout", p], { stdio: "pipe" }); return ""; } catch (e) { return String(e.stderr).split("\n")[0]; }
}
const all = (...svgs) => svgs.map(xml).filter(Boolean).join(" | ");
// 按颜色累加方格宽度（单位：格）
function widths(svgStr) { const m = {}; const re = /<rect class="cell"[^>]*width="([\d.]+)"[^>]*fill="(#[0-9a-f]+)"/g; let x; while ((x = re.exec(svgStr))) m[x[2]] = (m[x[2]] || 0) + (+x[1] / 9); return m; }
// 所有颜色属性必须是合法值（不能出现 undefined / NaN）
function dirty(svgStr) { return (svgStr.match(/(fill|stroke|color)="[^"]*(undefined|NaN|Infinity)[^"]*"/g) || []).concat(svgStr.match(/NaN|Infinity/g) || []); }

const waf = C.waffle(r, 100, false), wc = widths(waf);
t("waffle 是合法 XML，100 个底槽", !xml(waf) && (waf.match(/opacity="\.06"/g) || []).length === 100, xml(waf));
t("waffle：各色格数 = 各项金额（退货 25、采购 40、平台 4.2、广告 15、物流 8、净利 7.8）", wc["#ff9f0a"] === 25 && wc["#8e8e93"] === 40 && Math.abs(wc["#0a84ff"] - 4.2) < 1e-6 && wc["#bf5af2"] === 15 && Math.abs(wc["#64d2ff"] - 8) < 1e-6 && Math.abs(wc["#30d158"] - 7.8) < 1e-6, JSON.stringify(wc));
t("waffle：三格是两种颜色拼的（69、84、92）", ["69", "84", "92"].every(i => (waf.match(new RegExp('style="--i:' + i + '"', "g")) || []).length === 2));
t("waffle：最后净利那 0.8 格没被挤掉（第 10 行第 3 格右侧 80%）", /x="21\.80" y="90" width="7\.20" height="9"[^>]*fill="#30d158"/.test(waf));
t("waffle：没有 undefined / NaN 颜色", dirty(waf).length === 0);
const wf = C.waterfall(r, 100, 600, false); t("waterfall 是合法 XML，7 行（售价 + 5 项扣除 + 净利）", !xml(wf) && (wf.match(/class="bar"/g) || []).length === 7, xml(wf));
t("waterfall：含 售价 与 净利润 文字", /售价/.test(wf) && /净利润/.test(wf));
const neg = C.waterfall(E.profit(Object.assign({}, ex, { returnRate: 60 })), 100, 600, false); t("waterfall：净利为负也能画，净利条是红色", !xml(neg) && /净利润/.test(neg) && /height="22" rx="7" fill="#ff453a"/.test(neg), xml(neg));
const rows = E.compare(S, { price: 100, cost: 40, payFee: S.payFee, returnRate: 25, logistics: 8 }, { fallbackAds: 15, tmallCat: "服饰" });
const pb = C.platformBars(rows, 600, false); t("platformBars 是合法 XML，5 行，负数条向左", !xml(pb) && (pb.match(/class="bar/g) || []).length === 5 && (pb.match(/class="bar bar-r"/g) || []).length === 1, xml(pb));
t("platformBars：抖音小店 −15.73 与淘宝 9.05 和 core.compare 一致", rows.find(x => x.key === "douyin").net === -15.73 && rows.find(x => x.key === "taobao").net === 9.05 && /−15\.73/.test(pb) && /9\.05/.test(pb), rows.map(x => x.name + " " + x.net).join(" | "));
const fr = C.feeRanges(S, 600); t("feeRanges 是合法 XML，没有 undefined 颜色", !xml(fr) && dirty(fr).length === 0, xml(fr));
t("feeRanges：抖音 20.6–80%，并画出对话称 30–60% 的对照框", /抖音小店 20.6–80%/.test(fr) && />20\.6–80%</.test(fr) && /对话称综合 30–60%/.test(fr) && /url\(#fr\d\)/.test(fr));
t("feeRanges：天猫 1.1–5.6%、拼多多 20.6–25.6% 标出缺口；淘宝 15.6–20.6%、京东 1.6–8.6% 与 core.audit 加法一致", /天猫 1\.1–5\.6%/.test(fr) && /广告比例没给/.test(fr) && /拼多多 20\.6–25\.6%/.test(fr) && /类目扣点没给/.test(fr) && /淘宝 15\.6–20\.6%/.test(fr) && /京东 POP 1\.6–8\.6%/.test(fr));
t("feeRanges：不再画「达人佣金 0%」这种噪音行", !/>0%</.test(fr));
const frn = C.feeRanges(S, 320); t("feeRanges：320px 宽也能画", !xml(frn), xml(frn));
const g = C.gauge(25, 33.26, 400); t("gauge 是合法 XML，安全边际 8.26，橙色安全边际段有颜色", !xml(g) && /安全边际 8.26 个点/.test(g) && /fill="#ff9f0a"/.test(g) && dirty(g).length === 0, xml(g));
const base = { price: 100, cost: 40, payFee: S.payFee, commission: 5, ads: 15, adsBase: "gmv", returnRate: 25, logistics: 8 };
const sn = C.sensitivity(base, 640, false); t("sensitivity 是合法 XML，有折线、保本点、零线上下两块面积", !xml(sn) && (sn.match(/<polyline/g) || []).length === 1 && (sn.match(/<polygon/g) || []).length === 2 && /保本 33\.26%/.test(sn), xml(sn));
const sm = C.sensitivity(base, 320, false, true); t("sensitivity：小图模式合法", !xml(sm), xml(sm));
// 全范围随机输入：不能抛错、每个 SVG 都必须合法
let n = 0, first = ""; for (let i = 0; i < 400; i++) { const p = { price: +(Math.random() * 300).toFixed(2), cost: +(Math.random() * 200).toFixed(2), commission: +(Math.random() * 20).toFixed(1), payFee: 0.6, ads: +(Math.random() * 60).toFixed(1), kol: +(Math.random() * 45).toFixed(1), returnRate: +(Math.random() * 100).toFixed(1), logistics: +(Math.random() * 30).toFixed(1), resale: +(Math.random() * 100).toFixed(0), returnCost: +(Math.random() * 10).toFixed(1), laborMin: +(Math.random() * 60).toFixed(0), hourly: +(Math.random() * 80).toFixed(0) }; const rr = E.profit(p); let e; try { e = all(C.waffle(rr, p.price, false), C.waterfall(rr, p.price, 360, false), C.sensitivity(p, 360, false), C.platformBars(E.compare(S, p, { fallbackAds: 15, tmallCat: "服饰" }), 360, false)); } catch (err) { e = "THROW " + err.message; } if (e) { n++; if (!first) first = e + " " + JSON.stringify(p); } }
t("400 组随机输入：SVG 全部合法、不抛错", n === 0, n + " 组出错 " + first);
// 方格图恒等式：各色格数之和 = 各项金额之和 / 售价 × 100（净利 ≥ 0 时 = 100）
let worst = 0; for (let i = 0; i < 200; i++) { const p = { price: +(Math.random() * 300 + 5).toFixed(2), cost: +(Math.random() * 100).toFixed(2), commission: +(Math.random() * 20).toFixed(1), payFee: 0.6, ads: +(Math.random() * 40).toFixed(1), kol: +(Math.random() * 45).toFixed(1), returnRate: +(Math.random() * 90).toFixed(1), logistics: +(Math.random() * 30).toFixed(1), resale: +(Math.random() *100).toFixed(0), returnCost: +(Math.random() * 10).toFixed(1), laborMin: +(Math.random() * 60).toFixed(0), hourly: +(Math.random() * 80).toFixed(0) }; const rr = E.profit(p); if (rr.net < 0) continue; const w = widths(C.waffle(rr, p.price, false)), sum = Object.keys(w).reduce((a, k) => a + w[k], 0); worst = Math.max(worst, Math.abs(sum - 100) * p.price / 100); }
t("200 组净利为正的输入：100 格恰好装满（舍入误差折回金额 < 0.03 元）", worst < 0.03, "最大误差 " + worst.toFixed(4) + " 元");
const zero = E.profit({ price: 0, cost: 0 }); t("售价为 0 时不抛错", !all(C.waffle(zero, 0, false), C.waterfall(zero, 0, 360, false)));
fs.writeFileSync(__dirname + "/charts_result.json", JSON.stringify({ pass: res.filter(x => x.ok).length, total: res.length, res }, null, 1));
console.log(bad ? bad + " 项失败" : "全部通过"); process.exit(bad ? 1 : 0);
