// =========================================================
// TEST AD IDs (Active for Mobile User Testing)
// =========================================================
const AD_CONFIG = {
  bannerId: 'ca-app-pub-3940256099942544/6300978111',
  interstitialId: 'ca-app-pub-3940256099942544/1033173712',
  rewardedId: 'ca-app-pub-3940256099942544/5224354917'
};

// =========================================================
// YOUR REAL ADMOB IDs (Uncomment before Play Store Upload)
// =========================================================
/*
const AD_CONFIG = {
  bannerId: 'ca-app-pub-9564082295690018/9468294771',
  interstitialId: 'ca-app-pub-9564082295690018/6211576041',
  rewardedId: 'ca-app-pub-9564082295690018/1398233069'
};
*/

let interstitialReady = false;
let globalLevelsCompleted = parseInt(localStorage.getItem('na_levels_played') || '0', 10);

function getAdMob() {
  if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob) {
    return window.Capacitor.Plugins.AdMob;
  }
  return null;
}

async function preloadInterstitial() {
  const AdMob = getAdMob();
  if (!AdMob) return;
  try {
    await AdMob.prepareInterstitial({
      adId: AD_CONFIG.interstitialId,
      isTesting: true
    });
    interstitialReady = true;
  } catch (e) {
    interstitialReady = false;
  }
}

async function initAds() {
  const AdMob = getAdMob();
  if (!AdMob) return;
  try {
    await AdMob.initialize({
      initializeForTesting: true
    });
    await AdMob.showBanner({
      adId: AD_CONFIG.bannerId,
      adSize: 'ADAPTIVE_BANNER',
      position: 'BOTTOM_CENTER',
      margin: 0,
      isTesting: true
    });
    preloadInterstitial();
  } catch (e) {}
}

async function showInterstitialAd() {
  const AdMob = getAdMob();
  if (!AdMob) return;
  try {
    if (!interstitialReady) {
      await AdMob.prepareInterstitial({
        adId: AD_CONFIG.interstitialId,
        isTesting: true
      });
    }
    await AdMob.showInterstitial();
    interstitialReady = false;
    preloadInterstitial();
  } catch (e) {}
}

async function showRewardedAd(onRewardCallback) {
  const AdMob = getAdMob();
  if (!AdMob) {
    setTimeout(onRewardCallback, 700);
    return;
  }
  try {
    await AdMob.prepareRewardVideoAd({
      adId: AD_CONFIG.rewardedId,
      isTesting: true
    });
    await AdMob.showRewardVideoAd();
    setTimeout(onRewardCallback, 400);
  } catch (e) {
    setTimeout(onRewardCallback, 400);
  }
}

// =========================================================
// AUTOMATIC LEVEL COMPLETE HANDLER (Called by All Games)
// =========================================================
function onLevelComplete(lvl) {
  globalLevelsCompleted++;
  localStorage.setItem('na_levels_played', globalLevelsCompleted);

  // Show Interstitial Ad every 3 levels completed
  if (globalLevelsCompleted % 3 === 0) {
    showInterstitialAd();
  }

  // Trigger 5-level & 10-level Milestone Popups
  if (typeof checkLevelMilestones === 'function') {
    checkLevelMilestones(lvl);
  }
}

// Global Milestone System (Every 5 Levels Congrats + Every 10 Levels Bonus Ad/Skip)
function checkLevelMilestones(lvl) {
  const playerName = localStorage.getItem('na_player_name') || 'Champion';
  const old = document.getElementById('global-milestone-modal');
  if (old) old.remove();

  if (lvl % 10 === 0) {
    const div = document.createElement('div');
    div.id = 'global-milestone-modal';
    div.style.cssText = 'position:fixed;inset:0;background:rgba(5,7,15,0.94);display:flex;justify-content:center;align-items:center;padding:20px;z-index:9999;';
    div.innerHTML =
      '<div style="background:#161b2e;border:2px solid #ffd700;border-radius:20px;padding:22px;width:100%;max-width:330px;text-align:center;color:#fff;font-family:Segoe UI,sans-serif;">' +
        '<div style="font-size:44px;margin-bottom:6px;">🎁🏆</div>' +
        '<h3 style="color:#ffd700;margin-bottom:6px;">Super Milestone, ' + playerName + '!</h3>' +
        '<p style="font-size:13px;color:#00ffaa;margin-bottom:8px;">Level ' + lvl + ' Completed! (लेवल ' + lvl + ' पूरा हुआ!)</p>' +
        '<p style="font-size:13px;color:#b0b8d1;margin-bottom:14px;">Watch a short video to claim <strong>+15 Bonus Points</strong> or skip to continue.<br>(बोनस के लिए वीडियो देखें या Skip करें)</p>' +
        '<button id="m-claim-btn" style="width:100%;padding:12px;border:none;border-radius:12px;background:linear-gradient(135deg,#ff9900,#ff2a6d);color:#fff;font-weight:800;font-size:14px;cursor:pointer;margin-bottom:8px;">🎬 Watch Ad & Get +15 Pts</button>' +
        '<button id="m-skip-btn" style="width:100%;padding:10px;border:none;border-radius:12px;background:rgba(255,255,255,0.12);color:#b0b8d1;font-weight:700;font-size:13px;cursor:pointer;">Skip (आगे बढ़ें) ➔</button>' +
      '</div>';
    document.body.appendChild(div);

    document.getElementById('m-claim-btn').onclick = function() {
      showRewardedAd(function() {
        let pts = (parseInt(localStorage.getItem('na_points')) || 0) + 15;
        localStorage.setItem('na_points', pts);
        const ptsEl = document.getElementById('pts') || document.getElementById('walletDisplay');
        if (ptsEl) ptsEl.textContent = pts;
        div.remove();
      });
    };
    document.getElementById('m-skip-btn').onclick = function() { div.remove(); };
  } else if (lvl % 5 === 0) {
    const div = document.createElement('div');
    div.id = 'global-milestone-modal';
    div.style.cssText = 'position:fixed;inset:0;background:rgba(5,7,15,0.92);display:flex;justify-content:center;align-items:center;padding:20px;z-index:9999;';
    div.innerHTML =
      '<div style="background:#161b2e;border:2px solid #00f3ff;border-radius:20px;padding:22px;width:100%;max-width:330px;text-align:center;color:#fff;font-family:Segoe UI,sans-serif;">' +
        '<div style="font-size:44px;margin-bottom:6px;">🎉🌟</div>' +
        '<h3 style="color:#00f3ff;margin-bottom:6px;">Congratulations, ' + playerName + '!</h3>' +
        '<p style="font-size:14px;color:#00e676;font-weight:700;margin-bottom:8px;">You cleared Level ' + lvl + '! (शाबाश! लेवल ' + lvl + ' पूरा हुआ)</p>' +
        '<p style="font-size:12px;color:#b0b8d1;margin-bottom:14px;">Keep playing to unlock bigger rewards! (आगे भी ऐसे ही खेलते रहें)</p>' +
        '<button id="m-ok-btn" style="width:100%;padding:12px;border:none;border-radius:12px;background:linear-gradient(135deg,#00f3ff,#0077ff);color:#050811;font-weight:800;font-size:14px;cursor:pointer;">Continue Playing ➔</button>' +
      '</div>';
    document.body.appendChild(div);
    document.getElementById('m-ok-btn').onclick = function() { div.remove(); };
  }
}

document.addEventListener('DOMContentLoaded', function() {
  setTimeout(initAds, 600);
});
// Android Hardware Back Button Handler (Works across ALL games!)
document.addEventListener('DOMContentLoaded', function () {
  const isHomePage = window.location.pathname.endsWith('index.html') || window.location.pathname === '/';
  if (!isHomePage) {
    history.pushState({ page: 'game' }, '', window.location.href);
    window.addEventListener('popstate', function () {
      window.location.href = 'index.html';
    });
  }

  if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App) {
    window.Capacitor.Plugins.App.addListener('backButton', function () {
      if (!isHomePage) {
        window.location.href = 'index.html';
      } else {
        window.Capacitor.Plugins.App.exitApp();
      }
    });
  }
});
