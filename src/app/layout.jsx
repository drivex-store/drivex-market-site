import { Suspense } from "react";
import "@/styles/style.css";
import Providers from "@/app/providers";
import { ConsentAwareAnalytics } from "@/components/analytics/ConsentAwareAnalytics";

// RSC root HTML includes a bootstrap script that resolves `theme` to dark/light
// before client hydration. Replace this with your original theme library if known.
const themeBootstrap = `(function(){try{var theme=localStorage.getItem('theme')||'dark';var system=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';var resolved=theme==='system'?system:theme;document.documentElement.classList.toggle('dark',resolved==='dark')}catch(e){document.documentElement.classList.add('dark')}})();`;

export const metadata = {
  applicationName: "Annnimate",
  title: "Annnimate",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
      </head>
      <body className="bg-background text-foreground font-sans">
        {/* RSC row 2e: separate Suspense sibling outside provider chain. */}
        <Suspense fallback={null}>
          <ConsentAwareAnalytics />
        </Suspense>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
