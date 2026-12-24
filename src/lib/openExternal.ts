/**
 * Opens an outbound link (broker / affiliate / social).
 *
 *  - Inside the Android app: NativeBrowser.open() shows the page in an
 *    in-app Chrome Custom Tab (Telegram / WhatsApp / Play Store links open
 *    their own app). The Android BACK button (or the X) returns straight
 *    to the app exactly where the user was — no switching back from a
 *    browser, and the site does not reload.
 *  - In a normal mobile browser: unchanged behaviour (Android intent://
 *    trick so the link escapes a PWA / wrapped view).
 *  - Everywhere else: a normal target="_blank" open.
 */

declare global {
  interface Window {
    // Java bridges injected by MainActivity (see .github/workflows/build-android.yml)
    NativeBrowser?: { open: (url: string) => void };
    // Called by MainActivity when the Android BACK button is pressed.
    // Returns true when the web app handled it (navigated back / closed
    // something); false means "nothing left to go back to".
    __appBack?: () => boolean;
  }
}

export function isNativeApp(): boolean {
  return typeof window !== "undefined" && !!window.NativeBrowser;
}

/**
 * https://t.me/... -> query for tg://, which opens the Telegram app directly.
 * Returns null for anything else (posts, share links...), which keeps the old behaviour.
 */
export function telegramAppPath(url: string): string | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (!/^(www\.)?(t\.me|telegram\.me)$/i.test(u.hostname)) return null;
  const path = u.pathname.replace(/^\/|\/$/g, "");
  const invite = path.match(/^(?:\+|joinchat\/)([A-Za-z0-9_-]+)$/);
  if (invite) return `join?invite=${invite[1]}`;
  if (!/^[A-Za-z0-9_]{4,32}$/.test(path) || path.toLowerCase() === "share") return null;
  let query = `resolve?domain=${path}`;
  u.searchParams.forEach((value, key) => {
    query += `&${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
  });
  return query;
}

export function openExternal(url: string) {
  const tg = telegramAppPath(url);

  if (typeof window !== "undefined" && window.NativeBrowser && tg) {
    try {
      // if Telegram is not installed the app stays visible: open the normal link
      const timer = window.setTimeout(() => {
        document.removeEventListener("visibilitychange", cancel);
        if (document.visibilityState === "visible") window.NativeBrowser?.open(url);
      }, 1500);
      const cancel = () => {
        window.clearTimeout(timer);
        document.removeEventListener("visibilitychange", cancel);
      };
      document.addEventListener("visibilitychange", cancel);
      window.NativeBrowser.open(`tg://${tg}`);
      return;
    } catch {
      // fall through to the old behaviour
    }
  }

  if (typeof window !== "undefined" && window.NativeBrowser) {
    try {
      window.NativeBrowser.open(url);
      return;
    } catch {
      // fall through to the browser behaviour below
    }
  }

  const isAndroid = typeof navigator !== "undefined" && /Android/i.test(navigator.userAgent);

  if (isAndroid) {
    try {
      const noScheme = url.replace(/^https?:\/\//, "");
      const intentUrl = tg
        ? `intent://${tg}#Intent;scheme=tg;action=android.intent.action.VIEW;launchFlags=0x10000000;S.browser_fallback_url=${encodeURIComponent(url)};end`
        : `intent://${noScheme}#Intent;scheme=https;action=android.intent.action.VIEW;launchFlags=0x10000000;end`;
      window.location.href = intentUrl;
      return;
    } catch {
      // fall through to the normal open below
    }
  }

  window.open(url, "_blank", "noopener,noreferrer");
}
