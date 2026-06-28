import { useEffect, useRef, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";

export function MeshHero({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [videoUrl, setVideoUrl] = useState<string>("");

  useEffect(() => {
    // local override for admin preview
    const local = typeof window !== "undefined" ? localStorage.getItem("heroVideoUrl") : "";
    if (local) setVideoUrl(local);
    supabase
      .from("site_settings")
      .select("value")
      .eq("key", "hero_video_url")
      .maybeSingle()
      .then(({ data }) => {
        if (data?.value) setVideoUrl(data.value);
      });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      el.style.setProperty("--mx", `${x * 30}px`);
      el.style.setProperty("--my", `${y * 30}px`);
    };
    el.addEventListener("mousemove", onMove);
    return () => el.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <section
      ref={ref}
      className="relative overflow-hidden min-h-[100svh] flex items-center justify-center bg-ink text-white isolate"
    >
      {videoUrl ? (
        <video
          src={videoUrl}
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 h-full w-full object-cover opacity-60"
        />
      ) : (
        <div className="absolute inset-0" style={{ background: "var(--gradient-hero)" }} />
      )}

      {/* floating blobs */}
      <div className="absolute inset-0 -z-0 pointer-events-none" style={{ transform: "translate(var(--mx,0), var(--my,0))" }}>
        <div
          className="absolute -top-32 -right-20 h-[28rem] w-[28rem] rounded-full blur-3xl animate-blob"
          style={{ background: "oklch(0.55 0.21 0.5 / 0.55)" }}
        />
        <div
          className="absolute top-1/3 -left-20 h-[24rem] w-[24rem] rounded-full blur-3xl animate-blob"
          style={{ background: "oklch(0.78 0.16 70 / 0.45)", animationDelay: "3s" }}
        />
        <div
          className="absolute bottom-0 right-1/3 h-[22rem] w-[22rem] rounded-full blur-3xl animate-blob"
          style={{ background: "oklch(0.74 0.09 168 / 0.5)", animationDelay: "6s" }}
        />
      </div>

      {/* dot matrix + grain */}
      <div className="absolute inset-0 dot-matrix opacity-40" />
      <div className="grain" />

      {/* gradient floor */}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent z-[1]" />

      <div className="relative z-10 w-full max-w-5xl px-6">{children}</div>
    </section>
  );
}
