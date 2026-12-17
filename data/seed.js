/* 对话 22 的原始数字。来源：用户 Grok 对话，未独立核验。费率与阈值均为建议值。 */
(function (root) {
  var SEED = {
    source: "来源：用户 Grok 对话，未独立核验",
    payFee: 0.6,
    platforms: {
      taobao: { name: "淘宝", commission: [0, 0], ads: [15, 20], kol: null, note: "基础软件服务费 0.6%（对话称 2024.9 起，小商家有返还），多数类目无额外佣金；广告常占营收 15–20%" },
      tmall:  { name: "天猫", commission: [0.5, 5], ads: null, kol: null, cats: { "服饰": 5, "美妆": 4, "3C": 2 }, note: "0.6% + 类目技术服务费 0.5–5%（服饰约 5%、美妆约 4%、3C 约 2%）；对话只说「广告依赖高」，没给比例" },
      jd:     { name: "京东 POP", commission: [1, 8], ads: null, kol: null, note: "交易服务费 0.6% + 类目运营支持服务费 1–8%，部分返广告；对话没给广告比例" },
      pdd:    { name: "拼多多", commission: null, ads: [20, 25], kol: null, note: "基础 0.6% + 类目扣点低（对话没给数字），推广常占 20–25%+" },
      douyin: { name: "抖音小店", inclPay: true, commission: [0.6, 5], ads: [10, 30], kol: [10, 45], total: [30, 60], note: "平台技术服务费常有优惠至 0.6–5%，千川广告 10–30%，达人/MCN 佣金 10–45%+，对话称综合可达 GMV 的 30–60%" }
    },
    example: { price: 100, cost: 40, commission: 5, ads: 15, returnRate: 25, logistics: 8 },
    categories: [
      { name: "服装/女装", returnRate: [30, 55], contentReturn: [50, 60], why: "尺码、色差、预期落差；叠加达人佣金与广告", claim: "退货率每升 10 个点可能吃掉全部利润" },
      { name: "美妆/护肤", kol: [15, 25], why: "达人佣金（中腰部 15–25% 常见）、投流 ROI 下滑、退货与竞争" },
      { name: "低价日用/百货", price: [9.9, 30], why: "价格战、推广费占比高、高退款/仅退款、运费险与损耗" },
      { name: "3C 配件", why: "竞争薄利（对话没给数字）" },
      { name: "生鲜", why: "物流 + 损耗（对话没给数字）" }
    ],
    attachment: "对话提到附件「资产51_真实电商利润与渠道数据库.xlsx（11 KB）」，导出的对话里没有这个文件，本站没有拿到；页面上的 Excel 模型是本站按对话公式重新做的。",
    marginLow: 5
  };
  if (typeof module !== "undefined" && module.exports) module.exports = SEED; else root.SEED = SEED;
})(this);
