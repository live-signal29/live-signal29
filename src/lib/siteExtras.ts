// Per-page title/description/canonical and the website cookie notice.
const SITE = "https://livesignals29.online";

const PAGES: Record<string, [string, string]> = {
  "/about": ["About Us | Live Signals", "Who we are and how our Gold, Forex and Crypto signals app works."],
  "/terms": ["Terms of Service | Live Signals", "The terms for using the Live Signals website and apps."],
  "/privacy": ["Privacy Policy | Live Signals", "What data Live Signals collects, why, and the choices you have."],
  "/delete-account": ["Delete Your Account | Live Signals", "How to delete your Live Signals account and data."],
  "/contact": ["Contact Us | Live Signals", "Reach the Live Signals team."],
  "/login": ["Log In | Live Signals", "Log in to see live Gold, Forex and Crypto trading signals."],
  "/signup": ["Create a Free Account | Live Signals", "Sign up for live trading signals and alerts."],
};

const defaultTitle = document.title;
const description = document.querySelector('meta[name="description"]');
const canonical = document.querySelector('link[rel="canonical"]');
const defaultDescription = description?.getAttribute("content") ?? "";
const defaultCanonical = canonical?.getAttribute("href") ?? SITE;

function applyMeta() {
  const path = location.pathname.replace(/\/+$/, "") || "/";
  const page = PAGES[path];
  document.title = page?.[0] ?? defaultTitle;
  description?.setAttribute("content", page?.[1] ?? defaultDescription);
  canonical?.setAttribute("href", page ? SITE + path : defaultCanonical);
}

(["pushState", "replaceState"] as const).forEach((name) => {
  const original = history[name].bind(history);
  history[name] = (...args: Parameters<History["pushState"]>) => {
    original(...args);
    applyMeta();
  };
});
window.addEventListener("popstate", applyMeta);
applyMeta();

// The Android apps have their own disclosures, so the notice is for browsers only.
const inApp = !!(window as any).NativeBrowser || /median|gonative/i.test(navigator.userAgent);

function showCookieNotice() {
  try {
    if (localStorage.getItem("cookie_consent")) return;
  } catch {
    return;
  }
  const box = document.createElement("div");
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", "Cookie notice");
  box.style.cssText =
    "position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom, 0px));z-index:2147483000;max-width:520px;margin:0 auto;padding:14px;border-radius:16px;background:#0f172a;color:#f8fafc;font:14px/1.45 system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.35)";
  box.innerHTML =
    'We use cookies to run the site and, if you accept, to measure visits. <a href="/privacy" style="color:#6ee7b7;text-decoration:underline">Privacy Policy</a><div style="display:flex;gap:8px;margin-top:10px"></div>';
  const row = box.querySelector("div") as HTMLDivElement;
  ([["Decline", "declined", "#334155"], ["Accept", "accepted", "#047857"]] as const).forEach(([label, value, color]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.style.cssText = `flex:1;min-height:44px;border:0;border-radius:10px;font-weight:600;color:#fff;background:${color}`;
    button.onclick = () => {
      try {
        localStorage.setItem("cookie_consent", value);
      } catch {
        /* notice will show again next visit */
      }
      if (value === "accepted") (window as any).gtag?.("consent", "update", { analytics_storage: "granted" });
      box.remove();
    };
    row.appendChild(button);
  });
  document.body.appendChild(box);
}

if (!inApp) showCookieNotice();
