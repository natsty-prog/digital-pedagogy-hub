import { Link, useRouterState } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Menu, X, Settings } from "lucide-react";
import { Logo } from "./Logo";

const nav = [
  { to: "/", label: "בית" },
  { to: "/tools", label: "מאגר כלים" },
  { to: "/newsletter", label: "ניוזלטר" },
  { to: "/ai", label: "מרכז AI" },
  { to: "/contact", label: "יצירת קשר" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={
          "fixed top-0 inset-x-0 z-50 transition-all duration-500 " +
          (scrolled ? "py-2" : "py-4")
        }
      >
        <div className="mx-auto max-w-7xl px-4">
          <div
            className={
              "glass-light flex items-center justify-between gap-3 rounded-2xl px-4 py-2.5 transition-all " +
              (scrolled ? "shadow-[0_10px_40px_-15px_rgba(35,31,32,0.25)]" : "")
            }
          >
            <Logo />
            <nav className="hidden md:flex items-center gap-1">
              {nav.map((n) => {
                const active = path === n.to;
                return (
                  <Link
                    key={n.to}
                    to={n.to}
                    className={
                      "px-3.5 py-2 text-sm font-medium rounded-lg transition-colors " +
                      (active
                        ? "text-primary bg-primary/10"
                        : "text-foreground/70 hover:text-foreground hover:bg-foreground/5")
                    }
                  >
                    {n.label}
                  </Link>
                );
              })}
            </nav>
            <div className="flex items-center gap-1.5">
              <Link
                to="/admin"
                className="hidden md:inline-grid place-items-center h-9 w-9 rounded-lg text-foreground/60 hover:text-primary hover:bg-primary/10 transition-colors"
                aria-label="ניהול"
              >
                <Settings className="h-4 w-4" />
              </Link>
              <button
                aria-label="פתיחת תפריט"
                className="md:hidden grid place-items-center h-10 w-10 rounded-lg hover:bg-foreground/5"
                onClick={() => setOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-[60] md:hidden">
          <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm animate-fade-up" onClick={() => setOpen(false)} />
          <aside className="absolute right-0 top-0 h-full w-[80%] max-w-sm bg-background shadow-2xl p-6 flex flex-col gap-2 animate-fade-up">
            <div className="flex items-center justify-between mb-6">
              <Logo />
              <button onClick={() => setOpen(false)} className="grid place-items-center h-10 w-10 rounded-lg hover:bg-foreground/5" aria-label="סגירה">
                <X className="h-5 w-5" />
              </button>
            </div>
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className="px-4 py-3 text-base font-semibold rounded-xl hover:bg-foreground/5"
              >
                {n.label}
              </Link>
            ))}
            <Link
              to="/admin"
              onClick={() => setOpen(false)}
              className="mt-3 px-4 py-3 text-base font-semibold rounded-xl bg-primary/10 text-primary"
            >
              <Settings className="inline h-4 w-4 ms-2" /> ניהול
            </Link>
          </aside>
        </div>
      )}
    </>
  );
}
