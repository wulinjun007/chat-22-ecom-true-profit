/* 全球对照数据：全部来自 2026-12-18 上午（上海时间）实际抓取的官方页面原文，每条的 url 即来源。
   没有抓到的来源（PayPal、TikTok Shop 美国站、Etsy 上架费等）一律不写数字，列在 caveats 里。 */
(function (root) {
  var G = {
    queried_at: "2026-12-18",
    platforms: [
      { id: "amazon", name: "亚马逊（美国）", type: "marketplace", lo: 8, hi: 15, typical: 15,
        headline: "8–15%", unit: "成交佣金",
        detail: "按类目收成交佣金（referral fee）：多数类目 15%，消费电子、电脑 8%，每件最低 $0.30。另有店铺方案：个体 $0.99/件 或专业 $39.99/月。",
        excludes: "广告（Sponsored Products）、FBA 物流仓储、退货",
        src: "Amazon 卖家定价页", url: "https://sell.amazon.com/pricing" },
      { id: "walmart", name: "沃尔玛（美国）", type: "marketplace", lo: 5, hi: 15, typical: 15,
        headline: "5–15%", unit: "成交佣金",
        detail: "按类目收佣金：家居 15%、消费电子 8%；服饰按价格分档 5% / 10% / 15%。页面写明「无开店费、月费或隐藏费用」。",
        excludes: "广告、WFS 物流、退货",
        src: "Walmart Marketplace 定价页", url: "https://marketplace.walmart.com/pricing/" },
      { id: "ebay", name: "eBay（美国）", type: "marketplace", lo: 13.6, hi: 13.6, typical: 13.6,
        headline: "13.6%", unit: "成交费 + 每单 $0.40",
        detail: "多数类目按成交总额收 13.6%（单件 $7,500 以内部分），另加每单固定费：订单 > $10 收 $0.40，≤ $10 收 $0.30；每月前 250 条刊登免费（之后 $0.35/条）。",
        excludes: "广告、物流、退货；部分类目费率不同（如书籍 15.3%）",
        src: "eBay 帮助中心「Selling fees」", url: "https://www.ebay.com/help/selling/fees-credits-invoices/selling-fees?id=4364" },
      { id: "etsy", name: "Etsy（美国）", type: "marketplace", lo: 6.5, hi: 6.5, typical: 6.5,
        headline: "6.5%", unit: "交易费 + 支付处理费",
        detail: "每笔订单按总价收 6.5% 交易费；使用 Etsy Payments 另收支付处理费（费率按国家不同，页面未给单一数字）。",
        excludes: "上架费 $0.20、站外广告费、物流、退货（页面未逐项核对）",
        src: "Etsy 帮助中心「Payment Processing Fees」", url: "https://help.etsy.com/hc/en-us/articles/115015628847-Fees-Overview" },
      { id: "shopify", name: "Shopify（美国）", type: "store-builder", lo: 0, hi: 2.9, typical: 2.9,
        headline: "0% 佣金", unit: "卡费 2.9% + $0.30 起",
        detail: "自建站工具，不收成交佣金；Basic 套餐 $39/月（按年付 $29/月），美国线上刷卡费率 2.9% + $0.30 起。",
        excludes: "卡费以外的支付网关费、App 订阅、主题、物流",
        src: "Shopify 定价页", url: "https://www.shopify.com/pricing" },
      { id: "stripe", name: "Stripe（美国）", type: "payment", lo: 2.9, hi: 2.9, typical: 2.9,
        headline: "2.9% + $0.30", unit: "支付处理",
        detail: "美国本地卡每笔成功交易收 2.9% + $0.30；不是平台，只负责收款。",
        excludes: "国际卡、货币转换、拒付等附加费",
        src: "Stripe 定价页", url: "https://stripe.com/pricing" }
    ],
    benchmarks: [
      { big: "17.9", unit: "%", title: "美国零售在线上", text: "2026 年第三季度美国电商销售额 $3,473 亿，占零售总额 $19,419 亿的 17.9%；同比增 10.4%。", src: "美国人口普查局（US Census Bureau），2026-11-19 发布", url: "https://www.census.gov/retail/ecommerce.html" },
      { big: "$890", unit: "B", title: "2024 年美国零售退货总额（预计）", text: "NRF 与 Happy Returns 预测 2024 年全行业退货达 $8,900 亿；76% 的消费者把免费退货列为选择在哪购物的关键因素。", src: "NRF & Happy Returns《2024 Consumer Returns in the Retail Industry》，2024-12-05", url: "https://nrf.com/research/2024-consumer-returns-retail-industry" },
      { big: "5.19–6.05", unit: "%", title: "美国零售业净利率", text: "零售（专业品类）94 家公司净利率 5.19%、毛利率 35.30%；零售（综合）23 家净利率 5.61%、毛利率 33.18%。", src: "NYU Stern · Damodaran「Margins by Sector (US)」，2026 年 1 月更新", url: "https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/margin.html" },
      { big: "7.8", unit: "%", title: "本站示例的净利率", text: "售价 100 元、净利 7.8 元，比美国零售行业平均净利率（5.19–6.05%）略高——但退货率只要再升 8.26 个点就归零。", src: "本站按对话公式复算（未核验）", url: "" }
    ],
    caveats: [
      "以上费率均为对应平台美国站官方页面 2026-12-18 抓取的原文数字，平台可随时调整；不同站点（英/德/日等）费率不同。",
      "平台费率不含广告、物流仓储与退货；不同类目差异很大，表中只给最常见档位。",
      "Etsy 支付处理费按卖家所在国家不同，官方帮助页没有单一数字，未列出；Etsy 上架费 $0.20 未逐项核对。",
      "PayPal 商户费率页返回 403、TikTok Shop 美国站费率页为脚本渲染未取到正文，因此没有列入，也没有用二手数字补齐。",
      "对话里的淘宝、天猫、京东、拼多多、抖音费率是「用户 Grok 对话」的建议值、未独立核验，和上表不是同一来源，不能直接相减比较。",
      "币种没有换算：美元费率与人民币示例并列时只看百分比，不看金额。"
    ],
    chinaRef: "对话口径（未核验）：淘宝 15.6–20.6%、天猫 1.1–5.6%、京东 POP 1.6–8.6%、拼多多 20.6–25.6%、抖音小店 20.6–80%（含达人 10–45%）"
  };
  if (typeof module !== "undefined" && module.exports) module.exports = G; else root.EP_GLOBAL = G;
})(this);
