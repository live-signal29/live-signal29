import { ReactNode, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { isNativeApp } from "@/lib/nativeAuth";
import PublicHome from "@/pages/PublicHome";

// Website visitors who are not logged in see the public page.
// Logged-in users and the Android apps get the same screen as before.
const inApp = () =>
  isNativeApp() || !!(window as any).NativeBrowser || /median|gonative/i.test(navigator.userAgent);

export default function HomeGate({ children }: { children: ReactNode }) {
  const [signedIn, setSignedIn] = useState<boolean | null>(inApp() ? true : null);

  useEffect(() => {
    if (inApp()) return;
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setSignedIn(!!session));
    return () => data.subscription.unsubscribe();
  }, []);

  if (signedIn === null) return null;
  return signedIn ? <>{children}</> : <PublicHome />;
}
