import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, MapPin, Calendar, Linkedin, Youtube, Send } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "יצירת קשר | פדגוגיה דיגיטלית" },
      { name: "description", content: "יצירת קשר עם צוות פדגוגיה דיגיטלית באוניברסיטה הפתוחה." },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [sending, setSending] = useState(false);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSending(true);
    setTimeout(() => {
      setSending(false);
      toast.success("הפנייה התקבלה — נחזור אליכם בהקדם");
      (e.target as HTMLFormElement).reset();
    }, 700);
  };

  return (
    <div className="pt-32 pb-20">
      <div className="mx-auto max-w-7xl px-6 grid gap-10 lg:grid-cols-[1fr_360px]">
        <section>
          <header className="mb-8 max-w-2xl">
            <span className="text-xs font-bold text-primary tracking-widest">CONTACT</span>
            <h1 className="mt-2 text-5xl font-extrabold">בואו ליצור קשר</h1>
            <p className="mt-3 text-muted-foreground">שאלה, רעיון או בקשה להדרכה — נשמח לשמוע. הטופס מותאם לכלל סגל ההוראה.</p>
          </header>

          <form onSubmit={onSubmit} className="rounded-3xl bg-card border border-border p-7 grid gap-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="שם מלא" name="name" required />
              <Field label="כתובת דוא״ל" name="email" type="email" required />
            </div>
            <Field label="נושא" name="subject" />
            <div>
              <label className="text-sm font-bold mb-1.5 block">תוכן הפנייה</label>
              <textarea
                name="message"
                required
                rows={6}
                className="w-full rounded-xl bg-background border border-border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
            <button
              type="submit"
              disabled={sending}
              className="btn-glow inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold text-white disabled:opacity-60"
              style={{ background: "var(--gradient-pink)" }}
            >
              {sending ? "שולחים…" : <>שליחת פנייה <Send className="h-4 w-4" /></>}
            </button>
          </form>
        </section>

        <aside className="space-y-5">
          <div className="rounded-3xl p-6 text-white" style={{ background: "var(--gradient-warm)" }}>
            <Calendar className="h-6 w-6" />
            <h3 className="mt-3 text-xl font-extrabold">סדנאות והדרכות</h3>
            <p className="mt-2 text-sm text-white/85">סדנאות חודשיות לסגל ההוראה — כלים, AI ופדגוגיה.</p>
            <p className="mt-3 text-xs font-bold uppercase tracking-wider">להרשמה: keren.eis@gmail.com</p>
          </div>

          <InfoRow icon={Mail} title="דוא״ל" value="keren.eis@gmail.com" />
          <InfoRow icon={MapPin} title="כתובת" value="האוניברסיטה הפתוחה, רעננה" />

          <div className="rounded-3xl border border-border p-6">
            <h3 className="text-sm font-bold mb-3">עקבו אחרינו</h3>
            <div className="flex gap-2">
              <SocialBtn icon={Linkedin} />
              <SocialBtn icon={Youtube} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Field({ label, name, type = "text", required }: { label: string; name: string; type?: string; required?: boolean }) {
  return (
    <div>
      <label className="text-sm font-bold mb-1.5 block">{label}</label>
      <input
        name={name} type={type} required={required}
        className="w-full rounded-xl bg-background border border-border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/40"
      />
    </div>
  );
}

function InfoRow({ icon: Icon, title, value }: { icon: any; title: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border p-5 flex items-center gap-4 bg-card">
      <div className="grid place-items-center h-10 w-10 rounded-xl bg-primary/10 text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <div className="text-xs text-muted-foreground">{title}</div>
        <div className="font-extrabold">{value}</div>
      </div>
    </div>
  );
}

function SocialBtn({ icon: Icon }: { icon: any }) {
  return (
    <a href="#" className="grid place-items-center h-10 w-10 rounded-xl bg-secondary hover:bg-primary hover:text-white transition-colors">
      <Icon className="h-4 w-4" />
    </a>
  );
}
