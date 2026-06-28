import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  useRouterState,
} from "@tanstack/react-router";
import { Toaster } from "sonner";

import appCss from "../styles.css?url";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AuthProvider } from "@/hooks/useAuth";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4" dir="rtl">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-extrabold text-gradient-pink">404</h1>
        <h2 className="mt-4 text-xl font-extrabold">העמוד לא נמצא</h2>
        <p className="mt-2 text-sm text-muted-foreground">העמוד שחיפשתם לא קיים או הוסר.</p>
        <div className="mt-6">
          <Link to="/" className="inline-flex items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground btn-glow">
            חזרה לבית
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4" dir="rtl">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-extrabold">משהו השתבש</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
        <button
          onClick={() => { router.invalidate(); reset(); }}
          className="mt-6 inline-flex items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground btn-glow"
        >
          לנסות שוב
        </button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "פדגוגיה דיגיטלית | האוניברסיטה הפתוחה" },
      { name: "description", content: "מרכז הידע, הכלים והבינה המלאכותית לסגל ההוראה באוניברסיטה הפתוחה." },
      { property: "og:title", content: "פדגוגיה דיגיטלית | האוניברסיטה הפתוחה" },
      { property: "og:description", content: "מרכז הידע, הכלים והבינה המלאכותית לסגל ההוראה באוניברסיטה הפתוחה." },
      { property: "og:type", content: "website" },
      { name: "twitter:title", content: "פדגוגיה דיגיטלית | האוניברסיטה הפתוחה" },
      { name: "twitter:description", content: "מרכז הידע, הכלים והבינה המלאכותית לסגל ההוראה באוניברסיטה הפתוחה." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/a2726f72-e449-488f-8fa8-95144170db25/id-preview-8e0d4310--cc7ef1b7-09d2-4e9e-ac3a-cf8897792aae.lovable.app-1778417446339.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/a2726f72-e449-488f-8fa8-95144170db25/id-preview-8e0d4310--cc7ef1b7-09d2-4e9e-ac3a-cf8897792aae.lovable.app-1778417446339.png" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Heebo:wght@400;500;700;800;900&display=swap" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const hideChrome = path === "/login";

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <div className="min-h-screen flex flex-col">
          {!hideChrome && <SiteHeader />}
          <main className="flex-1">
            <Outlet />
          </main>
          {!hideChrome && <SiteFooter />}
        </div>
        <Toaster position="top-center" dir="rtl" richColors />
      </AuthProvider>
    </QueryClientProvider>
  );
}
