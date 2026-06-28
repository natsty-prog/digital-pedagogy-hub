import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border bg-secondary/40">
      <div className="mx-auto max-w-7xl px-6 py-12 grid gap-10 md:grid-cols-3">
        <div className="space-y-3">
          <Logo />
          <p className="text-sm text-muted-foreground max-w-xs">
            המחלקה לתכנון ולעיצוב פדגוגיה דיגיטלית — קידום חוויית למידה והוראה פורצת דרך.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-extrabold mb-3">ניווט</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/tools" className="hover:text-primary">מאגר כלים</Link></li>
            <li><Link to="/newsletter" className="hover:text-primary">ניוזלטר</Link></li>
            <li><Link to="/ai" className="hover:text-primary">מרכז AI</Link></li>
            <li><Link to="/contact" className="hover:text-primary">יצירת קשר</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-extrabold mb-3">צרו קשר</h4>
          <p className="text-sm text-muted-foreground">האוניברסיטה הפתוחה<br/>רעננה, ישראל</p>
        </div>
      </div>
      <div className="border-t border-border py-5 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} פדגוגיה דיגיטלית · האוניברסיטה הפתוחה
      </div>
    </footer>
  );
}
