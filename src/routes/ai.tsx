import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Newspaper, Lightbulb, Link2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/ai")({
  head: () => ({
    meta: [
      { title: "מרכז AI | פדגוגיה דיגיטלית" },
      { name: "description", content: "חדשות, טיפים וקישורים לעולם הבינה המלאכותית בהוראה." },
    ],
  }),
  component: AIPage,
});

type Item = { id: string; title: string; description: string; category: string; content_date: string; url: string | null; image_url: string | null };

const TABS = [
  { id: "news", label: "חדשות", icon: Newspaper },
  { id: "tips", label: "טיפים", icon: Lightbulb },
  { id: "links", label: "קישורים", icon: Link2 },
] as const;

function AIPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [tab, setTab] = useState<"news" | "tips" | "links">("news");

  useEffect(() => {
    supabase.from("ai_content").select("*").order("content_date", { ascending: false }).then(({ data }) => setItems((data as Item[]) || []));
  }, []);

  const filtered = useMemo(() => items.filter((i) => i.category === tab), [items, tab]);

  return (
    <div className="pt-32 pb-20">
      <div className="mx-auto max-w-7xl px-6">
        <header className="mb-10 max-w-2xl">
          <span className="text-xs font-bold text-primary tracking-widest">AI CENTER</span>
          <h1 className="mt-2 text-5xl font-extrabold">מרכז ה‑<span className="text-gradient-warm">בינה המלאכותית</span></h1>
          <p className="mt-3 text-muted-foreground">חדשות, טיפים וקישורים מובחרים לכל מה שקשור ל‑AI בהוראה האקדמית.</p>
        </header>

        <div className="inline-flex p-1 bg-secondary rounded-2xl mb-8">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={
                "inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all " +
                (tab === t.id
                  ? "bg-card text-primary shadow-sm"
                  : "text-foreground/60 hover:text-foreground")
              }
            >
              <t.icon className="h-4 w-4" /> {t.label}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-3xl border-2 border-dashed border-border p-16 text-center text-muted-foreground">
            עדיין אין תוכן בקטגוריה זו. הוסיפו פריטים דרך אזור הניהול.
          </div>
        ) : tab === "tips" ? (
          <div className="grid gap-5 md:grid-cols-2">
            {filtered.map((item, idx) => (
              <article key={item.id} className="hover-lift rounded-3xl bg-card border border-border p-7 flex gap-5">
                <div className="shrink-0">
                  <div className="text-6xl font-extrabold leading-none text-gradient-pink">{String(idx + 1).padStart(2, "0")}</div>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-extrabold">{item.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>
                  {item.url && (
                    <a href={item.url} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:gap-2 transition-all">
                      להמשך <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : tab === "news" ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <a key={item.id} href={item.url || "#"} target="_blank" rel="noreferrer" className="hover-lift rounded-3xl bg-card border border-border overflow-hidden flex flex-col">
                <div className="aspect-[16/10] relative">
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="absolute inset-0" style={{ background: "var(--gradient-hero)" }} />
                  )}
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <span className="text-xs text-muted-foreground">{item.content_date}</span>
                  <h3 className="mt-1 text-lg font-extrabold">{item.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground line-clamp-3 flex-1">{item.description}</p>
                </div>
              </a>
            ))}
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {filtered.map((item) => (
              <a key={item.id} href={item.url || "#"} target="_blank" rel="noreferrer" className="hover-lift group rounded-2xl bg-card border border-border p-5 flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold">{item.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-1">{item.description}</p>
                </div>
                <ExternalLink className="h-4 w-4 text-primary group-hover:scale-110 transition-transform" />
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
