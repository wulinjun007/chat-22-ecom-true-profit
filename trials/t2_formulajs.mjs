// t2：用 formulajs（Excel 函数的 JS 实现）按单元格公式复算，和本站 lib/core.js 对拍。运行：node trials/t2_formulajs.mjs
import { createRequire } from "node:module"; import fs from "node:fs";
const require = createRequire(import.meta.url);
const F = require("@formulajs/formulajs"); const C = require("../lib/core.js");
const cases = [
  { price: 100, cost: 40, commission: 5, payFee: 0.6, ads: 15, returnRate: 25, logistics: 8 },
  { price: 59, cost: 18, commission: 0, payFee: 0.6, ads: 22.5, returnRate: 40, logistics: 4 },
  { price: 199, cost: 70, commission: 2.8, payFee: 0, ads: 20, kol: 27.5, returnRate: 50, logistics: 10 }
];
const out = cases.map(p => {
  const eff = F.PRODUCT(p.price, 1 - p.returnRate / 100);
  const fee = F.PRODUCT(eff, F.SUM(p.commission, p.payFee), 0.01);
  const ads = F.PRODUCT(p.price, p.ads, 0.01);
  const kol = F.PRODUCT(eff, p.kol || 0, 0.01);
  const net = F.ROUND(eff - F.SUM(p.cost, fee, ads, kol, p.logistics), 2);
  const core = C.profit(Object.assign({ adsBase: "gmv" }, p)).net;
  return { input: p, formulajs: net, core, match: Math.abs(net - core) < 0.01 };
});
const ver = JSON.parse(fs.readFileSync(new URL("./node_modules/@formulajs/formulajs/package.json", import.meta.url))).version;
fs.writeFileSync(new URL("./t2_result.json", import.meta.url), JSON.stringify({ formulajs: ver, out }, null, 1));
console.log(ver, out.map(o => o.formulajs + "/" + o.core + (o.match ? " ✓" : " ✗")).join("  "));
