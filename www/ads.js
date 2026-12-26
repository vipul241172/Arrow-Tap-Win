const AD_CONFIG = {
  bannerId: 'ca-app-pub-9564082295690018/9468294771',
  interstitialId: 'ca-app-pub-9564082295690018/6211576041',
  rewardedId: 'ca-app-pub-9564082295690018/1398233069'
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
    setTimeout(onRewardCallback, 800);
    return;
  }
  try {
    await AdMob.prepareRewardVideoAd({
      adId: AD_CONFIG.rewardedId,
      isTesting: true
    });
    await AdMob.showRewardVideoAd();
    setTimeout(onRewardCallback, 500);
  } catch (e) {
    setTimeout(onRewardCallback, 500);
  }
}

