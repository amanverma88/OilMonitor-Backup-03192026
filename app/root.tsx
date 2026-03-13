import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import type { Route } from "./+types/root";
import "./app.css";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Inter:wght@400;500;600;700&display=swap",
  },
  { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
  {
    rel: "stylesheet",
    href: "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta property="og:title" content="FundamentalsPlus — Short-term Oil Market Intelligence" />
        <meta property="og:description" content="Real-time short-term oil market intelligence, infrastructure monitoring, and geopolitical risk analysis." />
        <meta name="twitter:card" content="summary_large_image" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "SYSTEM ERROR";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404 — NOT FOUND" : "ERROR";
    details =
      error.status === 404
        ? "The requested sector could not be found."
        : error.statusText || details;
  } else if (error && error instanceof Error) {
    details = error.message;
    stack = import.meta.env.DEV ? error.stack : undefined;
  }

  return (
    <main className="min-h-screen bg-[#050505] text-[#e2e8f0] flex items-center justify-center p-4">
      <div className="text-center">
        <h1 className="text-2xl text-[#dc2626] mb-2">{message}</h1>
        <p className="text-[#64748b]">{details}</p>
        {stack && (
          <pre className="mt-4 text-xs text-left max-w-2xl overflow-x-auto p-4 bg-[#0a0a0a] rounded">
            <code>{stack}</code>
          </pre>
        )}
      </div>
    </main>
  );
}
