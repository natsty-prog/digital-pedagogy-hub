export function Logo({ inverse = false }: { inverse?: boolean }) {
  return (
    <a href="/" className="flex items-center gap-2.5 group">
      <span
        className="grid h-10 w-10 place-items-center rounded-xl text-white font-extrabold text-sm shadow-[0_8px_24px_-6px_var(--pink)] transition-transform group-hover:scale-105"
        style={{ background: "var(--gradient-pink)" }}
      >
        פד
      </span>
      <span className="flex flex-col leading-tight">
        <span className={"text-[15px] font-extrabold tracking-tight " + (inverse ? "text-white" : "text-foreground")}>
          פדגוגיה דיגיטלית
        </span>
        <span className={"text-[11px] " + (inverse ? "text-white/60" : "text-muted-foreground")}>
          האוניברסיטה הפתוחה
        </span>
      </span>
    </a>
  );
}
