import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { articles } from "@/lib/articles";
import { PublicShell } from "@/pages/PublicHome";

export default function Learn() {
  const { slug } = useParams();
  const article = articles.find((a) => a.slug === slug);

  useEffect(() => {
    document.title = `${article?.title ?? "Learn Trading"} | Live Signals`;
    const url = `https://livesignals29.online/learn${article ? `/${article.slug}` : ""}`;
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", url);
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", article?.summary ?? "Beginner lessons on gold, forex and risk management.");
    window.scrollTo(0, 0);
  }, [article]);

  if (!article) {
    return (
      <PublicShell>
        <h1 className="text-2xl font-bold">Learn Trading</h1>
        {articles.map((a) => (
          <Link key={a.slug} to={`/learn/${a.slug}`} className="block rounded-2xl border border-border bg-card p-4">
            <h2 className="font-semibold">{a.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{a.summary}</p>
          </Link>
        ))}
      </PublicShell>
    );
  }

  return (
    <PublicShell>
      <article className="space-y-4 leading-relaxed">
        <h1 className="text-2xl font-bold">{article.title}</h1>
        {article.sections.map(([heading, text]) => (
          <section key={heading}>
            <h2 className="mb-1 text-lg font-semibold">{heading}</h2>
            <p>{text}</p>
          </section>
        ))}
      </article>
      <Link to="/learn" className="inline-block py-2 underline">All lessons</Link>
    </PublicShell>
  );
}
