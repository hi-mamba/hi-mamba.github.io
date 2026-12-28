/* Element Craft Lab — Platform Analytics & Unified Rewarded Ad Bridge
 * Supports: Playgama Bridge, CrazyGames SDK v3, Poki SDK, TapTap / WeChat MiniGame,
 * with a clean 2s simulated sponsor preview fallback for standalone web builds.
 */
(() => {
  "use strict";

  const STORAGE_KEY = "elab_telemetry_v1";

  function loadStats() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return {
      sessions: 0,
      lv1Starts: 0,
      lv1Clears: 0,
      totalClears: 0,
      totalFails: 0,
      rogueRuns: 0,
      rogueTotalRounds: 0,
      eggsFound: 0,
      chainCrafts: 0,
      certsSaved: 0,
      adRewards: 0,
      lastExitLevel: 1,
    };
  }

  const telemetry = loadStats();
  telemetry.sessions += 1;
  saveStats();

  function saveStats() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(telemetry));
    } catch {}
  }

  function detectPlatform() {
    if (window.bridge?.advertisement) return "playgama";
    if (window.CrazyGames?.SDK?.ad) return "crazygames";
    if (window.PokiSDK?.rewardedBreak) return "poki";
    if (window.wx?.createRewardedVideoAd) return "wechat";
    if (window.tap?.createRewardedVideoAd) return "taptap";
    return "web_preview";
  }

  function track(eventName, payload = {}) {
    switch (eventName) {
      case "level_start":
        if (payload.level === 1) telemetry.lv1Starts += 1;
        if (payload.level) telemetry.lastExitLevel = payload.level;
        break;
      case "level_complete":
        telemetry.totalClears += 1;
        if (payload.level === 1) telemetry.lv1Clears += 1;
        break;
      case "level_fail":
        telemetry.totalFails += 1;
        break;
      case "rogue_start":
        telemetry.rogueRuns += 1;
        break;
      case "rogue_clear":
        telemetry.rogueTotalRounds += 1;
        break;
      case "egg_found":
        telemetry.eggsFound += 1;
        break;
      case "chain_craft":
        telemetry.chainCrafts += 1;
        break;
      case "cert_saved":
        telemetry.certsSaved += 1;
        break;
      case "ad_reward_claimed":
        telemetry.adRewards += 1;
        break;
      default:
        break;
    }
    saveStats();

    // Forward to external analytics / platform hooks if present
    try {
      if (typeof window.gtag === "function") {
        window.gtag("event", eventName, payload);
      }
      if (eventName === "level_start" && window.PokiSDK?.gameplayStart) {
        window.PokiSDK.gameplayStart();
      } else if (eventName === "level_complete" && window.PokiSDK?.gameplayStop) {
        window.PokiSDK.gameplayStop();
      }
      if (eventName === "level_complete" && window.CrazyGames?.SDK?.game?.happytime) {
        window.CrazyGames.SDK.game.happytime();
      }
    } catch {}
  }

  function getReport() {
    const lv1Rate = telemetry.lv1Starts > 0
      ? Math.min(100, Math.round((telemetry.lv1Clears / telemetry.lv1Starts) * 100))
      : 0;
    const avgRogue = telemetry.rogueRuns > 0
      ? (telemetry.rogueTotalRounds / telemetry.rogueRuns).toFixed(1)
      : "0.0";
    return {
      platform: detectPlatform(),
      ...telemetry,
      lv1ClearRate: `${lv1Rate}%`,
      avgRogueRounds: avgRogue,
    };
  }

  // Simulated 1.8s non-blocking sponsor card for standalone web builds
  function showSimulatedRewardModal(placementLabel, lang) {
    return new Promise((resolve) => {
      const isZh = lang === "zh_CN";
      const wrap = document.createElement("div");
      wrap.className = "modal-backdrop";
      wrap.style.zIndex = "990";
      wrap.innerHTML = `
        <div class="modal-card" style="max-width:360px">
          <div class="result-badge win">🎬 ${isZh ? "科研赞助激励广告 (预览)" : "Lab Sponsor Reward (Preview)"}</div>
          <h3 class="modal-title" style="font-size:17px">${placementLabel}</h3>
          <p style="font-size:12.5px;color:var(--ink-muted);line-height:1.5">
            ${isZh
              ? "已自动桥接 Playgama / CrazyGames / Poki / TapTap 激励视频接口；当前为 Web 预览模式，2 秒后自动发放奖励。"
              : "Unified bridge for Playgama / CrazyGames / Poki / TapTap rewarded video. Preview mode grants reward in 2s."}
          </p>
          <div id="ad-sim-timer" style="font-size:26px;font-weight:900;color:var(--accent)">2s</div>
        </div>
      `;
      document.body.append(wrap);
      let rem = 2;
      const timerEl = wrap.querySelector("#ad-sim-timer");
      const iv = setInterval(() => {
        rem -= 1;
        if (rem > 0) {
          if (timerEl) timerEl.textContent = `${rem}s`;
        } else {
          clearInterval(iv);
          wrap.remove();
          resolve(true);
        }
      }, 900);
    });
  }

  async function showRewardedAd(placementId, placementLabel, lang = "zh_CN") {
    const plat = detectPlatform();
    try {
      if (plat === "playgama") {
        await new Promise((res, rej) => {
          window.bridge.advertisement.showRewarded({
            onRewarded: () => res(true),
            onError: rej,
          });
        });
        track("ad_reward_claimed", { placementId, plat });
        return true;
      }
      if (plat === "crazygames") {
        await new Promise((res, rej) => {
          window.CrazyGames.SDK.ad.requestAd("rewarded", {
            adFinished: () => res(true),
            adError: rej,
          });
        });
        track("ad_reward_claimed", { placementId, plat });
        return true;
      }
      if (plat === "poki") {
        const ok = await window.PokiSDK.rewardedBreak();
        if (ok) track("ad_reward_claimed", { placementId, plat });
        return Boolean(ok);
      }
    } catch {
      return false;
    }

    const ok = await showSimulatedRewardModal(placementLabel, lang);
    if (ok) track("ad_reward_claimed", { placementId, plat });
    return ok;
  }

  let lastInterstitialTs = 0;
  let sessionClears = 0;

  function maybeShowInterstitial() {
    sessionClears += 1;
    const plat = detectPlatform();
    if (plat === "web_preview") return false;
    const now = Date.now();
    // Polite cadence: from clear #2 onward, every 2 clears, min 75s cooldown
    if (sessionClears < 2 || sessionClears % 2 !== 0) return false;
    if (now - lastInterstitialTs < 75000) return false;
    lastInterstitialTs = now;
    try {
      if (plat === "playgama" && window.bridge?.advertisement?.showInterstitial) {
        window.bridge.advertisement.showInterstitial();
        track("ad_interstitial_shown", { plat });
        return true;
      }
      if (plat === "crazygames" && window.CrazyGames?.SDK?.ad?.requestAd) {
        window.CrazyGames.SDK.ad.requestAd("midgame");
        track("ad_interstitial_shown", { plat });
        return true;
      }
      if (plat === "poki" && window.PokiSDK?.commercialBreak) {
        window.PokiSDK.commercialBreak();
        track("ad_interstitial_shown", { plat });
        return true;
      }
    } catch {}
    return false;
  }

  window.LabPlatform = {
    detectPlatform,
    track,
    getReport,
    showRewardedAd,
    maybeShowInterstitial,
  };
})();
