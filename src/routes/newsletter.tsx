import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Download, BookOpen, Calendar } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/newsletter")({
  head: () => ({
    meta: [
      { title: "ניוזלטר | פדגוגיה דיגיטלית" },
      { name: "description", content: "ארכיון גיליונות הניוזלטר של פדגוגיה דיגיטלית באוניברסיטה הפתוחה." },
    ],
  }),
  component: NewsletterPage,
});

type N = {
  id: string; issue_number: number; title: string; description: string;
  issue_date: string; cover_image_url: string | null; pdf_url: string | null; featured: boolean;
};

function NewsletterPage() {
  const [items, setItems] = useState<N[]>([]);

  useEffect(() => {
    supabase.from("newsletters").select("*").order("issue_date", { ascending: false }).then(({ data }) => setItems((data as N[]) || []));
  }, []);

  const featured = items.find((i) => i.featured) || items[0];
  const rest = items.filter((i) => i.id !== featured?.id);

  return (
    <div className="pt-32 pb-20">
      <div className="mx-auto max-w-7xl px-6">
        <header className="mb-12 max-w-2xl">
          <span className="text-xs font-bold text-primary tracking-widest">NEWSLETTER</span>
          <h1 className="mt-2 text-5xl font-extrabold">ארכיון גיליונות</h1>
          <p className="mt-3 text-muted-foreground">קראו או הורידו את כל גיליונות הניוזלטר של פדגוגיה דיגיטלית.</p>
        </header>

        {featured && (
          <article className="rounded-3xl overflow-hidden mb-12 grid md:grid-cols-2 text-white" style={{ background: "var(--gradient-pink)" }}>
            <div className="p-10 md:p-14 order-2 md:order-1">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-bold">
                גיליון נבחר
              </span>
              <h2 className="mt-5 text-4xl md:text-5xl font-extrabold leading-tight">{featured.title}</h2>
              <p className="mt-4 text-white/85">{featured.description}</p>
              <div className="mt-6 flex items-center gap-4 text-sm text-white/80">
                <span className="inline-flex items-center gap-1.5"><BookOpen className="h-4 w-4" /> גיליון #{featured.issue_number}</span>
                <span className="inline-flex items-center gap-1.5"><Calendar className="h-4 w-4" /> {featured.issue_date}</span>
              </div>
              {featured.pdf_url && (
                <a href={featured.pdf_url} target="_blank" rel="noreferrer" className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-white text-primary px-6 py-3 text-sm font-bold hover:scale-105 transition-transform">
                  <Download className="h-4 w-4" /> הורדת PDF
                </a>
              )}
            </div>
            <div className="aspect-[4/3] md:aspect-auto bg-white/10 order-1 md:order-2 relative">
              {featured.cover_image_url ? (
                <img src={featured.cover_image_url} alt={featured.title} className="w-full h-full object-cover" />
              ) : (
                <div className="absolute inset-0 grid place-items-center text-white/90 text-6xl font-extrabold">#{featured.issue_number}</div>
              )}
            </div>
          </article>
        )}

        {rest.length === 0 && !featured && (
          <div className="rounded-3xl border-2 border-dashed border-border p-16 text-center text-muted-foreground">
            עדיין אין גיליונות. אפשר להוסיף דרך אזור הניהול.
          </div>
        )}

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((n) => (
            <article key={n.id} className="hover-lift rounded-3xl bg-card border border-border overflow-hidden flex flex-col">
              <div className="aspect-[3/2] bg-muted relative">
                {n.cover_image_url ? (
                  <img src={n.cover_image_url} alt={n.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="absolute inset-0 grid place-items-center text-white/90 text-4xl font-extrabold" style={{ background: "var(--gradient-warm)" }}>
                    #{n.issue_number}
                  </div>
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span>גיליון #{n.issue_number}</span><span>·</span><span>{n.issue_date}</span>
                </div>
                <h3 className="mt-2 text-lg font-extrabold">{n.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground line-clamp-2 flex-1">{n.description}</p>
                <div className="mt-4 flex items-center gap-3 text-sm">
                  {n.pdf_url && (
                    <a href={n.pdf_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-primary hover:gap-2 transition-all">
                      <BookOpen className="h-4 w-4" /> לקריאה
                    </a>
                  )}
                  {n.pdf_url && (
                    <a href={n.pdf_url} download className="inline-flex items-center gap-1.5 font-semibold text-muted-foreground hover:text-foreground">
                      <Download className="h-4 w-4" /> PDF
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
