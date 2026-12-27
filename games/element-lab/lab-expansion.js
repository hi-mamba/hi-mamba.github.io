/* Element Craft Lab Expansion Module:
 * 1. Roguelike Endless Gamble Mode (8 Equipment Buffs, 3-choose-1 drafts, Shields)
 * 2. 15 Hidden Easter Egg Recipes (Free Lab + Apparatus combos)
 * 3. 5 Unlockable Flask Container Skins
 * 4. Global Daily High-Risk 5-Round Gauntlet (deterministic by YYYY-MM-DD)
 * 5. Downloadable Funny Lab Report / Nobel Certificate Canvas Generator
 */
(() => {
  "use strict";

  const ROGUE_BUFFS = [
    {
      id: "steady_glove",
      icon: "🧤",
      zh: ["防抖机械手", "投料手滑概率减半，但高倍得分倍率完整保留！"],
      en: ["Steady Servo-Glove", "Halves pouring slip chance while keeping full score multiplier!"],
    },
    {
      id: "cryo_valve",
      icon: "❄️",
      zh: ["超导液氮阀", "紧急冷却抢救窗口延长 +0.55 秒，救场额外 +300 分！"],
      en: ["Super-Cryo Valve", "Extends QTE rescue window by +0.55s & grants +300 bonus!"],
    },
    {
      id: "blast_insurance",
      icon: "🛡️",
      zh: ["爆炸险理赔", "炸楼时保住连胜不中断，并额外获赔 +350 科研事故补贴！"],
      en: ["Blast Insurance", "Keeps streak intact on mishap & pays +350 lab grant!"],
    },
    {
      id: "critical_gamble",
      icon: "☢️",
      zh: ["临界豪赌协议", "所有高危/核弹配方得分 ×2.2，附加 +15% 临界刺激度！"],
      en: ["Critical Gamble", "High-risk & nuclear recipes score ×2.2 (+15% extra peril)!"],
    },
    {
      id: "overclock_rig",
      icon: "⚡",
      zh: ["高压超频台", "开启加热/急冷/电弧装置时，成功合成额外 +220 分！"],
      en: ["Overclocked Rig", "Active Heat / Cryo / Arc apparatus grants +220 bonus points!"],
    },
    {
      id: "auto_pipette",
      icon: "🧪",
      zh: ["提纯催化滴管", "每局自动精准预填 1 颗核心元素，起手快人一步！"],
      en: ["Precision Pipette", "Auto-fills 1 required element at the start of every round!"],
    },
    {
      id: "extra_shield",
      icon: "🧊",
      zh: ["加厚防爆玻璃", "立刻回复 +1 层防爆护盾（上限 4 层），抗炸更稳！"],
      en: ["Blast Glass +1", "Immediately restores +1 Lab Blast Shield (max 4)!"],
    },
    {
      id: "nobel_aura",
      icon: "🏆",
      zh: ["诺贝尔光环", "每次成功合成基础得分直接 +180，冲榜神器！"],
      en: ["Nobel Aura", "Flat +180 base score on every successful synthesis!"],
    },
  ];

  // 15 Hidden Easter Egg Recipes discoverable in Free Lab (some require Heat/Cool/Arc!)
  const HIDDEN_RECIPES = [
    {
      id: "egg_ramen",
      icon: "🍜",
      apparatus: "heat",
      formula: { H: 1, O: 1, C: 1 },
      zh: ["实验室违规煮泡面", "趁导师不在，用本生灯和烧杯煮出了全系最香的宵夜泡面！（安全守则 -100，快乐 +999）"],
      en: ["Illegal Lab Ramen", "Brewed the most delicious midnight ramen over a Bunsen burner while the professor wasn't looking!"],
    },
    {
      id: "egg_infinity",
      icon: "💎",
      apparatus: "arc",
      formula: { Au: 1, U: 1 },
      zh: ["无限能量原石", "黄金与铀在高压电弧下发生量子坍缩，响指一打半个实验室的作业都消失了！"],
      en: ["Infinity Power Gem", "Gold & Uranium collapsed under high-voltage arcs—one snap and half the lab reports vanished!"],
    },
    {
      id: "egg_frostmourne",
      icon: "⚔️",
      apparatus: "cool",
      formula: { Fe: 1, C: 1 },
      zh: ["霜之哀伤寒冰剑", "精钢在液氮急冷下淬炼出幽蓝寒光，连旁边的饮水机都结了冰！"],
      en: ["Frostmourne Blade", "High-carbon steel flash-frozen in liquid nitrogen—even the water cooler froze solid!"],
    },
    {
      id: "egg_olympic",
      icon: "🏅",
      apparatus: null,
      formula: { Au: 1, Ag: 1, Cu: 1 },
      zh: ["奥运金银铜全满贯", "金、银、铜一锅端！你一人包揽了领奖台全部三个位置。"],
      en: ["Olympic Podium Sweep", "Gold, Silver, and Bronze in one flask—you swept the entire podium single-handedly!"],
    },
    {
      id: "egg_coffee",
      icon: "☕",
      apparatus: "heat",
      formula: { C: 1, H: 1, O: 1, N: 1 },
      zh: ["凌晨三点续命浓缩咖啡", "碳氢氧氮完美萃取咖啡因分子，喝完一口直接通宵写完毕业论文！"],
      en: ["3 AM Survival Espresso", "C, H, O, N extracted into pure caffeine—guaranteed to power an all-nighter!"],
    },
    {
      id: "egg_ai_core",
      icon: "🤖",
      apparatus: "arc",
      formula: { Si: 1, Au: 1, Cu: 1 },
      zh: ["觉醒的硅基 AI 核心", "硅晶片通上高压电弧瞬间自我觉醒，第一句话居然是催你去重构代码！"],
      en: ["Awakened AI Core", "Silicon, gold, and copper sparked to life—its first words were asking you to refactor!"],
    },
    {
      id: "egg_alkali_show",
      icon: "🎆",
      apparatus: null,
      formula: { Li: 1, Na: 1, K: 1 },
      zh: ["碱金属三连彩虹烟花", "锂红、钠黄、钾紫同时绽放焰色反应，消防队已在 300 米外待命！"],
      en: ["Alkali Flame Show", "Crimson Li, golden Na, and lilac K erupted in a dazzling flame-test firework show!"],
    },
    {
      id: "egg_cyber_rainbow",
      icon: "🌈",
      apparatus: "arc",
      formula: { He: 1, Ne: 1, Ar: 1 },
      zh: ["赛博朋克惰性彩虹灯", "三大惰性气体在高压电弧里同步辉光放电，整个实验室秒变 2077 霓虹夜店！"],
      en: ["Cyberpunk Noble Neon", "Helium, Neon, and Argon glowing in unison—instant 2077 neon nightclub!"],
    },
    {
      id: "egg_dino",
      icon: "🦴",
      apparatus: null,
      formula: { Ca: 1, P: 1, O: 1 },
      zh: ["霸王龙化石复原标本", "羟基磷灰石骨骼成分精准结晶，博物馆馆长连夜打来电话高价收购！"],
      en: ["T-Rex Fossil Relic", "Calcium phosphate crystallized into a museum-grade dinosaur fossil specimen!"],
    },
    {
      id: "egg_silver_bullet",
      icon: "🧛",
      apparatus: "cool",
      formula: { Ag: 1, S: 1, Cl: 1 },
      zh: ["暗夜猎手银质驱魔弹", "急冷锻造的纯银结晶，顺便把实验室里的蚊子也都吓跑了。"],
      en: ["Night Hunter Silver Bolt", "Cryo-forged silver crystal—also weirdly effective at repelling lab mosquitoes!"],
    },
    {
      id: "egg_arc_reactor",
      icon: "🦾",
      apparatus: "heat",
      formula: { Ti: 1, Al: 1, C: 1 },
      zh: ["钢铁侠纳米战甲胸核", "钛铝碳超轻高温合金成型，胸口亮起蓝色光芒，准备起飞！"],
      en: ["Nano Armor Chest Core", "Titanium-aluminum-carbon aerospace matrix forged—thrusters ready for liftoff!"],
    },
    {
      id: "egg_warp_drive",
      icon: "🛸",
      apparatus: "arc",
      formula: { U: 1, Li: 1, He: 1 },
      zh: ["曲率引擎跃迁核心", "在电弧约束下成功折迭时空，隔壁教室的粉笔头莫名其妙瞬移到了烧瓶里！"],
      en: ["Warp Drive Core", "Folded spacetime inside a glass flask—chalk from the next classroom just teleported in!"],
    },
    {
      id: "egg_comet",
      icon: "☄️",
      apparatus: "cool",
      formula: { H: 1, He: 1, O: 1 },
      zh: ["人造迷你哈雷彗星", "液氮极寒凝结出冰晶彗核与发光离子尾，绕着烧瓶口转了三圈！"],
      en: ["Mini Halley's Comet", "Cryo-frozen ice core with a glowing ion tail orbiting right inside your beaker!"],
    },
    {
      id: "egg_oden",
      icon: "🍲",
      apparatus: "heat",
      formula: { Na: 1, Cl: 1, H: 1, O: 1 },
      zh: ["深夜食堂绝味关东煮高汤", "精准配比的生理盐水加热翻滚，就差萝卜和鱼丸下锅了！"],
      en: ["Midnight Oden Broth", "Perfectly salted simmering broth—just add daikon and fishcakes!"],
    },
    {
      id: "egg_blackhole",
      icon: "🖤",
      apparatus: "arc",
      formula: { C: 5 },
      zh: ["微缩黑洞奇点球", "五份碳在超高能电弧下超越钻石极限，差点把实验桌的吸尘器也吸进去！"],
      en: ["Pocket Singularity", "Five carbon units crushed past diamond density—nearly swallowed the lab vacuum!"],
    },
  ];

  const FLASK_SKINS = [
    {
      id: "classic",
      icon: "🧪",
      zh: ["经典圆底烧瓶", "默认解锁 · 透明耐热硼硅玻璃"],
      en: ["Classic Flask", "Default · Borosilicate glass"],
      stroke: "#334155",
      tint: "rgba(255,255,255,0.52)",
      check: () => true,
    },
    {
      id: "bandaid",
      icon: "🩹",
      zh: ["战损创可贴烧瓶", "累计触发 2 次爆炸/事故解锁"],
      en: ["Battle-Scarred Flask", "Unlock: trigger 2 lab mishaps"],
      stroke: "#9a3412",
      tint: "rgba(254,243,199,0.58)",
      check: (st) => (st.totalBlasts || 0) >= 2 || Object.keys(st.hazardsSeen || {}).length >= 2,
    },
    {
      id: "alchemy",
      icon: "🏺",
      zh: ["炼金大师黄金铜釜", "发现 2 个隐藏彩蛋配方解锁"],
      en: ["Golden Alchemy Cauldron", "Unlock: discover 2 hidden eggs"],
      stroke: "#b45309",
      tint: "rgba(254,240,138,0.55)",
      check: (st) => Object.keys(st.eggsFound || {}).length >= 2,
    },
    {
      id: "crystal",
      icon: "💎",
      zh: ["星光水晶圣杯", "累计解锁 8 关主线配方"],
      en: ["Starlight Crystal Vessel", "Unlock: clear 8 main recipes"],
      stroke: "#0284c7",
      tint: "rgba(224,242,254,0.62)",
      check: (st) => Object.keys(st.unlocked || {}).length >= 8,
    },
    {
      id: "reactor",
      icon: "☢️",
      zh: ["透明核聚变反应堆", "完成 Lv.51/52 或无尽连胜 ≥ 2 关"],
      en: ["Fusion Core Vessel", "Unlock: clear Lv.51/52 or 2 Rogue rounds"],
      stroke: "#7c3aed",
      tint: "rgba(237,233,254,0.58)",
      check: (st) =>
        Boolean(st.unlocked?.atomic_bomb || st.unlocked?.hydrogen_bomb) || (st.rogueBest || 0) >= 2,
    },
  ];

  function matchHiddenRecipe(flaskMap, apparatus) {
    const keys = Object.keys(flaskMap).filter((k) => flaskMap[k] > 0);
    if (!keys.length) return null;
    for (const egg of HIDDEN_RECIPES) {
      if (egg.apparatus && egg.apparatus !== apparatus) continue;
      const eKeys = Object.keys(egg.formula);
      if (eKeys.length !== keys.length) continue;
      let ok = true;
      for (const k of eKeys) {
        if ((flaskMap[k] || 0) !== egg.formula[k]) {
          ok = false;
          break;
        }
      }
      if (ok) return egg;
    }
    return null;
  }

  function pickThreeBuffs(ownedIds) {
    const pool = ROGUE_BUFFS.filter((b) => b.id === "extra_shield" || !ownedIds.includes(b.id));
    const src = pool.length >= 3 ? pool : [...ROGUE_BUFFS];
    const copy = [...src];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, 3);
  }

  function getDailyChallenge(dateStr, totalRecipes) {
    const seedStr = dateStr || new Date().toISOString().slice(0, 10);
    let h = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      h ^= seedStr.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const next = () => {
      h ^= h << 13;
      h ^= h >>> 17;
      h ^= h << 5;
      return (h >>> 0) % 10000;
    };
    // 5-round high-risk gauntlet: 4 varied levels from 4..49 + nuclear finale (Lv.51 or Lv.52)!
    const levels = [];
    const used = new Set();
    while (levels.length < 4) {
      const idx = 3 + (next() % Math.max(1, totalRecipes - 6));
      if (!used.has(idx)) {
        used.add(idx);
        levels.push(idx);
      }
    }
    levels.push(next() % 2 === 0 ? totalRecipes - 2 : totalRecipes - 1);
    return {
      dateStr: seedStr,
      minRisk: 35,
      levels,
    };
  }

  function computeFunnyTitle(stats, lang) {
    const isZh = lang === "zh_CN";
    const blasts = stats.totalBlasts || 0;
    const eggs = Object.keys(stats.eggsFound || {}).length;
    const fast = stats.fastestRescueMs || 9999;
    const rogue = stats.rogueBest || 0;
    if (fast < 450) return isZh ? "❄️ 0.4秒液氮神之手" : "❄️ Cryo Reflex Legend";
    if (blasts >= 5) return isZh ? "☢️ 平流层蘑菇云建筑师" : "☢️ Stratosphere Mushroom Architect";
    if (eggs >= 3) return isZh ? "🍜 实验室违规脑洞大师" : "🍜 Mad Easter-Egg Alchemist";
    if (rogue >= 4) return isZh ? "🎲 疯狂实验室高倍赌圣" : "🎲 High-Stakes Lab Gambler";
    return isZh ? "🏅 皇家元素造物诺贝尔得主" : "🏅 Royal Element Craft Laureate";
  }

  function generateCertificateDataUrl(stats, lang) {
    const isZh = lang === "zh_CN";
    const c = document.createElement("canvas");
    c.width = 680;
    c.height = 380;
    const ctx = c.getContext("2d");
    if (!ctx) return "";

    const grad = ctx.createLinearGradient(0, 0, 680, 380);
    grad.addColorStop(0, "#1e1b4b");
    grad.addColorStop(0.55, "#312e81");
    grad.addColorStop(1, "#7c2d12");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 680, 380);

    // Golden certificate border
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 4;
    ctx.strokeRect(16, 16, 648, 348);
    ctx.strokeStyle = "rgba(251,191,36,0.35)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(24, 24, 632, 332);

    ctx.fillStyle = "#fde047";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText(isZh ? "⚗️ 元素造物局 · 官方实验室荣誉 / 事故鉴定书" : "⚗️ ELEMENT CRAFT LAB · OFFICIAL CERTIFICATE", 42, 62);

    const title = computeFunnyTitle(stats, lang);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 30px sans-serif";
    ctx.fillText(title, 42, 118);

    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fillRect(42, 146, 596, 142);

    const fastTxt = stats.fastestRescueMs && stats.fastestRescueMs < 9000
      ? `${(stats.fastestRescueMs / 1000).toFixed(2)}s`
      : "--";
    const rows = isZh
      ? [
          `🏆 累计实验室总分：★ ${stats.score || 0}`,
          `📖 主线图鉴解锁：${Object.keys(stats.unlocked || {}).length} / 62   |   🎁 隐藏彩蛋：${Object.keys(stats.eggsFound || {}).length} / 15`,
          `💥 炸毁实验楼次数：${stats.totalBlasts || 0} 次   |   ❄️ 最快液氮救场：${fastTxt}`,
          `☢️ 疯狂赌局最高连胜：${stats.rogueBest || 0} 关   |   📅 日期：${new Date().toISOString().slice(0, 10)}`,
        ]
      : [
          `🏆 Total Lab Score: ★ ${stats.score || 0}`,
          `📖 Codex: ${Object.keys(stats.unlocked || {}).length}/62   |   🎁 Hidden Eggs: ${Object.keys(stats.eggsFound || {}).length}/15`,
          `💥 Lab Explosions: ${stats.totalBlasts || 0}   |   ❄️ Fastest QTE Save: ${fastTxt}`,
          `☢️ Endless Gamble Best: ${stats.rogueBest || 0}   |   📅 Date: ${new Date().toISOString().slice(0, 10)}`,
        ];

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 17px sans-serif";
    rows.forEach((line, idx) => ctx.fillText(line, 62, 180 + idx * 30));

    ctx.fillStyle = "#fdba74";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText(
      isZh ? "签名：元素造物局安全委员会（已投保平流层防爆险）" : "Signed: Element Craft Lab Safety Board (Insured for Stratosphere Blasts)",
      42,
      330,
    );

    return c.toDataURL("image/png");
  }

  // 7 Quirky Client Orders for Mission / Rogue / Daily variety
  const CLIENT_ORDERS = [
    {
      id: "no_cool",
      icon: "🚀",
      bonus: 320,
      zh: ["航天局加急单", "禁止开启 ❄️急冷，赏金 +320★"],
      en: ["Space Agency Rush", "No ❄️Cryo allowed (+320★)"],
    },
    {
      id: "need_heat",
      icon: "🔥",
      bonus: 280,
      zh: ["炼丹房特约单", "开启 🔥加热 完成合成 (+280★)"],
      en: ["Alchemy Forge Order", "Finish with 🔥Heat ON (+280★)"],
    },
    {
      id: "need_arc",
      icon: "⚡",
      bonus: 320,
      zh: ["特斯拉狂热粉", "开启 ⚡电弧 完成合成 (+320★)"],
      en: ["Tesla Fanatic", "Finish with ⚡Arc ON (+320★)"],
    },
    {
      id: "need_cool",
      icon: "🧊",
      bonus: 260,
      zh: ["极地科考队", "开启 ❄️急冷 完成合成 (+260★)"],
      en: ["Polar Expedition", "Finish with ❄️Cryo ON (+260★)"],
    },
    {
      id: "speed_run",
      icon: "⏱️",
      bonus: 380,
      timeLimit: 20,
      zh: ["极限拆弹专家", "20秒内完成合成 (+380★)"],
      en: ["Speed Bomb Squad", "Finish within 20s (+380★)"],
    },
    {
      id: "high_risk",
      icon: "🎲",
      bonus: 420,
      zh: ["豪赌赞助商", "失误率 ≥ 30% 完成 (+420★)"],
      en: ["High-Roller Sponsor", "Finish at ≥30% risk (+420★)"],
    },
    {
      id: "no_drain",
      icon: "💎",
      bonus: 260,
      zh: ["强迫症收藏家", "不清空烧瓶一气呵成 (+260★)"],
      en: ["Perfectionist Collector", "No draining flask (+260★)"],
    },
  ];

  // 6 Purchasable Lab Showcase Trophies (spend ★ score for visible lab shelf + passive perks)
  const LAB_DECOR_ITEMS = [
    {
      id: "ramen_cup",
      icon: "🍜",
      cost: 400,
      zh: ["违规泡面纪念杯", "每次合成额外 +35★", "导师来了快藏起来！"],
      en: ["Illegal Ramen Cup", "+35★ per synthesis", "Hide it, professor's coming!"],
    },
    {
      id: "slime_jar",
      icon: "👾",
      cost: 650,
      zh: ["史莱姆生态缸", "隐藏彩蛋赏金 +150★", "啵叽啵叽，它又长胖了~"],
      en: ["Slime Terrarium", "+150★ on hidden eggs", "Squish! It grew bigger~"],
    },
    {
      id: "golden_burner",
      icon: "🔥",
      cost: 900,
      zh: ["黄金本生灯", "开 🔥加热 合成 +120★", "火焰都带着土豪金的光芒！"],
      en: ["Golden Bunsen", "+120★ with 🔥Heat", "Flames gleaming with pure gold!"],
    },
    {
      id: "cryo_stabilizer",
      icon: "❄️",
      cost: 1200,
      zh: ["液氮稳压器", "抢救 QTE 窗口 +0.25s", "手残党救星，零下196度稳如老狗！"],
      en: ["Cryo Stabilizer", "+0.25s QTE rescue time", "-196°C steady hands guaranteed!"],
    },
    {
      id: "nuke_mini",
      icon: "☢️",
      cost: 1800,
      zh: ["核弹微缩展台", "核弹/高危得分 +25%", "放心，这颗已经拆掉引信了…大概吧"],
      en: ["Mini Nuke Stand", "+25% nuclear/high-risk score", "Don't worry, it's disarmed... probably"],
    },
    {
      id: "nobel_trophy",
      icon: "🏆",
      cost: 2800,
      zh: ["诺贝尔金奖座", "全局所有合成赏金 +20%", "瑞典皇家科学院发来贺电！"],
      en: ["Nobel Gold Trophy", "+20% all synthesis scores", "Greetings from Stockholm!"],
    },
  ];

  function pickClientOrder(mode, levelIdx, rogueRound, dailyStep) {
    if (mode === "free") return null;
    if (mode === "order") {
      if (levelIdx < 2 || levelIdx % 2 !== 0) return null;
      return CLIENT_ORDERS[(levelIdx >> 1) % CLIENT_ORDERS.length];
    }
    if (mode === "rogue") {
      return CLIENT_ORDERS[(rogueRound + levelIdx) % CLIENT_ORDERS.length];
    }
    if (mode === "daily") {
      if (dailyStep === 0 || dailyStep === 2) return null;
      return CLIENT_ORDERS[(dailyStep * 2 + levelIdx) % CLIENT_ORDERS.length];
    }
    return null;
  }

  function buildChallengeCode(stats, lang) {
    const isZh = lang === "zh_CN";
    const title = computeFunnyTitle(stats, lang);
    const date = new Date().toISOString().slice(0, 10);
    const fast = stats.fastestRescueMs && stats.fastestRescueMs < 9000
      ? `${(stats.fastestRescueMs / 1000).toFixed(2)}s`
      : "--";
    if (isZh) {
      return `⚗️【元素造物局 ${date} 战绩挑战】${title}｜总分 ★${stats.score || 0}｜图鉴 ${Object.keys(stats.unlocked || {}).length}/62｜彩蛋 ${Object.keys(stats.eggsFound || {}).length}/15｜炸楼 ${stats.totalBlasts || 0}次｜最快救场 ${fast}｜赌局连胜 ${stats.rogueBest || 0}关 — 敢来比比吗？`;
    }
    return `⚗️ [Element Craft Lab ${date}] ${title} | Score ★${stats.score || 0} | Codex ${Object.keys(stats.unlocked || {}).length}/62 | Eggs ${Object.keys(stats.eggsFound || {}).length}/15 | Blasts ${stats.totalBlasts || 0} | Fastest Save ${fast} | Gamble Best ${stats.rogueBest || 0}`;
  }

  // 6 Tier-2 Chain Crafting Intermediate Components & 6 Ultimate Chain Recipes (Free Lab!)
  const CHAIN_MATERIALS = [
    { id: "pure_water", icon: "💧", zh: "高纯重水", en: "Heavy Water", sourceId: "ice-water" },
    { id: "silicon_chip", icon: "💾", zh: "光刻硅晶", en: "Silicon Die", sourceId: "silicon-chip" },
    { id: "ti_shell", icon: "🛡️", zh: "钛合金壳", en: "Ti Hull", sourceId: "submersible" },
    { id: "fission_core", icon: "☢️", zh: "裂变铀芯", en: "Fission Core", sourceId: "atomic-bomb" },
    { id: "fusion_core", icon: "☀️", zh: "聚变氢芯", en: "Fusion Core", sourceId: "hydrogen-bomb" },
  ];

  const CHAIN_RECIPES = [
    {
      id: "chain_heavy_moderator",
      icon: "🌊",
      baseMat: "pure_water",
      apparatus: "cool",
      formula: { U: 1 },
      bonus: 520,
      zh: ["二阶造物 · 重水慢化堆芯", "将【高纯重水】与浓缩铀在 ❄️急冷 下二次提纯，造出了零泄漏和平核电站核心！"],
      en: ["Tier-2 · Heavy-Water Reactor Core", "Combined Heavy Water + U under ❄️Cryo into a zero-leak peaceful reactor core!"],
    },
    {
      id: "chain_tokamak",
      icon: "🌀",
      baseMat: "fission_core",
      apparatus: "arc",
      formula: { H: 2, Li: 1 },
      bonus: 680,
      zh: ["二阶造物 · 托卡马克人造太阳", "以【裂变铀芯】作点火器，配合氢锂在 ⚡电弧 磁约束下实现稳定可控核聚变！"],
      en: ["Tier-2 · Tokamak Artificial Sun", "Ignited Fission Core + H₂Li inside an ⚡Arc magnetic cage for steady fusion!"],
    },
    {
      id: "chain_antimatter",
      icon: "🌌",
      baseMat: "fusion_core",
      apparatus: "arc",
      formula: { Au: 1 },
      bonus: 880,
      zh: ["二阶造物 · 反物质湮灭推进器", "将【聚变氢芯】注入黄金约束环并轰击 ⚡电弧，成功捕获 1 克反物质！"],
      en: ["Tier-2 · Antimatter Annihilation Drive", "Focused ⚡Arc on Fusion Core + Gold rings to trap 1 gram of pure antimatter!"],
    },
    {
      id: "chain_warp_ring",
      icon: "🛸",
      baseMat: "silicon_chip",
      apparatus: "arc",
      formula: { U: 1, He: 1 },
      bonus: 650,
      zh: ["二阶造物 · 曲率导航超算环", "用【光刻硅晶】编织时空跃迁坐标，烧瓶里瞬间打开了 3 厘米宽的虫洞！"],
      en: ["Tier-2 · Warp Navigation Computer", "Silicon Die + U + He under ⚡Arc opened a 3cm wormhole right above the beaker!"],
    },
    {
      id: "chain_chrono",
      icon: "⏳",
      baseMat: "silicon_chip",
      apparatus: "cool",
      formula: { Au: 1, Si: 1 },
      bonus: 600,
      zh: ["二阶造物 · 量子时光沙漏", "在 ❄️急冷 绝对零度下用【光刻硅晶】锁住量子纠缠态，实验桌上的时钟倒走了 5 秒！"],
      en: ["Tier-2 · Quantum Chrono Hourglass", "Cryo-locked Silicon Die + Au + Si—the lab wall clock just ticked backward 5 seconds!"],
    },
    {
      id: "chain_dyson",
      icon: "🌞",
      baseMat: "ti_shell",
      apparatus: "heat",
      formula: { Au: 2, H: 2 },
      bonus: 780,
      zh: ["二阶造物 · 桌面级戴森球", "用【钛合金壳】包裹黄金光伏阵列与氢核，在 🔥加热 下点亮了一颗迷你恒星！"],
      en: ["Tier-2 · Tabletop Dyson Sphere", "Wrapped Ti Hull + Au₂H₂ under 🔥Heat to ignite a pocket-sized star!"],
    },
  ];

  function matchChainRecipe(baseMat, flaskMap, apparatus) {
    if (!baseMat) return null;
    const keys = Object.keys(flaskMap).filter((k) => flaskMap[k] > 0);
    for (const cr of CHAIN_RECIPES) {
      if (cr.baseMat !== baseMat) continue;
      if (cr.apparatus && cr.apparatus !== apparatus) continue;
      const eKeys = Object.keys(cr.formula);
      if (eKeys.length !== keys.length) continue;
      if (eKeys.every((k) => (flaskMap[k] || 0) === cr.formula[k])) return cr;
    }
    return null;
  }

  window.LabExpansion = {
    ROGUE_BUFFS,
    HIDDEN_RECIPES,
    FLASK_SKINS,
    CLIENT_ORDERS,
    LAB_DECOR_ITEMS,
    CHAIN_MATERIALS,
    CHAIN_RECIPES,
    matchHiddenRecipe,
    matchChainRecipe,
    pickThreeBuffs,
    pickClientOrder,
    getDailyChallenge,
    computeFunnyTitle,
    buildChallengeCode,
    generateCertificateDataUrl,
  };
})();
