import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { LogOut, Plus, Pencil, Trash2, Wrench, Mail, Brain, Users, Settings as SettingsIcon, Star, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useServerFn } from "@tanstack/react-start";
import { inviteAdminByEmail } from "@/lib/admin-users.functions";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "ניהול | פדגוגיה דיגיטלית" }] }),
  component: AdminPage,
});

type Tab = "tools" | "newsletters" | "ai" | "users" | "settings";

const TABS: { id: Tab; label: string; icon: any }[] = [
  { id: "tools", label: "כלים", icon: Wrench },
  { id: "newsletters", label: "ניוזלטר", icon: Mail },
  { id: "ai", label: "AI", icon: Brain },
  { id: "users", label: "מנהלות ומנהלים", icon: Users },
  { id: "settings", label: "הגדרות", icon: SettingsIcon },
];

function AdminPage() {
  const { user, isAdmin, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("tools");
  const [hasAnyAdmin, setHasAnyAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/login" });
  }, [loading, user, navigate]);

  // Bootstrap: if no admin exists yet, allow first signed-in user to claim admin.
  useEffect(() => {
    if (!user) return;
    supabase.from("user_roles").select("user_id", { count: "exact", head: true }).eq("role", "admin")
      .then(({ count }) => setHasAnyAdmin((count ?? 0) > 0));
  }, [user, isAdmin]);

  const claimAdmin = async () => {
    if (!user) return;
    const { error } = await supabase.from("user_roles").insert({ user_id: user.id, role: "admin" });
    if (error) toast.error(error.message);
    else { toast.success("הוגדרתם כמנהלים"); window.location.reload(); }
  };

  if (loading || !user) return <div className="pt-40 text-center">טוען…</div>;

  if (!isAdmin) {
    return (
      <div className="pt-40 pb-20 mx-auto max-w-md text-center px-6">
        <h1 className="text-3xl font-extrabold">אין הרשאת ניהול</h1>
        <p className="mt-3 text-muted-foreground">החשבון {user.email} אינו מוגדר כמנהל.</p>
        {hasAnyAdmin === false && (
          <button onClick={claimAdmin} className="btn-glow mt-6 rounded-2xl px-6 py-3 text-sm font-bold text-white" style={{ background: "var(--gradient-pink)" }}>
            הפיכת חשבון זה למנהל ראשי
          </button>
        )}
        <button onClick={() => signOut()} className="block mx-auto mt-4 text-sm text-muted-foreground hover:text-foreground">התנתקות</button>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-20 mx-auto max-w-7xl px-6">
      <header className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold text-primary tracking-widest">ADMIN</span>
          <h1 className="mt-1 text-4xl font-extrabold">ממשק ניהול</h1>
          <p className="text-sm text-muted-foreground mt-1">{user.email}</p>
        </div>
        <button onClick={() => signOut()} className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm font-semibold hover:bg-secondary">
          <LogOut className="h-4 w-4" /> התנתקות
        </button>
      </header>

      <div className="flex flex-wrap gap-1.5 mb-8 p-1.5 bg-secondary rounded-2xl w-fit">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={"inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all " +
              (tab === t.id ? "bg-card text-primary shadow-sm" : "text-foreground/60 hover:text-foreground")}>
            <t.icon className="h-4 w-4" /> {t.label}
          </button>
        ))}
      </div>

      {tab === "tools" && <ToolsAdmin />}
      {tab === "newsletters" && <NewslettersAdmin />}
      {tab === "ai" && <AIAdmin />}
      {tab === "users" && <UsersAdmin />}
      {tab === "settings" && <SettingsAdmin />}
    </div>
  );
}

/* ---------- TOOLS ---------- */
function ToolsAdmin() {
  const [items, setItems] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);

  const load = () => supabase.from("tools").select("*").order("created_at", { ascending: false }).then(({ data }) => setItems(data || []));
  useEffect(() => { load(); }, []);

  const save = async (form: any) => {
    const payload = {
      name: form.name, description: form.description, category: form.category,
      url: form.url || null, image_url: form.image_url || null,
      is_free: !!form.is_free, featured: !!form.featured,
      tags: form.tags ? form.tags.split(",").map((s: string) => s.trim()).filter(Boolean) : [],
    };
    const { error } = editing?.id
      ? await supabase.from("tools").update(payload).eq("id", editing.id)
      : await supabase.from("tools").insert(payload);
    if (error) return toast.error(error.message);
    toast.success("נשמר בהצלחה"); setEditing(null); load();
  };

  const remove = async (id: string) => {
    if (!confirm("למחוק כלי זה?")) return;
    const { error } = await supabase.from("tools").delete().eq("id", id);
    if (error) toast.error(error.message); else { toast.success("נמחק"); load(); }
  };

  return (
    <Section title="כלים" onAdd={() => setEditing({})}>
      <Table headers={["", "שם", "קטגוריה", "סטטוס", ""]}>
        {items.map((t) => (
          <tr key={t.id} className="border-b border-border last:border-0">
            <td className="p-3"><Thumb url={t.image_url} fallback={t.name?.[0]} /></td>
            <td className="p-3 font-bold">{t.name}</td>
            <td className="p-3 text-sm text-muted-foreground">{t.category}</td>
            <td className="p-3"><div className="flex gap-1.5">{t.featured && <Badge color="amber"><Star className="h-3 w-3" /> מומלץ</Badge>}{t.is_free && <Badge color="green">חינם</Badge>}</div></td>
            <td className="p-3"><RowActions onEdit={() => setEditing(t)} onDelete={() => remove(t.id)} /></td>
          </tr>
        ))}
      </Table>

      {editing && (
        <Modal title={editing.id ? "עריכת כלי" : "כלי חדש"} onClose={() => setEditing(null)}>
          <FormGrid onSubmit={save} initial={editing} fields={[
            { name: "name", label: "שם", required: true },
            { name: "category", label: "קטגוריה", select: ["assessment", "collaboration", "content", "ai"] },
            { name: "description", label: "תיאור", textarea: true, full: true },
            { name: "url", label: "קישור" },
            { name: "image_url", label: "כתובת תמונה" },
            { name: "tags", label: "תגיות (מופרדות בפסיק)", initialTransform: (v: any) => Array.isArray(v) ? v.join(", ") : v },
            { name: "is_free", label: "חינם", checkbox: true },
            { name: "featured", label: "מומלץ", checkbox: true },
          ]} />
        </Modal>
      )}
    </Section>
  );
}

/* ---------- NEWSLETTERS ---------- */
function NewslettersAdmin() {
  const [items, setItems] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);
  const load = () => supabase.from("newsletters").select("*").order("issue_date", { ascending: false }).then(({ data }) => setItems(data || []));
  useEffect(() => { load(); }, []);

  const save = async (form: any) => {
    const payload = {
      issue_number: Number(form.issue_number), title: form.title, description: form.description,
      issue_date: form.issue_date, cover_image_url: form.cover_image_url || null,
      pdf_url: form.pdf_url || null, featured: !!form.featured,
    };
    const { error } = editing?.id
      ? await supabase.from("newsletters").update(payload).eq("id", editing.id)
      : await supabase.from("newsletters").insert(payload);
    if (error) return toast.error(error.message);
    toast.success("נשמר"); setEditing(null); load();
  };

  const remove = async (id: string) => {
    if (!confirm("למחוק גיליון?")) return;
    const { error } = await supabase.from("newsletters").delete().eq("id", id);
    if (error) toast.error(error.message); else { toast.success("נמחק"); load(); }
  };

  return (
    <Section title="ניוזלטר" onAdd={() => setEditing({})}>
      <Table headers={["", "#", "כותרת", "תאריך", "סטטוס", ""]}>
        {items.map((n) => (
          <tr key={n.id} className="border-b border-border last:border-0">
            <td className="p-3"><Thumb url={n.cover_image_url} fallback={`#${n.issue_number}`} /></td>
            <td className="p-3 font-bold">{n.issue_number}</td>
            <td className="p-3 font-bold">{n.title}</td>
            <td className="p-3 text-sm text-muted-foreground">{n.issue_date}</td>
            <td className="p-3">{n.featured && <Badge color="amber">נבחר</Badge>}</td>
            <td className="p-3"><RowActions onEdit={() => setEditing(n)} onDelete={() => remove(n.id)} /></td>
          </tr>
        ))}
      </Table>

      {editing && (
        <Modal title={editing.id ? "עריכת גיליון" : "גיליון חדש"} onClose={() => setEditing(null)}>
          <FormGrid onSubmit={save} initial={editing} fields={[
            { name: "issue_number", label: "מספר גיליון", type: "number", required: true },
            { name: "issue_date", label: "תאריך", type: "date", required: true },
            { name: "title", label: "כותרת", required: true, full: true },
            { name: "description", label: "תיאור", textarea: true, full: true },
            { name: "cover_image_url", label: "תמונת שער (URL)" },
            { name: "pdf_url", label: "קישור PDF" },
            { name: "featured", label: "גיליון נבחר", checkbox: true },
          ]} />
        </Modal>
      )}
    </Section>
  );
}

/* ---------- AI ---------- */
function AIAdmin() {
  const [items, setItems] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);
  const load = () => supabase.from("ai_content").select("*").order("content_date", { ascending: false }).then(({ data }) => setItems(data || []));
  useEffect(() => { load(); }, []);

  const save = async (form: any) => {
    const payload = {
      title: form.title, description: form.description, category: form.category,
      content_date: form.content_date, url: form.url || null, image_url: form.image_url || null,
    };
    const { error } = editing?.id
      ? await supabase.from("ai_content").update(payload).eq("id", editing.id)
      : await supabase.from("ai_content").insert(payload);
    if (error) return toast.error(error.message);
    toast.success("נשמר"); setEditing(null); load();
  };

  const remove = async (id: string) => {
    if (!confirm("למחוק פריט?")) return;
    const { error } = await supabase.from("ai_content").delete().eq("id", id);
    if (error) toast.error(error.message); else { toast.success("נמחק"); load(); }
  };

  return (
    <Section title="תוכן AI" onAdd={() => setEditing({})}>
      <Table headers={["", "כותרת", "קטגוריה", "תאריך", ""]}>
        {items.map((i) => (
          <tr key={i.id} className="border-b border-border last:border-0">
            <td className="p-3"><Thumb url={i.image_url} fallback={i.title?.[0]} /></td>
            <td className="p-3 font-bold">{i.title}</td>
            <td className="p-3"><Badge color="pink">{i.category}</Badge></td>
            <td className="p-3 text-sm text-muted-foreground">{i.content_date}</td>
            <td className="p-3"><RowActions onEdit={() => setEditing(i)} onDelete={() => remove(i.id)} /></td>
          </tr>
        ))}
      </Table>

      {editing && (
        <Modal title={editing.id ? "עריכת פריט" : "פריט חדש"} onClose={() => setEditing(null)}>
          <FormGrid onSubmit={save} initial={editing} fields={[
            { name: "title", label: "כותרת", required: true, full: true },
            { name: "category", label: "קטגוריה", select: ["news", "tips", "links"] },
            { name: "content_date", label: "תאריך", type: "date", required: true },
            { name: "description", label: "תיאור", textarea: true, full: true },
            { name: "url", label: "קישור" },
            { name: "image_url", label: "תמונה (URL)" },
          ]} />
        </Modal>
      )}
    </Section>
  );
}

/* ---------- USERS ---------- */
function UsersAdmin() {
  const [admins, setAdmins] = useState<any[]>([]);
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const invite = useServerFn(inviteAdminByEmail);

  const load = async () => {
    const { data: roles } = await supabase.from("user_roles").select("user_id, created_at").eq("role", "admin");
    if (!roles) return setAdmins([]);
    const ids = roles.map((r) => r.user_id);
    if (ids.length === 0) return setAdmins([]);
    const { data: profiles } = await supabase.from("profiles").select("id, email, full_name").in("id", ids);
    setAdmins(roles.map((r) => ({ ...r, profile: profiles?.find((p) => p.id === r.user_id) })));
  };
  useEffect(() => { load(); }, []);

  const addAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await invite({ data: { email } });
      toast.success(res.invited ? "הזמנה נשלחה והמשתמש הוגדר כמנהל" : "המשתמש הוגדר כמנהל");
      setEmail("");
      load();
    } catch (err: any) {
      toast.error(err?.message || "שגיאה בהוספת מנהל");
    } finally {
      setSubmitting(false);
    }
  };

  const removeAdmin = async (user_id: string) => {
    if (!confirm("להסיר הרשאת ניהול?")) return;
    const { error } = await supabase.from("user_roles").delete().eq("user_id", user_id).eq("role", "admin");
    if (error) toast.error(error.message); else { toast.success("הוסר"); load(); }
  };

  return (
    <Section title="מנהלות ומנהלים">
      <form onSubmit={addAdmin} className="rounded-2xl bg-card border border-border p-5 mb-5 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-[240px]">
          <label className="text-sm font-bold mb-1.5 block">הוספת מנהל לפי דוא״ל</label>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@example.com"
            className="w-full rounded-xl bg-background border border-border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/40" />
        </div>
        <button disabled={submitting} className="btn-glow rounded-2xl px-6 py-3 text-sm font-bold text-white disabled:opacity-60" style={{ background: "var(--gradient-pink)" }}>
          {submitting ? "מוסיפים…" : "הוספה / הזמנה"}
        </button>
      </form>
      <p className="text-xs text-muted-foreground -mt-3 mb-5">אם המשתמש לא רשום במערכת, תישלח לו הזמנה במייל להגדרת חשבון.</p>

      <Table headers={["דוא״ל", "שם", "נוסף בתאריך", ""]}>
        {admins.map((a) => (
          <tr key={a.user_id} className="border-b border-border last:border-0">
            <td className="p-3 font-bold">{a.profile?.email || "—"}</td>
            <td className="p-3">{a.profile?.full_name || "—"}</td>
            <td className="p-3 text-sm text-muted-foreground">{new Date(a.created_at).toLocaleDateString("he-IL")}</td>
            <td className="p-3">
              <button onClick={() => removeAdmin(a.user_id)} className="inline-flex items-center gap-1 text-sm text-destructive hover:underline">
                <Trash2 className="h-4 w-4" /> הסרה
              </button>
            </td>
          </tr>
        ))}
      </Table>
    </Section>
  );
}

/* ---------- SETTINGS ---------- */
function SettingsAdmin() {
  const [hero, setHero] = useState("");
  const [pw, setPw] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    supabase.from("site_settings").select("value").eq("key", "hero_video_url").maybeSingle()
      .then(({ data }) => setHero(data?.value || ""));
  }, []);

  const persist = async (url: string) => {
    const { error } = await supabase.from("site_settings").upsert(
      { key: "hero_video_url", value: url, updated_at: new Date().toISOString() },
      { onConflict: "key" },
    );
    if (error) { toast.error(error.message); return false; }
    localStorage.setItem("heroVideoUrl", url);
    return true;
  };

  const saveHero = async () => {
    if (await persist(hero)) toast.success("נשמר — רעננו את הדף הראשי");
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 100 * 1024 * 1024) return toast.error("הקובץ גדול מ‑100MB");
    setUploading(true);
    try {
      const ext = file.name.split(".").pop() || "mp4";
      const path = `hero-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("hero-media").upload(path, file, {
        cacheControl: "3600",
        contentType: file.type || "video/mp4",
        upsert: false,
      });
      if (upErr) throw upErr;
      const { data: pub } = supabase.storage.from("hero-media").getPublicUrl(path);
      const url = pub.publicUrl;
      setHero(url);
      if (await persist(url)) toast.success("הסרטון הועלה ונשמר");
    } catch (err: any) {
      toast.error(err?.message || "שגיאה בהעלאה");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const clearHero = async () => {
    setHero("");
    if (await persist("")) toast.success("הוסר");
  };

  const changePw = async () => {
    if (pw.length < 6) return toast.error("סיסמה קצרה מדי");
    const { error } = await supabase.auth.updateUser({ password: pw });
    if (error) toast.error(error.message); else { toast.success("הסיסמה עודכנה"); setPw(""); }
  };

  return (
    <Section title="הגדרות">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl bg-card border border-border p-5">
          <h3 className="font-extrabold mb-3">סרטון רקע ל‑Hero</h3>

          <input ref={fileRef} type="file" accept="video/mp4,video/webm,video/quicktime" onChange={onFile} className="hidden" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="btn-glow w-full inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white disabled:opacity-60"
            style={{ background: "var(--gradient-pink)" }}
          >
            <Upload className="h-4 w-4" />
            {uploading ? "מעלים…" : "העלאת קובץ וידאו (MP4 / WebM, עד 100MB)"}
          </button>

          <div className="my-4 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex-1 h-px bg-border" /> או הדבקת קישור <span className="flex-1 h-px bg-border" />
          </div>

          <input value={hero} onChange={(e) => setHero(e.target.value)} placeholder="https://…/video.mp4"
            className="w-full rounded-xl bg-background border border-border px-4 py-3 text-sm" dir="ltr" />
          <div className="mt-3 flex gap-2">
            <button onClick={saveHero} className="rounded-xl bg-primary text-primary-foreground px-5 py-2.5 text-sm font-bold">שמירה</button>
            {hero && (
              <button onClick={clearHero} className="rounded-xl border border-border px-5 py-2.5 text-sm font-bold hover:bg-secondary">הסרה</button>
            )}
          </div>

          {hero && (
            <video src={hero} controls muted playsInline className="mt-4 w-full rounded-xl border border-border" />
          )}
          <p className="text-xs text-muted-foreground mt-3">השאירו ריק כדי להציג רקע מעוצב במקום סרטון.</p>
        </div>

        <div className="rounded-2xl bg-card border border-border p-5">
          <h3 className="font-extrabold mb-3">שינוי סיסמה</h3>
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="סיסמה חדשה"
            className="w-full rounded-xl bg-background border border-border px-4 py-3 text-sm" />
          <button onClick={changePw} className="mt-3 rounded-xl bg-primary text-primary-foreground px-5 py-2.5 text-sm font-bold">עדכון סיסמה</button>
        </div>
      </div>
    </Section>
  );
}

/* ---------- helpers ---------- */
function Section({ title, onAdd, children }: { title: string; onAdd?: () => void; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-extrabold">{title}</h2>
        {onAdd && (
          <button onClick={onAdd} className="btn-glow inline-flex items-center gap-2 rounded-xl bg-primary text-primary-foreground px-4 py-2 text-sm font-bold">
            <Plus className="h-4 w-4" /> חדש
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

function Table({ headers, children }: { headers: string[]; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-card border border-border overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border bg-secondary/50 text-right">
            {headers.map((h, i) => <th key={i} className="p-3 text-xs font-bold text-muted-foreground uppercase tracking-wider">{h}</th>)}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

function Thumb({ url, fallback }: { url?: string | null; fallback?: string }) {
  return (
    <div className="h-12 w-12 rounded-lg overflow-hidden grid place-items-center text-white text-sm font-extrabold" style={{ background: "var(--gradient-warm)" }}>
      {url ? <img src={url} className="h-full w-full object-cover" alt="" /> : <span>{fallback}</span>}
    </div>
  );
}

function Badge({ color, children }: { color: "pink" | "amber" | "green"; children: React.ReactNode }) {
  const styles: Record<string, string> = {
    pink: "bg-primary/10 text-primary",
    amber: "bg-amber/15 text-[#a36b00]",
    green: "bg-green/15 text-[#1f6b53]",
  };
  return <span className={"inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-1 rounded-full " + styles[color]}>{children}</span>;
}

function RowActions({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="flex gap-1.5">
      <button onClick={onEdit} className="grid place-items-center h-8 w-8 rounded-lg hover:bg-secondary"><Pencil className="h-4 w-4" /></button>
      <button onClick={onDelete} className="grid place-items-center h-8 w-8 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 className="h-4 w-4" /></button>
    </div>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center p-4">
      <div className="absolute inset-0 bg-ink/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-card rounded-3xl shadow-2xl border border-border max-h-[90vh] overflow-auto">
        <div className="flex items-center justify-between p-6 border-b border-border sticky top-0 bg-card">
          <h3 className="text-xl font-extrabold">{title}</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-2xl leading-none">×</button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

type FieldDef = {
  name: string; label: string; required?: boolean; full?: boolean;
  type?: string; textarea?: boolean; checkbox?: boolean; select?: string[];
  initialTransform?: (v: any) => any;
};

function FormGrid({ fields, initial, onSubmit }: { fields: FieldDef[]; initial: any; onSubmit: (form: any) => void }) {
  const [form, setForm] = useState<any>(() => {
    const out: any = { ...initial };
    fields.forEach((f) => { if (f.initialTransform && initial?.[f.name] !== undefined) out[f.name] = f.initialTransform(initial[f.name]); });
    return out;
  });

  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(form); }} className="grid gap-4 sm:grid-cols-2">
      {fields.map((f) => (
        <div key={f.name} className={f.full || f.textarea ? "sm:col-span-2" : ""}>
          {!f.checkbox && <label className="text-sm font-bold mb-1.5 block">{f.label}{f.required && <span className="text-primary"> *</span>}</label>}
          {f.checkbox ? (
            <label className="inline-flex items-center gap-2 mt-6">
              <input type="checkbox" checked={!!form[f.name]} onChange={(e) => set(f.name, e.target.checked)}
                className="h-4 w-4 rounded border-border accent-[var(--pink)]" />
              <span className="text-sm font-bold">{f.label}</span>
            </label>
          ) : f.textarea ? (
            <textarea required={f.required} value={form[f.name] ?? ""} onChange={(e) => set(f.name, e.target.value)} rows={4}
              className="w-full rounded-xl bg-background border border-border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/40" />
          ) : f.select ? (
            <select required={f.required} value={form[f.name] ?? f.select[0]} onChange={(e) => set(f.name, e.target.value)}
              className="w-full rounded-xl bg-background border border-border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/40">
              {f.select.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          ) : (
            <input type={f.type || "text"} required={f.required} value={form[f.name] ?? ""} onChange={(e) => set(f.name, e.target.value)}
              className="w-full rounded-xl bg-background border border-border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/40" />
          )}
        </div>
      ))}
      <div className="sm:col-span-2 flex justify-end">
        <button type="submit" className="btn-glow rounded-2xl px-6 py-3 text-sm font-bold text-white" style={{ background: "var(--gradient-pink)" }}>
          שמירה
        </button>
      </div>
    </form>
  );
}
