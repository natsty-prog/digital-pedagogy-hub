import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useAuth } from "@/hooks/useAuth";
import { Logo } from "@/components/Logo";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "כניסה | פדגוגיה דיגיטלית" }] }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) navigate({ to: "/admin" });
  }, [loading, user, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    if (mode === "signup") {
      const { error } = await supabase.auth.signUp({
        email, password,
        options: { emailRedirectTo: `${window.location.origin}/admin` },
      });
      if (error) toast.error(error.message);
      else toast.success("נרשמתם בהצלחה — מעבירים אתכם");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) toast.error(error.message);
      else toast.success("ברוכים הבאים");
    }
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      <div className="relative hidden lg:block bg-ink overflow-hidden">
        <div className="absolute inset-0" style={{ background: "var(--gradient-hero)" }} />
        <div className="grain" />
        <div className="relative z-10 p-12 h-full flex flex-col justify-between text-white">
          <Logo inverse />
          <div>
            <h2 className="text-5xl font-extrabold leading-tight">אזור הניהול<br/><span className="text-gradient-warm">של הפדגוגיה הדיגיטלית</span></h2>
            <p className="mt-4 text-white/70 max-w-md">ניהול כלים, ניוזלטר, תכני AI ומשתמשי המערכת — במקום אחד.</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center p-8">
        <form onSubmit={submit} className="w-full max-w-sm space-y-5">
          <div className="lg:hidden mb-4"><Logo /></div>
          <h1 className="text-3xl font-extrabold">{mode === "login" ? "כניסה למערכת" : "הרשמה"}</h1>
          <p className="text-sm text-muted-foreground">
            {mode === "login" ? "התחברות עם דוא״ל וסיסמה." : "פתיחת חשבון חדש. גישת ניהול תוענק על‑ידי מנהלת קיימת."}
          </p>

          <div>
            <label className="text-sm font-bold mb-1.5 block">דוא״ל</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl bg-background border border-border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/40" />
          </div>
          <div>
            <label className="text-sm font-bold mb-1.5 block">סיסמה</label>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} minLength={6}
              className="w-full rounded-xl bg-background border border-border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/40" />
          </div>

          <button type="submit" disabled={submitting}
            className="btn-glow w-full inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold text-white disabled:opacity-60"
            style={{ background: "var(--gradient-pink)" }}>
            {submitting ? "רגע…" : mode === "login" ? "כניסה" : "הרשמה"}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </button>

          <div className="relative my-2">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
            <div className="relative flex justify-center text-xs"><span className="bg-background px-2 text-muted-foreground">או</span></div>
          </div>

          <button
            type="button"
            disabled={googleSubmitting}
            onClick={async () => {
              setGoogleSubmitting(true);
              try {
                const result = await lovable.auth.signInWithOAuth("google", {
                  redirect_uri: `${window.location.origin}/admin`,
                  extraParams: { prompt: "select_account" },
                });
                if (result.error) {
                  toast.error(result.error.message || "שגיאה בכניסה עם Google");
                  return;
                }
                if (!result.redirected) navigate({ to: "/admin" });
              } catch (error) {
                toast.error(error instanceof Error ? error.message : "שגיאה בכניסה עם Google");
              } finally {
                setGoogleSubmitting(false);
              }
            }}
            className="w-full inline-flex items-center justify-center gap-3 rounded-2xl border border-border bg-background px-6 py-3 text-sm font-bold hover:bg-muted transition disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            {googleSubmitting ? "מעבירים ל‑Google…" : "כניסה עם Google"}
          </button>

          <div className="text-sm text-center">
            {mode === "login" ? (
              <>אין חשבון? <button type="button" onClick={() => setMode("signup")} className="font-bold text-primary">הרשמה</button></>
            ) : (
              <>יש כבר חשבון? <button type="button" onClick={() => setMode("login")} className="font-bold text-primary">כניסה</button></>
            )}
          </div>

          <div className="text-center"><Link to="/" className="text-xs text-muted-foreground hover:text-foreground">חזרה לאתר →</Link></div>
        </form>
      </div>
    </div>
  );
}
