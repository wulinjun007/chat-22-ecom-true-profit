// t3：用 exceljs 生成带公式的 Excel 利润模型（黄色格为输入），再读回检查公式。运行：node trials/t3_exceljs.mjs
import { createRequire } from "node:module"; import fs from "node:fs";
const require = createRequire(import.meta.url);
const ExcelJS = require("exceljs"); const S = require("../data/seed.js");
const wb = new ExcelJS.Workbook(); wb.creator = "chat-22-ecom-true-profit";
const ws = wb.addWorksheet("单品利润模型");
ws.columns = [{ width: 30 }, { width: 14 }, { width: 46 }];
ws.addRow(["真实电商利润模型（按对话公式重做，数字为建议值）"]).font = { bold: true, size: 13 };
ws.addRow(["来源：用户 Grok 对话，未独立核验。黄色格可改，其余为公式。"]);
ws.addRow([]); // 第 3 行留空，输入从第 4 行开始（曾因少这一行导致公式整体错位一行，LibreOffice 重算时发现）
const inputs = [["售价（元）", 100], ["采购成本（元）", 40], ["佣金率 %", 5], ["支付/基础服务费 %", 0.6], ["广告费率 %（按成交额）", 15], ["达人佣金 %（按有效收入）", 0], ["退货率 %", 25], ["退回商品可再售比例 %", 0], ["每单退货处理成本（元）", 0], ["物流包装（元/单）", 8], ["每单工时（分钟）", 0], ["时薪（元）", 0]];
const start = 4; inputs.forEach(([k, v], i) => { const r = ws.addRow([k, v]); r.getCell(2).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFF2A8" } }; });
const B = i => "B" + (start + i);
ws.addRow([]);
const outs = [
  ["有效收入", B(0) + "*(1-" + B(6) + "/100)", "售价 ×（1 − 退货率）"],
  ["平台费用", "B17*(" + B(2) + "+" + B(3) + ")/100", "有效收入 ×（佣金 + 基础费）"],
  ["广告", B(0) + "*" + B(4) + "/100", "按成交额"],
  ["达人佣金", "B17*" + B(5) + "/100", "按有效收入"],
  ["采购成本（扣除再售回收）", B(1) + "-" + B(1) + "*" + B(6) + "/100*" + B(7) + "/100", "对话公式默认退回商品全部报废（再售比例 0）"],
  ["退货处理", B(6) + "/100*" + B(8), ""],
  ["工时", B(10) + "/60*" + B(11), ""],
  ["净利润", "B17-B18-B19-B20-B21-B22-B23-" + B(9), ""],
  ["净利润率 %（对售价）", "B24/" + B(0) + "*100", ""],
  ["保本退货率 %（再售 0、按成交额计广告时）", "100*(1-(" + B(1) + "+" + B(0) + "*" + B(4) + "/100+" + B(9) + "+" + B(10) + "/60*" + B(11) + ")/(" + B(0) + "*(1-(" + B(2) + "+" + B(3) + ")/100-" + B(5) + "/100)))", "超过这个退货率就亏"]
];
outs.forEach(([k, f, note]) => { const r = ws.addRow([k, { formula: f }, note]); r.getCell(2).numFmt = "0.00"; });
const ws2 = wb.addWorksheet("平台费率（对话）");
ws2.columns = [{ width: 12 }, { width: 70 }];
ws2.addRow(["平台", "对话里的说法（未核验）"]).font = { bold: true };
Object.values(S.platforms).forEach(p => ws2.addRow([p.name, p.note]));
const file = new URL("./out/利润模型.xlsx", import.meta.url);
await wb.xlsx.writeFile(file.pathname ? decodeURIComponent(file.pathname) : file);
const rb = new ExcelJS.Workbook(); await rb.xlsx.readFile(decodeURIComponent(file.pathname));
const s = rb.getWorksheet("单品利润模型");
const formulas = []; s.eachRow((row, n) => { const c = row.getCell(2); if (c.formula) formulas.push(n + ":" + c.formula.slice(0, 40)); });
const ver = JSON.parse(fs.readFileSync(new URL("./node_modules/exceljs/package.json", import.meta.url))).version;
const res = { exceljs: ver, bytes: fs.statSync(decodeURIComponent(file.pathname)).size, sheets: rb.worksheets.map(w => w.name), formula_cells: formulas.length, yellow_inputs: inputs.length };
fs.writeFileSync(new URL("./t3_result.json", import.meta.url), JSON.stringify(res, null, 1)); console.log(JSON.stringify(res));
