"use strict";

(() => {
  const $ = (id) => document.getElementById(id);
  const cv = $("lab-canvas");
  const ctx = cv.getContext("2d");

  const store = {
    get(k, fb = null) {
      try {
        const v = localStorage.getItem(k);
        return v !== null ? JSON.parse(v) : fb;
      } catch {
        return fb;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(k, JSON.stringify(v));
      } catch {}
    },
  };

  function detectLang() {
    const p = new URLSearchParams(location.search).get("lang");
    let raw = p;
    if (!raw) {
      try {
        raw = localStorage.getItem("portal_lang");
      } catch {}
    }
    if (!raw) raw = navigator.language || "zh_CN";
    return String(raw).toLowerCase().startsWith("zh") ? "zh_CN" : "en";
  }

  // 22 Distinct Color-Coded Chemical Elements
  const ELEMENTS = {
    H:  { sym: "H",  num: 1,  zh: "氢", en: "Hydrogen",   color: "#0284c7", light: "#bae6fd", dark: "#075985", rgb: [2, 132, 199] },
    He: { sym: "He", num: 2,  zh: "氦", en: "Helium",     color: "#9333ea", light: "#f3e8ff", dark: "#581c87", rgb: [147, 51, 234] },
    Li: { sym: "Li", num: 3,  zh: "锂", en: "Lithium",    color: "#0d9488", light: "#99f6e4", dark: "#115e59", rgb: [13, 148, 136] },
    C:  { sym: "C",  num: 6,  zh: "碳", en: "Carbon",     color: "#334155", light: "#cbd5e1", dark: "#0f172a", rgb: [51, 65, 85] },
    N:  { sym: "N",  num: 7,  zh: "氮", en: "Nitrogen",   color: "#2563eb", light: "#dbeafe", dark: "#1e3a8a", rgb: [37, 99, 235] },
    O:  { sym: "O",  num: 8,  zh: "氧", en: "Oxygen",     color: "#dc2626", light: "#fecaca", dark: "#991b1b", rgb: [220, 38, 38] },
    F:  { sym: "F",  num: 9,  zh: "氟", en: "Fluorine",   color: "#10b981", light: "#d1fae5", dark: "#065f46", rgb: [16, 185, 129] },
    Ne: { sym: "Ne", num: 10, zh: "氖", en: "Neon",       color: "#f97316", light: "#fed7aa", dark: "#9a3412", rgb: [249, 115, 22] },
    Na: { sym: "Na", num: 11, zh: "钠", en: "Sodium",     color: "#ea580c", light: "#ffedd5", dark: "#9a3412", rgb: [234, 88, 12] },
    Al: { sym: "Al", num: 13, zh: "铝", en: "Aluminum",   color: "#64748b", light: "#f1f5f9", dark: "#334155", rgb: [100, 116, 139] },
    Si: { sym: "Si", num: 14, zh: "硅", en: "Silicon",    color: "#0891b2", light: "#cffafe", dark: "#155e75", rgb: [8, 145, 178] },
    P:  { sym: "P",  num: 15, zh: "磷", en: "Phosphorus", color: "#e11d48", light: "#ffe4e6", dark: "#881337", rgb: [225, 29, 72] },
    S:  { sym: "S",  num: 16, zh: "硫", en: "Sulfur",     color: "#ca8a04", light: "#fef08a", dark: "#713f12", rgb: [202, 138, 4] },
    Cl: { sym: "Cl", num: 17, zh: "氯", en: "Chlorine",   color: "#16a34a", light: "#bbf7d0", dark: "#14532d", rgb: [22, 163, 74] },
    K:  { sym: "K",  num: 19, zh: "钾", en: "Potassium",  color: "#db2777", light: "#fbcfe8", dark: "#831843", rgb: [219, 39, 119] },
    Ca: { sym: "Ca", num: 20, zh: "钙", en: "Calcium",    color: "#b45309", light: "#fef3c7", dark: "#78350f", rgb: [180, 83, 9] },
    Ti: { sym: "Ti", num: 22, zh: "钛", en: "Titanium",   color: "#4f46e5", light: "#e0e7ff", dark: "#312e81", rgb: [79, 70, 229] },
    Fe: { sym: "Fe", num: 26, zh: "铁", en: "Iron",       color: "#991b1b", light: "#fee2e2", dark: "#450a0a", rgb: [153, 27, 27] },
    Cu: { sym: "Cu", num: 29, zh: "铜", en: "Copper",     color: "#c2410c", light: "#ffedd5", dark: "#7c2d12", rgb: [194, 65, 12] },
    Ag: { sym: "Ag", num: 47, zh: "银", en: "Silver",     color: "#475569", light: "#f8fafc", dark: "#1e293b", rgb: [71, 85, 105] },
    Au: { sym: "Au", num: 79, zh: "金", en: "Gold",       color: "#d99b06", light: "#fef08a", dark: "#854d0e", rgb: [217, 155, 6] },
    U:  { sym: "U",  num: 92, zh: "铀", en: "Uranium",    color: "#65a30d", light: "#ecfccb", dark: "#365314", rgb: [101, 163, 13] },
  };
  const EL_KEYS = Object.keys(ELEMENTS);

  const CHAPTERS = [
    { id: 0, zh: "全部 62", en: "All 62" },
    { id: 1, zh: "第1章 · 启蒙单质", en: "Ch.1 · Basics" },
    { id: 2, zh: "第2章 · 居家日常", en: "Ch.2 · Home" },
    { id: 3, zh: "第3章 · 宝石锻造", en: "Ch.3 · Forge" },
    { id: 4, zh: "第4章 · 硬核工程", en: "Ch.4 · Tech" },
    { id: 5, zh: "第5章 · 星辰大海", en: "Ch.5 · Space" },
    { id: 6, zh: "☢️ 禁区 · 核弹试验", en: "☢️ Forbidden · Nukes" },
    { id: 7, zh: "🌌 科幻禁区 · 终极造物", en: "🌌 Sci-Fi · Ultimate" },
  ];

  // Helper to construct compact recipe entries; all 50 IDs and all 50 formulas are 100% unique
  function R(id, img, formula, decoys, ch, tagZh, tagEn, nameZh, nameEn, tipZh, tipEn, trivZh, trivEn) {
    return {
      id,
      img: `./assets/${img}`,
      formula,
      decoys,
      chapter: ch,
      tag: { zh_CN: tagZh, en: tagEn },
      name: { zh_CN: nameZh, en: nameEn },
      tip: { zh_CN: tipZh, en: tipEn },
      trivia: { zh_CN: trivZh, en: trivEn },
    };
  }

  // 50 Unique Non-Repeating Levels (Lv.1 – Lv.50)
  const RECIPES = [
    // ===== Chapter 1: 启蒙工坊 · 单质与基础日常 (Lv.1–10) =====
    R("gold-coin", "gold-coin.jpg", { Au: 1 }, ["Cl", "Na"], 1,
      "单元素 · 贵金属", "Single Element", "纯金金锭纪念币", "Pure Gold Ingot & Coin",
      "只需投入 1 颗金色 Au！小心 ×2 双倍球或翠绿氯气球混入", "Drop just 1 gold Au orb! Avoid ×2 orbs or green Cl.",
      "金（Au，79号元素）化学性质极稳定，单质历经千年也不生锈变色，是人类最早使用的天然贵金属货币。",
      "Gold (Au, #79) resists oxidation for millennia as a pure element, making it humanity's classic precious metal."),
    R("party-balloon", "party-balloon.jpg", { He: 2 }, ["O", "Cl"], 1,
      "单元素 · 派对日常", "Single Element · Party", "飘浮派对氦气球", "Floating Helium Balloons",
      "投入 2 份紫色氦气 He（抓 He×2 可秒成，超量则气球高压炸裂💥）", "Feed 2 Helium (He) units—overfilling bursts the balloon!",
      "氦气（He，2号元素）比空气轻且不可燃，充入派对气球既能飘浮空中，又完全不会像氢气球那样遇火爆炸！",
      "Helium (He, #2) is lighter than air and completely non-flammable, lifting party balloons safely without fire risk."),
    R("neon-sign", "neon-sign.jpg", { Ne: 2 }, ["Cl", "S"], 1,
      "单元素 · 街头灯饰", "Single Element · Light", "街头霓虹灯牌", "Retro Neon Light Sign",
      "投入 2 份橙红氖气 Ne，小心超量引发玻璃灯管爆裂💥", "Feed 2 Neon (Ne) units—excess pressure shatters the tube!",
      "纯氖气（Ne）无需与其他元素化合，在真空玻璃管中通电激发即可发出温暖明亮的标志性橘红霓虹光。",
      "Pure Neon gas (Ne) glows bright coral-orange when electrified inside glass tubes without needing any compound."),
    R("pencil-sketch", "pencil-sketch.jpg", { C: 2 }, ["O", "Cl"], 1,
      "单元素 · 书桌文具", "Single Element · Study", "素描石墨铅笔", "Graphite Sketching Pencils",
      "2 份黑银碳元素 C 层状结晶成石墨笔芯！混入氧会变一氧化碳毒气☠️", "2 Carbon (C) units form layered graphite; stray Oxygen creates toxic CO ☠️!",
      "“铅笔”里其实一丁点铅都没有！笔芯是纯碳（C）构成的层状石墨，轻轻摩擦就能在纸上留下丝滑灰黑笔迹。",
      "Pencils contain zero lead—their cores are layered pure Carbon (C) graphite sheets that glide smoothly onto paper."),
    R("ice-water", "ice-water.jpg", { H: 2, O: 1 }, ["Na", "Cl"], 1,
      "双元素 · 生命日常", "2-Element · Daily", "冰镇纯净水", "Crystal Pure Ice Water",
      "2 氢 + 1 氧 = H₂O。氢氧超配会化作爆鸣气炸碎烧瓶💥！", "2 H + 1 O = H₂O. Excess H or O detonates as oxyhydrogen gas 💥!",
      "易燃的氢（H）与助燃的氧（O）以 2:1 精确结合成清凉纯净水；但配比失衡点火就会变成剧烈的氢氧爆鸣气。",
      "Flammable Hydrogen and Oxygen bond 2:1 into pure refreshing water, whereas unbalanced gas mixtures detonate."),
    R("sea-salt", "sea-salt.jpg", { Na: 1, Cl: 1 }, ["H", "S"], 1,
      "高危中和 · 厨房日常", "High-Risk · Kitchen", "海盐研磨瓶", "Artisan Sea Salt Grinder",
      "⚠️ 严禁抓 ×2 球！Cl 多 1 份泄剧毒氯气☠️，Na 多 1 份金属爆燃💥", "⚠️ No ×2 orbs! Extra Cl leaks chlorine gas ☠️; extra Na explodes 💥!",
      "遇水即炸的金属钠（Na）加上剧毒氯气（Cl），1:1 结合后竟变成每天做饭必不可少的鲜美餐桌海盐（NaCl）！",
      "Explosive Sodium metal + deadly Chlorine gas neutralize 1:1 into harmless, flavorful crystalline sea salt (NaCl)."),
    R("copper-kettle", "copper-kettle.jpg", { Cu: 2 }, ["S", "Cl"], 1,
      "单元素 · 茶席器皿", "Single Element · Craft", "手工紫铜茶壶", "Hammered Copper Tea Kettle",
      "2 份赤橙纯铜 Cu 锻造导热茶壶，混入硫/氯会产生腐蚀毒烟☠️", "2 pure Copper (Cu) units forge the kettle; avoid S/Cl fumes ☠️.",
      "纯铜（Cu，29号元素）导热速度是铁的 5 倍以上，手工捶打的紫铜壶能让水温均匀沸腾，冲泡出甘甜茶汤。",
      "Pure Copper (Cu, #29) conducts heat 5× faster than iron, making hand-hammered copper kettles prized for tea brewing."),
    R("silver-mirror", "silver-mirror.jpg", { Ag: 2, Si: 1 }, ["Cl", "S"], 1,
      "双元素 · 梳妆日常", "2-Element · Vanity", "复古纯银梳妆镜", "Sterling Silver Vanity Mirror",
      "亮银 Ag×2 + 石英硅基底 Si×1。混入硫会让银镜发黑并释放毒雾☠️", "Silver Ag×2 + Silicon glass Si×1. Sulfur tarnishes silver & leaks gas ☠️.",
      "现代高反射镜子正是利用“银镜反应”在平整玻璃基底上均匀沉积一层纯银（Ag），可见光反射率高达 95% 以上！",
      "Fine mirrors deposit a micro-thin layer of pure metallic Silver (Ag) onto glass via the classic silver-mirror reaction."),
    R("glass-carafe", "glass-carafe.jpg", { Si: 1, O: 2 }, ["Cl", "F", "Na"], 1,
      "双元素 · 晶透器皿", "2-Element · Glassware", "手工石英玻璃壶", "Hand-Blown Quartz Carafe",
      "1 硅 + 2 氧熔制通透玻璃壶！混入氟/氯会产生蚀骨毒烟☠️", "1 Si + 2 O melts into quartz glass; F or Cl forms corrosive toxic fumes ☠️!",
      "河沙中的硅（Si）与氧（O）以 1:2 构成二氧化硅（SiO₂），高温熔融吹制即可化沙成晶莹剔透的玻璃器皿。",
      "Silicon and Oxygen at 1:2 form silica (SiO₂), turning ordinary sand into luminous hand-blown quartz glassware."),
    R("soda-can", "soda-can.jpg", { Al: 2, C: 1, O: 2 }, ["Na", "Cl"], 1,
      "三元素 · 畅爽饮品", "3-Element · Beverage", "冰爽铝罐气泡水", "Chilled Aluminum Soda Can",
      "铝罐 Al×2 + 二氧化碳气泡 C×1 + O×2，碳氧失衡会变一氧化碳中毒☠️", "Aluminum can Al×2 + CO₂ fizz (C×1, O×2). Wrong C/O ratio leaks CO ☠️!",
      "轻巧坚韧的金属铝（Al）易拉罐锁住高压溶解的二氧化碳（CO₂），拉开拉环瞬间微泡涌动带来清冽杀口感。",
      "Lightweight Aluminum (Al) cans seal pressurized CO₂ gas, releasing crisp sparkling bubbles the moment you pop the tab."),

    // ===== Chapter 2: 生活化学 · 居家、美食与健康 (Lv.11–20, 引入 ×3 三倍球!) =====
    R("fluoride-toothpaste", "fluoride-toothpaste.jpg", { Ca: 1, F: 2 }, ["Cl", "Na"], 2,
      "护齿日常 · 第2章解锁×3球", "Daily Care · ×3 Orbs!", "薄荷含氟牙膏", "Mint Fluoride Toothpaste",
      "钙 Ca×1 + 氟 F×2 强化牙釉质！⚠️ 氟一旦多投立刻变剧毒氟气/氢氟酸☠️", "Ca×1 + F×2 strengthens enamel! ⚠️ Excess Fluorine leaks lethal F₂/HF ☠️!",
      "微量的氟离子与牙齿中的钙（Ca）结合生成耐酸的氟磷灰石保护层防蛀固齿，但过量游离氟单质却是极度危险的腐蚀毒气！",
      "Trace fluoride bonds with Calcium (Ca) to armor tooth enamel against acid, whereas excess free Fluorine is fiercely toxic."),
    R("match-box", "match-box.jpg", { P: 2, S: 1 }, ["Cl", "K"], 2,
      "点火日常 · 易燃高危", "Daily Flame · Volatile", "安全红磷火柴盒", "Safety Red-Phosphorus Matches",
      "红磷 P×2 + 硫 S×1。磷或硫多投 1 份立刻在烧瓶内自燃爆轰💥！", "Red Phosphorus P×2 + Sulfur S×1. Any excess ignites an instant fireball 💥!",
      "安全火柴将红磷（P）涂在盒侧摩擦纸上，划擦瞬间微量红磷转化为白磷引燃火柴头，彻底告别了早期白磷火柴自燃中毒事故。",
      "Safety matches place Red Phosphorus (P) on the box striker strip so matches ignite only when struck deliberately."),
    R("ceramic-mug", "ceramic-mug.jpg", { Al: 2, Si: 2, O: 2 }, ["F", "Cl"], 2,
      "三元素 · 陶艺生活", "3-Element · Ceramics", "釉彩白瓷马克杯", "Glazed Porcelain Mug",
      "高岭瓷土配方 Al×2 + Si×2 + O×2。小心氟元素腐蚀瓷釉☠️", "Kaolin porcelain mix: Al×2 + Si×2 + O×2. Avoid Fluorine etching ☠️!",
      "高岭土富含铝（Al）、硅（Si）与氧，经 1300℃ 窑火烧结玻化成洁白致密、叩之如磬的东方青花白瓷。",
      "Aluminosilicate clay rich in Al, Si, and O vitrifies at 1300°C into resonant, non-porous glazed porcelain."),
    R("baking-bread", "baking-bread.svg", { Na: 1, H: 1, C: 1, O: 3 }, ["Cl", "S"], 2,
      "四元素 · 厨房烘焙", "4-Element · Bakery", "蓬松小苏打面包", "Fluffy Baking-Soda Brioche",
      "小苏打 NaHCO₃（Na×1+H×1+C×1+O×3，抓 O×3 球可一击填满氧！）", "Baking soda NaHCO₃: Na×1 + H×1 + C×1 + O×3 (a single O×3 orb nails Oxygen!).",
      "碳酸氢钠（NaHCO₃，小苏打）在烤箱受热时温和分解出二氧化碳微气泡，撑起金黄松软的蜂窝面包组织。",
      "Sodium bicarbonate (NaHCO₃) releases thousands of tiny CO₂ micro-bubbles in oven heat, lifting bread dough fluffy and golden."),
    R("cast-iron-skillet", "cast-iron-skillet.svg", { Fe: 3, C: 1 }, ["S", "Cl", "Na"], 2,
      "双元素 · 传世炊具", "2-Element · Cookware", "传世铸铁煎锅", "Seasoned Cast-Iron Skillet",
      "铁 Fe×3 + 碳 C×1 熔铸生铁厚锅！可抓 Fe×3 三倍球一步到位⚡", "Iron Fe×3 + Carbon C×1! Grabbing an Fe×3 orb fills Iron in one shot ⚡!",
      "纯铁质地偏软，融入约 2%–4% 的碳（C）后便成为流动性极佳、蓄热深厚的铸铁，一口养好的铸铁锅能用上百年。",
      "Alloying pure Iron (Fe) with a touch of Carbon (C) creates heat-retaining cast iron prized for searing steaks."),
    R("pearl-necklace", "pearl-necklace.svg", { Ca: 1, C: 1, O: 3 }, ["Cl", "F", "S"], 2,
      "三元素 · 自然珠宝", "3-Element · Jewelry", "深海珍珠项链", "Iridescent Pearl Necklace",
      "珍珠层碳酸钙 CaCO₃（Ca×1 + C×1 + O×3）。小心强酸元素 Cl/S 溶解珍珠☠️", "Nacre CaCO₃: Ca×1 + C×1 + O×3. Avoid Cl/S acid dissolution ☠️!",
      "璀璨温润的珍珠由数千层纳米级碳酸钙（CaCO₃）文石晶片叠合而成，光线在层间干涉折射出迷人的虹彩晕光。",
      "Pearls consist of microscopic stacked aragonite calcium carbonate (CaCO₃) platelets that diffract light into soft iridescence."),
    R("scented-soap", "scented-soap.svg", { Na: 1, O: 1, H: 1, C: 2 }, ["Cl", "K", "P"], 2,
      "四元素 · 芬芳洗护", "4-Element · Bath", "手工精油香皂", "Botanical Artisan Soap",
      "氢氧化钠皂化配方 Na×1 + O×1 + H×1 + C×2。钠多投会强碱灼烧爆沸💥！", "Saponification mix: Na×1 + O×1 + H×1 + C×2. Excess Na causes caustic boil-over 💥!",
      "碱性氢氧根与油脂碳链发生经典的“皂化反应”，制成一端亲水、一端亲油的香皂分子，轻松带走油污并留下草本清香。",
      "Saponification links sodium hydroxide with carbon fatty chains into amphiphilic soap molecules that lift away oils."),
    R("dry-ice-stage", "dry-ice-stage.svg", { C: 1, O: 2 }, ["H", "S", "Cl"], 2,
      "双元素 · 舞台奇观", "2-Element · Stage FX", "舞台梦幻干冰雾", "Stage Dry-Ice Cloud Machine",
      "精准 1 碳 + 2 氧压制干冰！碳多氧少会变成剧毒一氧化碳 CO☠️", "Exact C×1 + O×2 freezes into dry ice! Extra Carbon turns it into lethal CO ☠️!",
      "把二氧化碳（CO₂）加压冷却至 -78.5℃ 会直接凝华成白色固态“干冰”，遇热不化水而是直接升华翻涌出仙境云海。",
      "Solid CO₂ ('dry ice') sublimates at -78.5°C straight from crystal to cold dense vapor, creating rolling stage clouds."),
    R("plant-fertilizer", "plant-fertilizer.svg", { N: 2, H: 3, K: 1 }, ["Cl", "P", "Na"], 2,
      "三元素 · 阳台园艺", "3-Element · Garden", "园艺绿植营养液", "Lush Plant Nutrient Elixir",
      "氮 N×2 + 氢 H×3 + 钾 K×1。氮氢超配会外泄刺鼻氨气中毒☠️！", "N×2 + H×3 + K×1. Excess N/H releases choking ammonia gas ☠️!",
      "空气中 78% 都是氮气（N₂），植物却无法直接吸收；通过合成氨固定氮元素并配以钾肥，才能让枝叶翠绿繁茂。",
      "Plants can't absorb raw atmospheric N₂—fixing Nitrogen with Hydrogen into ammonia nutrients plus Potassium fuels lush growth."),
    R("sunscreen-lotion", "sunscreen-lotion.svg", { Ti: 1, O: 2 }, ["F", "Cl", "S"], 2,
      "双元素 · 夏日防护", "2-Element · Skincare", "海滩防晒隔离乳", "UV-Shield Mineral Sunscreen",
      "钛 Ti×1 + 氧 O×2 制成纳米二氧化钛防晒盾，谨防氟氯毒雾混入☠️", "Ti×1 + O×2 crafts UV-blocking TiO₂ mineral lotion; avoid F/Cl ☠️!",
      "高纯度微米二氧化钛（TiO₂）像千万面微型镜子均匀铺在皮肤表面，无需化学吸收就能直接把紫外线反射弹开。",
      "Micronized Titanium Dioxide (TiO₂) acts like millions of tiny mirrors on skin, physically scattering UVA and UVB rays."),

    // ===== Chapter 3: 工业与奇珍 · 宝石、合金与光学 (Lv.21–30, 引入双向对流风道!) =====
    R("diamond-ring", "diamond-ring.jpg", { C: 4 }, ["O", "S", "Cl"], 3,
      "单元素四聚 · 第3章双向对流", "Single Element · Counter-Flow!", "璀璨皇家钻戒", "Brilliant Diamond Ring",
      "🌀 双向对流开启！单元素 4 份纯碳高压成钻，混入氧即变一氧化碳中毒☠️", "🌀 Counter-flow currents! 4 pure Carbon units form diamond; Oxygen leaks CO ☠️!",
      "石墨铅笔与无价钻石都是 100% 纯碳（C）！在地下百公里高温高压下，碳原子锁成正四面体晶格，便化作永恒璀璨的金刚石。",
      "Both pencil lead and diamonds are 100% pure Carbon (C)—extreme pressure locks carbon into nature's hardest crystal lattice."),
    R("rose-gold-watch", "rose-gold-watch.svg", { Au: 2, Cu: 1 }, ["S", "Cl", "Na"], 3,
      "贵金属合金 · 精密钟表", "Precious Alloy · Horology", "复古玫瑰金怀表", "18K Rose-Gold Pocket Watch",
      "黄金 Au×2 + 纯铜 Cu×1 熔炼 18K 玫瑰金！铜多或金多都会配比失衡崩裂💥", "Gold Au×2 + Copper Cu×1 melts into 18K rose gold! Keep exact 2:1 ratio.",
      "纯金偏软无法制作精密齿轮表壳，珠宝匠按约 3:1 融入纯铜（Cu），不仅硬度倍增，还调出了温暖浪漫的玫瑰金色泽。",
      "Pure gold is too soft for watchmaking—alloying Gold with Copper hardens the case while imparting a warm rose-gold hue."),
    R("ruby-crown", "ruby-crown.svg", { Al: 2, O: 3 }, ["F", "Cl", "P"], 3,
      "刚玉结晶 · 皇室奇珍", "Corundum Gem · Royal", "鸽血红宝石王冠", "Pigeon-Blood Ruby Crown",
      "铝 Al×2 + 氧 O×3 结晶刚玉红宝石（Al₂O₃）！抓 O×3 球要算准时机", "Al×2 + O×3 crystallizes corundum ruby (Al₂O₃)! Watch the counter-currents.",
      "看似平凡的铝（Al）和氧（O）结成致密三氧化二铝刚玉晶格后硬度仅次于钻石，微迹铬离子更赋予它炽烈的鸽血红色。",
      "Ordinary Aluminum and Oxygen crystallize into corundum (Al₂O₃), second only to diamond in hardness—trace chromium turns it ruby-red."),
    R("stainless-chef-knife", "stainless-chef-knife.svg", { Fe: 3, C: 1, Ti: 1 }, ["Cl", "S", "Na"], 3,
      "三元合金 · 锻造名刃", "Tri-Alloy · Cutlery", "大马士革主厨刀", "Damascus Titanium-Steel Knife",
      "铁 Fe×3 + 碳 C×1 + 钛强化 Ti×1，切勿混入氯离子腐蚀刀钢☠️", "Fe×3 + C×1 + Ti×1 micro-alloy blade; keep corrosive Chlorine away ☠️!",
      "在碳钢中引入微量钛（Ti）细化晶粒并折叠锻打，既保留高碳钢剃刀般的锋利度，又形成绚丽如流水的大马士革花纹。",
      "Micro-alloying high-carbon steel with Titanium refines grain structure for razor edge retention and flowing Damascus ripples."),
    R("camera-lens", "camera-lens.svg", { Si: 2, O: 2, F: 1 }, ["Cl", "Na", "S"], 3,
      "精密光学 · 萤石镀膜", "Optics · Fluorite Coat", "单反镀膜光学镜头", "Fluorite-Coated Camera Lens",
      "石英镜片 Si×2 + O×2 + 萤石增透膜 F×1！氟多 1 份即蚀穿玻璃镜片☠️", "Quartz Si×2 + O×2 + Fluorite coat F×1! Extra Fluorine etches the glass ☠️!",
      "顶级摄影镜头采用氟化物（萤石）超低色散镜片与纳米真空镀膜，消除紫边眩光，把暗夜星光清晰汇聚到传感器上。",
      "Flagship camera lenses combine ultra-low-dispersion fluorite coatings with precision silica glass to eliminate chromatic flare."),
    R("camping-lantern", "camping-lantern.svg", { C: 3, H: 4 }, ["O", "Cl", "P"], 3,
      "高能烃燃气 · 户外探险", "Hydrocarbon · Outdoor", "露营白炽气灯", " Mountain Gas Camping Lantern",
      "高纯燃气 C×3 + H×4（无氧液化罐装！一旦混入氧气 O 立刻在罐内爆燃💥）", "Pure fuel C×3 + H×4—do NOT let Oxygen (O) enter the pressurized fuel tank 💥!",
      "户外高山气罐内封存着无氧液化碳氢燃气，只有喷出气嘴与空气混合时才能安全点亮纱网，罐内一旦混氧便成炸弹！",
      "Pressurized hydrocarbon fuel tanks must remain oxygen-free inside—mixing O₂ inside the canister causes instant detonation."),
    R("power-bank", "power-bank.jpg", { Li: 2, C: 1, O: 2 }, ["H", "Na", "Cl"], 3,
      "现代储能 · 数码日常", "Energy Storage · Tech", "透明快充充电宝", "Cyber Lithium Power Bank",
      "锂电芯 Li×2 + 石墨负极 C×1 + O×2。锂超载会引发热失控剧爆💥！", "Li×2 + Carbon anode C×1 + O×2. Excess Lithium triggers thermal runaway 💥!",
      "锂（Li）是元素周期表中最轻的金属，锂离子在碳负极间高效迁徙实现百瓦快充，但也必须严防过充枝晶短路。",
      "Lithium (#3), the lightest metal, shuttles ions into graphite anodes for fast charging—requiring strict protection against overload."),
    R("computer-cpu", "computer-cpu.svg", { Si: 3, Cu: 1, Au: 1 }, ["Cl", "F", "S"], 3,
      "半导体工业 · 算力核心", "Semiconductor · Core", "纳米硅晶处理器芯片", "Nano-Silicon CPU Processor",
      "99.9999% 单晶硅 Si×3 + 铜互连 Cu×1 + 金引线 Au×1！严防卤素污染☠️", "Ultra-pure Silicon Si×3 + Copper interconnects Cu×1 + Gold pins Au×1!",
      "指甲盖大小的现代 CPU 在高纯单晶硅（Si）上雕刻出数百亿颗晶体管，内部铺设纳米铜导线并以纯金触点稳定传输信号。",
      "Modern CPUs etch billions of transistors onto ultra-pure Silicon wafers wired with nanoscale Copper and corrosion-proof Gold pins."),
    R("fire-extinguisher", "fire-extinguisher.svg", { Na: 2, C: 1, O: 3 }, ["K", "P", "H"], 3,
      "安全应急 · 灭火卫士", "Safety · Fire Control", "高压干粉灭火器", "High-Pressure Fire Extinguisher",
      "碳酸钠盐灭火剂 Na×2 + C×1 + O×3。小心红磷 P 或钾 K 混入反向起火💥！", "Sodium carbonate dry powder: Na×2 + C×1 + O×3. Keep P and K out 💥!",
      "钠系碳酸盐干粉喷向火焰时会迅速吸热分解产生二氧化碳惰性气幕，同时中断燃烧自由基链式反应，一秒扑灭油火。",
      "Sodium carbonate dry chemical powder smothers flames with CO₂ while chemically breaking combustion free-radical chains."),
    R("fireworks", "fireworks.jpg", { K: 2, S: 1, C: 1 }, ["Cl", "O", "P"], 3,
      "焰色火药 · 节庆盛典", "Pyrotechnics · Spectacle", "夜空庆典烟花秀", "Grand Festival Fireworks",
      "黑火药 K×2 + S×1 + C×1！零容错：硫多放毒烟☠️，钾多提前炸膛💥", "K×2 + S×1 + C×1! Zero margin: extra S leaks toxic SO₂ ☠️; extra K explodes 💥!",
      "钾（K）、硫（S）、碳（C）精确配比推动礼花弹直上夜空，不同金属原子受热跃迁绽放出紫粉、金黄与翠绿的漫天星雨。",
      "Balanced Potassium, Sulfur, and Carbon launch shells skyward, where excited metal atoms paint the night in brilliant colors."),

    // ===== Chapter 4: 硬核工程 · 能源、交通与特种科技 (Lv.31–40, 脉冲磁吸反应口!) =====
    R("glow-stick", "glow-stick.svg", { C: 2, O: 2, N: 1, H: 1 }, ["Cl", "S", "Na"], 4,
      "化学冷光 · 第4章脉冲磁吸", "Chemiluminescence · Pulse!", "深海夜潜荧光棒", "Deep-Dive Glow Sticks",
      "🧲 瓶口脉冲磁吸开启！配齐 C×2+O×2+N×1+H×1，提防磁波把毒球吸进瓶口！", "🧲 Pulsing magnetic mouth! Mix C×2+O×2+N×1+H×1 while dodging suction waves!",
      "弯折荧光棒捏碎内管时，过氧化物与酯类发生“化学发光”，不产生一丝热量和电火花就能在漆黑深海持续发亮 12 小时。",
      "Snapping a glow stick mixes peroxide and ester dyes to release pure cold light via chemiluminescence—safe underwater or in caves."),
    R("scuba-tank", "scuba-tank.svg", { O: 1, He: 3 }, ["N", "Cl", "C"], 4,
      "极限深潜 · 生命供气", "Deep Dive · Heliox", "深海高压潜水气瓶", "Deep-Sea Heliox Scuba Tanks",
      "1 氧 + 3 氦配制深潜氦氧混合气！⚠️ 混入氮气 N 会引发深海氮麻醉失败，氧多则氧中毒☠️", "O×1 + He×3 Heliox mix! ⚠️ Stray Nitrogen causes narcosis; extra O₂ causes oxygen toxicity ☠️!",
      "潜入百米深海时普通空气中的氮气会引发致命“氮麻醉”，职业深潜员改用氦气（He）替代氮气配成氦氧瓶才能保持清醒。",
      "Below 40 meters, pressurized Nitrogen causes dangerous narcosis—technical divers breathe Heliox (He + O₂) to dive safely."),
    R("solar-panel", "solar-panel.svg", { Si: 3, Ag: 1, P: 1 }, ["F", "Cl", "Na"], 4,
      "光伏发电 · 清洁能源", "Photovoltaics · Clean Tech", "光伏单晶太阳能板", "Monocrystalline Solar Array",
      "单晶硅 Si×3 + 银栅线 Ag×1 + 磷掺杂 P×1！磷多投会自燃炸毁面板💥", "Silicon Si×3 + Silver grid Ag×1 + Phosphorus dopant P×1! Extra P ignites 💥!",
      "在超纯硅（Si）晶圆中掺入微量磷（P）构建 PN 结电场，阳光光子撞击电子经纯银（Ag）细栅线导出，便化作源源不断的绿电。",
      "Doping Silicon wafers with Phosphorus creates a photovoltaic junction where sunlight knocks electrons into fine Silver busbars."),
    R("mining-dynamite", "mining-dynamite.svg", { C: 2, N: 3, O: 2 }, ["P", "K", "S"], 4,
      "极危爆破 · 隧道工程", "High Explosive · Tunneling", "开山破岩工程雷管", "Precision Tunneling Dynamite",
      "🧨 极度高危：碳 C×2 + 氮 N×3 + 氧 O×2！多投任何 1 颗立刻震天大爆炸💥", "🧨 Extreme hazard: C×2 + N×3 + O×2! Even 1 extra atom triggers massive detonation 💥!",
      "诺贝尔用硅藻土驯服了极不稳定的硝化甘油（富含 C、N、O 高能氮氧键），让人类得以安全开凿穿山铁路与巴拿马运河。",
      "Alfred Nobel stabilized volatile C-N-O nitro-compounds into controllable engineering charges that carved mountain railways."),
    R("racing-bicycle", "racing-bicycle.svg", { C: 3, Ti: 2 }, ["Fe", "Na", "Cl"], 4,
      "复合材料 · 竞速机械", "Composites · Pro Sport", "碳纤钛架破风赛车", "Carbon-Titanium Aero Road Bike",
      "T1000 碳纤维 C×3 + 钛合金组件 Ti×2！混入笨重铁 Fe 会配重超标报废💥", "Carbon fiber C×3 + Titanium Ti×2! Keep heavy Iron (Fe) out of the ultra-light frame!",
      "高模量碳纤维（C）编织车架搭配钛合金（Ti）主轴与螺丝，整车重量不足 6.5 公斤，却拥有媲美钢材数倍的抗拉刚性。",
      "Weaving high-modulus Carbon fibers with machined Titanium hardware yields a sub-6.5 kg racing bike stronger than steel."),
    R("electric-car-battery", "electric-car-battery.svg", { Li: 3, Fe: 1, P: 1, O: 2 }, ["Na", "Cl", "S"], 4,
      "四元正极 · 电动超跑", "EV Powertrain · LFP", "超跑固态动力电池包", "EV Blade Traction Battery",
      "磷酸铁锂配方 Li×3 + Fe×1 + P×1 + O×2！注意脉冲吸口，严防锂磷过量爆燃💥", "LiFePO₄ pack: Li×3 + Fe×1 + P×1 + O×2! Guard against Lithium/Phosphorus thermal blast 💥!",
      "磷酸铁锂（LiFePO₄）利用稳固的磷氧共价键锁住氧原子，耐高温抗穿刺且循环寿命超 3000 次，成为新能源汽车主力电芯。",
      "Lithium Iron Phosphate (LiFePO₄) locks oxygen in tight covalent bonds, powering electric vehicles safely over thousands of cycles."),
    R("laser-emitter", "laser-emitter.svg", { Al: 2, O: 3, Ne: 1 }, ["Cl", "S", "F"], 4,
      "受激辐射 · 相干光束", "Photonics · Coherent Beam", "红宝石高能脉冲激光器", "High-Energy Ruby Laser",
      "红宝石晶体 Al×2 + O×3 + 氖激发源 Ne×1！小心氟氯气体污染谐振腔☠️", "Ruby crystal Al×2 + O×3 + Neon pump Ne×1! Avoid F/Cl optical corrosion ☠️!",
      "1960 年人类制造的第一束激光正是用闪光灯泵浦合成红宝石（Al₂O₃）棒射出的高能相干红光，如今已能精密焊接与测距月球！",
      "Humanity's first working laser in 1960 pumped a synthetic ruby (Al₂O₃) rod to fire a razor-straight coherent beam of red light."),
    R("bulletproof-shield", "bulletproof-shield.svg", { Si: 2, C: 2, Ti: 1 }, ["F", "Na", "K"], 4,
      "超硬陶瓷 · 特种防护", "Ballistic Ceramic · Armor", "特种陶瓷复合防弹盾", "Silicon-Carbide Tactical Shield",
      "碳化硅陶瓷 Si×2 + C×2 + 钛合金背板 Ti×1！氟元素会侵蚀硅晶结构☠️", "Silicon Carbide Si×2 + C×2 + Titanium backing Ti×1! Keep Fluorine out ☠️!",
      "碳化硅（SiC）共价键极强、硬度直逼金刚石而重量不到钢铁一半，结合韧性钛合金背板能瞬间击碎高速弹头并吸收冲击波。",
      " ultra-hard Silicon Carbide (SiC) ceramic shatters incoming projectiles while ductile Titanium backing absorbs kinetic shock."),
    R("weather-blimp", "weather-blimp.svg", { He: 4, Al: 2 }, ["H", "O", "Cl"], 4,
      "高空探测 · 浮空重器", "Stratosphere · Airship", "平流层气象飞艇", "Stratospheric Weather Airship",
      "安全氦气囊 He×4 + 硬式铝骨架 Al×2！⚠️ 绝不可混入氢气 H（谨记兴登堡号惨剧💥）", "Helium He×4 + Aluminum hull Al×2! ⚠️ Never mix flammable Hydrogen (H) into an airship 💥!",
      "吸取早期氢气飞艇易燃爆炸的教训，现代平流层气象飞艇采用铝合金龙骨与惰性氦气（He），可在两万米高空驻留数月监测台风。",
      "Modern stratospheric airships pair rigid Aluminum frames with inert Helium (He), cruising 20 km high without hydrogen fire risk."),
    R("maglev-train", "maglev-train.svg", { Cu: 2, O: 2, N: 2 }, ["S", "Cl", "Na"], 4,
      "高温超导 · 贴地飞行", "Superconductor · Transit", "超导磁悬浮高速列车", "Superconducting Maglev Train",
      "铜氧超导磁体 Cu×2 + O×2 + 液氮冷却 N×2！小心硫氯破坏超导零电阻态☠️", "Copper-oxide superconductor Cu×2 + O×2 + Liquid Nitrogen N×2!",
      "液氮（N₂，-196℃）将铜氧化物高温超导体冷却至零电阻迈斯纳态，强磁场将整列高速列车稳稳托起，以 600km/h 贴地无摩擦飞行！",
      "Liquid Nitrogen (-196°C) cools copper-oxide superconductors to zero resistance, levitating trains frictionlessly at 600 km/h."),

    // ===== Chapter 5: 星辰大海 · 量子、核聚变与深空远征 (Lv.41–50, 极速高能流 + 核辐射风险!) =====
    R("jet-engine", "jet-engine.svg", { Ti: 3, Al: 2, Fe: 1 }, ["Na", "S", "Cl"], 5,
      "航空心脏 · 第5章终极星海", "Aerospace · Final Chapter", "超音速航空涡扇发动机", "Supersonic Turbofan Jet Engine",
      "🚀 终章高能流速！钛铝合金扇叶 Ti×3 + Al×2 + 主轴钢 Fe×1，严防硫氯热腐蚀☠️", "🚀 High-speed stream! Titanium-Alum blades Ti×3 + Al×2 + Steel shaft Fe×1!",
      "航空发动机涡轮前温度高达 1700℃，唯有精密钛铝合金（Ti-Al）风扇配合特种高温钢轴，才能在万米高空承受百吨推力不熔化。",
      "Jet turbofans spin Titanium-Aluminum blades at supersonic tip speeds while withstanding ferocious temperatures and thrust loads."),
    R("deep-submersible", "deep-submersible.svg", { Ti: 4, Si: 1, O: 2 }, ["Cl", "F", "Na"], 5,
      "万米海沟 · 极限耐压", "11,000m Abyss · Explorer", "万米马里亚纳载人潜航器", "Mariana Trench Submersible",
      "全钛耐压球舱 Ti×4 + 石英观察窗 Si×1 + O×2！顶住 1100 个大气压不崩裂💥", "Titanium pressure sphere Ti×4 + Quartz viewport Si×1 + O×2!",
      "马里亚纳海沟底部每平方厘米承受超 1.1 吨水压！焊接无缝钛合金（Ti）载人球舱兼具超高强度与耐海水腐蚀力，护送科学家探底深渊。",
      "At 11,000 meters deep, crushing 1,100-bar pressure demands a seamless Titanium alloy sphere paired with thick fused-quartz viewports."),
    R("atomic-clock", "atomic-clock.svg", { Ag: 1, Au: 1, Ne: 2 }, ["Cl", "S", "P"], 5,
      "量子计量 · 卫星基准", "Quantum Timing · GPS", "星载冷原子光钟", "Satellite Optical Atomic Clock",
      "银谐振腔 Ag×1 + 金屏蔽层 Au×1 + 激光冷却气室 Ne×2！杂质污染会导致锁频失败💥", "Silver cavity Ag×1 + Gold shield Au×1 + Neon optical cell Ne×2!",
      "北斗与 GPS 导航卫星全靠星载原子钟精确到十亿分之一秒守时——哪怕时间偏差千分之一秒，地面定位就会偏出 300 公里！",
      "Navigation satellites rely on atomic clocks stable to billionths of a second—a 1-millisecond drift would miss location by 300 km."),
    R("space-helmet", "space-helmet.jpg", { Au: 2, Ti: 2, Si: 1 }, ["Cl", "F", "S"], 5,
      "太空行走 · 防辐射面罩", "EVA Gear · Solar Visor", "深空镀金宇航头盔", "Gold-Visor Astronaut Helmet",
      "纯金反射镀层 Au×2 + 钛合金盔壳 Ti×2 + 硅视窗 Si×1！谨防氟氯蚀穿面罩☠️", "Pure Gold visor Au×2 + Titanium shell Ti×2 + Silicon visor Si×1!",
      "外太空没有大气层遮挡，烈日直射温度逾 120℃，宇航头盔面罩上微米级纯金（Au）镀膜能反射 98% 致命红外热辐射保护双眼。",
      "Without atmospheric shielding, spacewalk visors use a micro-thin pure Gold coating to reflect blinding solar infrared heat."),
    R("mars-rover", "mars-rover.svg", { Ti: 2, Al: 2, Si: 2, Au: 1 }, ["Cl", "S", "U"], 5,
      "行星登陆 · 星际巡视", "Planetary Rover · Mars", "火星巡视探测车", "Autonomous Mars Explorer Rover",
      "钛摇臂 Ti×2 + 铝车身 Al×2 + 硅光翼 Si×2 + 金保温层 Au×1（共7份精密配齐！）", "Ti×2 + Al×2 + Si×2 + Au×1—assemble all 7 aerospace units cleanly!",
      "火星夜间气温骤降至 -100℃ 以下，火星车依靠金箔多层隔热膜锁住余温，以超轻钛铝六轮摇臂翻越红色沙丘寻找远古生命印记。",
      "Mars rovers survive -100°C nights under gold-coated thermal blankets while Titanium-Aluminum rocker-bogie wheels climb red craters."),
    R("nuclear-submarine", "nuclear-submarine.svg", { U: 1, Fe: 3, H: 2, O: 1 }, ["Cl", "Na", "P"], 5,
      "☢️ 核能驱动 · 深海战略", "☢️ Nuclear Power · Fleet", "远洋核动力潜艇", "Nuclear-Powered Submarine",
      "☢️ 警告：浓缩铀仅需 U×1 + 特种钢壳 Fe×3 + 压水冷却 H×2+O×1！铀多 1 颗立即临界核熔毁☢️", "☢️ Exact U×1 + Steel hull Fe×3 + H₂O coolant (H×2, O×1)! Extra Uranium triggers criticality meltdown ☢️!",
      "仅高尔夫球大小的一块浓缩铀（U-235）裂变释放的能量就相当于数千吨燃油，配合压水堆循环让核潜艇在深海潜航数年无需浮出换气！",
      "A golf-ball-sized core of enriched Uranium (U) packs the energy of thousands of tons of fuel, enabling years of submerged cruising."),
    R("space-telescope", "space-telescope.svg", { Au: 3, Si: 2, He: 2 }, ["O", "Cl", "Na"], 5,
      "宇宙之眼 · 百亿光年", "Deep Cosmos · Infrared", "深空红外巡天望远镜", "Deep-Space Gold Mirror Telescope",
      "18片镀金主镜 Au×3 + 硅传感器 Si×2 + 液氦超低温冷却 He×2！混入氧会升温报废💥", "Gold hex mirrors Au×3 + Silicon sensors Si×2 + Liquid Helium coolant He×2!",
      "韦伯级深空望远镜用纯金（Au）六边形镜面捕捉宇宙诞生初期的微弱红外光，并用液氦（He）把探测器冷却到接近绝对零度的 -266℃！",
      "Deep-space infrared telescopes reflect ancient starlight off pure Gold hexagonal mirrors chilled near absolute zero by Liquid Helium."),
    R("orbital-station", "orbital-station.svg", { Al: 3, Ti: 2, O: 2, N: 1 }, ["Cl", "S", "U"], 5,
      "太空母港 · 生命维持", "Low-Earth Orbit · Habitat", "近地轨道空间站核心舱", "Orbital Space Station Core",
      "铝钛舱段 Al×3 + Ti×2 + 人造呼吸大气 O×2 + N×1（共 8 份大型总装！）", "Hull Al×3 + Ti×2 + Breathable cabin air O×2 + N×1 (8-unit orbital assembly)!",
      "空间站在距地 400 公里轨道以每秒 7.7 公里高速飞驰，铝合金加压舱内精确维持氮氧混合人造大气，为宇航员提供温暖的太空家园。",
      "Orbiting Earth at 7.7 km/s, aluminum-titanium pressurized modules maintain an Earth-like Nitrogen-Oxygen atmosphere for crews."),
    R("fusion-reactor", "fusion-reactor.svg", { H: 4, He: 1, Li: 2 }, ["U", "Cl", "O"], 5,
      "恒星之力 · 终极清洁能源", "Artificial Sun · Tokamak", "人造太阳托卡马克聚变堆", "Tokamak Nuclear Fusion Reactor",
      "氢同位素等离子体 H×4 + 聚变氦核 He×1 + 锂增殖包层 Li×2！混入铀 U 会裂变污染☢️", "Hydrogen plasma H×4 + Helium ash He×1 + Lithium blanket Li×2! Keep Uranium out ☢️!",
      "“人造太阳”利用超强磁场约束上亿度氢同位素等离子体聚变成氦（He），由锂（Li）包层持续增殖氚燃料——海水便是取之不尽的能源库！",
      "Tokamak fusion confines 100-million-degree Hydrogen plasma fusing into Helium, using Lithium blankets to breed limitless clean fuel."),
    R("space-rocket", "space-rocket.jpg", { H: 3, O: 2, Ti: 2 }, ["U", "Cl", "S", "Na"], 5,
      "🚀 星际远征 · 航天重器", "🚀 Aerospace · Liftoff", "重型深空运载火箭", "Heavy Deep-Space Launch Rocket",
      "液氢 H×3 + 液氧 O×2 + 钛合金箭体 Ti×2！推进剂零容错，稳住点火！", "Liquid H×3 + LOX O×2 + Titanium Ti×2! Zero margin—ignite for the stars!",
      "液氢（H₂）与液氧（O₂）在钛合金火箭发动机中剧烈燃烧化作蔚蓝尾焰，喷出无害水蒸气的同时产生千吨推力，托举人类奔向星辰大海！",
      "Cryogenic Liquid Hydrogen and Liquid Oxygen roar through Titanium rocket nozzles, hurling humanity beyond Earth on a pillar of steam."),

    // ===== Chapter 6: ☢️ 禁区 · 高危核弹模拟试验 (Lv.51–52, 自带额外不稳定度 + 蘑菇云爆炸) =====
    R("atomic-bomb", "atomic-bomb-3d.jpg", { U: 3, Fe: 2 }, ["Cl", "Na", "H", "P"], 6,
      "☢️ 禁区 · 核裂变试验", "☢️ Forbidden · Fission", "原子弹（裂变试验弹）", "Atomic Bomb (Fission Sim)",
      "☢️ 极度不稳定！配比 U×3 + Fe×2（自带 +20% 临界失控风险，触发警报请 0.9 秒内狂点冷却抢救！）", "☢️ Highly unstable! U×3 + Fe×2 (+20% base mishap risk—hit Emergency Cool if it spikes!)",
      "【模拟科普】原子弹利用重核（如铀）链式裂变释放爱因斯坦质能方程 E=mc² 的惊人能量。人类铭记历史教训，如今核裂变主要用于核电站清洁发电与医学同位素。",
      "[Sim Trivia] Fission releases enormous energy via E=mc². Today humanity harnesses controlled nuclear fission primarily for clean electricity and medical isotopes."),
    R("hydrogen-bomb", "hydrogen-bomb.svg", { U: 1, H: 4, Li: 2 }, ["O", "Cl", "Na", "S"], 6,
      "☢️ 终极禁区 · 热核聚变", "☢️ Ultimate · Thermonuclear", "氢弹（热核聚变试验弹）", "Hydrogen Bomb (Fusion Sim)",
      "☢️ 终极心跳赌局：U×1 + H×4 + Li×2（自带 +25% 临界失控风险！稍有偏差或失控即升起冲天蘑菇云💥）", "☢️ Ultimate gamble: U×1 + H×4 + Li×2 (+25% instability—one slip raises a mushroom cloud 💥!)",
      "【模拟科普】氢弹以裂变点火触发氢同位素与锂参与的剧烈热核聚变，威力远超裂变弹。科学家正致力于用托卡马克等装置实现和平可控核聚变。",
      "[Sim Trivia] Thermonuclear fusion mimics the Sun's core using hydrogen isotopes and lithium. Scientists worldwide work to tame this same reaction for peaceful fusion power."),

    // ===== Chapter 7: 🌌 科幻禁区 · 终极造物 (Lv.53–62) =====
    R("antimatter-core", "antimatter-core-3d.jpg", { U: 2, Au: 2, He: 1 }, ["Cl", "O", "F", "Na"], 7,
      "🌌 科幻禁区 · 反物质", "🌌 Sci-Fi · Antimatter", "反物质推进核心", "Antimatter Engine Core",
      "🌌 高危磁约束：U×2 + Au×2 + He×1！稍有接触容器壁即触发湮灭大爆炸💥", "🌌 Magnetic trap: U×2 + Au×2 + He×1—wall contact annihilates the lab 💥!",
      "1 克反物质与正物质湮灭释放的能量相当于数万吨 TNT，是星际航行理论上的终极推进能源。",
      "Annihilating just 1 gram of antimatter releases energy rivaling a small nuclear blast—the ultimate starship fuel."),
    R("mini-blackhole", "mini-blackhole-3d.jpg", { C: 4, Ti: 2, U: 1 }, ["O", "Cl", "S", "Na"], 7,
      "🌌 科幻禁区 · 引力奇点", "🌌 Sci-Fi · Singularity", "微型黑洞容器", "Pocket Mini Black Hole",
      "🕳️ 钛壳超高压缩：C×4 + Ti×2 + U×1！失手会把整间实验楼吸进去！", "🕳️ Extreme compression: C×4 + Ti×2 + U×1—don't drop the containment sphere!",
      "霍金预言微观量子黑洞会因霍金辐射剧烈发光并蒸发，将质量几乎 100% 转化为辐射能量。",
      "Hawking predicted micro black holes radiate intense Hawking radiation, converting mass into pure radiant energy."),
    R("dyson-sphere", "dyson-sphere-3d.jpg", { Au: 3, Si: 2, H: 2 }, ["Cl", "F", "S", "Na"], 7,
      "🌌 科幻禁区 · 恒星工程", "🌌 Sci-Fi · Megastructure", "微缩戴森球", "Miniature Dyson Sphere",
      "☀️ 黄金光伏阵包裹迷你恒星：Au×3 + Si×2 + H×2！注意热核失控风险", "☀️ Wrap a mini star in gold solar rings: Au×3 + Si×2 + H×2!",
      "物理学家弗里曼·戴森提出：卡尔达肖夫 II 型文明会建造巨型光伏阵列包裹恒星，捕获其全部能量输出。",
      "Freeman Dyson envisioned Type-II civilizations surrounding a star with solar collectors to harvest its entire output."),
    R("quantum-hourglass", "quantum-hourglass.svg", { Si: 3, Au: 2, Ar: 1 }, ["Cl", "O", "Na", "S"], 7,
      "🌌 科幻禁区 · 时空晶体", "🌌 Sci-Fi · Time Crystal", "量子时光沙漏", "Quantum Time Hourglass",
      "⏳ 惰性氩气封存时间晶体：Si×3 + Au×2 + Ar×1", "⏳ Argon-sealed time crystal: Si×3 + Au×2 + Ar×1",
      "时间晶体是一种在最低能量态也能周期性震荡的奇异量子物态，被视为未来量子时钟与量子存储的基石。",
      "Time crystals oscillate periodically even in their ground state, inspiring next-gen quantum clocks and memory."),
    R("zero-point", "zero-point.svg", { Li: 3, Cu: 2, Ne: 2 }, ["Cl", "F", "O", "S"], 7,
      "🌌 科幻禁区 · 真空涨落", "🌌 Sci-Fi · Zero-Point", "零点能提取器", "Zero-Point Energy Tap",
      "⚡ 霓虹腔体共振：Li×3 + Cu×2 + Ne×2！碱金属超量会瞬间炸裂", "⚡ Neon cavity resonance: Li×3 + Cu×2 + Ne×2!",
      "即使在绝对零度的真空中，量子涨落仍产生微弱的卡西米尔力，科幻作品常将其设想为取之不尽的零点能源。",
      "Quantum fluctuations create measurable Casimir forces even in absolute-zero vacuum—a staple of sci-fi power cores."),
    R("dark-shield", "dark-shield.svg", { Ti: 3, N: 2, He: 2 }, ["Cl", "F", "O", "Na"], 7,
      "🌌 科幻禁区 · 力场护盾", "🌌 Sci-Fi · Force Field", "暗物质护盾发生器", "Dark-Matter Shield Gen",
      "🛡️ 氮化钛超导骨架：Ti×3 + N×2 + He×2", "🛡️ Superconducting Ti-N lattice: Ti×3 + N×2 + He×2",
      "宇宙中约 27% 的质能由不发光也不参与电磁相互作用的暗物质构成，至今仍是现代物理学最大的谜团之一。",
      "Dark matter makes up ~27% of the universe's mass-energy yet interacts only via gravity—one of physics' greatest mysteries."),
    R("warp-drive", "warp-drive.svg", { U: 2, Li: 2, Ti: 2, He: 1 }, ["O", "Cl", "F", "S"], 7,
      "🌌 科幻禁区 · 超光速", "🌌 Sci-Fi · FTL Warp", "曲率引擎主轴", "Alcubierre Warp Drive",
      "🛸 四元高危跃迁芯：U×2 + Li×2 + Ti×2 + He×1！临界失控即炸穿平流层", "🛸 4-element FTL core: U×2 + Li×2 + Ti×2 + He×1!",
      "阿库别瑞度规指出：通过压缩前方时空、膨胀后方时空，飞船可在不违反局域光速极限的前提下实现星际跃迁。",
      "The Alcubierre metric contracts space ahead and expands it behind, surfing spacetime faster than light without breaking relativity."),
    R("quantum-brain", "quantum-brain.svg", { Si: 4, Au: 2, P: 2 }, ["Cl", "O", "F", "Na"], 7,
      "🌌 科幻禁区 · 硅基意识", "🌌 Sci-Fi · Quantum AI", "意识上传量子脑", "Quantum Neural Core",
      "🧠 高纯硅磷掺杂：Si×4 + Au×2 + P×2！白磷超量会瞬间自燃💥", "🧠 Phosphorus-doped silicon brain: Si×4 + Au×2 + P×2!",
      "现代芯片以磷（P）作为 N 型半导体掺杂剂；当它与量子比特和黄金互联结合，便诞生了科幻中的超级意识核心。",
      "Phosphorus dopes N-type silicon in real microchips—paired with gold interconnects, it powers this sci-fi quantum brain."),
    R("space-elevator", "space-elevator.svg", { C: 5, Ti: 2, N: 1 }, ["O", "Cl", "S", "Na"], 7,
      "🌌 科幻禁区 · 轨道巨构", "🌌 Sci-Fi · Orbital", "太空电梯碳纳米缆", "Space Elevator Tether",
      "🛰️ 极限碳纳米管编织：C×5 + Ti×2 + N×1！别混入氧气变剧毒一氧化碳", "🛰️ Ultra-strong carbon nanotube cable: C×5 + Ti×2 + N×1!",
      "碳纳米管的理论抗拉强度是钢材的百倍以上，是人类目前已知唯一有望承受地球同步轨道太空电梯自重的材料。",
      "Carbon nanotubes boast >100× the tensile strength of steel—the only known material strong enough for a space elevator tether."),
    R("genesis-reactor", "genesis-reactor-3d.jpg", { U: 3, H: 3, Li: 2, Au: 1 }, ["O", "Cl", "F", "Na"], 7,
      "🌟 最终神迹 · 创世反应炉", "🌟 Grand Finale · Genesis", "创世奇点反应炉", "Genesis Singularity Reactor",
      "🌟 62关终极压轴：U×3 + H×3 + Li×2 + Au×1！最高风险 × 最高荣耀！", "🌟 Lv.62 Grand Finale: U×3 + H×3 + Li×2 + Au×1! Ultimate peril & glory!",
      "融合裂变、聚变与黄金量子约束的终极创世反应炉——恭喜你已通关元素造物局全部 62 项人类与星际奇迹！",
      "Combining fission, fusion, and golden quantum confinement—congratulations on mastering all 62 wonders of Element Craft Lab!"),
  ];

  // Mark nuclear & ultimate forbidden recipes so they carry extra instability & mushroom cloud blasts
  [50, 51, 52, 53, 54, 58, 61].forEach((idx) => {
    if (RECIPES[idx]) RECIPES[idx].nuclear = true;
  });

  // 10 Collectable Lab Accident Badges
  const HAZARDS = {
    chlorine_gas: {
      type: "toxic",
      icon: "☠️",
      zh: ["黄绿氯气泄漏", "氯元素 (Cl) 过量或错配生成剧毒氯气 (Cl₂)，实验室触发一级防毒封锁！"],
      en: ["Chlorine Gas Leak", "Excess Chlorine formed deadly yellow-green Cl₂ gas—lab sealed!"],
    },
    fluorine_etch: {
      type: "toxic",
      icon: "☠️",
      zh: ["氟气/氢氟酸剧毒蚀穿", "高活性氟元素 (F) 过量外溢，连玻璃反应烧瓶都被瞬间腐蚀穿透！"],
      en: ["Fluorine Acid Etch", "Hyper-reactive Fluorine formed corrosive HF vapor, etching straight through the glass!"],
    },
    sulfur_fume: {
      type: "toxic",
      icon: "☠️",
      zh: ["硫氮刺鼻毒雾", "硫 (S) 或氨氮配比失控释放高浓度二氧化硫/毒氨雾，实验员中毒撤离！"],
      en: ["Toxic Sulfur/Ammonia Fumes", "Unbalanced Sulfur or Nitrogen released choking toxic gas clouds!"],
    },
    co_poison: {
      type: "toxic",
      icon: "☠️",
      zh: ["一氧化碳隐形中毒", "碳氧配比失衡产生无色剧毒一氧化碳 (CO) 或卤硅毒烟，警报拉响！"],
      en: ["Carbon Monoxide Poisoning", "Incomplete Carbon-Oxygen ratio generated lethal CO toxic vapor!"],
    },
    nuclear_crit: {
      type: "toxic",
      icon: "☢️",
      zh: ["临界核辐射熔毁", "浓缩铀 (U) 超出亚临界安全质量，蓝色切伦科夫辐射闪光触发紧急停堆！"],
      en: ["Criticality Radiation Alert", "Uranium exceeded subcritical mass, flashing Cherenkov blue in an emergency scram!"],
    },
    atomic_mushroom: {
      type: "boom",
      mushroom: true,
      icon: "🍄",
      zh: ["原子弹提前起爆 · 蘑菇云升空！", "💥 警报！裂变核心失控提前起爆，一朵耀眼的蘑菇云把整个实验楼掀上了平流层！（还好只是模拟沙盒，点击重来！）"],
      en: ["Atomic Detonation · Mushroom Cloud!", "💥 ALERT! Fission core went supercritical inside the flask—a glowing mushroom cloud just launched the lab roof into orbit!"],
    },
    h_bomb_nova: {
      type: "boom",
      mushroom: true,
      icon: "☀️",
      zh: ["氢弹热核暴走 · 人造小太阳降临！", "💥 终极警报！热核聚变链式失控，万丈白光与超级蘑菇云照亮整座城市！请调整失误率或在临界警报时火速点击冷却抢救！"],
      en: ["Thermonuclear Detonation · Mini-Sun!", "💥 EXTREME ALERT! Fusion runaway lit up the entire skyline with a towering mushroom cloud! Lower risk rate or hit Emergency Cool faster!"],
    },
    alkali_blast: {
      type: "boom",
      icon: "💥",
      zh: ["活泼金属/白磷剧爆", "钠/钾/锂/红磷过量失控，瞬间释放刺眼烈焰炸碎了玻璃反应釜！"],
      en: ["Alkali / Phosphorus Blast", "Reactive Na / K / Li / P ignited violently, shattering the glass reactor!"],
    },
    propellant_boom: {
      type: "boom",
      icon: "💥",
      zh: ["高能推进剂/硝基炸膛", "氢氧燃料或硝基火药当量超出安全极限，在实验室引发剧烈音爆！"],
      en: ["Propellant Detonation", "Fuel, oxidizer, or nitro ratio exceeded safe limits in a thunderous blast!"],
    },
    pressure_melt: {
      type: "boom",
      icon: "🧪",
      zh: ["高压过载崩裂", "物料投入超出反应釜化学计量上限，腔体超压崩裂失败！"],
      en: ["Reactor Overpressure", "Excess material exceeded stoichiometric chamber limits and ruptured the flask!"],
    },
  };

  const I18N = {
    zh_CN: {
      brand: "元素造物局",
      sub: "62关不重复配方 · 科幻禁区 · 二阶链式合成",
      orderTab: "🎯 62关委托",
      freeTab: "🧪 自由台",
      drain: "🧹 清空烧瓶",
      synthNow: "⚡ 验收合成！",
      rescueNow: "❄️ 紧急冷却抢救！",
      freeHint: "支持 62 种主线、15 隐藏彩蛋与 6 种二阶链式合成（可选上方成品作原料！）",
      freeReact: "⚗️ 点火验收",
      freeTag: "自由炼金台 · 62配方+二阶合成",
      freeTitle: "自由调配 · 探索 62 种造物与二阶链式黑科技",
      freeTip: "提示：点右上 🎲 可自由设置翻车概率（高风险高倍率）；点 📖 可直达 Lv.51 原子弹 / Lv.52 氢弹！",
      winBadge: "✨ 验收通过 · 合成成功",
      boomBadge: "💥 发生剧烈爆炸 · 实验失败",
      nukeBadge: "☢️ 核爆警报 · 蘑菇云升空！",
      toxicBadge: "☠️ 剧毒/辐射泄漏 · 实验失败",
      retry: "🔄 重新调配",
      nextOrder: "下一关 →",
      keepFree: "继续实验",
      codexTitle: "📖 52关造物与核爆事故图鉴",
      codexSub: "已解锁造物点击看高清大图与冷知识；点击任意未解锁关卡可直接跳转挑战",
      hazardHead: "⚠️ 实验室事故记录（10 类爆炸/中毒/核爆结局）",
      close: "关闭",
      locked: "点击跳转挑战此关",
      tutDrag: "按住对应颜色的元素球，拖进或点击弹进上方烧瓶",
      dropOk: "✓ 松手投入烧瓶",
      verifying: "⚡ 配比吻合！稳定度检测中…",
      rescuing: "🚨 临界失控！快点【❄️ 紧急冷却】救场！",
      emptyToast: "先投几个元素球进烧瓶吧！",
      nearMiss: "距离合成【{name}】只差一步，看准倍数别多投（也可调低失误率）！",
      endlessTag: "大师满贯巡回",
      streakLabel: "🔥 连胜 ",
      doubleHit: "⚡ 双倍精准!",
      tripleHit: "🔥 三倍暴击!",
      longShot: "🎯 远投进瓶!",
      rescuedHit: "❄️ 极限救场! +150",
      slipDouble: "🤦 手滑多倒了一滴！",
      slipSwap: "😵 手抖拿错瓶子串味了！",
      riskTitle: "配置实验失误概率",
      riskDesc: "调高失误率后，投料可能触发手滑多滴或串味，点火时可能触发临界失控（0.95秒内点击「❄️ 紧急冷却」即可极限救场！），但成功合成可获更高得分倍率！",
      riskApply: "确认生效",
    },
    en: {
      brand: "Element Craft Lab",
      sub: "52 unique recipes · Configurable mishap risk · Nukes!",
      orderTab: "🎯 52 Levels",
      freeTab: "🧪 Free Lab",
      drain: "🧹 Drain Flask",
      synthNow: "⚡ Synthesize!",
      rescueNow: "❄️ Emergency Cool!",
      freeHint: "Tap any of the 22 colored elements to test all 52 recipes (incl. A-Bomb U₃Fe₂ & H-Bomb UH₄Li₂)!",
      freeReact: "⚗️ Ignite & Verify",
      freeTag: "Free Sandbox · 52 Recipes",
      freeTitle: "Free Mix · 52 Items (incl. Atomic & Hydrogen Bombs)",
      freeTip: "Tip: Tap 🎲 to set your mishap probability for bonus score multipliers, or 📖 to jump to Lv.51–52!",
      winBadge: "✨ Verified · Item Crafted!",
      boomBadge: "💥 Reactor Explosion · Failed",
      nukeBadge: "☢️ NUCLEAR BLAST · MUSHROOM CLOUD!",
      toxicBadge: "☠️ Toxic / Radiation Leak · Failed",
      retry: "🔄 Try Again",
      nextOrder: "Next Level →",
      keepFree: "Keep Mixing",
      codexTitle: "📖 52-Level Creation & Disaster Codex",
      codexSub: "Tap unlocked items for artwork & trivia, or tap any level to jump straight to it",
      hazardHead: "⚠️ Lab Accident Log (10 Explosion / Toxic / Nuke Disasters)",
      close: "Close",
      locked: "Tap to jump & play",
      tutDrag: "Drag or tap matching colored element orbs into the flask above",
      dropOk: "✓ Release to Pour",
      verifying: "⚡ Formula Matched! Checking stability…",
      rescuing: "🚨 CRITICAL SPIKE! Hit ❄️ Emergency Cool NOW!",
      emptyToast: "Drop at least one element into the flask first!",
      nearMiss: "So close to crafting {name}—watch multipliers or adjust risk rate!",
      endlessTag: "Master Tour",
      streakLabel: "🔥 Streak ",
      doubleHit: "⚡ Double Match!",
      tripleHit: "🔥 Triple Strike!",
      longShot: "🎯 Trick Shot!",
      rescuedHit: "❄️ Clutch Save! +150",
      slipDouble: "🤦 Hand slipped—double poured!",
      slipSwap: "😵 Wrong bottle grabbed!",
      riskTitle: "Configure Mishap Probability",
      riskDesc: "Higher risk adds slippery pours & critical ignition spikes (tap '❄️ Emergency Cool' within 0.95s to clutch-save!), rewarding much higher score multipliers.",
      riskApply: "Apply Settings",
    },
  };

  const state = {
    lang: detectLang(),
    mode: "order",
    sound: store.get("elab_sound", true),
    levelIdx: Math.min(RECIPES.length - 1, Math.max(0, store.get("elab_lv", 0))),
    codexChapter: 0,
    endlessRound: 0,
    score: store.get("elab_score", 0),
    shownScore: store.get("elab_score", 0),
    streak: 0,
    unlocked: store.get("elab_unlocked", {}),
    hazardsSeen: store.get("elab_hazards", {}),
    eggsFound: store.get("elab_eggs", {}),
    chainsFound: store.get("elab_chains", {}),
    activeChainMat: null,
    totalBlasts: store.get("elab_blasts", 0),
    fastestRescueMs: store.get("elab_fast_rescue", 9999),
    rogueBest: store.get("elab_rogue_best", 0),
    activeSkin: store.get("elab_skin", "classic"),
    decorOwned: store.get("elab_decor", {}),
    apparatus: null, // null | "heat" | "cool" | "arc"
    labScar: null,   // null | "scorch" | "toxic"
    rescueStartMs: 0,
    clientOrder: null,
    drainedThisRound: false,
    usedCoolThisRound: false,
    lastOrderTick: 0,
    rogue: { shields: 3, maxShields: 3, round: 1, buffs: [] },
    daily: { step: 0, dateStr: "", levels: [] },
    errorRate: Math.min(60, Math.max(0, store.get("elab_risk", 15))),
    tutorialDone: false,

    phase: "play",
    verifyTimer: 0,
    rescueTimer: 0,
    pendingRecipe: null,
    disasterTimer: 0,
    disasterInfo: null,
    pulseClock: 0,
    addedCount: 0,
    startTime: performance.now(),
    have: {},
    history: [],
  };

  function isMissionMode() {
    return state.mode === "order" || state.mode === "rogue" || state.mode === "daily";
  }

  function hasBuff(id) {
    return state.mode === "rogue" && state.rogue.buffs.includes(id);
  }

  function hasDecor(id) {
    return Boolean(state.decorOwned && state.decorOwned[id]);
  }

  function evaluateClientOrder() {
    const o = state.clientOrder;
    if (!o) return { active: false, passed: false, failed: false, remainSec: 0 };
    const elapsedSec = (performance.now() - state.startTime) / 1000;
    if (o.id === "no_cool") {
      const failed = state.usedCoolThisRound || state.apparatus === "cool";
      return { active: true, passed: !failed, failed, remainSec: 0 };
    }
    if (o.id === "need_heat") {
      return { active: true, passed: state.apparatus === "heat", failed: false, remainSec: 0 };
    }
    if (o.id === "need_arc") {
      return { active: true, passed: state.apparatus === "arc", failed: false, remainSec: 0 };
    }
    if (o.id === "need_cool") {
      return { active: true, passed: state.apparatus === "cool", failed: false, remainSec: 0 };
    }
    if (o.id === "speed_run") {
      const remain = Math.max(0, (o.timeLimit || 20) - elapsedSec);
      return { active: true, passed: remain > 0, failed: remain <= 0, remainSec: Math.ceil(remain) };
    }
    if (o.id === "high_risk") {
      const baseRisk = state.mode === "daily" ? Math.max(35, state.errorRate) : state.errorRate;
      const ok = baseRisk >= 30;
      return { active: true, passed: ok, failed: false, remainSec: 0 };
    }
    if (o.id === "no_drain") {
      return { active: true, passed: !state.drainedThisRound, failed: state.drainedThisRound, remainSec: 0 };
    }
    return { active: false, passed: false, failed: false, remainSec: 0 };
  }

  function updateClientOrderUI() {
    const bar = $("client-order-bar");
    if (!bar) return;
    const o = state.clientOrder;
    if (!o || !isMissionMode()) {
      bar.classList.add("hidden");
      return;
    }
    const isZh = state.lang === "zh_CN";
    const [title, desc] = isZh ? o.zh : o.en;
    const ev = evaluateClientOrder();
    bar.classList.remove("hidden", "pass", "fail");
    if (ev.failed) bar.classList.add("fail");
    else if (ev.passed) bar.classList.add("pass");
    const statusTxt = ev.failed
      ? (isZh ? "✗ 已违规" : "✗ Failed")
      : o.id === "speed_run"
        ? `⏱️ ${ev.remainSec}s`
        : ev.passed
          ? (isZh ? "✓ 达标" : "✓ Ready")
          : (isZh ? "待满足" : "Pending");
    bar.innerHTML = `<span>${o.icon} <b>${title}</b>：${desc}</span><span style="white-space:nowrap">${statusTxt}</span>`;
  }

  function renderShowcaseShelf() {
    const shelf = $("showcase-shelf");
    if (!shelf || !window.LabExpansion) return;
    const owned = window.LabExpansion.LAB_DECOR_ITEMS.filter((it) => hasDecor(it.id));
    if (!owned.length) {
      shelf.classList.add("hidden");
      return;
    }
    shelf.classList.remove("hidden");
    shelf.replaceChildren();
    const isZh = state.lang === "zh_CN";
    for (const it of owned) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "shelf-item";
      const [name, perk, quip] = isZh ? it.zh : it.en;
      btn.title = `${name} · ${perk}`;
      btn.textContent = it.icon;
      btn.onclick = () => {
        playTone(680, 0.1, "triangle", 0.1, 1020);
        vibrate(12);
        addPopText(`${it.icon} ${quip}`, flask.x, flask.y - 38, "#b45309", 17);
      };
      shelf.append(btn);
    }
  }

  function openShowcaseModal() {
    if (!window.LabExpansion) return;
    const isZh = state.lang === "zh_CN";
    $("t-showcase-title").textContent = isZh ? "🏛️ 实验室陈列柜 & 经费商店" : "🏛️ Lab Showcase & Upgrade Shop";
    $("t-showcase-sub").textContent = isZh
      ? "消耗 ★ 经费解锁展品，陈列在实验台并获得永久被动加成！"
      : "Spend ★ score to display trophies in your lab & earn permanent perks!";
    $("btn-close-showcase").textContent = I18N[state.lang].close;
    $("showcase-balance").textContent = isZh ? `当前经费：★ ${state.score}` : `Lab Funds: ★ ${state.score}`;
    const grid = $("showcase-grid");
    grid.replaceChildren();
    for (const it of window.LabExpansion.LAB_DECOR_ITEMS) {
      const owned = hasDecor(it.id);
      const canBuy = !owned && state.score >= it.cost;
      const [name, perk] = isZh ? it.zh : it.en;
      const card = document.createElement("div");
      card.className = `decor-card ${owned ? "owned" : ""}`.trim();
      card.innerHTML = `<div class="decor-head"><span class="decor-ico">${it.icon}</span><b>${name}</b></div><span>${perk}</span>`;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `decor-buy-btn ${owned ? "owned" : ""}`.trim();
      btn.disabled = !canBuy;
      btn.textContent = owned
        ? (isZh ? "✓ 已陈列" : "✓ Displayed")
        : (isZh ? `★ ${it.cost} 解锁` : `Unlock ★ ${it.cost}`);
      if (canBuy) {
        btn.onclick = () => {
          state.score -= it.cost;
          state.shownScore = state.score;
          state.decorOwned[it.id] = true;
          store.set("elab_score", state.score);
          store.set("elab_decor", state.decorOwned);
          playTone(587, 0.12, "triangle", 0.12, 880);
          playTone(880, 0.15, "triangle", 0.12, 1174, 0.08);
          vibrate([15, 25, 20]);
          renderShowcaseShelf();
          updateBlueprintUI();
          openShowcaseModal();
        };
      }
      card.append(btn);
      grid.append(card);
    }
    $("showcase-modal").classList.remove("hidden");
  }

  function updateApparatusUI() {
    ["heat", "cool", "arc"].forEach((k) => {
      const btn = $("app-" + k);
      if (!btn) return;
      btn.classList.remove("active-heat", "active-cool", "active-arc");
      if (state.apparatus === k) btn.classList.add("active-" + k);
    });
  }

  function updateLabScarUI() {
    const wrap = $("stage-wrap");
    const cleanBtn = $("btn-clean-lab");
    if (!wrap || !cleanBtn) return;
    wrap.classList.remove("scar-scorch", "scar-toxic");
    if (state.labScar === "scorch") wrap.classList.add("scar-scorch");
    else if (state.labScar === "toxic") wrap.classList.add("scar-toxic");
    cleanBtn.classList.toggle("hidden", !state.labScar);
  }

  function updateRogueHud() {
    const hud = $("rogue-hud");
    if (!hud) return;
    const isZh = state.lang === "zh_CN";
    if (state.mode === "rogue") {
      const shields = "🛡️".repeat(Math.max(0, state.rogue.shields)) || "💔";
      const buffIcons = state.rogue.buffs
        .map((id) => window.LabExpansion?.ROGUE_BUFFS.find((b) => b.id === id)?.icon || "")
        .join("");
      hud.textContent = isZh
        ? `${shields} · 赌局第 ${state.rogue.round} 轮 · 最佳 ${state.rogueBest} ${buffIcons ? "· " + buffIcons : ""}`
        : `${shields} · Gamble R${state.rogue.round} · Best ${state.rogueBest} ${buffIcons ? "· " + buffIcons : ""}`;
      hud.classList.remove("hidden");
    } else if (state.mode === "daily") {
      hud.textContent = isZh
        ? `📅 每日高危挑战 (${state.daily.step + 1}/5) · 失误率 ≥ 35%`
        : `📅 Daily High-Risk (${state.daily.step + 1}/5) · Risk ≥ 35%`;
      hud.classList.remove("hidden");
    } else {
      hud.classList.add("hidden");
    }
  }

  function playApparatusSound(kind) {
    if (kind === "heat") {
      playTone(130, 0.22, "sawtooth", 0.08, 220);
    } else if (kind === "cool") {
      // Liquid nitrogen hiss
      const ac = getAC();
      if (!ac) return;
      const buf = ac.createBuffer(1, ac.sampleRate * 0.28, ac.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) * 0.28;
      const src = ac.createBufferSource();
      src.buffer = buf;
      const flt = ac.createBiquadFilter();
      flt.type = "highpass";
      flt.frequency.value = 1800;
      src.connect(flt).connect(ac.destination);
      src.start();
    } else if (kind === "arc") {
      [1200, 1850, 920, 2100].forEach((f, idx) => playTone(f, 0.05, "sawtooth", 0.09, f * 0.7, idx * 0.04));
    }
  }

  function openCertificateModal() {
    if (!window.LabExpansion) return;
    const url = window.LabExpansion.generateCertificateDataUrl(state, state.lang);
    $("cert-img").src = url;
    $("btn-download-cert").href = url;
    $("btn-download-cert").onclick = () => window.LabPlatform?.track("cert_saved");
    $("t-cert-title").textContent = window.LabExpansion.computeFunnyTitle(state, state.lang);
    const tb = $("telemetry-bar");
    const ghBtn = $("btn-gh-star");
    if (ghBtn && (window.PokiSDK || window.CrazyGames || window.bridge)) {
      ghBtn.classList.add("hidden");
    }
    if (tb && window.LabPlatform) {
      const rep = window.LabPlatform.getReport();
      const isZh = state.lang === "zh_CN";
      const chCnt = Object.keys(state.chainsFound || {}).length;
      tb.textContent = isZh
        ? `📊 埋点统计：首关通关率 ${rep.lv1ClearRate} · 赌局均轮 ${rep.avgRogueRounds} · 二阶造物 ${chCnt}/6 · 广告赞助 ${rep.adRewards} 次 · 渠道 ${rep.platform}`
        : `📊 Telemetry: Lv.1 Clear ${rep.lv1ClearRate} · Avg Gamble ${rep.avgRogueRounds} · Tier-2 ${chCnt}/6 · Ad Boosts ${rep.adRewards} · SDK ${rep.platform}`;
    }
    $("cert-modal").classList.remove("hidden");
  }

  function openBuffDraftModal(onDone) {
    if (!window.LabExpansion) { onDone(); return; }
    const picks = window.LabExpansion.pickThreeBuffs(state.rogue.buffs);
    const grid = $("buff-grid");
    grid.replaceChildren();
    const isZh = state.lang === "zh_CN";
    $("t-buff-title").textContent = isZh
      ? `🎉 赌局连胜第 ${state.rogue.round - 1} 轮！挑选一件奇葩实验器材`
      : `🎉 Round ${state.rogue.round - 1} Cleared! Draft 1 Lab Buff`;
    const rerollBtn = $("btn-reroll-buffs");
    if (rerollBtn) {
      rerollBtn.textContent = isZh ? "🎬 换一批装备卡" : "🎬 Reroll Buffs";
      rerollBtn.onclick = async () => {
        const ok = await window.LabPlatform?.showRewardedAd("buff_reroll", isZh ? "刷新 3 选 1 奇葩装备卡" : "Reroll 3-Choose-1 Lab Buffs", state.lang);
        if (ok) openBuffDraftModal(onDone);
      };
    }
    for (const b of picks) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "buff-card";
      const [name, desc] = isZh ? b.zh : b.en;
      btn.innerHTML = `<div class="buff-ico">${b.icon}</div><b>${name}</b><span>${desc}</span>`;
      btn.onclick = () => {
        if (b.id === "extra_shield") {
          state.rogue.shields = Math.min(4, state.rogue.shields + 1);
        } else if (!state.rogue.buffs.includes(b.id)) {
          state.rogue.buffs.push(b.id);
        }
        playTone(784, 0.14, "triangle", 0.13, 1046);
        $("buff-modal").classList.add("hidden");
        updateRogueHud();
        onDone();
      };
      grid.append(btn);
    }
    $("buff-modal").classList.remove("hidden");
  }

  function riskMultiplier(rate = state.errorRate) {
    return +(1 + (rate / 15) * 0.4 + (rate >= 45 ? 0.5 : 0)).toFixed(1);
  }

  let W = 0, H = 0, DPR = 1;
  const flask = { x: 0, y: 0, r: 68, mouthY: 0, catchR: 54, wavePhase: 0, waveAmp: 0 };
  let orbs = [];
  let bubbles = [];
  let particles = [];
  let smokeClouds = [];
  let mushroomCloud = null;
  let popTexts = [];
  let drag = null;
  let shake = 0;
  let flashColor = null;
  let flashAlpha = 0;

  // ---------- WebAudio Synth ----------
  let AC = null;
  function getAC() {
    if (!state.sound) return null;
    try {
      if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === "suspended") AC.resume();
    } catch {}
    return AC;
  }

  function playTone(freq, dur, type = "sine", vol = 0.14, slideTo = 0, delay = 0) {
    const a = getAC();
    if (!a) return;
    const t = a.currentTime + delay;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo > 0) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  function playExplosionSound() {
    const a = getAC();
    if (!a) return;
    const t = a.currentTime;
    const len = 0.65;
    const buf = a.createBuffer(1, Math.floor(a.sampleRate * len), a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 1.5);
    }
    const src = a.createBufferSource();
    src.buffer = buf;
    const f = a.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.setValueAtTime(950, t);
    f.frequency.exponentialRampToValueAtTime(90, t + len);
    const g = a.createGain();
    g.gain.setValueAtTime(0.55, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    src.connect(f).connect(g).connect(a.destination);
    src.start(t);
    [1850, 2420, 1530].forEach((fr, i) => playTone(fr, 0.12, "triangle", 0.09, fr * 0.6, 0.05 + i * 0.05));
  }

  function playToxicSiren() {
    [0, 0.24, 0.48].forEach((d) => {
      playTone(580, 0.11, "sawtooth", 0.08, 440, d);
      playTone(430, 0.11, "sawtooth", 0.07, 360, d + 0.11);
    });
  }

  function vibrate(pat) {
    try {
      if (navigator.vibrate) navigator.vibrate(pat);
    } catch {}
  }

  // ---------- Recipe & Hazard Evaluation ----------
  function currentRecipe() {
    const idx = ((state.levelIdx % RECIPES.length) + RECIPES.length) % RECIPES.length;
    return RECIPES[idx];
  }

  function levelSpeed(idx) {
    // Smoothly escalates across 50 levels (30 -> 96) with mild chapter breathers at chapter starts
    const chPos = idx % 10;
    const ch = Math.floor(idx / 10);
    return 28 + ch * 11 + chPos * 2.4;
  }

  function totalHave(map = state.have) {
    let s = 0;
    for (const k of Object.keys(map)) s += map[k] || 0;
    return s;
  }

  function formatFormulaObj(f) {
    return Object.entries(f)
      .map(([k, v]) => `${k} × ${v}`)
      .join("  +  ");
  }

  function diagnoseHazard(have, targetFormula, lastSym, customPrefixZh = "", customPrefixEn = "", forcedRecipe = null) {
    const u = have.U || 0;
    const f = have.F || 0;
    const cl = have.Cl || 0;
    const s = have.S || 0;
    const n = have.N || 0;
    const na = have.Na || 0;
    const k = have.K || 0;
    const li = have.Li || 0;
    const p = have.P || 0;
    const h = have.H || 0;
    const o = have.O || 0;
    const c = have.C || 0;

    let detailZh = customPrefixZh;
    let detailEn = customPrefixEn;
    if (!detailZh && targetFormula && lastSym) {
      const need = targetFormula[lastSym] || 0;
      const cur = have[lastSym] || 0;
      const el = ELEMENTS[lastSym];
      if (need === 0) {
        detailZh = `误投了非配方元素【${el.sym} ${el.zh}】！`;
        detailEn = `Contaminated with non-recipe element [${el.sym} ${el.en}]! `;
      } else if (cur > need) {
        detailZh = `【${el.sym} ${el.zh}】投入过多（${cur}/${need} 份）！`;
        detailEn = `Overdosed [${el.sym} ${el.en}] (${cur}/${need} units)! `;
      }
    } else if (!detailZh) {
      detailZh = `当前配比（${formatFormulaObj(have)}）超出安全化学计量！`;
      detailEn = `Mix (${formatFormulaObj(have)}) violated safe stoichiometry! `;
    }

    const activeRec = forcedRecipe || (isMissionMode() ? currentRecipe() : null);
    let key = "pressure_melt";
    if ((activeRec && activeRec.id === "hydrogen-bomb") || (u >= 1 && h >= 2 && li >= 1)) {
      key = "h_bomb_nova";
    } else if ((activeRec && activeRec.id === "atomic-bomb") || u >= 2) {
      key = "atomic_mushroom";
    } else if (lastSym === "U" || u >= 1) {
      key = "nuclear_crit";
    } else if (lastSym === "F" || f >= 1) {
      key = "fluorine_etch";
    } else if (lastSym === "Cl" || cl >= 1) {
      key = "chlorine_gas";
    } else if (lastSym === "S" || s >= 1 || (n >= 2 && h >= 1 && lastSym === "N")) {
      key = "sulfur_fume";
    } else if (c >= 1 && o >= 1 && (lastSym === "O" || lastSym === "C") && n === 0 && h === 0 && na === 0 && li === 0) {
      key = "co_poison";
    } else if (na >= 1 || k >= 1 || li >= 1 || p >= 1) {
      key = "alkali_blast";
    } else if (h >= 1 || o >= 1 || n >= 2 || c >= 3) {
      key = "propellant_boom";
    } else {
      key = "pressure_melt";
    }

    const hz = HAZARDS[key];
    return {
      key,
      type: hz.type,
      mushroom: !!hz.mushroom,
      icon: hz.icon,
      title: state.lang === "zh_CN" ? hz.zh[0] : hz.en[0],
      reason: state.lang === "zh_CN" ? detailZh + hz.zh[1] : detailEn + hz.en[1],
    };
  }

  function findMatchingRecipe(have) {
    const keys = Object.keys(have).filter((k) => have[k] > 0);
    if (!keys.length) return null;
    for (const r of RECIPES) {
      const rKeys = Object.keys(r.formula);
      if (rKeys.length === keys.length && rKeys.every((k) => have[k] === r.formula[k])) {
        return r;
      }
    }
    return null;
  }

  // ---------- Orbs Spawning & Pool ----------
  const rand = (a, b) => a + Math.random() * (b - a);

  function getPoolBounds() {
    const top = Math.max(flask.y + flask.r + 36, H * 0.50);
    return { left: 26, right: W - 26, top, bottom: H - 22 };
  }

  function spawnOrb(sym, mult = 1, x = null, y = null) {
    const b = getPoolBounds();
    const baseR = mult === 3 ? W * 0.060 : mult === 2 ? W * 0.054 : W * 0.046;
    const r = mult === 3 ? Math.min(33, Math.max(26, baseR)) : mult === 2 ? Math.min(30, Math.max(24, baseR)) : Math.min(25, Math.max(20, baseR));
    const px = x !== null ? x : rand(b.left + r, b.right - r);
    const py = y !== null ? y : rand(b.top + r, Math.max(b.top + r + 10, b.bottom - r));
    const sp = levelSpeed(state.levelIdx) * (1 + state.endlessRound * 0.06);
    const ang = rand(0, Math.PI * 2);
    return {
      id: Math.random().toString(36).slice(2),
      sym,
      mult,
      x: px,
      y: py,
      vx: Math.cos(ang) * sp,
      vy: Math.sin(ang) * sp * 0.72,
      r,
      scale: 0.65,
      pulse: rand(0, 6.28),
      launched: false,
    };
  }

  function pickMultiplier(chapter) {
    if (state.levelIdx === 0) return Math.random() < 0.16 ? 2 : 1;
    if (chapter >= 2 && Math.random() < 0.14) return 3;
    if (Math.random() < 0.28) return 2;
    return 1;
  }

  function replenishOrbs() {
    if (!isMissionMode()) {
      orbs = [];
      return;
    }
    const rec = currentRecipe();
    const fKeys = Object.keys(rec.formula);
    const targetCount = W < 440 ? 10 : 12;

    // Guarantee at least one ×1 orb for every still-needed element so no level ever soft-locks
    for (const sym of fKeys) {
      const rem = (rec.formula[sym] || 0) - (state.have[sym] || 0);
      if (rem > 0 && !orbs.some((o) => o.sym === sym && o.mult === 1)) {
        orbs.push(spawnOrb(sym, 1));
      }
    }

    while (orbs.length < targetCount) {
      const wantRecipeEl = Math.random() < 0.62;
      const pool = wantRecipeEl ? fKeys : rec.decoys;
      const sym = pool[Math.floor(Math.random() * pool.length)];
      orbs.push(spawnOrb(sym, pickMultiplier(rec.chapter)));
    }
  }

  // ---------- Stage & UI Updates ----------
  function updateRiskButton() {
    const btn = $("btn-risk");
    if (!btn) return;
    const mult = riskMultiplier();
    const rec = isMissionMode() ? currentRecipe() : null;
    const extra = rec && rec.nuclear ? (rec.id === "hydrogen-bomb" ? 25 : 20) : 0;
    const baseRisk = state.mode === "daily" ? Math.max(35, state.errorRate) : state.errorRate;
    const coolMod = state.apparatus === "cool" ? -12 : 0;
    const eff = Math.max(0, Math.min(85, baseRisk + extra + coolMod));
    const compact = window.innerWidth <= 640;
    btn.textContent = compact
      ? `🎲 ${eff}%`
      : state.lang === "zh_CN"
        ? `🎲 失误率 ${eff}% (×${mult})`
        : `🎲 Risk ${eff}% (×${mult})`;
    btn.classList.toggle("high", eff >= 30);
    updateClientOrderUI();
  }

  function applyTexts() {
    const t = I18N[state.lang];
    const compact = window.innerWidth <= 640;
    document.documentElement.lang = state.lang === "zh_CN" ? "zh-CN" : "en";
    $("lang-select").value = state.lang;
    $("home-link").href = `../index.html?lang=${state.lang}`;
    $("t-brand").textContent = t.brand;
    $("t-sub").textContent = t.sub;
    $("mode-order").textContent = compact ? (state.lang === "zh_CN" ? "闯关" : "Play") : t.orderTab;
    $("mode-free").textContent = compact ? (state.lang === "zh_CN" ? "自由" : "Free") : t.freeTab;
    if ($("mode-rogue")) $("mode-rogue").textContent = compact ? (state.lang === "zh_CN" ? "赌局" : "Bet") : (state.lang === "zh_CN" ? "☢️ 赌局" : "☢️ Gamble");
    if ($("mode-daily")) $("mode-daily").textContent = compact ? (state.lang === "zh_CN" ? "每日" : "Day") : (state.lang === "zh_CN" ? "📅 每日" : "📅 Daily");
    if ($("app-heat")) $("app-heat").innerHTML = state.lang === "zh_CN" ? '🔥<span class="app-lbl"> 加热</span>' : '🔥<span class="app-lbl"> Heat</span>';
    if ($("app-cool")) $("app-cool").innerHTML = state.lang === "zh_CN" ? '❄️<span class="app-lbl"> 急冷</span>' : '❄️<span class="app-lbl"> Cryo</span>';
    if ($("app-arc")) $("app-arc").innerHTML = state.lang === "zh_CN" ? '⚡<span class="app-lbl"> 电弧</span>' : '⚡<span class="app-lbl"> Arc</span>';
    if ($("btn-clean-lab")) $("btn-clean-lab").textContent = compact ? (state.lang === "zh_CN" ? "✨ 翻新" : "✨ Clean") : (state.lang === "zh_CN" ? "✨ 翻新实验室" : "✨ Clean Lab");
    $("btn-drain").textContent = compact ? (state.lang === "zh_CN" ? "🧹 清空" : "🧹 Clear") : t.drain;
    $("btn-synth-now").textContent = t.synthNow;
    $("btn-rescue").textContent = t.rescueNow;
    $("free-hint").textContent = t.freeHint;
    $("btn-free-react").textContent = t.freeReact;
    $("t-codex-title").textContent = t.codexTitle;
    $("t-codex-sub").textContent = t.codexSub;
    $("t-hazard-head").textContent = t.hazardHead;
    $("btn-close-codex").textContent = t.close;
    $("t-risk-title").textContent = t.riskTitle;
    $("t-risk-desc").textContent = t.riskDesc;
    $("btn-close-risk").textContent = t.riskApply;
    $("btn-sound").textContent = state.sound ? "🔊" : "🔇";
    $("codex-count").textContent = `${Object.keys(state.unlocked).length}/${RECIPES.length}`;
    updateRiskButton();
    updateBlueprintUI();
    renderFreePalette();
  }

  function updateBlueprintUI() {
    const t = I18N[state.lang];
    $("score-text").textContent = `★ ${state.shownScore}`;
    $("streak-text").textContent = state.streak >= 2 ? `${t.streakLabel}${state.streak}` : "";

    const row = $("formula-row");
    row.replaceChildren();

    if (state.mode === "free") {
      $("bp-tag").textContent = t.freeTag;
      $("bp-title").textContent = t.freeTitle;
      $("hazard-tip").textContent = t.freeTip;
      $("level-nav").classList.add("hidden");
      $("freelab-panel").classList.remove("hidden");

      const entries = Object.entries(state.have).filter(([, c]) => c > 0);
      if (state.activeChainMat && window.LabExpansion) {
        const cm = window.LabExpansion.CHAIN_MATERIALS.find((m) => m.id === state.activeChainMat);
        if (cm) {
          const badge = document.createElement("span");
          badge.className = "el-chip ok";
          badge.style.background = "#ede9fe";
          badge.style.borderColor = "#a78bfa";
          badge.style.color = "#5b21b6";
          badge.textContent = `${cm.icon} ${state.lang === "zh_CN" ? cm.zh : cm.en}`;
          row.append(badge);
          if (entries.length) {
            const p = document.createElement("span");
            p.className = "plus-sign";
            p.textContent = "+";
            row.append(p);
          }
        }
      }
      if (!entries.length && !state.activeChainMat) {
        const empty = document.createElement("span");
        empty.style.fontSize = "13px";
        empty.style.color = "var(--ink-muted)";
        empty.style.fontWeight = "700";
        empty.textContent = state.lang === "zh_CN" ? "当前烧瓶为空 — 点选下方元素或二阶成品原料开始炼金" : "Flask empty — tap elements or Tier-2 components below";
        row.append(empty);
      } else {
        entries.forEach(([sym, count], idx) => {
          if (idx > 0) {
            const p = document.createElement("span");
            p.className = "plus-sign";
            p.textContent = "+";
            row.append(p);
          }
          row.append(makeElChip(sym, `${count}`, count >= 5 ? "over" : ""));
        });
      }
      return;
    }

    $("level-nav").classList.remove("hidden");
    $("freelab-panel").classList.add("hidden");
    const rec = currentRecipe();
    const lvNum = (state.levelIdx % RECIPES.length) + 1;
    $("bp-tag").textContent = state.endlessRound > 0 ? `${t.endlessTag} #${RECIPES.length + state.endlessRound}` : rec.tag[state.lang];
    $("bp-title").textContent = `Lv.${lvNum} · ${rec.name[state.lang]}`;
    $("hazard-tip").textContent = rec.tip[state.lang];
    $("lv-indicator").textContent = `${lvNum}/${RECIPES.length} ▾`;

    const entries = Object.entries(rec.formula);
    entries.forEach(([sym, need], idx) => {
      if (idx > 0) {
        const p = document.createElement("span");
        p.className = "plus-sign";
        p.textContent = "+";
        row.append(p);
      }
      const cur = state.have[sym] || 0;
      const cls = cur === need ? "done" : cur > need ? "over" : "";
      const check = cur === need ? " ✓" : "";
      row.append(makeElChip(sym, `${cur}/${need}${check}`, cls));
    });

    for (const [sym, cur] of Object.entries(state.have)) {
      if (cur > 0 && !rec.formula[sym]) {
        const p = document.createElement("span");
        p.className = "plus-sign";
        p.textContent = "+";
        row.append(p);
        row.append(makeElChip(sym, `${cur} ⚠`, "over"));
      }
    }
  }

  function makeElChip(sym, countLabel, extraClass) {
    const el = ELEMENTS[sym];
    const chip = document.createElement("span");
    chip.className = `el-chip ${extraClass || ""}`.trim();
    const dot = document.createElement("span");
    dot.className = "el-dot";
    dot.style.background = el.color;
    dot.textContent = el.sym;
    const txt = document.createElement("span");
    const eName = state.lang === "zh_CN" ? el.zh : el.sym;
    txt.textContent = `${eName} ${countLabel}`;
    chip.append(dot, txt);
    return chip;
  }

  function renderFreePalette() {
    const chainBar = $("chain-bar");
    if (chainBar && window.LabExpansion) {
      chainBar.replaceChildren();
      const isZh = state.lang === "zh_CN";
      const lbl = document.createElement("span");
      lbl.style.cssText = "font-size:11px;font-weight:850;color:#6366f1;white-space:nowrap;flex:none";
      lbl.textContent = isZh ? "🧬二阶原料:" : "🧬Tier-2:";
      chainBar.append(lbl);
      for (const cm of window.LabExpansion.CHAIN_MATERIALS) {
        const b = document.createElement("button");
        b.type = "button";
        b.id = `chain-${cm.id}`;
        b.className = `chain-chip ${state.activeChainMat === cm.id ? "active" : ""}`.trim();
        b.textContent = `${cm.icon} ${isZh ? cm.zh : cm.en}`;
        b.onclick = () => {
          state.activeChainMat = state.activeChainMat === cm.id ? null : cm.id;
          playTone(640, 0.08, "triangle", 0.09, 880);
          vibrate(10);
          renderFreePalette();
          updateBlueprintUI();
        };
        chainBar.append(b);
      }
    }
    const grid = $("palette-grid");
    grid.replaceChildren();
    for (const sym of EL_KEYS) {
      const el = ELEMENTS[sym];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pal-el";
      btn.id = `pal-${sym}`;
      const badge = document.createElement("span");
      badge.className = "pal-sym";
      badge.style.background = el.color;
      badge.textContent = el.sym;
      const nm = document.createElement("span");
      nm.className = "pal-name";
      nm.textContent = state.lang === "zh_CN" ? el.zh : el.en.slice(0, 4);
      btn.append(badge, nm);
      btn.onclick = () => {
        if (state.phase !== "play") return;
        pourElement(sym, 1, flask.x + rand(-18, 18), flask.mouthY - 6, false);
      };
      grid.append(btn);
    }
  }

  // ---------- Round Lifecycle ----------
  function startRound(isDrain = false) {
    state.phase = "play";
    state.verifyTimer = 0;
    state.rescueTimer = 0;
    state.pendingRecipe = null;
    state.disasterTimer = 0;
    state.disasterInfo = null;
    state.have = {};
    state.history = [];
    state.addedCount = 0;
    if (!isDrain) {
      state.startTime = performance.now();
      state.drainedThisRound = false;
      state.usedCoolThisRound = state.apparatus === "cool";
      state.clientOrder = window.LabExpansion?.pickClientOrder(
        state.mode,
        state.levelIdx,
        state.rogue.round,
        state.daily.step,
      ) || null;
    } else {
      state.drainedThisRound = true;
    }
    orbs = [];
    bubbles = [];
    particles = [];
    smokeClouds = [];
    mushroomCloud = null;
    popTexts = [];
    drag = null;
    $("btn-synth-now").classList.add("hidden");
    $("btn-rescue").classList.add("hidden");
    $("result-modal").classList.add("hidden");
    layoutGeometry();
    // Auto-Pipette Buff: pre-fill 1 required element at start of Rogue round!
    if (hasBuff("auto_pipette")) {
      const rec = currentRecipe();
      const firstSym = Object.keys(rec.formula)[0];
      if (firstSym) {
        state.have[firstSym] = 1;
        state.history.push(firstSym);
        addPopText(`🧪 +1 ${firstSym}`, flask.x, flask.mouthY - 22, "#0ea5e9", 18);
      }
    }
    replenishOrbs();
    updateRiskButton();
    updateApparatusUI();
    updateLabScarUI();
    updateRogueHud();
    updateClientOrderUI();
    renderShowcaseShelf();
    updateBlueprintUI();
    if (!isDrain && isMissionMode()) {
      window.LabPlatform?.track("level_start", { level: state.levelIdx + 1, mode: state.mode });
    }
  }

  function addPopText(txt, x, y, color = "#1f2937", size = 20) {
    popTexts.push({ txt, x, y, color, size, t: 0, life: 1.05 });
  }

  function spawnSplash(sym, mult) {
    const el = ELEMENTS[sym];
    flask.waveAmp = Math.min(15, flask.waveAmp + 5.5 * mult);
    for (let i = 0; i < 12 * mult; i++) {
      const a = rand(-Math.PI * 0.9, -Math.PI * 0.1);
      const sp = rand(60, 210);
      particles.push({
        x: flask.x + rand(-14, 14),
        y: flask.mouthY + 14,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: rand(2.5, 5.5),
        color: el.color,
        life: rand(0.35, 0.75),
        max: 0.75,
        gravity: 520,
      });
    }
    for (let i = 0; i < 5 * mult; i++) {
      bubbles.push({
        x: rand(-flask.r * 0.55, flask.r * 0.55),
        y: rand(10, flask.r * 0.65),
        r: rand(3, 7),
        vy: rand(24, 52),
        color: el.light,
      });
    }
  }

  function beginIgnition(recipe) {
    state.pendingRecipe = recipe;
    const baseRisk = state.errorRate / 100;
    const extraNukeRisk = recipe.nuclear ? (recipe.id === "hydrogen-bomb" ? 0.25 : 0.20) : 0;
    const coolReduction = state.apparatus === "cool" ? -0.12 : 0;
    const gambleExtra = hasBuff("critical_gamble") ? 0.15 : 0;
    const spikeProb = Math.min(0.88, Math.max(0, baseRisk + extraNukeRisk + coolReduction + gambleExtra));

    // Roll for dramatic Critical Spike (player gets 0.95s, +0.55s Cryo Valve, +0.25s Cryo Stabilizer!)
    if (spikeProb > 0 && (state.levelIdx > 0 || state.mode === "free" || recipe.nuclear) && Math.random() < spikeProb) {
      state.phase = "rescue";
      state.rescueTimer = 0.95 + (hasBuff("cryo_valve") ? 0.55 : 0) + (hasDecor("cryo_stabilizer") ? 0.25 : 0);
      state.rescueStartMs = performance.now();
      $("btn-synth-now").classList.add("hidden");
      $("btn-rescue").classList.remove("hidden");
      shake = 12;
      // Urgent air-raid alarm siren!
      [0, 0.18, 0.36, 0.54].forEach((d) => playTone(980, 0.12, "sawtooth", 0.13, 660, d));
      vibrate([25, 30, 25, 30, 40]);
      return;
    }

    if (state.mode === "free") {
      completeSynthesis(recipe);
    } else {
      state.phase = "verifying";
      state.verifyTimer = 0;
      $("btn-synth-now").classList.remove("hidden");
      playTone(660, 0.12, "triangle", 0.12);
      playTone(880, 0.15, "triangle", 0.12, 0, 0.09);
    }
  }

  function pourElement(sym, mult, dropX, dropY, wasTrickShot) {
    if (state.phase !== "play" && state.phase !== "verifying") return;
    state.tutorialDone = true;

    const t = I18N[state.lang];
    let actualSym = sym;
    let actualMult = mult;
    let mishapZh = "";
    let mishapEn = "";

    // Configurable hand-slip mishap roll during pouring (skipped on Lv.1 tutorial and Free Lab)
    if (isMissionMode() && (state.levelIdx > 0 || state.mode !== "order") && state.errorRate > 0) {
      const rec = currentRecipe();
      const gloveFactor = hasBuff("steady_glove") ? 0.5 : 1;
      const perDropProb = ((state.errorRate / 100) * 0.24 + (rec.nuclear ? 0.05 : 0)) * gloveFactor;
      if (Math.random() < perDropProb) {
        if (Math.random() < 0.6) {
          actualMult = mult + 1;
          mishapZh = `🤦 手抖失误（当前失误率 ${state.errorRate}%）：倒料手滑多滴了 1 份【${ELEMENTS[sym].sym}】！`;
          mishapEn = `🤦 Hand slipped (${state.errorRate}% risk): accidentally double-poured [${ELEMENTS[sym].sym}]! `;
          addPopText(t.slipDouble, dropX, dropY - 28, "#dc2626", 19);
        } else {
          actualSym = rec.decoys[Math.floor(Math.random() * rec.decoys.length)];
          mishapZh = `😵 手抖失误（当前失误率 ${state.errorRate}%）：拿错瓶子误投了【${ELEMENTS[actualSym].sym} ${ELEMENTS[actualSym].zh}】！`;
          mishapEn = `😵 Grabbed wrong bottle (${state.errorRate}% risk): poured [${ELEMENTS[actualSym].sym}]! `;
          addPopText(t.slipSwap, dropX, dropY - 28, "#dc2626", 19);
        }
      }
    }

    state.have[actualSym] = (state.have[actualSym] || 0) + actualMult;
    for (let i = 0; i < actualMult; i++) state.history.push(actualSym);
    state.addedCount++;

    spawnSplash(actualSym, actualMult);
    const stepPitch = Math.min(11, totalHave());
    playTone(330 + stepPitch * 46, 0.14, "sine", 0.15, 510 + stepPitch * 52);
    vibrate(14);
    updateBlueprintUI();

    if (state.mode === "free") {
      const el = ELEMENTS[actualSym];
      addPopText(`+${actualMult} ${el.sym}`, dropX, dropY - 12, el.color, 20);
      if (totalHave() >= 10) {
        triggerDisaster(diagnoseHazard(state.have, null, actualSym));
      }
      return;
    }

    const rec = currentRecipe();
    const need = rec.formula[actualSym] || 0;
    const cur = state.have[actualSym] || 0;

    if (need === 0 || cur > need) {
      $("btn-synth-now").classList.add("hidden");
      triggerDisaster(diagnoseHazard(state.have, rec.formula, actualSym, mishapZh, mishapEn, rec));
      return;
    }

    let bonus = 40 * actualMult;
    if (actualMult === 3) {
      bonus += 130;
      addPopText(`${t.tripleHit} +${bonus}`, flask.x, flask.mouthY - 26, "#db2777", 22);
      playTone(820, 0.14, "triangle", 0.13, 1180, 0.05);
    } else if (actualMult === 2) {
      bonus += 70;
      addPopText(`${t.doubleHit} +${bonus}`, flask.x, flask.mouthY - 26, "#c86428", 21);
      playTone(740, 0.12, "triangle", 0.12, 980, 0.06);
    } else if (wasTrickShot) {
      bonus += 50;
      addPopText(`${t.longShot} +${bonus}`, flask.x, flask.mouthY - 26, "#0284c7", 20);
    } else {
      addPopText(`+${ELEMENTS[actualSym].sym} ✓`, dropX, dropY - 16, ELEMENTS[actualSym].color, 19);
    }
    state.score += bonus;

    const allMatched = Object.entries(rec.formula).every(([k, req]) => (state.have[k] || 0) === req);
    if (allMatched) {
      beginIgnition(rec);
    } else {
      replenishOrbs();
    }
  }

  function flaskScreenOrigin() {
    const el = $("lab-canvas");
    const r = el ? el.getBoundingClientRect() : { left: 0, top: 0 };
    return { x: r.left + flask.x, y: r.top + flask.y };
  }

  function triggerDisaster(info) {
    state.phase = "disaster";
    state.disasterTimer = 0;
    state.disasterInfo = info;
    if (!hasBuff("blast_insurance")) {
      state.streak = 0;
    } else {
      state.score += 350;
      store.set("elab_score", state.score);
    }
    state.totalBlasts = (state.totalBlasts || 0) + 1;
    store.set("elab_blasts", state.totalBlasts);
    window.LabPlatform?.track("level_fail", { level: state.levelIdx + 1, key: info.key, mode: state.mode });
    state.labScar = info.mushroom || info.type === "boom" ? "scorch" : "toxic";
    updateLabScarUI();
    if (state.mode === "rogue") {
      state.rogue.shields = Math.max(0, state.rogue.shields - 1);
      updateRogueHud();
    }
    $("btn-synth-now").classList.add("hidden");
    $("btn-rescue").classList.add("hidden");
    state.hazardsSeen[info.key] = true;
    store.set("elab_hazards", state.hazardsSeen);
    $("codex-count").textContent = `${Object.keys(state.unlocked).length}/${RECIPES.length}`;
    const origin = flaskScreenOrigin();

    if (info.mushroom) {
      // Dramatic Full-Screen Mushroom Cloud nuclear blast!
      window.GlobalLabVFX?.trigger("nuke", origin.x, origin.y, { isH: info.key === "h_bomb_nova" });
      shake = 34;
      flashColor = "#fffbeb";
      flashAlpha = 0.92;
      mushroomCloud = {
        x: flask.x,
        baseY: flask.y + flask.r,
        t: 0,
        isH: info.key === "h_bomb_nova",
      };
      playExplosionSound();
      playTone(58, 0.9, "sawtooth", 0.25, 24);
      vibrate([80, 40, 120, 40, 140]);
      for (let i = 0; i < 95; i++) {
        const a = rand(0, Math.PI * 2);
        const sp = rand(120, 520);
        const colors = info.key === "h_bomb_nova"
          ? ["#ffffff", "#38bdf8", "#fde047", "#f97316", "#ef4444"]
          : ["#fef08a", "#f97316", "#ef4444", "#78350f", "#ffffff"];
        particles.push({
          x: flask.x + rand(-24, 24),
          y: flask.y + rand(-24, 24),
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 120,
          r: rand(3.5, 9),
          color: colors[i % colors.length],
          life: rand(0.8, 1.5),
          max: 1.5,
          gravity: 480,
        });
      }
      addPopText(info.key === "h_bomb_nova" ? "☀️ THERMONUCLEAR!" : "🍄 BOOM!!", flask.x, flask.y - 40, "#dc2626", 34);
    } else if (info.type === "boom") {
      window.GlobalLabVFX?.trigger("boom", origin.x, origin.y);
      shake = 24;
      flashColor = "#ef4444";
      flashAlpha = 0.55;
      playExplosionSound();
      vibrate([45, 30, 90]);
      for (let i = 0; i < 65; i++) {
        const a = rand(0, Math.PI * 2);
        const sp = rand(90, 440);
        const colors = ["#ef4444", "#f97316", "#facc15", "#334155", "#ffffff"];
        particles.push({
          x: flask.x + rand(-18, 18),
          y: flask.y + rand(-18, 18),
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 90,
          r: rand(3, 8),
          color: colors[i % colors.length],
          life: rand(0.6, 1.25),
          max: 1.25,
          gravity: 640,
        });
      }
      for (let i = 0; i < 14; i++) {
        smokeClouds.push({
          x: flask.x + rand(-40, 40),
          y: flask.y + rand(-25, 25),
          vx: rand(-70, 70),
          vy: rand(-110, -30),
          r: rand(22, 48),
          color: "rgba(45, 48, 58, 0.55)",
          life: 1.3,
          max: 1.3,
        });
      }
    } else {
      const isNuclear = info.key === "nuclear_crit";
      window.GlobalLabVFX?.trigger("toxic", origin.x, origin.y, { isNuclear });
      shake = 12;
      flashColor = isNuclear ? "#38bdf8" : "#22c55e";
      flashAlpha = 0.44;
      playToxicSiren();
      vibrate([30, 50, 30, 50, 60]);
      for (let i = 0; i < 24; i++) {
        smokeClouds.push({
          x: flask.x + rand(-34, 34),
          y: flask.mouthY + rand(-10, 26),
          vx: rand(-95, 95),
          vy: rand(-145, -35),
          r: rand(24, 58),
          color: isNuclear
            ? "rgba(56, 189, 248, 0.52)"
            : i % 2 === 0 ? "rgba(34, 197, 94, 0.52)" : "rgba(132, 204, 22, 0.48)",
          life: 1.4,
          max: 1.4,
        });
      }
      addPopText(isNuclear ? "☢️ CRITICAL!" : "☠️ TOXIC!", flask.x, flask.mouthY - 24, isNuclear ? "#0284c7" : "#15803d", 30);
    }
  }

  function completeSynthesis(recipe) {
    state.phase = "modal";
    $("btn-synth-now").classList.add("hidden");
    $("btn-rescue").classList.add("hidden");
    state.unlocked[recipe.id] = true;
    store.set("elab_unlocked", state.unlocked);

    state.streak++;
    state.labScar = null;
    updateLabScarUI();
    const streakMult = 1 + Math.min(4, (state.streak - 1) * 0.25);
    const basePts = 200 + (hasBuff("nobel_aura") ? 180 : 0) + (hasDecor("ramen_cup") ? 35 : 0);
    const appBonus = state.apparatus
      ? (hasBuff("overclock_rig") ? 220 : state.apparatus === "arc" ? 180 : 120) + (state.apparatus === "heat" && hasDecor("golden_burner") ? 120 : 0)
      : 0;
    const critMult = (hasBuff("critical_gamble") && recipe.nuclear ? 2.2 : 1) * (hasDecor("nuke_mini") && recipe.nuclear ? 1.25 : 1);
    const decorGlobal = hasDecor("nobel_trophy") ? 1.2 : 1;
    const orderEval = evaluateClientOrder();
    const orderBonus = orderEval.active && orderEval.passed ? (state.clientOrder?.bonus || 0) : 0;
    const gain = Math.round((basePts + appBonus) * streakMult * riskMultiplier() * critMult * decorGlobal) + orderBonus;
    state.score += gain;
    store.set("elab_score", state.score);
    state._lastOrderNote = orderBonus > 0 && state.clientOrder
      ? (state.lang === "zh_CN"
          ? `\n\n${state.clientOrder.icon} 甲方特约达成「${state.clientOrder.zh[0]}」额外赏金 +${orderBonus}★！`
          : `\n\n${state.clientOrder.icon} Client Order "${state.clientOrder.en[0]}" Cleared! +${orderBonus}★`)
      : "";

    if (state.mode === "order") {
      const nextLv = state.levelIdx + 1;
      if (nextLv >= RECIPES.length) state.endlessRound++;
      store.set("elab_lv", Math.min(nextLv, RECIPES.length - 1));
    } else if (state.mode === "rogue") {
      state.rogueBest = Math.max(state.rogueBest || 0, state.rogue.round);
      store.set("elab_rogue_best", state.rogueBest);
      window.LabPlatform?.track("rogue_clear", { round: state.rogue.round });
    }
    window.LabPlatform?.track("level_complete", { level: state.levelIdx + 1, id: recipe.id, mode: state.mode });
    setTimeout(() => window.LabPlatform?.maybeShowInterstitial?.(), 650);

    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, 0.22, "triangle", 0.13, 0, i * 0.07));
    vibrate([20, 35, 25]);
    const origin = flaskScreenOrigin();
    window.GlobalLabVFX?.trigger("celebrate", origin.x, origin.y);
    for (let i = 0; i < 45; i++) {
      const a = rand(0, Math.PI * 2);
      const sp = rand(100, 340);
      const cols = ["#f59e0b", "#10b981", "#0ea5e9", "#ec4899", "#f97316"];
      particles.push({
        x: flask.x,
        y: flask.y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 100,
        r: rand(3, 6),
        color: cols[i % cols.length],
        life: 1.0,
        max: 1.0,
        gravity: 480,
      });
    }

    const elapsed = (performance.now() - state.startTime) / 1000;
    const stars = elapsed < 16 ? "⭐⭐⭐" : elapsed < 30 ? "⭐⭐" : "⭐";
    showWinModal(recipe, stars, gain);
    applyTexts();
  }

  // ---------- Modals & 50-Level Chapter Codex ----------
  function showWinModal(recipe, stars, gain, fromCodex = false) {
    const t = I18N[state.lang];
    const rIdx = RECIPES.indexOf(recipe);
    const lvTag = rIdx >= 0 ? `Lv.${rIdx + 1} · ` : "";
    const badge = $("res-badge");
    badge.className = "result-badge win";
    badge.textContent = fromCodex ? `📖 ${lvTag}${recipe.tag[state.lang]}` : `${t.winBadge}${gain ? `  +${gain}` : ""}`;

    $("res-showcase").classList.remove("hidden");
    $("res-hazard-icon").classList.add("hidden");
    $("res-img").src = recipe.img;
    $("res-img").alt = recipe.name[state.lang];
    $("res-title").textContent = `${lvTag}${recipe.name[state.lang]}`;
    $("res-formula").textContent = formatFormulaObj(recipe.formula);
    $("res-stars").textContent = fromCodex ? "" : stars;
    $("res-trivia").textContent = recipe.trivia[state.lang] + (fromCodex ? "" : (state._lastOrderNote || ""));

    const retryBtn = $("btn-res-retry");
    const nextBtn = $("btn-res-next");

    if (fromCodex) {
      retryBtn.classList.remove("hidden");
      retryBtn.textContent = state.lang === "zh_CN" ? "🎯 玩这一关" : "🎯 Play Level";
      retryBtn.onclick = () => {
        state.mode = "order";
        $("mode-order").classList.add("active");
        $("mode-free").classList.remove("active");
        state.levelIdx = rIdx;
        store.set("elab_lv", state.levelIdx);
        startRound();
      };
      nextBtn.textContent = t.close;
      nextBtn.onclick = () => {
        $("result-modal").classList.add("hidden");
        if (state.phase === "modal") state.phase = "play";
      };
    } else if (state.mode === "free") {
      retryBtn.classList.add("hidden");
      nextBtn.textContent = t.keepFree;
      nextBtn.onclick = () => startRound();
    } else if (state.mode === "rogue") {
      retryBtn.classList.remove("hidden");
      retryBtn.textContent = state.lang === "zh_CN" ? "🏆 查看证书" : "🏆 Certificate";
      retryBtn.onclick = () => openCertificateModal();
      nextBtn.textContent = state.lang === "zh_CN" ? "☢️ 继续赌局下一轮 →" : "☢️ Next Gamble Round →";
      nextBtn.onclick = () => {
        state.rogue.round++;
        const nextIdx = Math.min(RECIPES.length - 1, Math.floor(Math.random() * (RECIPES.length - 3)) + 3);
        state.levelIdx = state.rogue.round % 4 === 0 ? (Math.random() < 0.5 ? RECIPES.length - 2 : RECIPES.length - 1) : nextIdx;
        $("result-modal").classList.add("hidden");
        if ((state.rogue.round - 1) % 2 === 0) {
          openBuffDraftModal(() => startRound());
        } else {
          startRound();
        }
      };
    } else if (state.mode === "daily") {
      const doneAll = state.daily.step >= state.daily.levels.length - 1;
      retryBtn.classList.add("hidden");
      nextBtn.textContent = doneAll
        ? (state.lang === "zh_CN" ? "🏆 领取今日实验证书！" : "🏆 Claim Daily Certificate!")
        : (state.lang === "zh_CN" ? `📅 下一题 (${state.daily.step + 2}/5) →` : `📅 Next (${state.daily.step + 2}/5) →`);
      nextBtn.onclick = () => {
        if (doneAll) {
          $("result-modal").classList.add("hidden");
          openCertificateModal();
        } else {
          state.daily.step++;
          state.levelIdx = state.daily.levels[state.daily.step];
          startRound();
        }
      };
    } else {
      retryBtn.classList.remove("hidden");
      retryBtn.textContent = t.retry;
      retryBtn.onclick = () => startRound();
      nextBtn.textContent = t.nextOrder;
      nextBtn.onclick = () => {
        state.levelIdx = (state.levelIdx + 1) % RECIPES.length;
        store.set("elab_lv", state.levelIdx);
        startRound();
      };
    }
    $("result-modal").classList.remove("hidden");
  }

  function showFailModal(info) {
    state.phase = "modal";
    const t = I18N[state.lang];
    const badge = $("res-badge");
    badge.className = info.type === "boom" ? "result-badge fail-boom" : "result-badge fail-toxic";
    badge.textContent = info.mushroom ? t.nukeBadge : info.type === "boom" ? t.boomBadge : t.toxicBadge;

    $("res-showcase").classList.add("hidden");
    const hIcon = $("res-hazard-icon");
    hIcon.classList.remove("hidden");
    hIcon.textContent = info.icon;
    hIcon.style.background = info.type === "boom" ? "var(--danger-soft)" : "#dcfce7";

    $("res-title").textContent = info.title;
    $("res-formula").textContent = formatFormulaObj(state.have);
    $("res-stars").textContent = "";

    const rec = currentRecipe();
    const near = isMissionMode()
      ? `\n\n💡 ${t.nearMiss.replace("{name}", rec.name[state.lang])}`
      : "";
    $("res-trivia").textContent = info.reason + near;

    $("btn-res-retry").classList.add("hidden");
    const nextBtn = $("btn-res-next");
    if (state.mode === "rogue" && state.rogue.shields <= 0) {
      $("btn-res-retry").classList.remove("hidden");
      $("btn-res-retry").textContent = state.lang === "zh_CN" ? "🎬 看广告复活 +1护盾" : "🎬 Watch Ad: +1 Shield";
      $("btn-res-retry").onclick = async () => {
        const ok = await window.LabPlatform?.showRewardedAd(
          "rogue_revive",
          state.lang === "zh_CN" ? "防爆护盾紧急修复 (+1 🛡️ 继续连胜)" : "Emergency Shield Restore (+1 🛡️)",
          state.lang,
        );
        if (ok) {
          state.rogue.shields = 1;
          $("result-modal").classList.add("hidden");
          updateRogueHud();
          startRound();
        }
      };
      nextBtn.textContent = state.lang === "zh_CN" ? "☢️ 重开疯狂赌局" : "☢️ New Gamble Run";
      nextBtn.onclick = () => {
        state.rogue = { shields: 3, maxShields: 3, round: 1, buffs: [] };
        state.levelIdx = Math.floor(Math.random() * 20) + 2;
        startRound();
      };
    } else {
      nextBtn.textContent = state.mode === "free" ? t.keepFree : t.retry;
      nextBtn.onclick = () => startRound();
    }
    $("result-modal").classList.remove("hidden");
  }

  function openCodex(initialChapter = null) {
    if (initialChapter !== null) state.codexChapter = initialChapter;

    const tabs = $("chapter-tabs");
    tabs.replaceChildren();
    for (const ch of CHAPTERS) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `ch-tab ${state.codexChapter === ch.id ? "active" : ""}`.trim();
      b.textContent = state.lang === "zh_CN" ? ch.zh : ch.en;
      b.onclick = () => openCodex(ch.id);
      tabs.append(b);
    }

    const grid = $("codex-grid");
    grid.replaceChildren();
    const t = I18N[state.lang];

    RECIPES.forEach((r, idx) => {
      if (state.codexChapter !== 0 && r.chapter !== state.codexChapter) return;
      const ok = !!state.unlocked[r.id];
      const card = document.createElement("div");
      card.className = "codex-item";
      const thumb = document.createElement("div");
      thumb.className = "codex-thumb";
      if (ok) {
        const im = document.createElement("img");
        im.loading = "lazy";
        im.src = r.img;
        im.alt = r.name[state.lang];
        thumb.append(im);
      } else {
        thumb.textContent = `Lv.${idx + 1}`;
        thumb.style.fontWeight = "900";
        thumb.style.fontSize = "20px";
      }
      const meta = document.createElement("div");
      meta.className = "codex-meta";
      const h4 = document.createElement("h4");
      h4.textContent = `Lv.${idx + 1} · ${r.name[state.lang]}`;
      const p = document.createElement("p");
      p.textContent = `${formatFormulaObj(r.formula)}${ok ? " ✓" : ` · ${t.locked}`}`;
      meta.append(h4, p);
      card.append(thumb, meta);
      card.onclick = () => {
        if (ok) {
          $("codex-modal").classList.add("hidden");
          showWinModal(r, "", 0, true);
        } else {
          state.mode = "order";
          ["order", "free", "rogue", "daily"].forEach((m) => {
            const b = $(`mode-${m}`);
            if (b) b.classList.toggle("active", m === "order");
          });
          state.levelIdx = idx;
          store.set("elab_lv", state.levelIdx);
          $("codex-modal").classList.add("hidden");
          startRound();
        }
      };
      grid.append(card);
    });

    // Hidden Easter Eggs grid (15 secret recipes!)
    const eggsGrid = $("eggs-grid");
    if (eggsGrid && window.LabExpansion) {
      const foundCnt = Object.keys(state.eggsFound || {}).length;
      const isZh = state.lang === "zh_CN";
      $("t-eggs-head").textContent = isZh
        ? `🎁 自由台隐藏脑洞彩蛋 (${foundCnt}/${window.LabExpansion.HIDDEN_RECIPES.length})`
        : `🎁 Free Lab Hidden Easter Eggs (${foundCnt}/${window.LabExpansion.HIDDEN_RECIPES.length})`;
      eggsGrid.replaceChildren();
      for (const egg of window.LabExpansion.HIDDEN_RECIPES) {
        const found = !!state.eggsFound[egg.id];
        const card = document.createElement("div");
        card.className = `egg-chip ${found ? "found" : ""}`.trim();
        const [name, desc] = isZh ? egg.zh : egg.en;
        const appHint = egg.apparatus === "heat" ? "🔥" : egg.apparatus === "cool" ? "❄️" : egg.apparatus === "arc" ? "⚡" : "";
        card.innerHTML = found
          ? `<b>${egg.icon} ${name}</b><span style="color:var(--ink-muted)">${formatFormulaObj(egg.formula)} ${appHint}</span>`
          : `<b>❔ ??? ${appHint}</b><span style="color:var(--ink-muted)">${isZh ? "自由台探索解锁" : "Discover in Free Lab"}</span>`;
        if (found) card.title = desc;
        eggsGrid.append(card);
      }
    }

    // Unlockable Flask Container Skins (5 skins!)
    const skinsGrid = $("skins-grid");
    if (skinsGrid && window.LabExpansion) {
      const isZh = state.lang === "zh_CN";
      skinsGrid.replaceChildren();
      for (const sk of window.LabExpansion.FLASK_SKINS) {
        const unlocked = sk.check(state);
        const selected = state.activeSkin === sk.id;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `skin-chip ${unlocked ? "" : "locked"} ${selected ? "selected" : ""}`.trim();
        const [name, cond] = isZh ? sk.zh : sk.en;
        btn.innerHTML = `<b>${sk.icon} ${name}${selected ? " ✓" : ""}</b><span style="color:var(--ink-muted)">${unlocked ? (isZh ? "点击装备" : "Tap to equip") : cond}</span>`;
        if (unlocked) {
          btn.onclick = () => {
            state.activeSkin = sk.id;
            store.set("elab_skin", sk.id);
            playTone(740, 0.1, "triangle", 0.11, 980);
            openCodex(state.codexChapter);
          };
        }
        skinsGrid.append(btn);
      }
    }

    const hGrid = $("hazard-grid");
    hGrid.replaceChildren();
    for (const [k, hz] of Object.entries(HAZARDS)) {
      const seen = !!state.hazardsSeen[k];
      const d = document.createElement("div");
      d.className = "hz-chip";
      const title = state.lang === "zh_CN" ? hz.zh[0] : hz.en[0];
      const desc = state.lang === "zh_CN" ? hz.zh[1] : hz.en[1];
      const bEl = document.createElement("b");
      bEl.textContent = `${seen ? hz.icon : "❔"} ${seen ? title : "???"}`;
      const spanEl = document.createElement("span");
      spanEl.style.color = "var(--ink-muted)";
      spanEl.textContent = seen ? desc : (state.lang === "zh_CN" ? "过量或错误配比时触发记录" : "Triggered on lab overdose/mismatch");
      d.append(bEl, spanEl);
      hGrid.append(d);
    }
    $("codex-modal").classList.remove("hidden");
  }

  // ---------- Pointer Interaction ----------
  function canvasPos(e) {
    const rect = cv.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  cv.addEventListener("pointerdown", (e) => {
    getAC();
    const p = canvasPos(e);

    if (state.phase === "verifying" && Math.hypot(p.x - flask.x, p.y - flask.y) < flask.r + 30) {
      completeSynthesis(currentRecipe());
      return;
    }
    if (state.phase !== "play" || !isMissionMode()) return;

    let hit = null;
    let bestD = Infinity;
    for (const o of orbs) {
      const d = Math.hypot(p.x - o.x, p.y - o.y);
      if (d <= o.r + 12 && d < bestD) {
        bestD = d;
        hit = o;
      }
    }
    if (hit) {
      drag = {
        orb: hit,
        lastX: p.x,
        lastY: p.y,
        vx: 0,
        vy: 0,
        lastT: performance.now(),
        moved: 0,
      };
      hit.vx = 0;
      hit.vy = 0;
      hit.launched = false;
      playTone(620, 0.05, "sine", 0.07);
      try {
        cv.setPointerCapture(e.pointerId);
      } catch {}
    }
  });

  cv.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const p = canvasPos(e);
    const now = performance.now();
    const dt = Math.max(0.008, (now - drag.lastT) / 1000);
    drag.vx = (p.x - drag.lastX) / dt;
    drag.vy = (p.y - drag.lastY) / dt;
    drag.moved += Math.hypot(p.x - drag.lastX, p.y - drag.lastY);
    drag.lastX = p.x;
    drag.lastY = p.y;
    drag.lastT = now;
    drag.orb.x = Math.max(drag.orb.r, Math.min(W - drag.orb.r, p.x));
    drag.orb.y = Math.max(drag.orb.r, Math.min(H - drag.orb.r, p.y));
  });

  function releaseDrag() {
    if (!drag) return;
    const o = drag.orb;
    const dMouth = Math.hypot(o.x - flask.x, o.y - flask.mouthY);
    const dBody = Math.hypot(o.x - flask.x, o.y - flask.y);

    if (dMouth < flask.catchR || dBody < flask.r * 0.88) {
      orbs = orbs.filter((item) => item !== o);
      pourElement(o.sym, o.mult, o.x, o.y, false);
    } else if (drag.moved < 12) {
      const dx = flask.x - o.x;
      const dy = flask.mouthY - o.y;
      const L = Math.max(1, Math.hypot(dx, dy));
      o.vx = (dx / L) * 540;
      o.vy = (dy / L) * 540;
      o.launched = true;
      playTone(460, 0.07, "triangle", 0.09, 680);
    } else {
      const sp = Math.hypot(drag.vx, drag.vy);
      const cap = Math.min(660, sp);
      if (sp > 40) {
        o.vx = (drag.vx / sp) * cap;
        o.vy = (drag.vy / sp) * cap;
        if (o.vy < -140) o.launched = true;
      } else {
        o.vx = rand(-40, 40);
        o.vy = 60;
      }
    }
    drag = null;
  }

  cv.addEventListener("pointerup", releaseDrag);
  cv.addEventListener("pointercancel", () => {
    drag = null;
  });

  function setModeUI(mode) {
    state.mode = mode;
    ["order", "free", "rogue", "daily"].forEach((m) => {
      $("mode-" + m)?.classList.toggle("active", m === mode);
    });
  }

  // ---------- Controls Binding ----------
  $("mode-order").onclick = () => {
    if (state.mode === "order") return;
    setModeUI("order");
    startRound();
  };

  $("mode-free").onclick = () => {
    if (state.mode === "free") return;
    setModeUI("free");
    startRound();
  };

  $("mode-rogue").onclick = () => {
    setModeUI("rogue");
    state.rogue = { shields: 3, maxShields: 3, round: 1, buffs: [] };
    window.LabPlatform?.track("rogue_start");
    if (state.errorRate < 25) {
      state.errorRate = 30;
      store.set("elab_risk", 30);
    }
    state.levelIdx = Math.floor(Math.random() * 18) + 2;
    startRound();
  };

  $("mode-daily").onclick = () => {
    if (!window.LabExpansion) return;
    setModeUI("daily");
    const daily = window.LabExpansion.getDailyChallenge(null, RECIPES.length);
    state.daily = { step: 0, dateStr: daily.dateStr, levels: daily.levels };
    if (state.errorRate < daily.minRisk) {
      state.errorRate = daily.minRisk;
      store.set("elab_risk", state.errorRate);
    }
    state.levelIdx = daily.levels[0];
    startRound();
  };

  $("btn-showcase").onclick = () => openShowcaseModal();
  $("btn-close-showcase").onclick = () => $("showcase-modal").classList.add("hidden");
  $("btn-ad-funds").onclick = async () => {
    const isZh = state.lang === "zh_CN";
    const ok = await window.LabPlatform?.showRewardedAd("showcase_grant", isZh ? "领取科研赞助经费 +300★" : "Claim Lab Research Grant +300★", state.lang);
    if (ok) {
      state.score += 300;
      state.shownScore = state.score;
      store.set("elab_score", state.score);
      playTone(880, 0.14, "triangle", 0.12, 1174);
      vibrate([15, 25, 20]);
      updateBlueprintUI();
      openShowcaseModal();
    }
  };
  $("btn-cert").onclick = () => openCertificateModal();
  $("btn-close-cert").onclick = () => $("cert-modal").classList.add("hidden");
  $("btn-copy-code").onclick = async () => {
    if (!window.LabExpansion) return;
    const code = window.LabExpansion.buildChallengeCode(state, state.lang);
    try {
      await navigator.clipboard.writeText(code);
      $("btn-copy-code").textContent = state.lang === "zh_CN" ? "✅ 已复制战绩挑战码！" : "✅ Copied!";
    } catch {
      $("btn-copy-code").textContent = state.lang === "zh_CN" ? "📋 已生成挑战码" : "📋 Ready";
    }
    setTimeout(() => {
      if ($("btn-copy-code")) $("btn-copy-code").textContent = state.lang === "zh_CN" ? "📋 复制挑战码" : "📋 Copy Code";
    }, 1800);
  };

  $("btn-clean-lab").onclick = () => {
    state.labScar = null;
    updateLabScarUI();
    playTone(620, 0.12, "sine", 0.1, 960);
    addPopText(state.lang === "zh_CN" ? "✨ 实验室已翻新！" : "✨ Lab Restored!", flask.x, flask.y - 30, "#10b981", 20);
  };

  ["heat", "cool", "arc"].forEach((kind) => {
    $("app-" + kind).onclick = () => {
      state.apparatus = state.apparatus === kind ? null : kind;
      if (state.apparatus === "cool") state.usedCoolThisRound = true;
      updateApparatusUI();
      vibrate(14);
      if (state.apparatus) {
        playApparatusSound(kind);
        const origin = flaskScreenOrigin();
        window.GlobalLabVFX?.trigger(kind === "heat" ? "fire" : kind === "cool" ? "ice" : "electric", origin.x, origin.y);
        const labels = {
          heat: state.lang === "zh_CN" ? "🔥 本生灯点火！" : "🔥 Burner ON!",
          cool: state.lang === "zh_CN" ? "❄️ 液氮急冷 (-12%失误)" : "❄️ Cryo ON (-12% Risk)",
          arc: state.lang === "zh_CN" ? "⚡ 高压电弧启动！" : "⚡ High-Voltage Arc!",
        };
        popTexts = popTexts.filter((p) => !p.appToast);
        popTexts.push({
          txt: labels[kind],
          x: flask.x,
          y: flask.mouthY - 22,
          color: kind === "heat" ? "#ea580c" : kind === "cool" ? "#0284c7" : "#7c3aed",
          size: 18,
          t: 0,
          life: 1.05,
          appToast: true,
        });
      }
      updateRiskButton();
      updateClientOrderUI();
    };
  });

  $("btn-drain").onclick = () => {
    if (state.phase === "disaster") return;
    playTone(280, 0.12, "sine", 0.1, 160);
    vibrate(12);
    startRound(true);
  };

  $("btn-synth-now").onclick = () => {
    if (state.phase === "verifying") completeSynthesis(state.pendingRecipe || currentRecipe());
  };

  function performEmergencyRescue() {
    if (state.phase !== "rescue" || !state.pendingRecipe) return;
    $("btn-rescue").classList.add("hidden");
    const elapsedMs = Math.max(80, Math.round(performance.now() - (state.rescueStartMs || performance.now())));
    if (elapsedMs < (state.fastestRescueMs || 9999)) {
      state.fastestRescueMs = elapsedMs;
      store.set("elab_fast_rescue", elapsedMs);
    }
    const bonus = hasBuff("cryo_valve") ? 450 : 150;
    state.score += bonus;
    addPopText(`${I18N[state.lang].rescuedHit.replace("+150", "+" + bonus)} (${(elapsedMs / 1000).toFixed(2)}s)`, flask.x, flask.mouthY - 24, "#0284c7", 23);
    playApparatusSound("cool");
    playTone(880, 0.14, "triangle", 0.14, 1174, 0.08);
    vibrate([15, 25, 20]);
    const origin = flaskScreenOrigin();
    window.GlobalLabVFX?.trigger("ice", origin.x, origin.y);
    completeSynthesis(state.pendingRecipe);
  }

  $("btn-rescue").onclick = performEmergencyRescue;

  function renderRiskModal() {
    const isZh = state.lang === "zh_CN";
    $("risk-slider").value = String(state.errorRate);
    $("risk-val-label").textContent = isZh
      ? `当前失误概率：${state.errorRate}%`
      : `Mishap Probability: ${state.errorRate}%`;
    $("risk-mult-label").textContent = isZh
      ? `得分倍率 ×${riskMultiplier()}`
      : `Score Multiplier ×${riskMultiplier()}`;

    const presets = [
      { v: 0,  zh: ["🛡️ 0% 稳妥教学", "零手抖失误 · ×1.0 分"], en: ["🛡️ 0% Safe Lab", "Zero mishaps · ×1.0"] },
      { v: 15, zh: ["🧪 15% 常规手抖", "偶发临界抢救 · ×1.4 分"], en: ["🧪 15% Standard", "Occasional spikes · ×1.4"] },
      { v: 30, zh: ["⚡ 30% 刺激博弈", "频繁手滑与抢救 · ×2.0 分"], en: ["⚡ 30% High Stakes", "Frequent thrills · ×2.0"] },
      { v: 50, zh: ["☢️ 50% 极限赌命", "步步惊心随时炸 · ×2.8 分"], en: ["☢️ 50% Chaos Mode", "Constant peril · ×2.8"] },
    ];
    const box = $("risk-presets");
    box.replaceChildren();
    for (const p of presets) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `risk-preset ${state.errorRate === p.v ? "active" : ""}`.trim();
      const [t1, t2] = isZh ? p.zh : p.en;
      b.innerHTML = `<b>${t1}</b><span>${t2}</span>`;
      b.onclick = () => {
        state.errorRate = p.v;
        store.set("elab_risk", state.errorRate);
        updateRiskButton();
        renderRiskModal();
      };
      box.append(b);
    }
  }

  $("btn-risk").onclick = () => {
    renderRiskModal();
    $("risk-modal").classList.remove("hidden");
  };
  $("risk-slider").oninput = (e) => {
    state.errorRate = Number(e.target.value);
    store.set("elab_risk", state.errorRate);
    updateRiskButton();
    renderRiskModal();
  };
  $("btn-close-risk").onclick = () => $("risk-modal").classList.add("hidden");

  $("btn-free-react").onclick = () => {
    if (state.phase !== "play") return;
    if (totalHave() === 0) {
      addPopText(I18N[state.lang].emptyToast, flask.x, flask.y, "#c86428", 16);
      playTone(220, 0.1, "triangle", 0.09);
      return;
    }
    // 0. Check Tier-2 Chain Crafting Recipes first (Intermediate Material + Elements + Apparatus)!
    const chainHit = window.LabExpansion?.matchChainRecipe(state.activeChainMat, state.have, state.apparatus);
    if (chainHit) {
      state.chainsFound[chainHit.id] = true;
      store.set("elab_chains", state.chainsFound);
      state.score += chainHit.bonus;
      store.set("elab_score", state.score);
      state.activeChainMat = null;
      state.labScar = null;
      updateLabScarUI();
      vibrate([25, 35, 45]);
      window.LabPlatform?.track("chain_craft", { id: chainHit.id });
      const origin = flaskScreenOrigin();
      window.GlobalLabVFX?.trigger("celebrate", origin.x, origin.y);
      [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => playTone(f, 0.22, "triangle", 0.13, 0, i * 0.055));
      const isZh = state.lang === "zh_CN";
      const [cName, cDesc] = isZh ? chainHit.zh : chainHit.en;
      state.phase = "modal";
      const badge = $("res-badge");
      badge.className = "result-badge win";
      badge.textContent = isZh ? `🧬 二阶链式合成突破！ +${chainHit.bonus}★` : `🧬 Tier-2 Chain Synthesis! +${chainHit.bonus}★`;
      $("res-showcase").classList.add("hidden");
      const hIcon = $("res-hazard-icon");
      hIcon.classList.remove("hidden");
      hIcon.textContent = chainHit.icon;
      hIcon.style.background = "#ede9fe";
      $("res-title").textContent = cName;
      $("res-formula").textContent = formatFormulaObj(chainHit.formula);
      $("res-stars").textContent = "⭐⭐⭐";
      $("res-trivia").textContent = cDesc;
      $("btn-res-retry").classList.add("hidden");
      $("btn-res-next").textContent = I18N[state.lang].keepFree;
      $("btn-res-next").onclick = () => startRound();
      $("result-modal").classList.remove("hidden");
      applyTexts();
      return;
    }

    // 1. Check 15 Hidden Easter Egg Recipes first!
    const egg = window.LabExpansion?.matchHiddenRecipe(state.have, state.apparatus);
    if (egg) {
      state.eggsFound[egg.id] = true;
      store.set("elab_eggs", state.eggsFound);
      window.LabPlatform?.track("egg_found", { id: egg.id });
      const eggGain = 350 + (hasDecor("slime_jar") ? 150 : 0);
      state.score += eggGain;
      store.set("elab_score", state.score);
      state.labScar = null;
      updateLabScarUI();
      vibrate([20, 30, 30]);
      const origin = flaskScreenOrigin();
      window.GlobalLabVFX?.trigger("celebrate", origin.x, origin.y);
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => playTone(f, 0.2, "triangle", 0.13, 0, i * 0.06));
      const isZh = state.lang === "zh_CN";
      const [eName, eDesc] = isZh ? egg.zh : egg.en;
      state.phase = "modal";
      const badge = $("res-badge");
      badge.className = "result-badge win";
      badge.textContent = isZh ? `🎁 发现隐藏脑洞彩蛋！ +${eggGain}` : `🎁 Hidden Easter Egg Found! +${eggGain}`;
      $("res-showcase").classList.add("hidden");
      const hIcon = $("res-hazard-icon");
      hIcon.classList.remove("hidden");
      hIcon.textContent = egg.icon;
      hIcon.style.background = "#fef9c3";
      $("res-title").textContent = eName;
      $("res-formula").textContent = formatFormulaObj(egg.formula);
      $("res-stars").textContent = "⭐⭐⭐";
      $("res-trivia").textContent = eDesc;
      $("btn-res-retry").classList.add("hidden");
      $("btn-res-next").textContent = I18N[state.lang].keepFree;
      $("btn-res-next").onclick = () => startRound();
      $("result-modal").classList.remove("hidden");
      applyTexts();
      return;
    }

    // 2. Check Dark-Matter Slime quirky disaster (6+ distinct elements mixed!)
    const distinctCnt = Object.keys(state.have).filter((k) => state.have[k] > 0).length;
    if (distinctCnt >= 6) {
      const isZh = state.lang === "zh_CN";
      triggerDisaster({
        key: "slime_monster",
        type: "toxic",
        mushroom: false,
        icon: "👾",
        title: isZh ? "暗物质史莱姆吞噬了烧瓶！" : "Dark-Matter Slime Ate the Flask!",
        reason: isZh
          ? "你一口气乱混了 6 种以上元素，烧瓶里爬出一只发光紫色史莱姆，打了个饱嗝把整套玻璃器皿都吃掉了！"
          : "Mixing 6+ elements spawned a sentient purple slime that burped and ate your entire beaker!",
      });
      return;
    }

    const matched = findMatchingRecipe(state.have);
    if (matched) {
      beginIgnition(matched);
    } else {
      const last = state.history[state.history.length - 1] || Object.keys(state.have)[0];
      triggerDisaster(diagnoseHazard(state.have, null, last));
    }
  };

  $("btn-codex").onclick = () => openCodex(0);
  $("lv-indicator").onclick = () => openCodex(currentRecipe().chapter);
  $("btn-close-codex").onclick = () => $("codex-modal").classList.add("hidden");
  $("btn-sound").onclick = () => {
    state.sound = !state.sound;
    store.set("elab_sound", state.sound);
    $("btn-sound").textContent = state.sound ? "🔊" : "🔇";
  };

  $("lang-select").onchange = (e) => {
    state.lang = e.target.value;
    try {
      localStorage.setItem("portal_lang", state.lang);
    } catch {}
    const u = new URL(location.href);
    u.searchParams.set("lang", state.lang);
    try {
      history.replaceState(null, "", u);
    } catch {}
    applyTexts();
  };

  $("prev-lv").onclick = () => {
    state.endlessRound = 0;
    state.levelIdx = (state.levelIdx - 1 + RECIPES.length) % RECIPES.length;
    store.set("elab_lv", state.levelIdx);
    startRound();
  };

  $("next-lv").onclick = () => {
    state.endlessRound = 0;
    state.levelIdx = (state.levelIdx + 1) % RECIPES.length;
    store.set("elab_lv", state.levelIdx);
    startRound();
  };

  window.addEventListener("keydown", (e) => {
    if ((e.key === " " || e.key === "Enter") && !$("result-modal").classList.contains("hidden")) {
      e.preventDefault();
      $("btn-res-next").click();
    } else if ((e.key === " " || e.key === "Enter") && state.phase === "rescue") {
      e.preventDefault();
      performEmergencyRescue();
    } else if ((e.key === " " || e.key === "Enter") && state.phase === "verifying") {
      e.preventDefault();
      completeSynthesis(state.pendingRecipe || currentRecipe());
    }
  });

  // ---------- Physics Update ----------
  function update(dt) {
    if (shake > 0) shake = Math.max(0, shake - dt * 42);
    if (flashAlpha > 0) flashAlpha = Math.max(0, flashAlpha - dt * 1.15);

    state.pulseClock += dt;
    flask.wavePhase += dt * 5.2;
    flask.waveAmp = Math.max(1.6, flask.waveAmp * Math.pow(0.18, dt));

    if (state.phase === "play" && state.clientOrder?.id === "speed_run") {
      if (state.pulseClock - state.lastOrderTick >= 0.25) {
        state.lastOrderTick = state.pulseClock;
        updateClientOrderUI();
      }
    }

    if (state.shownScore !== state.score) {
      const diff = state.score - state.shownScore;
      state.shownScore += Math.sign(diff) * Math.max(1, Math.ceil(Math.abs(diff) * Math.min(1, dt * 12)));
      $("score-text").textContent = `★ ${state.shownScore}`;
    }

    if (state.phase === "rescue") {
      state.rescueTimer -= dt;
      flask.waveAmp = 14;
      shake = Math.max(shake, 4.5);
      if (state.rescueTimer <= 0) {
        const rec = state.pendingRecipe || currentRecipe();
        const last = state.history[state.history.length - 1] || Object.keys(state.have)[0];
        const prefixZh = `🚨 临界失控未及时冷却（当前失误率 ${state.errorRate}%）！`;
        const prefixEn = `🚨 Failed to cool critical spike in time (${state.errorRate}% risk)! `;
        triggerDisaster(diagnoseHazard(state.have, rec ? rec.formula : null, last, prefixZh, prefixEn, rec));
      }
    }

    if (state.phase === "verifying") {
      state.verifyTimer += dt;
      flask.waveAmp = 8;
      if (Math.random() < 0.45) {
        bubbles.push({
          x: rand(-flask.r * 0.55, flask.r * 0.55),
          y: rand(8, flask.r * 0.6),
          r: rand(3, 6.5),
          vy: rand(45, 85),
          color: "#bbf7d0",
        });
      }
      if (state.verifyTimer >= 0.8) {
        completeSynthesis(state.pendingRecipe || currentRecipe());
      }
    }

    if (state.phase === "disaster") {
      state.disasterTimer += dt;
      if (mushroomCloud) mushroomCloud.t += dt;
      const delay = mushroomCloud ? 1.85 : 1.15;
      if (state.disasterTimer >= delay && $("result-modal").classList.contains("hidden")) {
        showFailModal(state.disasterInfo);
      }
    }

    const bounds = getPoolBounds();
    const rec = currentRecipe();
    const ch = isMissionMode() && rec ? rec.chapter : 1;
    const pulseBoost = ch >= 4 ? 1 + 0.45 * Math.max(0, Math.sin(state.pulseClock * 2.8)) : 1;
    const suctionRange = flask.catchR * (1.6 * pulseBoost);
    const toConsume = [];

    for (const o of orbs) {
      o.scale = Math.min(1, o.scale + dt * 5.5);
      o.pulse += dt * 3.2;
      if (drag && drag.orb === o) continue;

      const dxM = flask.x - o.x;
      const dyM = flask.mouthY - o.y;
      const dM = Math.hypot(dxM, dyM);
      if (dM < suctionRange && (state.phase === "play" || state.phase === "verifying")) {
        const pull = (1 - dM / suctionRange) * 430 * pulseBoost;
        o.vx += (dxM / Math.max(1, dM)) * pull * dt;
        o.vy += (dyM / Math.max(1, dM)) * pull * dt;
      }

      if (dM < flask.catchR * 0.82 && (state.phase === "play" || state.phase === "verifying")) {
        toConsume.push(o);
        continue;
      }

      // Chapter 3+ counter-flow horizontal currents in the supply pool
      if (ch >= 3 && !o.launched && o.y > bounds.top) {
        const midY = (bounds.top + bounds.bottom) * 0.5;
        const dir = o.y < midY ? 1 : -1;
        o.vx += dir * 48 * dt;
      }

      if (o.y < bounds.top + o.r && !o.launched) {
        o.vy += 260 * dt;
      }
      if (o.launched) {
        o.vy += 210 * dt;
        if (o.y > bounds.top + o.r && o.vy > 0) o.launched = false;
      }

      o.x += o.vx * dt;
      o.y += o.vy * dt;

      const cruise = levelSpeed(state.levelIdx) * (1 + state.endlessRound * 0.06);
      const sp = Math.hypot(o.vx, o.vy);
      if (!o.launched && sp > cruise * 1.4) {
        o.vx *= Math.pow(0.25, dt);
        o.vy *= Math.pow(0.25, dt);
      } else if (!o.launched && sp < cruise * 0.55 && sp > 0.1) {
        o.vx *= 1 + dt;
        o.vy *= 1 + dt;
      }

      if (o.x < bounds.left + o.r) {
        o.x = bounds.left + o.r;
        o.vx = Math.abs(o.vx);
      } else if (o.x > bounds.right - o.r) {
        o.x = bounds.right - o.r;
        o.vx = -Math.abs(o.vx);
      }
      if (!o.launched && o.y < bounds.top + o.r) {
        o.y = bounds.top + o.r;
        o.vy = Math.abs(o.vy);
      } else if (o.y < o.r + 6) {
        o.y = o.r + 6;
        o.vy = Math.abs(o.vy) * 0.7;
        o.launched = false;
      }
      if (o.y > bounds.bottom - o.r) {
        o.y = bounds.bottom - o.r;
        o.vy = -Math.abs(o.vy);
      }
    }

    for (let i = 0; i < orbs.length; i++) {
      for (let j = i + 1; j < orbs.length; j++) {
        const a = orbs[i];
        const b = orbs[j];
        if ((drag && drag.orb === a) || (drag && drag.orb === b)) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        const minD = a.r + b.r + 3;
        if (d > 0 && d < minD) {
          const nx = dx / d;
          const ny = dy / d;
          const overlap = (minD - d) * 0.5;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;
          const dvx = a.vx - b.vx;
          const dvy = a.vy - b.vy;
          const rel = dvx * nx + dvy * ny;
          if (rel > 0) {
            a.vx -= rel * nx * 0.92;
            a.vy -= rel * ny * 0.92;
            b.vx += rel * nx * 0.92;
            b.vy += rel * ny * 0.92;
            if (a.launched || b.launched) {
              b.launched = true;
              playTone(520, 0.04, "sine", 0.05);
            }
          }
        }
      }
    }

    for (const o of toConsume) {
      orbs = orbs.filter((item) => item !== o);
      pourElement(o.sym, o.mult, o.x, o.y, true);
    }

    for (const b of bubbles) b.y -= b.vy * dt;
    bubbles = bubbles.filter((b) => b.y > -flask.r * 0.65);

    for (const p of particles) {
      p.vy += (p.gravity || 500) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    }
    particles = particles.filter((p) => p.life > 0);

    for (const s of smokeClouds) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.r += 26 * dt;
      s.life -= dt;
    }
    smokeClouds = smokeClouds.filter((s) => s.life > 0);

    for (const t of popTexts) {
      t.t += dt;
      t.y -= 34 * dt;
    }
    popTexts = popTexts.filter((t) => t.t < t.life);
  }

  // ---------- Canvas Rendering ----------
  function blendedLiquidColor() {
    const entries = Object.entries(state.have).filter(([, c]) => c > 0);
    if (!entries.length) return { fill: "rgba(186, 230, 253, 0.35)", rim: "#93c5fd" };
    let r = 0, g = 0, b = 0, tot = 0;
    for (const [sym, c] of entries) {
      const rgb = ELEMENTS[sym].rgb;
      r += rgb[0] * c;
      g += rgb[1] * c;
      b += rgb[2] * c;
      tot += c;
    }
    r = Math.round(r / tot);
    g = Math.round(g / tot);
    b = Math.round(b / tot);
    return {
      fill: `rgba(${r}, ${g}, ${b}, 0.82)`,
      rim: `rgb(${Math.min(255, r + 35)}, ${Math.min(255, g + 35)}, ${Math.min(255, b + 35)})`,
    };
  }

  function drawFlask() {
    const x = flask.x;
    const y = flask.y;
    const R = flask.r;
    const neckW = R * 0.44;
    const neckTop = flask.mouthY;

    ctx.save();
    ctx.fillStyle = "rgba(31, 41, 55, 0.09)";
    ctx.beginPath();
    ctx.ellipse(x, y + R + 16, R * 0.88, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#b7791f";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - R * 0.68, y + R + 14);
    ctx.lineTo(x - R * 0.46, y + R * 0.72);
    ctx.moveTo(x + R * 0.68, y + R + 14);
    ctx.lineTo(x + R * 0.46, y + R * 0.72);
    ctx.stroke();

    ctx.strokeStyle = "#d69e2e";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(x, y + R * 0.75, R * 0.68, 7, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Active Apparatus live workbench visuals on the flask!
    if (state.apparatus === "heat") {
      const flick = Math.sin(state.pulseClock * 24) * 6;
      const fg = ctx.createRadialGradient(x, y + R + 6, 4, x, y + R - 10, R * 0.55);
      fg.addColorStop(0, "#ffffff");
      fg.addColorStop(0.35, "#fde047");
      fg.addColorStop(0.75, "#f97316");
      fg.addColorStop(1, "rgba(239,68,68,0)");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.ellipse(x, y + R + 4, R * 0.42 + flick * 0.3, 24 + flick, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (state.apparatus === "cool") {
      ctx.strokeStyle = "rgba(56, 189, 248, 0.72)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x, y, R + 16 + Math.sin(state.pulseClock * 5) * 3, 0, Math.PI * 2);
      ctx.stroke();
    } else if (state.apparatus === "arc") {
      ctx.strokeStyle = "#a855f7";
      ctx.lineWidth = 2.6;
      for (let a = 0; a < 3; a++) {
        const ang = state.pulseClock * 6 + a * 2.1;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(ang) * (R + 4), y + Math.sin(ang) * (R + 4));
        ctx.lineTo(x + Math.cos(ang + 0.3) * (R + 22), y + Math.sin(ang + 0.3) * (R + 22));
        ctx.lineTo(x + Math.cos(ang + 0.65) * (R + 8), y + Math.sin(ang + 0.65) * (R + 8));
        ctx.stroke();
      }
    }

    // Active Flask Skin visual accents (Fusion Reactor rings / Golden Cauldron / Battle Band-Aid)
    if (state.activeSkin === "reactor") {
      ctx.strokeStyle = "rgba(124, 58, 237, 0.75)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(x, y, R + 18, R * 0.38, state.pulseClock * 1.4, 0, Math.PI * 2);
      ctx.stroke();
    } else if (state.activeSkin === "alchemy") {
      ctx.strokeStyle = "#d97706";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(x - R - 4, y, 12, Math.PI * 0.5, Math.PI * 1.5);
      ctx.arc(x + R + 4, y, 12, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
    } else if (state.activeSkin === "bandaid" || state.labScar === "scorch") {
      ctx.save();
      ctx.translate(x + R * 0.45, y - R * 0.35);
      ctx.rotate(0.5);
      ctx.fillStyle = "#fde68a";
      ctx.strokeStyle = "#d97706";
      ctx.lineWidth = 1.5;
      ctx.fillRect(-16, -6, 32, 12);
      ctx.strokeRect(-16, -6, 32, 12);
      ctx.restore();
    }

    // Chapter 4+ pulsing magnetic suction aura around mouth
    const rec = currentRecipe();
    if (isMissionMode() && rec && rec.chapter >= 4 && state.phase === "play") {
      const wave = Math.max(0, Math.sin(state.pulseClock * 2.8));
      if (wave > 0.05) {
        ctx.beginPath();
        ctx.arc(x, neckTop, neckW + 14 + wave * 24, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(200, 100, 40, ${0.32 * (1 - wave * 0.5)})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    let progress = 0;
    if (isMissionMode()) {
      let needTot = 0, gotTot = 0;
      for (const [k, req] of Object.entries(rec.formula)) {
        needTot += req;
        gotTot += Math.min(req, state.have[k] || 0);
      }
      progress = needTot > 0 ? gotTot / needTot : 0;
    } else {
      progress = Math.min(1, totalHave() / 7);
    }

    ctx.beginPath();
    ctx.arc(x, y, R + 11, -Math.PI / 2, Math.PI * 1.5);
    ctx.strokeStyle = "rgba(31, 41, 55, 0.08)";
    ctx.lineWidth = 5;
    ctx.stroke();

    if (progress > 0) {
      ctx.beginPath();
      ctx.arc(x, y, R + 11, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
      ctx.strokeStyle = state.phase === "verifying" ? "#16a34a" : state.phase === "disaster" ? "#dc2626" : "#c86428";
      ctx.lineWidth = 5.5;
      ctx.lineCap = "round";
      ctx.stroke();
    }

    const dragNear = drag && (Math.hypot(drag.orb.x - x, drag.orb.y - neckTop) < flask.catchR || Math.hypot(drag.orb.x - x, drag.orb.y - y) < R * 0.88);
    if (dragNear || state.phase === "verifying") {
      ctx.beginPath();
      ctx.ellipse(x, neckTop, neckW + 12, 11, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(22, 163, 74, 0.18)";
      ctx.fill();
      ctx.strokeStyle = "#16a34a";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (state.phase === "disaster" && state.disasterInfo && state.disasterInfo.type === "boom") {
      ctx.strokeStyle = "rgba(100, 116, 139, 0.7)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x - R * 0.65, y + R * 0.45);
      ctx.lineTo(x - R * 0.35, y + R * 0.18);
      ctx.lineTo(x - R * 0.1, y + R * 0.52);
      ctx.lineTo(x + R * 0.22, y + R * 0.2);
      ctx.lineTo(x + R * 0.58, y + R * 0.48);
      ctx.arc(x, y, R, 0.45, Math.PI - 0.45);
      ctx.closePath();
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      return;
    }

    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, R - 3, 0, Math.PI * 2);
    ctx.clip();

    const gBg = ctx.createRadialGradient(x - R * 0.3, y - R * 0.3, 6, x, y, R);
    gBg.addColorStop(0, "rgba(255,255,255,0.92)");
    gBg.addColorStop(1, "rgba(226, 232, 240, 0.55)");
    ctx.fillStyle = gBg;
    ctx.fillRect(x - R, y - R, R * 2, R * 2);

    const count = totalHave();
    const fillRatio = count === 0 ? 0.12 : Math.min(0.88, 0.22 + progress * 0.58);
    const surfY = y + R - fillRatio * (R * 1.85);
    const liq = blendedLiquidColor();

    ctx.beginPath();
    ctx.moveTo(x - R - 10, y + R + 10);
    for (let sx = -R - 6; sx <= R + 6; sx += 6) {
      const wy = surfY + Math.sin(sx * 0.07 + flask.wavePhase) * flask.waveAmp;
      ctx.lineTo(x + sx, wy);
    }
    ctx.lineTo(x + R + 10, y + R + 10);
    ctx.closePath();
    ctx.fillStyle = liq.fill;
    ctx.fill();

    ctx.strokeStyle = liq.rim;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    for (const b of bubbles) {
      if (y + b.y > surfY + 3) {
        ctx.fillStyle = b.color;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.arc(x + b.x, y + b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    const syms = state.history.slice(-8);
    syms.forEach((sym, i) => {
      const el = ELEMENTS[sym];
      const ang = i * 1.65 + flask.wavePhase * 0.22;
      const rad = Math.min(R * 0.52, 12 + i * 4.5);
      const bx = x + Math.cos(ang) * rad * 0.85;
      const by = Math.max(surfY + 13, y + R * 0.38 + Math.sin(ang * 1.3) * 14);
      ctx.fillStyle = el.color;
      ctx.beginPath();
      ctx.arc(bx, by, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "800 9.5px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(el.sym, bx, by + 0.5);
    });

    ctx.restore();

    ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - neckW, neckTop);
    ctx.lineTo(x - neckW * 0.88, y - R * 0.84);
    ctx.arc(x, y, R, -Math.PI / 2 - 0.41, -Math.PI / 2 + 0.41, true);
    ctx.lineTo(x + neckW, neckTop);
    ctx.stroke();

    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    ctx.beginPath();
    ctx.ellipse(x, neckTop, neckW + 4, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.82)";
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(x, y, R - 10, Math.PI * 1.12, Math.PI * 1.4);
    ctx.stroke();

    const t = I18N[state.lang];
    if (dragNear) {
      ctx.font = "800 13px system-ui, sans-serif";
      ctx.fillStyle = "#15803d";
      ctx.textAlign = "center";
      ctx.fillText(t.dropOk, x, neckTop - 16);
    } else if (state.phase === "verifying") {
      ctx.font = "800 13px system-ui, sans-serif";
      ctx.fillStyle = "#15803d";
      ctx.textAlign = "center";
      ctx.fillText(t.verifying, x, neckTop - 16);
    }

    ctx.restore();
  }

  function drawOrb(o) {
    const el = ELEMENTS[o.sym];
    const r = o.r * o.scale;
    if (r < 2) return;

    ctx.save();
    ctx.translate(o.x, o.y);

    ctx.fillStyle = "rgba(31, 41, 55, 0.14)";
    ctx.beginPath();
    ctx.arc(0, 4, r, 0, Math.PI * 2);
    ctx.fill();

    if (o.mult >= 2) {
      ctx.save();
      ctx.rotate(o.pulse * (o.mult === 3 ? 1.4 : 1));
      ctx.strokeStyle = o.mult === 3 ? "#db2777" : el.color;
      ctx.lineWidth = 2.5;
      ctx.setLineDash(o.mult === 3 ? [5, 4] : [7, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, r + 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const g = ctx.createRadialGradient(-r * 0.32, -r * 0.34, r * 0.1, 0, 0, r);
    g.addColorStop(0, el.light);
    g.addColorStop(0.32, el.color);
    g.addColorStop(1, el.dark);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = "rgba(255, 255, 255, 0.48)";
    ctx.beginPath();
    ctx.ellipse(-r * 0.32, -r * 0.36, r * 0.24, r * 0.14, -0.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    ctx.font = `700 ${Math.max(8, r * 0.33)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(el.num), 0, -r * 0.48);

    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.max(12, r * 0.58)}px system-ui, sans-serif`;
    ctx.fillText(el.sym, 0, 1);

    const subName = state.lang === "zh_CN" ? el.zh : el.en.slice(0, 4);
    ctx.font = `700 ${Math.max(8.5, r * 0.34)}px system-ui, sans-serif`;
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.fillText(subName, 0, r * 0.52);

    if (o.mult >= 2) {
      const bx = r * 0.66;
      const by = -r * 0.66;
      ctx.fillStyle = o.mult === 3 ? "#831843" : "#111827";
      ctx.beginPath();
      ctx.roundRect(bx - 13, by - 9, 26, 18, 9);
      ctx.fill();
      ctx.strokeStyle = o.mult === 3 ? "#fbcfe8" : "#fde047";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = o.mult === 3 ? "#ffffff" : "#fde047";
      ctx.font = "900 10.5px system-ui, sans-serif";
      ctx.fillText(`×${o.mult}`, bx, by + 0.5);
    }

    ctx.restore();
  }

  function drawTutorialHint() {
    if (state.mode !== "order" || state.tutorialDone || state.levelIdx !== 0 || state.phase !== "play" || drag) return;
    const target = orbs.find((o) => o.sym === "Au" && o.mult === 1);
    if (!target) return;

    const t = (performance.now() / 1200) % 1;
    ctx.save();
    ctx.setLineDash([7, 6]);
    ctx.strokeStyle = "rgba(200, 100, 40, 0.55)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(target.x, target.y);
    ctx.quadraticCurveTo((target.x + flask.x) * 0.5 - 26, (target.y + flask.mouthY) * 0.5, flask.x, flask.mouthY);
    ctx.stroke();
    ctx.setLineDash([]);

    const u = 1 - t;
    const cx = (target.x + flask.x) * 0.5 - 26;
    const cy = (target.y + flask.mouthY) * 0.5;
    const hx = u * u * target.x + 2 * u * t * cx + t * t * flask.x;
    const hy = u * u * target.y + 2 * u * t * cy + t * t * flask.mouthY;
    ctx.font = "22px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("👆", hx + 8, hy + 8);

    ctx.font = "750 12.5px system-ui, sans-serif";
    ctx.fillStyle = "#7c2d12";
    ctx.fillText(I18N[state.lang].tutDrag, W / 2, getPoolBounds().top - 10);
    ctx.restore();
  }

  function render() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);

    ctx.save();
    if (shake > 0) {
      ctx.translate(rand(-1, 1) * shake, rand(-1, 1) * shake);
    }

    if (isMissionMode()) {
      const b = getPoolBounds();
      ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
      ctx.strokeStyle = "rgba(180, 168, 148, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(12, b.top - 4, W - 24, b.bottom - b.top + 14, 18);
      ctx.fill();
      ctx.stroke();

      // Subtle flow-lane arrows on Ch.3+ counter-current levels
      const rec = currentRecipe();
      if (rec && rec.chapter >= 3) {
        const midY = (b.top + b.bottom) * 0.5;
        ctx.fillStyle = "rgba(100, 116, 139, 0.18)";
        ctx.font = "700 14px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("⟶    ⟶    ⟶", W / 2, (b.top + midY) * 0.5);
        ctx.fillText("⟵    ⟵    ⟵", W / 2, (midY + b.bottom) * 0.5);
      }
    }

    if (drag) {
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = "rgba(100, 116, 139, 0.4)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(drag.orb.x, drag.orb.y);
      ctx.lineTo(flask.x, flask.mouthY);
      ctx.stroke();
      ctx.restore();
    }

    drawFlask();

    for (const o of orbs) {
      if (drag && drag.orb === o) continue;
      drawOrb(o);
    }
    if (drag) drawOrb(drag.orb);

    drawTutorialHint();

    if (state.phase === "rescue") {
      const frac = Math.max(0, state.rescueTimer / 0.95);
      ctx.save();
      ctx.beginPath();
      ctx.arc(flask.x, flask.y, flask.r + 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.font = "900 14px system-ui, 'PingFang SC', sans-serif";
      ctx.fillStyle = "#b91c1c";
      ctx.textAlign = "center";
      ctx.fillText(I18N[state.lang].rescuing, flask.x, flask.mouthY - 22);
      ctx.restore();
    }

    if (mushroomCloud) {
      const m = mushroomCloud;
      const p = Math.min(1, m.t / 1.15);
      const ease = 1 - Math.pow(1 - p, 3);
      const stemH = ease * Math.min(H * 0.56, 210);
      const capY = m.baseY - stemH;
      const capRx = 28 + ease * Math.min(W * 0.28, 128);
      const capRy = 18 + ease * 58;

      ctx.save();
      // Expanding white shockwave ring
      ctx.beginPath();
      ctx.ellipse(m.x, m.baseY - 12, 30 + p * W * 0.55, 10 + p * 54, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 255, 255, ${Math.max(0, 0.85 - p * 0.85)})`;
      ctx.lineWidth = 6 * (1 - p * 0.6);
      ctx.stroke();

      // Base dust skirt
      ctx.fillStyle = "rgba(71, 85, 105, 0.52)";
      ctx.beginPath();
      ctx.ellipse(m.x, m.baseY - 6, 36 + ease * 96, 16 + ease * 18, 0, 0, Math.PI * 2);
      ctx.fill();

      // Rising plasma/smoke stem
      const stemW = 20 + ease * 26;
      const sg = ctx.createLinearGradient(m.x - stemW, m.baseY, m.x + stemW, capY);
      sg.addColorStop(0, "rgba(120, 53, 15, 0.78)");
      sg.addColorStop(0.55, m.isH ? "rgba(56, 189, 248, 0.82)" : "rgba(249, 115, 22, 0.84)");
      sg.addColorStop(1, "rgba(254, 240, 138, 0.92)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(m.x - stemW * 1.1, m.baseY);
      ctx.quadraticCurveTo(m.x - stemW * 0.55, m.baseY - stemH * 0.5, m.x - stemW * 0.75, capY);
      ctx.lineTo(m.x + stemW * 0.75, capY);
      ctx.quadraticCurveTo(m.x + stemW * 0.55, m.baseY - stemH * 0.5, m.x + stemW * 1.1, m.baseY);
      ctx.closePath();
      ctx.fill();

      // Glowing mushroom cap dome
      const cg = ctx.createRadialGradient(m.x, capY - capRy * 0.25, 8, m.x, capY, capRx);
      cg.addColorStop(0, "#ffffff");
      cg.addColorStop(0.32, m.isH ? "#7dd3fc" : "#fde047");
      cg.addColorStop(0.68, m.isH ? "#f97316" : "#ea580c");
      cg.addColorStop(1, "rgba(127, 29, 29, 0.88)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(m.x, capY, capRx, capRy, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(m.x, capY + capRy * 0.35, capRx * 0.82, capRy * 0.42, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(153, 27, 27, 0.45)";
      ctx.fill();
      ctx.restore();
    }

    for (const s of smokeClouds) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, s.life / s.max);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const t of popTexts) {
      const alpha = t.t > t.life * 0.7 ? 1 - (t.t - t.life * 0.7) / (t.life * 0.3) : 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.font = `850 ${t.size}px system-ui, "PingFang SC", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(255,255,255,0.92)";
      ctx.strokeText(t.txt, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.txt, t.x, t.y);
      ctx.restore();
    }

    ctx.restore();

    if (flashAlpha > 0 && flashColor) {
      ctx.save();
      ctx.globalAlpha = flashAlpha;
      ctx.fillStyle = flashColor;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }

  function layoutGeometry() {
    const rect = $("stage-wrap").getBoundingClientRect();
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(260, rect.width);
    H = Math.max(220, rect.height);
    cv.width = Math.floor(W * DPR);
    cv.height = Math.floor(H * DPR);

    if (state.mode === "free") {
      flask.r = Math.min(80, Math.max(54, Math.min(W, H) * 0.23));
      flask.x = W / 2;
      flask.y = H * 0.54;
    } else {
      flask.r = Math.min(68, Math.max(46, Math.min(W * 0.17, H * 0.175)));
      flask.x = W / 2;
      flask.y = Math.max(flask.r + 34, H * 0.27);
    }
    flask.mouthY = flask.y - flask.r - 18;
    flask.catchR = Math.max(48, flask.r * 0.85);
  }

  window.addEventListener("resize", () => {
    layoutGeometry();
    applyTexts();
  });

  applyTexts();
  startRound();
  let lastT = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
