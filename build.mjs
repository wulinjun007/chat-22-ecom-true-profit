#!/usr/bin/env node
// 渲染 index.html：node build.mjs
// 内容在 _content.mjs，壳在 _template.html，工具在 _tool.html。数字一律从 lib/core.js 和测试结果文件现算现读，不手抄。
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm"; import { fileURLToPath } from "node:url"; import { createRequire } from "node:module";
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const E = require("./lib/core.js"), S = require("./data/seed.js");
const C = await import("./_content.mjs");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8"), json = f => JSON.parse(read(f));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// 行内格式：**粗体**、`代码`、[文字](链接)；{html: "..."} 表示已经是 HTML
function inline(s) {
  if (s && typeof s === "object" && "html" in s) return s.html;
  return esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2">$1</a>');
}
const f2 = n => (Math.round(n * 100) / 100).toFixed(2), n2 = n => (n < 0 ? "−" : "") + f2(Math.abs(n));
// 标题：\n 转成只在桌面端显示的换行；「引号词」不断行，免得出现「数 / 据库」这种断法
const heading = t => inline(t).split("\n").join('<br class="d">').replace(/「([^」]+)」/g, '<span class="nw">「$1」</span>');
const EXB = { price: 100, cost: 40, commission: 5, payFee: S.payFee, ads: 15, adsBase: "gmv", returnRate: 25, logistics: 8 };
// 构建期先用 charts.js 画一份静态图（无 JS 也能看到），浏览器里 app.js 再用同一函数重画并加动效
vm.runInThisContext(read("charts.js").replace(/\}\)\(this\);\s*$/, "})(globalThis);"));
const CHT = globalThis.EPC;
const staticChart = (fn, ...a) => { const el = { innerHTML: "" }; fn(el, ...a); return el.innerHTML; };
const wrap = (cls, inner, extra = "") => `<div class="${cls}"${extra}>${inner}</div>`;

// 表格：第一列默认用 th；o.r = 右对齐的列号，o.hl = 高亮的行号
function table(head, rows, o = {}) {
  const cell = (c, i, isHead) => { const tag = isHead || (i === 0 && !o.noth) ? "th" : "td"; return `<${tag}${!isHead && o.r && o.r.includes(i) ? ' class="r"' : ""}>${inline(c)}</${tag}>`; };
  return `<table${o.id ? ` id="${o.id}"` : ""}>` + (head ? "<thead><tr>" + head.map((c, i) => cell(c, i, true)).join("") + "</tr></thead>" : "") +
    "<tbody>" + rows.map((r, k) => `<tr${o.hl && o.hl.includes(k) ? ' class="hl"' : ""}>` + r.map((c, i) => cell(c, i, false)).join("") + "</tr>").join("") + "</tbody></table>";
}
const block = {
  note: t => `<p class="note">${inline(t)}</p>`,
  p: t => `<p>${inline(t)}</p>`,
  h3: t => `<h3 class="h3gap">${inline(t)}</h3>`,
  ul: a => `<ul class="bl">${a.map(x => `<li>${inline(x)}</li>`).join("")}</ul>`,
  ol: a => `<ol class="bl">${a.map(x => `<li>${inline(x)}</li>`).join("")}</ol>`,
  html: h => h,
  pre: c => `<pre><code>${esc(c)}</code></pre>`,
  details: (sum, inner) => `<details class="more"><summary>${inline(sum)}</summary><div class="in">${render(inner)}</div></details>`,
  table: (h, r, o) => wrap("tw", table(h, r, o)),
  qa: (...a) => { const one = a.length > 1, items = a[a.length - 1]; return `<ol class="qa${one ? " one" : ""}" data-stagger>${items.map(x => `<li class="rv"><h4>${inline(x.q)}</h4><p>${inline(x.a)}</p></li>`).join("")}</ol>`; },
  steps: items => `<ol class="steps" data-stagger>${items.map(x => `<li class="rv"><div><b>${inline(x.b)}</b><span>${inline(x.s)}</span></div></li>`).join("")}</ol>`,
  tiers: d => `<div class="tiers-h"><span></span>${d.cols.map(c => `<span>${inline(c)}</span>`).join("")}</div><ol class="tiers" data-stagger>${d.rows.map((r, i) => `<li class="tier rv${i === d.hl ? " hl" : ""}"><div class="lvl"><b>${inline(r.lvl)}</b><span>${inline(r.sub)}</span></div>${r.cells.map((c, j) => `<div><small>${inline(d.cols[j])}</small><p>${inline(c)}</p></div>`).join("")}</li>`).join("")}</ol>`,
  bento: tiles => `<div class="bento" data-stagger>${tiles.map(t => `<div class="tile ${t.span} rv">${t.label ? `<p class="tl">${inline(t.label)}</p>` : ""}${t.h3 ? `<h3>${inline(t.h3)}</h3>` : ""}${render(t.body)}</div>`).join("")}</div>`,
  strip: () => {
    const pts = E.sensitivity(EXB, 0, 70, 10), mx = Math.max(...pts.map(p => Math.abs(p.net))), be = E.breakEvenReturn(EXB);
    return `<div class="strip" data-stagger>${pts.map(p => { const k = Math.min(100, Math.abs(p.net) / mx * 100), cls = p.net < 0 ? "dn" : "up", tag = be != null && p.r > be && p.r - 10 <= be ? `<span class="tag red">← 保本 ${be}% 在这格之前</span>` : ""; return `<div class="rv">${tag || "<span></span>"}<div class="col"><i class="${cls}" style="height:${(k / 2).toFixed(1)}%"></i></div><span class="v ${cls}">${n2(p.net)}</span><span class="r">退货率 ${p.r}%</span></div>`; }).join("")}</div>`; // 柱子锚在中线上，所以最高只到轨道的一半
  },
  rank: () => {
    const R = json("data/repos-ranked.json"), seg = [["fit", "业务适配", "--blue-c", 40], ["col", "协同", "--purple", 30], ["run", "追踪恢复", "--teal", 20], ["mt", "维护许可", "--gray", 10]];
    return `<ol class="rank" data-stagger>${R.map(r => `<li class="rv${r.rank <= 3 ? " top" : ""}"><span class="rk">${r.rank}</span><span class="nm"><b>${esc(r.name)}</b><span>${esc(r.status)} · ${esc(r.lic)}</span></span><span class="bar">${seg.map(s => `<i style="width:${(r[s[0]] / s[3] * 100).toFixed(1)}%;background:var(${s[2]})"></i>`).join("")}</span><span class="sc">${r.total}</span></li>`).join("")}</ol><p class="fine legend" style="margin-top:12px">${seg.map(s => `<span style="--c:var(${s[2]})"><i></i>${s[1]}（满分 ${s[3]}）</span>`).join("")}<span>条长 = 四项相加的总分；前三名高亮</span></p>`;
  },
  repos: () => {
    const R = json("data/repos-ranked.json");
    return wrap("tw repo", table(["#", "仓库", "最新提交", "日期（上海）", "★", "许可", "适配40", "协同30", "追踪20", "维护10", "总分", "状态", "可移植机制"], R.map(r => [r.rank, { html: `<a href="https://github.com/${r.name}">${esc(r.name)}</a>` }, { html: `<span class="mono">${esc(r.sha)}</span>` }, r.date, r.stars, r.lic, r.fit, r.col, r.run, r.mt, r.total, r.status, r.mech]), { r: [4, 6, 7, 8, 9, 10] }));
  },
  cards: () => `<div class="rcg">${json("data/repos-ranked.json").map(r => `<figure class="rc"><img src="media/repos/${String(r.rank).padStart(2, "0")}.svg" alt="${esc(r.name)} 评分卡：总分 ${r.total}" loading="lazy"><figcaption>${esc(r.name)} · ${r.total} 分</figcaption></figure>`).join("")}</div>`,
  flow: () => `<div class="flow">${flowSvg()}<div class="node n1"><b>一笔订单</b><span>售价、成本、平台、广告</span></div><div class="node n2"><b>利润台计算</b><span>对话公式 + 你的费率</span></div><div class="branches">${[["ok", "正常", "签收", "签收、过了退货期", "按有效收入记净利，进月度汇总"], ["warn", "超时", "挂账", "售后期过了平台仍未结算（建议 15 天）", "单独挂账，不计入当月利润，月底核对平台账单"], ["bad", "人工退回", "退货", "买家退货 / 仅退款", "记退货处理成本；能再卖的按比例回收采购成本，计入退货率"]].map(b => `<div class="br ${b[0]}"><div class="k">${b[1]}<i>${b[2]}</i></div><div><b>${b[3]}</b><p>${b[4]}</p></div></div>`).join("")}</div></div>`,
  trials: a => `<div class="trials" data-stagger>${a.map(t => `<div class="trial rv"><div class="top"><h4>${inline(t.name)}</h4><span class="tag green">实测通过</span></div><span class="v">${inline(t.file)} · ${inline(t.ver)}</span><p>${inline(t.did)}</p><ul>${t.facts.map(x => `<li>${inline(x)}</li>`).join("")}</ul></div>`).join("")}</div>`,
  scale: rows => `<ol class="scale" data-stagger>${rows.map(r => `<li class="rv"><div class="now"><small>现在</small>${inline(r[1])}</div><div class="brk"><small>放大后会坏在哪</small><p>${inline(r[2])}</p></div><div class="fix"><small>需要的改变</small><p>${inline(r[3])}</p></div></li>`).join("")}</ol>`,
  riskbars: () => { const g = RISK.map(x => [x.n, x.rows.length, x.c]); const t = g.reduce((a, x) => a + x[1], 0); return `<div class="rb">${g.map(x => `<i style="width:${(x[1] / t * 100).toFixed(1)}%;background:var(${x[2]})"></i>`).join("")}</div><p class="legend">${g.map(x => `<span style="--c:var(${x[2]})"><i></i>${x[0]} ${x[1]}</span>`).join("")}</p>`; },
  risks: () => {
    const cls = {}; RISK.forEach(g => g.rows.forEach(i => cls[i] = [g.n, g.tag]));
    return wrap("tw", table(["#", "类别", "风险", "表现", "对 HMI 主线的影响", "对策"], RISKS.map((r, i) => [i + 1, { html: `<span class="tag ${cls[i + 1][1]}">${cls[i + 1][0]}</span>` }, ...r]), { r: [0] }));
  },
  models: rows => `<ol class="models" data-stagger>${rows.map(r => `<li class="rv"><b>${inline(r[0])}</b><span>${inline(r[1])}</span></li>`).join("")}</ol>`,
  rounds: f => { const t = mdTable(f); return `<ol class="rounds" data-stagger>${t.rows.map(r => `<li class="round rv"><div><small>发现的问题</small><b>${inline(r[1])}</b><p>${inline(r[2])}</p></div><div class="fx"><small>改动与验证</small><p>${inline(r[3])}</p><p class="ok">${inline(r[4])}</p></div></li>`).join("")}</ol>`; },
  stats: a => `<div class="stats" data-stagger>${a.map(x => `<div class="stat rv"><b>${x.b}</b><span>${inline(x.s)}</span>${x.i ? `<i>${inline(x.i)}</i>` : ""}</div>`).join("")}</div>`,
  gloss: rows => `<div class="gloss" data-stagger>${rows.map(g => `<div class="g rv"><span class="en">${inline(g.en)}</span><h4>${inline(g.zh)}</h4><p>${inline(g.p)}</p><code>${esc(g.code)}</code><div class="map">在本站对应：<b>${inline(g.map)}</b>${g.src ? ` · <a href="${g.src}">来源</a>` : ""}</div></div>`).join("")}</div>`,
  ds: () => wrap("tw", table(["#", "仓库", "★", "许可", "最近提交", "是什么", "本站借鉴"], json("data/design-systems.json").map(r => [r.rank, { html: `<a href="https://github.com/${r.name}">${esc(r.name)}</a>` }, r.stars, r.license, r.pushed, r.desc, r.borrow || "—"]), { r: [2, 4] })),
  rp: () => wrap("tw", table(["类别", "仓库", "★", "许可", "最近提交", "说明"], json("data/related-projects.json").map(r => [r.group, { html: `<a href="https://github.com/${r.name}">${esc(r.name)}</a>` }, r.stars, r.license, r.pushed, r.note]), { r: [2, 4] })),
  tool: () => `<div class="tool"><div class="panel light">${read("_tool.html")}</div></div>`,
  verify: () => verifyHtml()
};
const render = b => (b || []).map(x => { if (!block[x[0]]) throw new Error("未知区块类型：" + x[0]); return block[x[0]](...x.slice(1)); }).join("\n");

// 风险表（原 20 项，类别为本站所加）
const RISKS = [
  ["时间被吃掉", "研究各平台费率细则", "挤占作品集时间", "只做计算器，不追全部规则"],
  ["主线偏移", "做成电商咨询", "与 HMI 无关", "把它当数据可视化案例"],
  ["费率过时", "平台调整服务费", "结果失真", "页面标明建议值和查询日期"],
  ["数字当事实", "引用「综合 30–60%」", "被追问对不上", "引用自检里的复算结果"],
  ["口径不清", "广告按什么基数", "同一商品算出两个数", "开关 + 默认值说明"],
  ["重复扣减", "全额采购 + 二次销售损耗", "利润被低估", "用「可再卖比例」一个参数表达"],
  ["退货率平均化", "只填一个平均数", "掩盖高退货尺码", "SKU 体检按款算"],
  ["现金流", "利润为正但回款慢", "资金断裂", "100× 分析里列入账期"],
  ["仅退款", "钱退了货没回", "损失大于退货", "把它算成可再卖 0%"],
  ["达人佣金波动", "10–45% 跨度太大", "预测失准", "按你实际谈的比例填"],
  ["附件缺失", "对话的 xlsx 拿不到", "无法比对", "本站重做并说明"],
  ["Excel 错位", "公式引用错一行", "整张表算错", "重算对拍（试跑已发现一次）"],
  ["专有许可", "hyperformula 改为专有", "误用有法律风险", "选 formulajs / exceljs"],
  ["数据泄露", "SKU 成本贴到网上", "经营数据外泄", "只在本机计算，不上传"],
  ["过度精确", "小数点后两位", "给人确定的错觉", "敏感度曲线展示区间"],
  ["面试表述", "说成「我做过电商」", "被追问细节", "如实说是工具与可视化"],
  ["品类外推", "女装退货率套到 3C", "结论错", "品类区间只作参考"],
  ["对话来源", "58 个来源未列", "无法复核", "全部标未核验"],
  ["工具依赖", "一直加功能", "做不完", "六个标签即止"],
  ["情绪", "算出来亏钱", "放弃尝试", "先算保本线再定价"]
];
const RISK = [["数据", "blue", [3, 4, 10, 17, 18]], ["口径", "purple", [5, 6, 7, 9, 15]], ["范围", "teal", [1, 2, 11, 19]], ["工程", "gray", [8, 12, 13, 14]], ["表达", "orange", [16, 20]]].map(x => ({ n: x[0], tag: x[1] === "gray" ? "" : x[1], c: { blue: "--blue-c", purple: "--purple", teal: "--teal", gray: "--gray", orange: "--orange" }[x[1]], rows: x[2] }));

// 三分支流程图的连线：左侧两节点与连线的横向位置是固定像素，纵向按百分比拉伸（描边用 non-scaling-stroke 防止变形）
function flowSvg() {
  const y = [16.67, 50, 83.33];
  return `<svg viewBox="0 0 506 100" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="var(--ink-3)" stroke-width="2" vector-effect="non-scaling-stroke"><path d="M182 50H228" vector-effect="non-scaling-stroke"/>${y.map(v => `<path d="M424 50C456 50 ${456 + 6} ${v} 500 ${v}" vector-effect="non-scaling-stroke"/>`).join("")}</g><g fill="var(--ink-3)"><circle cx="232" cy="50" r="3" vector-effect="non-scaling-stroke"/>${y.map(v => `<circle cx="502" cy="${v}" r="3"/>`).join("")}</g></svg>`;
}
// 只认表格的迷你 Markdown 解析（给 ROUND_LOG.md / VERIFY.md 用）：表头 = 紧跟分隔行的那些行；其余都是数据行（多张表合并）
function mdTable(f) {
  const isSep = r => r.every(c => /^:?-+:?$/.test(c));
  const L = read(f).split("\n").filter(l => /^\s*\|/.test(l)).map(l => l.replace(/^\s*\|/, "").replace(/\|\s*$/, "").split("|").map(s => s.trim()));
  const rows = L.filter((c, i) => !isSep(c) && !(L[i + 1] && isSep(L[i + 1])));
  return { head: L[0], rows };
}
function mdBlocks(f) {
  const out = []; let t = [], h3 = "";
  const flush = () => { if (t.length) { out.push(wrap("tw", table(t[0], t.slice(1), { r: [1] }))); t = []; } };
  read(f).split("\n").forEach(l => {
    if (/^\s*\|/.test(l)) { if (!/^\s*\|\s*-+/.test(l)) t.push(l.split("|").slice(1, -1).map(s => s.trim())); }
    else { flush(); if (/^##\s/.test(l)) out.push(`<h3 class="h3gap">${inline(l.replace(/^##\s/, ""))}</h3>`); else if (l.trim() && !/^#\s|^验证时间/.test(l)) out.push(`<p class="fine">${inline(l)}</p>`); }
  });
  flush(); return out.join("\n");
}
function verifyHtml() {
  const core = json("tests/core_result.json"), ui = fs.existsSync(path.join(ROOT, "tests/ui_result.json")) ? json("tests/ui_result.json") : null;
  const st = [["核心计算", core, "node tests/core.test.js"], ["界面", ui, "node tests/ui.mjs（本地）"]].filter(x => x[1]);
  const stats = st.map(x => `<div class="stat rv"><b>${x[1].pass}/${x[1].total}</b><span>${x[0]}测试通过</span><i>${inline(x[2])}</i></div>`);
  const pick = re => { const r = ui && ui.res.find(x => re.test(x.name)); return r ? `<div class="stat rv"><b>${r.ok ? "0" : "1"}</b><span>${r.name}</span><i>${esc(r.info || "通过")}</i></div>` : ""; };
  return `<div class="stats" data-stagger>${stats.join("")}${pick(/^axe/)}${pick(/横向溢出/)}</div>${mdBlocks("trials/VERIFY.md").replace(/^<h3 class="h3gap">自动化测试<\/h3>/, "")}`;
}
function section(s) {
  return `<section id="${s.id}" class="sec ${s.theme === "light" ? "light" : s.theme === "dark" ? "dark" : "alt light"}" aria-labelledby="h-${s.id}">
<header class="sec-head rv"><p class="eyebrow"><span class="n">${s.num}</span>${inline(s.nav)}</p><h2 id="h-${s.id}">${heading(s.title)}</h2><p class="lede">${inline(s.lede)}</p></header>
<div class="body">${render(s.blocks)}</div></section>`;
}
// 仓库评分卡（SVG，浅色主题）
function scoreCards() {
  const R = json("data/repos-ranked.json"), seg = [["业务适配", "fit", 40, "#007aff"], ["协同", "col", 30, "#af52de"], ["追踪恢复", "run", 20, "#32ade6"], ["维护许可", "mt", 10, "#8e8e93"]];
  R.forEach(r => {
    const y0 = 150;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 300" font-family="-apple-system,PingFang SC,Helvetica Neue,sans-serif" role="img" aria-label="${esc(r.name)} 评分卡"><rect width="720" height="300" rx="28" fill="#f5f5f7"/><text x="32" y="52" font-size="13" fill="#6e6e73">#${String(r.rank).padStart(2, "0")} · ${esc(r.status)}</text><text x="32" y="86" font-size="24" font-weight="600" fill="#1d1d1f">${esc(r.name)}</text><text x="32" y="112" font-size="13" fill="#6e6e73">★ ${r.stars} · ${esc(r.lic)} · ${esc(r.date)}（上海时间）</text><text x="688" y="88" font-size="44" font-weight="600" text-anchor="end" fill="${r.rank <= 3 ? "#0066cc" : "#1d1d1f"}">${r.total}</text>`;
    seg.forEach((g, i) => { const y = y0 + i * 30; s += `<text x="32" y="${y + 11}" font-size="13" fill="#1d1d1f">${g[0]}</text><rect x="110" y="${y}" width="240" height="12" rx="6" fill="#e8e8ed"/><rect x="110" y="${y}" width="${(r[g[1]] / g[2] * 240).toFixed(0)}" height="12" rx="6" fill="${g[3]}"/><text x="362" y="${y + 11}" font-size="12" fill="#6e6e73">${r[g[1]]}/${g[2]}</text>`; });
    const mech = r.mech.replace(/ \/ /g, "/"), lines = []; let cur = "";
    for (const ch of "可移植机制：" + mech) { if ((cur + ch).length > 17) { lines.push(cur); cur = ch; } else cur += ch; } if (cur) lines.push(cur);
    lines.slice(0, 5).forEach((l, i) => { s += `<text x="416" y="${y0 + 6 + i * 22}" font-size="14" fill="#424245">${esc(l)}</text>`; });
    fs.writeFileSync(path.join(ROOT, "media/repos", String(r.rank).padStart(2, "0") + ".svg"), s + "</svg>");
  });
  const F = [["一笔订单", "售价、成本、平台、广告", 140, "#1d1d1f", "#fff"], ["利润台计算", "对话公式 + 你的费率", 370, "#e8e8ed", "#1d1d1f"]];
  let b = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 980 400" font-family="-apple-system,PingFang SC,Helvetica Neue,sans-serif" role="img" aria-label="三分支流程图：正常、超时、人工退回"><rect width="980" height="400" rx="28" fill="#f5f5f7"/><defs><marker id="m" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#6e6e73"/></marker></defs>`;
  F.forEach(f => { b += `<rect x="${f[2]}" y="160" width="180" height="80" rx="18" fill="${f[3]}"/><text x="${f[2] + 90}" y="196" font-size="18" font-weight="600" text-anchor="middle" fill="${f[4]}">${f[0]}</text><text x="${f[2] + 90}" y="220" font-size="12" text-anchor="middle" fill="${f[4]}" opacity=".75">${f[1]}</text>`; });
  b += `<path d="M322 200H366" stroke="#6e6e73" stroke-width="2" marker-end="url(#m)"/>`;
  [["正常", "#1a7c34", 40, "签收、过了退货期", "按有效收入记净利，进月度汇总"], ["超时", "#c2410c", 160, "售后期过了平台仍未结算（建议 15 天）", "单独挂账，不计入当月利润，月底核对平台账单"], ["人工退回", "#d70015", 280, "买家退货 / 仅退款", "记退货处理成本；能再卖的按比例回收采购成本，计入退货率"]].forEach((x, i) => {
    const y = x[2] + 40; b += `<path d="M552 200C620 200 ${620 + i * 6} ${y} 668 ${y}" fill="none" stroke="#6e6e73" stroke-width="2" marker-end="url(#m)"/><text x="596" y="${200 + (y - 200) / 2 - 10}" font-size="13" font-weight="600" fill="${x[1]}">${x[0]}</text><rect x="676" y="${x[2]}" width="272" height="80" rx="18" fill="#fff"/><text x="812" y="${x[2] + 34}" font-size="15" font-weight="600" text-anchor="middle" fill="#1d1d1f">${x[3]}</text><text x="812" y="${x[2] + 58}" font-size="12" text-anchor="middle" fill="#6e6e73">${x[4]}</text>`;
  });
  fs.writeFileSync(path.join(ROOT, "media/branches.svg"), b + "</svg>");
}

scoreCards();
// ---------- report.md：和页面同一份内容渲染成 Markdown，不单独维护 ----------
const plain = s => (s && typeof s === "object" ? s.html : String(s)).replace(/<br class="d">/g, "").replace(/<br[^>]*>/g, " ").replace(/\n/g, "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"');
const mdT = (head, rows) => `| ${head.map(plain).join(" | ")} |\n|${head.map(() => "---").join("|")}|\n` + rows.map(r => `| ${r.map(c => String(plain(c)).replace(/\|/g, "\\|").replace(/\n/g, " ")).join(" | ")} |`).join("\n");
const mdB = {
  note: t => `> ${t}`, p: t => String(t), h3: t => `### ${plain(t)}`, ul: a => a.map(x => `- ${x}`).join("\n"), ol: a => a.map((x, i) => `${i + 1}. ${x}`).join("\n"),
  pre: c => "```\n" + c + "\n```", html: () => "",
  details: (sum, inner) => `### ${plain(sum)}\n\n` + inner.map(x => mdB[x[0]](...x.slice(1))).join("\n\n"),
  table: (h, r, o) => mdT(h, r),
  qa: (...a) => a[a.length - 1].map((x, i) => `${i + 1}. **${plain(x.q)}** ${x.a}`).join("\n"),
  steps: items => items.map((x, i) => `${i + 1}. **${plain(x.b)}**：${x.s}`).join("\n"),
  tiers: d => mdT(["段位", ...d.cols], d.rows.map(r => [r.lvl + "（" + r.sub + "）", ...r.cells])),
  strip: () => "退货率 0–70%（每 10 点）的净利： " + E.sensitivity(EXB, 0, 70, 10).map(p => `${p.r}% → ${p.net}`).join("；") + `。保本退货率 ${E.breakEvenReturn(EXB)}%。`,
  rank: () => json("data/repos-ranked.json").map(r => `${r.rank}. ${r.name} — ${r.total} 分（${r.status}，${r.lic}）`).join("\n"),
  repos: () => { const R = json("data/repos-ranked.json"); return mdT(["#", "仓库", "最新提交", "日期（上海）", "★", "许可", "适配40", "协同30", "追踪20", "维护10", "总分", "状态", "可移植机制"], R.map(r => [r.rank, r.name, r.sha, r.date, r.stars, r.lic, r.fit, r.col, r.run, r.mt, r.total, r.status, r.mech])); },
  cards: () => "（20 张评分卡 SVG 见 media/repos/ 与线上页面）",
  flow: () => "- 正常：签收、过了退货期 → 按有效收入记净利，进月度汇总\n- 超时：售后期过了平台仍未结算（建议 15 天）→ 单独挂账，不计入本月利润，月底核对平台账单\n- 人工退回：买家退货 / 仅退款 → 记退货处理成本；能再卖的按比例回收采购成本，计入退货率",
  trials: a => a.map(t => `### ${t.name} ${t.ver}\n\n${t.file}：${t.did}\n\n` + t.facts.map(x => `- ${x}`).join("\n")).join("\n\n"),
  scale: rows => mdT(["环节", "现在", "放大后会坏在哪", "需要的改变"], rows),
  riskbars: () => "",
  risks: () => { const cls = {}; RISK.forEach(g => g.rows.forEach(i => cls[i] = g.n)); return mdT(["#", "类别", "风险", "表现", "对 HMI 主线的影响", "对策"], RISKS.map((r, i) => [i + 1, cls[i + 1], ...r])); },
  models: rows => mdT(["#", "模型", "在这里怎么用"], rows.map((r, i) => [i + 1, r[0], r[1]])),
  rounds: f => mdT(["轮", "发现的问题", "怎么发现的", "改动", "验证"], mdTable(f).rows),
  stats: () => "",
  gloss: rows => rows.map((g, i) => `${i + 1}. **${g.zh}**（${g.en}）— ${g.p}  \n   \`${g.code}\`  \n   在本站对应：${g.map}${g.src ? "（来源 " + g.src + "）" : ""}`).join("\n"),
  ds: () => mdT(["#", "仓库", "★", "许可", "最近提交", "是什么", "本站借鉴"], json("data/design-systems.json").map(r => [r.rank, r.name, r.stars, r.license, r.pushed, r.desc, r.borrow || "—"])),
  rp: () => mdT(["类别", "仓库", "★", "许可", "最近提交", "说明"], json("data/related-projects.json").map(r => [r.group, r.name, r.stars, r.license, r.pushed, r.note])),
  tool: () => "（六个标签的交互工具见线上页面：单品利润、平台对比、退货敏感度、SKU 体检、Excel 模型、对话自检）",
  verify: () => read("trials/VERIFY.md").replace(/^# .*\n/, "")
};
function reportMd() {
  const out = [`# ${C.META.title} — 完整报告`, "", `> ${C.META.description}`, "", "线上地址：https://wulinjun007.github.io/chat-22-ecom-true-profit/　仓库：https://github.com/wulinjun007/chat-22-ecom-true-profit", ""];
  C.SECTIONS.forEach(s => {
    out.push(`## ${s.num} ${plain(s.title).replace(/\s+/g, " ").trim()}`, "", `> ${plain(s.lede)}`, "");
    s.blocks.forEach(b => { const fn = mdB[b[0]]; if (!fn) return; if (b[0] === "bento") { b[1].forEach(t => { if (t.h3) out.push(`### ${plain(t.h3)}`); t.body.forEach(x => { const f2 = mdB[x[0]]; if (f2) out.push(f2(...x.slice(1))); }); out.push(""); }); return; } const r = fn(...b.slice(1)); if (r) out.push(r, ""); });
  });
  return out.join("\n").replace(/\n{3,}/g, "\n\n");
}
fs.writeFileSync(path.join(ROOT, "report.md"), reportMd());

const N = C.NUM, heroSvg = staticChart(CHT.waterfall, E.profit(EXB), 100, true);
const nav = C.SECTIONS.map(s => `<a href="#${s.id}"><i>${s.num}</i>${inline(s.nav)}</a>`).join("");
const html = read("_template.html")
  .replace(/{{TITLE}}/g, esc(C.META.title)).replace(/{{DESCRIPTION}}/g, esc(C.META.description))
  .replace("{{NAV}}", nav).replace("{{BODY}}", C.SECTIONS.map(section).join("\n"))
  .replace(/{{NET}}/g, f2(N.net)).replace(/{{NETS}}/g, String(N.net)).replace(/{{BE}}/g, N.be).replace(/{{GAP}}/g, N.gap).replace(/{{DROP}}/g, f2(N.drop)).replace(/{{NETEFF}}/g, f2(N.netEff)).replace(/{{HERO_WF}}/g, heroSvg)
  .replace(/{{NSEC}}/g, String(C.SECTIONS.length))
  .replace(/{{BUILD}}/g, new Date().toLocaleString("sv-SE", { timeZone: "Asia/Shanghai" }).slice(0, 16));
fs.writeFileSync(path.join(ROOT, "index.html"), html);
console.log(`index.html 已生成：${C.SECTIONS.length} 个章节，${(html.length / 1024).toFixed(1)} KB；净利 ${N.net}，保本 ${N.be}%，每升 10 点少 ${N.drop}`);
