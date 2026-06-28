import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Search, ExternalLink, Star } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/tools")({
  head: () => ({
    meta: [
      { title: "מאגר כלים | פדגוגיה דיגיטלית" },
      { name: "description", content: "מאגר כלים דיגיטליים להוראה, הערכה ושיתוף פעולה — לסגל ההוראה באוניברסיטה הפתוחה." },
    ],
  }),
  component: ToolsPage,
});

const CATEGORIES = [
  { id: "all", label: "הכל" },
  { id: "assessment", label: "הערכה" },
  { id: "collaboration", label: "שיתוף פעולה" },
  { id: "content", label: "תוכן" },
  { id: "ai", label: "בינה מלאכותית" },
] as const;

type Tool = {
  id: string; name: string; description: string; category: string;
  url: string | null; image_url: string | null; is_free: boolean;
  featured: boolean; tags: string[];
};

function ToolsPage() {
  const [tools, setTools] = useState<Tool[]>([]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("all");

  useEffect(() => {
    supabase.from("tools").select("*").order("featured", { ascending: false }).then(({ data }) => setTools((data as Tool[]) || []));
  }, []);

  const filtered = useMemo(() => {
    return tools.filter((t) => {
      if (cat !== "all" && t.category !== cat) return false;
      if (!q) return true;
      const s = q.toLowerCase();
      return (
        t.name.toLowerCase().includes(s) ||
        t.description.toLowerCase().includes(s) ||
        t.tags.some((tag) => tag.toLowerCase().includes(s))
      );
    });
  }, [tools, q, cat]);

  return (
    <div className="pt-32 pb-20">
      <div className="mx-auto max-w-7xl px-6">
        <header className="mb-10 max-w-2xl">
          <span className="text-xs font-bold text-primary tracking-widest">TOOLS</span>
          <h1 className="mt-2 text-5xl font-extrabold">מאגר הכלים</h1>
          <p className="mt-3 text-muted-foreground">חיפוש וסינון כלים מומלצים להוראה דיגיטלית, להערכה, לשיתוף פעולה וליצירת תוכן.</p>
        </header>

        <div className="glass-light rounded-2xl p-3 flex flex-col md:flex-row gap-3 items-stretch md:items-center mb-6 sticky top-24 z-30">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="חיפוש לפי שם, תיאור או תגית…"
              className="w-full bg-background/70 rounded-xl pe-10 ps-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
          <div className="flex flex-wrap gap-1.5 overflow-x-auto">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                onClick={() => setCat(c.id)}
                className={
                  "px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all " +
                  (cat === c.id
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "bg-background/70 text-foreground/70 hover:text-foreground")
                }
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-3xl border-2 border-dashed border-border p-16 text-center text-muted-foreground">
            לא נמצאו כלים. אפשר להוסיף כלים חדשים דרך אזור הניהול.
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((t) => (
              <a
                key={t.id}
                href={t.url || "#"}
                target="_blank"
                rel="noreferrer"
                className="hover-lift group rounded-3xl overflow-hidden bg-card border border-border flex flex-col"
              >
                <div className="aspect-[16/10] relative overflow-hidden">
                  {t.image_url ? (
                    <img src={t.image_url} alt={t.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  ) : (
                    <div className="absolute inset-0 grid place-items-center text-white/90 text-4xl font-extrabold" style={{ background: "var(--gradient-warm)" }}>
                      {t.name?.[0]}
                    </div>
                  )}
                  <div className="absolute top-3 right-3 flex gap-1.5">
                    {t.featured && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase bg-white/95 text-foreground px-2 py-1 rounded-full">
                        <Star className="h-3 w-3 text-amber" /> מומלץ
                      </span>
                    )}
                    {t.is_free && (
                      <span className="text-[10px] font-bold uppercase bg-green text-white px-2 py-1 rounded-full">חינם</span>
                    )}
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-primary">{t.category}</span>
                  <h3 className="mt-1 text-lg font-extrabold">{t.name}</h3>
                  <p className="mt-2 text-sm text-muted-foreground line-clamp-3 flex-1">{t.description}</p>
                  {t.tags?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {t.tags.slice(0, 4).map((tag) => (
                        <span key={tag} className="text-[10px] px-2 py-0.5 rounded-md bg-muted text-muted-foreground">{tag}</span>
                      ))}
                    </div>
                  )}
                  <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                    פתיחה <ExternalLink className="h-3.5 w-3.5" />
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
