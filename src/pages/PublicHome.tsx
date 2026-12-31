import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { articles } from "@/lib/articles";

const PLAY = "https://play.google.com/store/apps/details?id=co.median.android.krkqyaz";

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* the app's bottom menu and chat button are for members, so hide them on public pages */}
      <style>{'nav.fixed.bottom-0, button[aria-label="Live Support"] { display: none !important; }'}</style>
      <header className="flex items-center justify-between border-b border-border bg-card px-4 py-3">
        <Link to="/" className="text-lg font-bold">Live Signals</Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link to="/learn" className="py-2">Learn</Link>
          <Link to="/login" className="rounded-full bg-emerald-700 px-4 py-2 font-semibold text-white">Log in</Link>
        </nav>
      </header>
      <main className="mx-auto max-w-2xl space-y-6 p-4">{children}</main>
      <footer className="mx-auto max-w-2xl space-y-3 p-4 text-sm text-muted-foreground">
        <p className="rounded-xl border border-border p-3">
          Risk warning: trading forex, gold and crypto carries a high risk of losing money. Nothing here is
          financial advice, and no signal guarantees profit.
        </p>
        <nav className="flex flex-wrap gap-4">
          {[["/about", "About"], ["/contact", "Contact"], ["/learn", "Learn"], ["/privacy", "Privacy"], ["/terms", "Terms"]].map(
            ([to, label]) => <Link key={to} to={to} className="py-1 underline">{label}</Link>
          )}
        </nav>
      </footer>
    </div>
  );
}

const FEATURES = [
  ["Clear signal levels", "Each signal shows the entry price, take-profit targets and a stop-loss, so you know the planned exit before you enter."],
  ["Updates and alerts", "Get notified when a signal opens, reaches a target or closes, including the ones that hit stop-loss."],
  ["Planning tools", "Use the lot size calculator, economic calendar and trade journal to plan and review your own decisions."],
];

export default function PublicHome() {
  return (
    <PublicShell>
      <section className="rounded-3xl bg-gradient-to-br from-emerald-700 to-sky-700 p-6 text-white">
        <h1 className="text-2xl font-bold leading-tight">Gold, Forex and Crypto trading signals</h1>
        <p className="mt-2 text-sm">
          Live Signals shares trade ideas with entry, take-profit and stop-loss levels, together with simple
          lessons that help you understand the market and manage risk.
        </p>
        <Link to="/signup" className="mt-4 block rounded-xl bg-white py-3 text-center font-bold text-emerald-800">
          Create free account
        </Link>
        <a href={PLAY} className="mt-2 block rounded-xl border-2 border-white py-3 text-center font-bold">
          Get it on Google Play
        </a>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">What you get</h2>
        {FEATURES.map(([title, text]) => (
          <div key={title} className="rounded-2xl border border-border bg-card p-4">
            <h3 className="font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{text}</p>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Learn trading</h2>
        {articles.map((a) => (
          <Link key={a.slug} to={`/learn/${a.slug}`} className="block rounded-2xl border border-border bg-card p-4">
            <h3 className="font-semibold">{a.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{a.summary}</p>
          </Link>
        ))}
      </section>
    </PublicShell>
  );
}
