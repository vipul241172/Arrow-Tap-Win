const AD_CONFIG = {
  bannerId: 'ca-app-pub-3940256099942544/6300978111',
  interstitialId: 'ca-app-pub-3940256099942544/1033173712',
  rewardedId: 'ca-app-pub-3940256099942544/5224354917'
};

let interstitialReady = false;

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
    await AdMob.initialize();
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
    setTimeout(onRewardCallback, 1000);
    return;
  }
  try {
    await AdMob.prepareRewardVideoAd({
      adId: AD_CONFIG.rewardedId,
      isTesting: true
    });
    await AdMob.showRewardVideoAd();
    onRewardCallback();
  } catch (e) {
    onRewardCallback();
  }
}

document.addEventListener('DOMContentLoaded', function() {
  setTimeout(initAds, 600);
});

