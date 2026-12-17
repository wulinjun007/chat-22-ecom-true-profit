/* 设计参考数据。星数与许可：2026-12-18 上午通过 gh api 查询（上海时间）。动效令牌摘自各仓库的源码令牌文件（原样抄录，非转述）。
   top50 的排名规则：GitHub 上星数最高的 50 个设计系统 / 组件库 / UI 框架（排除已归档仓库、空仓库与非设计系统仓库）；另核实但未进入前 50 的：Tencent/tdesign-vue-next、primer/react、primer/primitives、radix-ui/colors、kiwicom/orbit、patternfly/patternfly、salesforce/design-system-react。
   appleslides.com 的取值来自其 2026-12-18 的样式表。 */
(function (root) {
  var DS = {
   "queried_at": "2026-12-18",
   "top50": [
    {
     "rank": 1,
     "name": "twbs/bootstrap",
     "stars": 175211,
     "lic": "MIT",
     "domain": "框架",
     "what": "最流行的 HTML / CSS / JS 前端框架"
    },
    {
     "rank": 2,
     "name": "shadcn-ui/ui",
     "stars": 130872,
     "lic": "MIT",
     "domain": "无头与令牌",
     "what": "复制即拥有的可组合组件（Radix + Tailwind）"
    },
    {
     "rank": 3,
     "name": "ant-design/ant-design",
     "stars": 100628,
     "lic": "MIT",
     "domain": "企业设计系统",
     "what": "蚂蚁集团的企业级设计语言与 React 组件库"
    },
    {
     "rank": 4,
     "name": "mui/material-ui",
     "stars": 99500,
     "lic": "MIT",
     "domain": "企业设计系统",
     "what": "Material Design 的 React 实现"
    },
    {
     "rank": 5,
     "name": "tailwindlabs/tailwindcss",
     "stars": 99216,
     "lic": "MIT",
     "domain": "框架",
     "what": "工具类优先的 CSS 框架"
    },
    {
     "rank": 6,
     "name": "Semantic-Org/Semantic-UI",
     "stars": 50974,
     "lic": "MIT",
     "domain": "框架",
     "what": "语义化 UI 组件框架（近两年未更新）"
    },
    {
     "rank": 7,
     "name": "jgthms/bulma",
     "stars": 50014,
     "lic": "MIT",
     "domain": "框架",
     "what": "基于 Flexbox 的现代 CSS 框架"
    },
    {
     "rank": 8,
     "name": "saadeghi/daisyui",
     "stars": 43212,
     "lic": "MIT",
     "domain": "框架",
     "what": "Tailwind 上的组件类库"
    },
    {
     "rank": 9,
     "name": "vuetifyjs/vuetify",
     "stars": 41058,
     "lic": "MIT",
     "domain": "组件库",
     "what": "Vue 组件框架"
    },
    {
     "rank": 10,
     "name": "chakra-ui/chakra-ui",
     "stars": 40806,
     "lic": "MIT",
     "domain": "组件库",
     "what": "面向 SaaS 的 React 组件系统"
    },
    {
     "rank": 11,
     "name": "mantinedev/mantine",
     "stars": 32123,
     "lic": "MIT",
     "domain": "组件库",
     "what": "全功能 React 组件库"
    },
    {
     "rank": 12,
     "name": "foundation/yeti",
     "stars": 29825,
     "lic": "FSL-1.1-MIT",
     "domain": "框架",
     "what": "Foundation 的新仓库：CSS 优先的布局框架（FSL 源码可见许可）"
    },
    {
     "rank": 13,
     "name": "tailwindlabs/headlessui",
     "stars": 28864,
     "lic": "MIT",
     "domain": "无头与令牌",
     "what": "无样式、可访问的交互组件（React / Vue）"
    },
    {
     "rank": 14,
     "name": "element-plus/element-plus",
     "stars": 27903,
     "lic": "MIT",
     "domain": "组件库",
     "what": "Element 团队维护的 Vue 3 组件库"
    },
    {
     "rank": 15,
     "name": "quasarframework/quasar",
     "stars": 27198,
     "lic": "MIT",
     "domain": "框架",
     "what": "Vue 全端 UI 框架"
    },
    {
     "rank": 16,
     "name": "angular/components",
     "stars": 25057,
     "lic": "MIT",
     "domain": "企业设计系统",
     "what": "Angular Material 组件"
    },
    {
     "rank": 17,
     "name": "palantir/blueprint",
     "stars": 22301,
     "lic": "Apache-2.0",
     "domain": "企业设计系统",
     "what": "Palantir 的 React 桌面端 UI 工具包"
    },
    {
     "rank": 18,
     "name": "vueComponent/ant-design-vue",
     "stars": 21756,
     "lic": "MIT",
     "domain": "组件库",
     "what": "Ant Design 的 Vue 实现"
    },
    {
     "rank": 19,
     "name": "microsoft/fluentui",
     "stars": 20474,
     "lic": "MIT",
     "domain": "企业设计系统",
     "what": "微软 Fluent 2 的 Web 实现"
    },
    {
     "rank": 20,
     "name": "radix-ui/primitives",
     "stars": 19829,
     "lic": "MIT",
     "domain": "无头与令牌",
     "what": "无样式、可访问的基础组件原语"
    },
    {
     "rank": 21,
     "name": "tusen-ai/naive-ui",
     "stars": 18644,
     "lic": "MIT",
     "domain": "组件库",
     "what": "Vue 3 组件库，主题可定制"
    },
    {
     "rank": 22,
     "name": "uikit/uikit",
     "stars": 18536,
     "lic": "MIT",
     "domain": "框架",
     "what": "轻量模块化前端框架"
    },
    {
     "rank": 23,
     "name": "adobe/react-spectrum",
     "stars": 16144,
     "lic": "Apache-2.0",
     "domain": "企业设计系统",
     "what": "Adobe Spectrum 的 React 实现"
    },
    {
     "rank": 24,
     "name": "callstack/react-native-paper",
     "stars": 14515,
     "lic": "MIT",
     "domain": "组件库",
     "what": "React Native 的 Material Design 组件"
    },
    {
     "rank": 25,
     "name": "primefaces/primevue",
     "stars": 14448,
     "lic": "MIT",
     "domain": "组件库",
     "what": "Vue 新一代 UI 组件库"
    },
    {
     "rank": 26,
     "name": "tamagui/tamagui",
     "stars": 14340,
     "lic": "MIT",
     "domain": "组件库",
     "what": "React / React Native 同构样式与组件"
    },
    {
     "rank": 27,
     "name": "primer/css",
     "stars": 13065,
     "lic": "MIT",
     "domain": "企业设计系统",
     "what": "GitHub Primer 设计系统的 CSS 实现"
    },
    {
     "rank": 28,
     "name": "ant-design/ant-design-mobile",
     "stars": 12133,
     "lic": "MIT",
     "domain": "组件库",
     "what": "Ant Design 移动端组件"
    },
    {
     "rank": 29,
     "name": "material-components/material-web",
     "stars": 11551,
     "lic": "Apache-2.0",
     "domain": "企业设计系统",
     "what": "Material Design Web Components"
    },
    {
     "rank": 30,
     "name": "unovue/shadcn-vue",
     "stars": 10921,
     "lic": "MIT",
     "domain": "无头与令牌",
     "what": "shadcn/ui 的 Vue 移植"
    },
    {
     "rank": 31,
     "name": "DouyinFE/semi-design",
     "stars": 10849,
     "lic": "MIT",
     "domain": "企业设计系统",
     "what": "字节跳动 Semi 设计系统与 React 组件"
    },
    {
     "rank": 32,
     "name": "carbon-design-system/carbon",
     "stars": 9704,
     "lic": "Apache-2.0",
     "domain": "企业设计系统",
     "what": "IBM Carbon 设计系统"
    },
    {
     "rank": 33,
     "name": "microsoft/fast",
     "stars": 9703,
     "lic": "MIT",
     "domain": "企业设计系统",
     "what": "微软 FAST 自适应界面系统"
    },
    {
     "rank": 34,
     "name": "huntabyte/shadcn-svelte",
     "stars": 9289,
     "lic": "MIT",
     "domain": "无头与令牌",
     "what": "shadcn/ui 的 Svelte 移植"
    },
    {
     "rank": 35,
     "name": "NG-ZORRO/ng-zorro-antd",
     "stars": 9202,
     "lic": "MIT",
     "domain": "组件库",
     "what": "Ant Design 的 Angular 实现"
    },
    {
     "rank": 36,
     "name": "uber/baseweb",
     "stars": 9047,
     "lic": "MIT",
     "domain": "企业设计系统",
     "what": "Uber Base 设计语言的 React 组件库"
    },
    {
     "rank": 37,
     "name": "ariakit/ariakit",
     "stars": 8687,
     "lic": "未标注",
     "domain": "无头与令牌",
     "what": "可访问组件工具包（仓库未见 LICENSE）"
    },
    {
     "rank": 38,
     "name": "grommet/grommet",
     "stars": 8350,
     "lic": "Apache-2.0",
     "domain": "组件库",
     "what": "React 组件框架：可访问、模块化"
    },
    {
     "rank": 39,
     "name": "primefaces/primereact",
     "stars": 8309,
     "lic": "MIT",
     "domain": "组件库",
     "what": "PrimeReact 组件库"
    },
    {
     "rank": 40,
     "name": "wix/react-native-ui-lib",
     "stars": 7148,
     "lic": "MIT",
     "domain": "组件库",
     "what": "React Native UI 组件库"
    },
    {
     "rank": 41,
     "name": "unovue/reka-ui",
     "stars": 7011,
     "lic": "MIT",
     "domain": "无头与令牌",
     "what": "Vue 的可访问无样式组件库"
    },
    {
     "rank": 42,
     "name": "elastic/eui",
     "stars": 6391,
     "lic": "SSPL / Elastic 2.0",
     "domain": "企业设计系统",
     "what": "Elastic UI 框架（SSPL / Elastic 双许可）"
    },
    {
     "rank": 43,
     "name": "skeletonlabs/skeleton",
     "stars": 6101,
     "lic": "MIT",
     "domain": "组件库",
     "what": "基于 Tailwind 的自适应设计系统"
    },
    {
     "rank": 44,
     "name": "arco-design/arco-design",
     "stars": 5787,
     "lic": "MIT",
     "domain": "企业设计系统",
     "what": "字节跳动 Arco Design React 组件库"
    },
    {
     "rank": 45,
     "name": "argyleink/open-props",
     "stars": 5626,
     "lic": "MIT",
     "domain": "无头与令牌",
     "what": "CSS 自定义属性设计令牌库"
    },
    {
     "rank": 46,
     "name": "system-ui/theme-ui",
     "stars": 5410,
     "lic": "MIT",
     "domain": "无头与令牌",
     "what": "基于约束的设计令牌与主题 React 样式"
    },
    {
     "rank": 47,
     "name": "gluestack/gluestack-ui",
     "stars": 5389,
     "lic": "未标注",
     "domain": "组件库",
     "what": "React / React Native 复制即用组件（仓库未见 LICENSE）"
    },
    {
     "rank": 48,
     "name": "alibaba-fusion/next",
     "stars": 4680,
     "lic": "MIT",
     "domain": "企业设计系统",
     "what": "阿里 Fusion 可配置组件库"
    },
    {
     "rank": 49,
     "name": "melt-ui/melt-ui",
     "stars": 4193,
     "lic": "MIT",
     "domain": "无头与令牌",
     "what": "Svelte 无头可访问组件构建器"
    },
    {
     "rank": 50,
     "name": "Tencent/tdesign",
     "stars": 4153,
     "lic": "MIT",
     "domain": "企业设计系统",
     "what": "腾讯企业级设计体系 TDesign"
    }
   ],
   "motion": [
    {
     "sys": "Material Design 3",
     "repo": "material-components/material-web",
     "file": "tokens/versions/latest/sass/_md-sys-motion.scss",
     "durations": "short 50 / 100 / 150 / 200ms · medium 250 / 300 / 350 / 400ms · long 450 / 500 / 550 / 600ms · extra-long 700–1000ms",
     "easings": "standard cubic-bezier(0.2, 0, 0, 1) · standard-decelerate cubic-bezier(0, 0, 0, 1) · standard-accelerate cubic-bezier(0.3, 0, 1, 1) · emphasized-decelerate cubic-bezier(0.05, 0.7, 0.1, 1) · emphasized-accelerate cubic-bezier(0.3, 0, 0.8, 0.15)"
    },
    {
     "sys": "Fluent 2（微软）",
     "repo": "microsoft/fluentui",
     "file": "packages/react-components/react-motion/library/src/motions/motionTokens.ts",
     "durations": "ultraFast 50 · faster 100 · fast 150 · normal 200 · gentle 250 · slow 300 · slower 400 · ultraSlow 500ms",
     "easings": "decelerateMid cubic-bezier(0, 0, 0, 1) · easyEase cubic-bezier(0.33, 0, 0.67, 1) · accelMax cubic-bezier(0.9, 0.1, 1, 0.2) · decelMax cubic-bezier(0.1, 0.9, 0.2, 1)"
    },
    {
     "sys": "GitHub Primer",
     "repo": "primer/primitives",
     "file": "src/tokens/functional/motion/motion.json5",
     "durations": "micro 100 · short 200 · medium 300 · long 500ms（规则原文：UI 交互 ≤300ms，任何交互不超过 500ms）",
     "easings": "enter 减速进入 · exit 加速离开 · hover · move · linear（按交互类型选曲线，必须尊重 prefers-reduced-motion）"
    },
    {
     "sys": "Atlassian Design System",
     "repo": "（文档站，非仓库文件）",
     "file": "atlassian.design/foundations/motion",
     "durations": "交互 50–150ms（列表悬停 50ms）· 过渡 150–400ms（下拉 150ms、弹窗 250ms）",
     "easings": "ease-out bold cubic-bezier(0, 0.4, 0, 1) · ease-in-out bold cubic-bezier(0.4, 0, 0, 1) · ease-in practical cubic-bezier(0.6, 0, 0.8, 0.6) · ease-out practical cubic-bezier(0.4, 1, 0.6, 1)"
    },
    {
     "sys": "Ant Design",
     "repo": "ant-design/ant-design",
     "file": "components/theme/themes/seed.ts",
     "durations": "motionUnit 0.1、motionBase 0（时长 = 0.1 × 步长，如 100 / 200 / 300ms）",
     "easings": "easeOutCirc cubic-bezier(0.08, 0.82, 0.17, 1) · easeInOutCirc cubic-bezier(0.78, 0.14, 0.15, 0.86) · easeOut cubic-bezier(0.215, 0.61, 0.355, 1) · easeInOut cubic-bezier(0.645, 0.045, 0.355, 1)"
    },
    {
     "sys": "Elastic EUI",
     "repo": "elastic/eui",
     "file": "packages/eui-theme-common/src/global_styling/variables/_animations.scss",
     "durations": "extraFast 90 · fast 150 · normal 250 · slow 350 · extraSlow 500ms",
     "easings": "slightResistance cubic-bezier(.32, .72, 0, 1) · slightBounce cubic-bezier(.34, 1.61, .7, 1)"
    },
    {
     "sys": "Blueprint（Palantir）",
     "repo": "palantir/blueprint",
     "file": "packages/core/src/common/_variables.scss",
     "durations": "transition 100ms",
     "easings": "ease cubic-bezier(0.4, 1, 0.75, 0.9) · bounce cubic-bezier(0.54, 1.12, 0.38, 1.11)"
    }
   ],
   "rules": [
    {
     "n": "01",
     "t": "时长分四级：交互不超过 500ms，数据图单独 600ms",
     "d": "本站令牌：100ms 按压 / 200ms 悬停与状态 / 300ms 状态切换 / 400ms 一次性进场 / 600ms 数据图入场（方格图逐格错开 3ms，整张图 ≤600ms）。",
     "s": "Primer「≤300ms，绝不超过 500ms」· Atlassian 50–150 / 150–400ms · EUI 90–500ms · Fluent 50–500ms"
    },
    {
     "n": "02",
     "t": "进入用减速曲线，退出用加速曲线",
     "d": "格子和图入场统一用 cubic-bezier(0.05, 0.7, 0.1, 1)，元素「减速落位」；不用弹跳曲线（Blueprint / EUI 的 bounce 值本站未采用），因为数据页面要的是稳，不是俏皮。",
     "s": "Material 3 emphasized-decelerate · Primer enter / exit · Fluent decelerate"
    },
    {
     "n": "03",
     "t": "位移克制：只做 12px 上移与 0.3→1 缩放",
     "d": "卡片的进场是 opacity + translateY(12px)，方格图逐格 0.3→1 出现（每格 3ms 错开）；不闪烁、不做大面积扫动。",
     "s": "Fluent「避免闪烁、突然运动」· Atlassian「不扫过大面积」· Ant「简洁」"
    },
    {
     "n": "04",
     "t": "只播一次，不循环、不打扰数据",
     "d": "进场动效只在第一次进入视口时播一次；改表单数字时图表立即重算、不再重播动画；进度条与分段控件滑块用 transform 不动布局。",
     "s": "Fluent 四原则「功能性、自然、一致、有吸引力」· Ant「自然、高效」"
    },
    {
     "n": "05",
     "t": "尊重系统「减弱动效」",
     "d": "prefers-reduced-motion 下位移、缩放、逐格出现、数字滚动全部关闭，内容直接到位。",
     "s": "Fluent「按 WCAG 提供 no-motion 设置」· Primer「MUST respect prefers-reduced-motion」· Atlassian「尊重减弱动效」"
    },
    {
     "n": "06",
     "t": "一格一个信息，颜色必配文字与数字",
     "d": "每张图只用一种语义色，且永远伴随标签与数值（不只靠颜色区分）；深色底文字对比度通过 WCAG AA。",
     "s": "appleslides.com 的 bento 语言 · WCAG 1.4.1 / 1.4.3"
    },
    {
     "n": "07",
     "t": "黑底 + 圆角格子 + 发丝描边，版式学发布会",
     "d": "纯黑底 #000、28/22/16/11px 圆角阶梯、白色 10% 描边、每股信息独立成格——直接取自 appleslides.com 的样式表（1rem–1.5rem 圆角、3 列 bento、scale(0.95) 按压、0.3s transform）。",
     "s": "appleslides.com 样式表（2026-12-18 抓取）"
    },
    {
     "n": "08",
     "t": "不加载外部字体，数字等宽对齐",
     "d": "字体栈用 SF Pro / 苹方 / 系统无衬线；所有金额用 tabular-nums，负号统一 U+2212，避免「看起来对齐、其实不对」。",
     "s": "Primer 设计令牌（字号 / 行高阶梯）· 苹果系统字体栈"
    }
   ]
  };
  if (typeof module !== "undefined" && module.exports) module.exports = DS; else root.EP_DESIGN = DS;
})(this);
