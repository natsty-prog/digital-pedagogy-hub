import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Sparkles, Wrench, Mail, Brain, Star } from "lucide-react";
import { MeshHero } from "@/components/MeshHero";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "פדגוגיה דיגיטלית | הוראה חכמה מתחילה כאן" },
      { name: "description", content: "מרכז הידע והכלים לסגל ההוראה באוניברסיטה הפתוחה — כלים דיגיטליים, ניוזלטר ומרכז AI." },
    ],
  }),
  component: Home,
});

type Tool = { id: string; name: string; description: string; category: string; image_url: string | null; url: string | null; tags: string[] };
type Newsletter = { id: string; issue_number: number; title: string; description: string; cover_image_url: string | null; pdf_url: string | null; issue_date: string };

function Home() {
  const [featuredTools, setFeaturedTools] = useState<Tool[]>([]);
  const [latestNewsletter, setLatestNewsletter] = useState<Newsletter | null>(null);

  useEffect(() => {
    supabase.from("tools").select("*").eq("featured", true).limit(6).then(({ data }) => setFeaturedTools((data as Tool[]) || []));
    supabase
      .from("newsletters")
      .select("*")
      .order("issue_date", { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => setLatestNewsletter(data as Newsletter | null));
  }, []);

  const hubs = [
    { to: "/tools", icon: Wrench, title: "מאגר כלים", desc: "אוסף סקור של כלים דיגיטליים להוראה ולהערכה.", color: "var(--pink)" },
    { to: "/newsletter", icon: Mail, title: "ניוזלטר", desc: "ארכיון גיליונות ועדכונים מהשטח.", color: "var(--amber)" },
    { to: "/ai", icon: Brain, title: "מרכז AI", desc: "חדשות, טיפים וקישורים לעולם הבינה המלאכותית.", color: "var(--green)" },
  ] as const;

  return (
    <>
      <MeshHero>
        <div className="glass rounded-3xl p-8 md:p-14 max-w-3xl mx-auto text-center animate-fade-up">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-semibold tracking-wide">
            <Sparkles className="h-3.5 w-3.5" /> חדשנות בלמידה
          </span>
          <h1 className="mt-6 text-5xl md:text-7xl font-extrabold leading-[1.05] tracking-tight">
            הוראה חכמה <br />
            <span className="text-gradient-warm">מתחילה כאן</span>
          </h1>
          <p className="mt-5 text-lg md:text-xl text-white/75 max-w-xl mx-auto">
            מרכז הידע והכלים לסגל ההוראה באוניברסיטה הפתוחה
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/tools"
              className="btn-glow inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold text-white"
              style={{ background: "var(--gradient-pink)" }}
            >
              למאגר הכלים <ArrowLeft className="h-4 w-4" />
            </Link>
            <Link
              to="/ai"
              className="inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold text-white glass border border-white/30 hover:bg-white/15 transition-colors"
            >
              מרכז ה‑AI <Brain className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mt-10 hidden md:flex justify-center gap-3 text-white/60 text-xs animate-float-slow">
          <span>גללו לגלות עוד</span>
        </div>
      </MeshHero>

      {/* Hub cards */}
      <section className="mx-auto max-w-7xl px-6 -mt-20 relative z-20">
        <div className="grid gap-5 md:grid-cols-3">
          {hubs.map((h, i) => (
            <Link
              key={h.to}
              to={h.to}
              className="hover-lift group glass-light rounded-3xl p-7 bg-card animate-fade-up"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div
                className="grid place-items-center h-12 w-12 rounded-2xl text-white shadow-lg"
                style={{ background: h.color }}
              >
                <h.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-xl font-extrabold">{h.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{h.desc}</p>
              <div className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-primary group-hover:gap-2 transition-all">
                להמשך <ArrowLeft className="h-4 w-4" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured tools */}
      <section className="mx-auto max-w-7xl px-6 mt-28">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold text-primary tracking-widest">FEATURED</span>
            <h2 className="mt-2 text-4xl font-extrabold">כלים נבחרים</h2>
          </div>
          <Link to="/tools" className="text-sm font-semibold text-primary hover:gap-2 inline-flex items-center gap-1 transition-all">
            לכל הכלים <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>

        {featuredTools.length === 0 ? (
          <EmptyState text="כלים נבחרים יופיעו כאן ברגע שיתווספו דרך ממשק הניהול." />
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {featuredTools.map((t) => (
              <a
                key={t.id}
                href={t.url || "#"}
                target="_blank"
                rel="noreferrer"
                className="hover-lift group rounded-3xl overflow-hidden bg-card border border-border"
              >
                <div className="aspect-[16/9] bg-gradient-to-br from-pink/20 via-amber/15 to-green/20 relative overflow-hidden">
                  {t.image_url ? (
                    <img src={t.image_url} alt={t.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="absolute inset-0 grid place-items-center text-white/80 text-3xl font-extrabold" style={{ background: "var(--gradient-warm)" }}>
                      {t.name?.[0]}
                    </div>
                  )}
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 text-[10px] font-bold uppercase bg-white/95 text-foreground px-2 py-1 rounded-full">
                    <Star className="h-3 w-3 text-amber" /> מומלץ
                  </span>
                </div>
                <div className="p-5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-primary">{t.category}</span>
                  <h3 className="mt-1 text-lg font-extrabold">{t.name}</h3>
                  <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{t.description}</p>
                </div>
              </a>
            ))}
          </div>
        )}
      </section>

      {/* Newsletter teaser */}
      <section className="mx-auto max-w-7xl px-6 mt-28">
        <div className="grid gap-12 md:grid-cols-2 items-center">
          <div>
            <span className="text-xs font-bold text-primary tracking-widest">הניוזלטר האחרון</span>
            <h2 className="mt-2 text-4xl font-extrabold">{latestNewsletter?.title || "כל מה שחדש בעולם ההוראה הדיגיטלית"}</h2>
            <p className="mt-4 text-muted-foreground max-w-md">
              {latestNewsletter?.description || "הירשמו לקבל עדכונים שוטפים: כלים חדשים, תובנות מהשטח ומגמות AI להוראה."}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/newsletter" className="btn-glow inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold text-white" style={{ background: "var(--gradient-pink)" }}>
                לארכיון הגיליונות <ArrowLeft className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <div className="relative perspective-[1200px] flex justify-center">
            <div
              className="w-[280px] md:w-[340px] aspect-[3/4] rounded-2xl shadow-[0_40px_80px_-30px_rgba(193,30,107,0.5)] overflow-hidden animate-float-slow"
              style={{
                transform: "rotateY(-18deg) rotateX(6deg)",
                background: latestNewsletter?.cover_image_url ? undefined : "var(--gradient-pink)",
              }}
            >
              {latestNewsletter?.cover_image_url ? (
                <img src={latestNewsletter.cover_image_url} alt={latestNewsletter.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full grid place-items-center text-white p-8 text-center">
                  <div>
                    <div className="text-xs font-bold tracking-widest opacity-80">גיליון #{latestNewsletter?.issue_number ?? "01"}</div>
                    <div className="mt-3 text-3xl font-extrabold">פדגוגיה דיגיטלית</div>
                    <div className="mt-2 text-sm opacity-80">העתיד של ההוראה</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-3xl border-2 border-dashed border-border p-12 text-center text-muted-foreground">
      {text}
    </div>
  );
}
