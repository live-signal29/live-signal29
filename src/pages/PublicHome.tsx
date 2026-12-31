import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { articles } from "@/lib/articles";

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

const CSS = `
.ls{margin:-1rem;padding:1rem;background:#070b16;color:#e8eefc;overflow:hidden;position:relative}
.ls a{text-decoration:none;color:inherit}
.ls .orb{position:absolute;width:260px;height:260px;border-radius:50%;filter:blur(70px);opacity:.45;animation:float 9s ease-in-out infinite alternate}
.ls .o1{background:#10b981;top:-60px;left:-80px}.ls .o2{background:#0ea5e9;top:220px;right:-110px;animation-delay:-4s}
.ls section{position:relative;margin-bottom:28px;animation:rise .8s ease both}
.ls h1{font-size:34px;line-height:1.12;font-weight:800;margin:18px 0 12px}
.ls h2{font-size:20px;font-weight:800;margin:0 0 12px}
.ls .grad{background:linear-gradient(90deg,#34d399,#38bdf8,#fbbf24,#34d399);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:shine 6s linear infinite}
.ls p{color:#a7b3cc}
.ls .pill{display:inline-flex;gap:8px;align-items:center;border:1px solid #1f2b45;border-radius:99px;padding:6px 14px;font-size:13px}
.ls .dot{width:8px;height:8px;border-radius:50%;background:#34d399;animation:pulse 1.6s infinite}
.ls .btn{display:block;text-align:center;border-radius:14px;padding:15px;font-weight:700;margin-top:12px}
.ls .main{background:linear-gradient(90deg,#059669,#0284c7);color:#fff;animation:glow 2.4s ease-in-out infinite}
.ls .ghost{border:1px solid #334155}
.ls .card{background:rgba(18,26,44,.9);border:1px solid #223050;border-radius:20px;padding:16px;margin-bottom:12px;transition:transform .2s,border-color .2s}
.ls .card:active,.ls .card:hover{transform:translateY(-3px);border-color:#34d399}
.ls .chart{display:block;width:100%;height:120px}
.ls .c{transform-origin:center;transform-box:fill-box;animation:grow 1s ease both}
.ls .line{stroke-dasharray:600;stroke-dashoffset:600;animation:draw 2.4s .5s ease forwards}
.ls .row{display:flex;justify-content:space-between;padding:8px 0;border-top:1px solid #1f2b45}
.ls .ticker{display:flex;gap:28px;width:max-content;white-space:nowrap;font-weight:700;color:#7dd3fc;animation:tick 16s linear infinite}
.ls .icon{font-size:26px;display:inline-block;animation:float 3s ease-in-out infinite alternate}
@keyframes float{to{transform:translate(12px,18px)}}
@keyframes rise{from{opacity:0;transform:translateY(24px)}}
@keyframes shine{to{background-position:300% 0}}
@keyframes pulse{50%{opacity:.3;transform:scale(1.5)}}
@keyframes glow{50%{box-shadow:0 0 28px #0ea5e9}}
@keyframes grow{from{transform:scaleY(0)}}
@keyframes draw{to{stroke-dashoffset:0}}
@keyframes tick{to{transform:translateX(-50%)}}
@media (prefers-reduced-motion:reduce){.ls *{animation:none!important}.ls .line{stroke-dashoffset:0}}
`;

const HERO = `<div class="orb o1"></div><div class="orb o2"></div>
<section><span class="pill"><span class="dot"></span>Gold · Forex · Crypto</span>
<h1>Trade with a plan,<br><span class="grad">not with a guess.</span></h1>
<p>Signals with entry, take-profit and stop-loss levels, plus simple lessons that help you manage risk.</p>
<a class="btn main" href="/signup">Create free account →</a>
<a class="btn ghost" href="https://play.google.com/store/apps/details?id=co.median.android.krkqyaz">▶ Get it on Google Play</a></section>
<section class="card"><div style="display:flex;justify-content:space-between"><b>XAU/USD</b><span style="color:#fbbf24;font-size:12px">EXAMPLE ONLY</span></div>
<svg class="chart" viewBox="0 0 340 120"><g class="c" style="animation-delay:0.00s"><path d="M21 60V110" stroke="#34d399"/><rect x="14" y="70" width="14" height="30" rx="3" fill="#34d399"/></g><g class="c" style="animation-delay:0.12s"><path d="M53 52V98" stroke="#34d399"/><rect x="46" y="62" width="14" height="26" rx="3" fill="#34d399"/></g><g class="c" style="animation-delay:0.24s"><path d="M85 56V98" stroke="#f87171"/><rect x="78" y="66" width="14" height="22" rx="3" fill="#f87171"/></g><g class="c" style="animation-delay:0.36s"><path d="M117 40V94" stroke="#34d399"/><rect x="110" y="50" width="14" height="34" rx="3" fill="#34d399"/></g><g class="c" style="animation-delay:0.48s"><path d="M149 34V78" stroke="#34d399"/><rect x="142" y="44" width="14" height="24" rx="3" fill="#34d399"/></g><g class="c" style="animation-delay:0.60s"><path d="M181 42V82" stroke="#f87171"/><rect x="174" y="52" width="14" height="20" rx="3" fill="#f87171"/></g><g class="c" style="animation-delay:0.72s"><path d="M213 24V80" stroke="#34d399"/><rect x="206" y="34" width="14" height="36" rx="3" fill="#34d399"/></g><g class="c" style="animation-delay:0.84s"><path d="M245 18V60" stroke="#34d399"/><rect x="238" y="28" width="14" height="22" rx="3" fill="#34d399"/></g><g class="c" style="animation-delay:0.96s"><path d="M277 26V64" stroke="#f87171"/><rect x="270" y="36" width="14" height="18" rx="3" fill="#f87171"/></g><g class="c" style="animation-delay:1.08s"><path d="M309 6V60" stroke="#34d399"/><rect x="302" y="16" width="14" height="34" rx="3" fill="#34d399"/></g><polyline class="line" points="20,96 52,78 84,84 116,66 148,56 180,62 212,48 244,38 276,46 320,20" fill="none" stroke="#38bdf8" stroke-width="2.5"/></svg>
<div class="row"><span>Entry</span><b>2000</b></div><div class="row"><span>Take profit</span><b style="color:#34d399">2010</b></div><div class="row"><span>Stop loss</span><b style="color:#f87171">1995</b></div></section>
<section style="overflow:hidden"><div class="ticker"><span>GOLD</span><span>EUR/USD</span><span>BTC</span><span>GBP/USD</span><span>ETH</span><span>NASDAQ</span><span>SILVER</span><span>GOLD</span><span>EUR/USD</span><span>BTC</span><span>GBP/USD</span><span>ETH</span><span>NASDAQ</span><span>SILVER</span></div></section>
<section><h2>What you get</h2>
<div class="card"><span class="icon">🎯</span><h3><b>Clear signal levels</b></h3><p>Know the entry, targets and stop-loss before you take a trade.</p></div>
<div class="card"><span class="icon">🔔</span><h3><b>Updates and alerts</b></h3><p>Hear when a signal opens, hits a target or closes, including losses.</p></div>
<div class="card"><span class="icon">🧮</span><h3><b>Planning tools</b></h3><p>Lot size calculator, economic calendar and trade journal.</p></div></section>`;

export default function PublicHome() {
  return (
    <PublicShell>
      <div className="ls">
        <style>{CSS}</style>
        {/* static markup written above, with no user data in it */}
        <div dangerouslySetInnerHTML={{ __html: HERO }} />
        <section>
          <h2>Learn trading</h2>
          {articles.map((a) => (
            <Link key={a.slug} to={`/learn/${a.slug}`} className="card" style={{ display: "block" }}>
              <h3><b>{a.title}</b> →</h3>
              <p>{a.summary}</p>
            </Link>
          ))}
        </section>
      </div>
    </PublicShell>
  );
}
