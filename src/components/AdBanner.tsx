import { useEffect, useState, useRef } from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useSubscriptionAccess } from "@/hooks/useSubscriptionAccess";
import { isNativeApp, showBanner, removeBanner } from "@/lib/admob";
import { usePlayBilling } from "@/hooks/usePlayBilling";


// Banner is shown ONLY on these screens, only to logged-in users (premium too while SHOW_ADS_TO_PREMIUM is on).
// Never on login / signup / premium / payment / settings / admin pages.
const AD_PATHS = [
  "/",
  "/signals",
  "/xauusd-signals",
  "/forex-signals",
  "/crypto-signals",
  "/commodities-signals",
  "/deriv-signals",
  "/market-brief",
  "/results",
  "/economic-calendar",
];

// TEMPORARY (AdMob review): also show the banner to premium users so the app
// sends real ad requests and AdMob can finish "Getting ready".
// Set to false once the app status in AdMob becomes "Ready".
const SHOW_ADS_TO_PREMIUM = false;

const AdBanner = () => {
  const { pathname } = useLocation();
  const { isPremium, loading } = useSubscriptionAccess();
  const [loggedIn, setLoggedIn] = useState(false);
  const { restorePurchases } = usePlayBilling();

  // Android app mein blur effect band: WebView mein safed dabbon ki mumkin wajah.
  useEffect(() => {
    if (!isNativeApp() || document.getElementById("no-blur")) return;
    const style = document.createElement("style");
    style.id = "no-blur";
    style.textContent =
      "*,*::before,*::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}";
    document.head.appendChild(style);
  }, []);

  // Payment ka jawab app tak na pahunche to bhi premium mil jaye: app khulte hi,
  // wapas aate hi aur (premium na ho to) har 10 second baad phone ki purchases server se verify hoti hain.
  const restoreRef = useRef(restorePurchases);
  restoreRef.current = restorePurchases;

  useEffect(() => {
    if (!loggedIn || !isNativeApp()) return;
    let last = 0;
    let busy = false;
    const sync = async () => {
      if (busy || document.hidden || Date.now() - last < 8000) return;
      busy = true;
      last = Date.now();
      try {
        await restoreRef.current();
      } catch {
        // agli dafa dobara koshish hogi
      } finally {
        busy = false;
      }
    };
    sync();
    // Premium na ho to har 10 second; premium user ke liye sirf app kholne/wapas aane par.
    const timer = isPremium ? undefined : window.setInterval(sync, 10000);
    window.addEventListener("focus", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [loggedIn, isPremium]);

  useEffect(() => {
    if (!isNativeApp()) return;
    supabase.auth.getSession().then(({ data }) => setLoggedIn(!!data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) =>
      setLoggedIn(!!s)
    );
    return () => data.subscription.unsubscribe();
  }, []);

  const wantAd =
    isNativeApp() &&
    loggedIn &&
    !loading &&
    (!isPremium || SHOW_ADS_TO_PREMIUM) &&
    AD_PATHS.includes(pathname.toLowerCase());

  useEffect(() => {
    if (!wantAd) return;
    showBanner();
    return () => {
      removeBanner();
    };
  }, [wantAd]);

  return null;
};

export default AdBanner;
