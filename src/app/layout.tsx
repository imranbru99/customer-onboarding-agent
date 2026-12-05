import type { Metadata } from "next";
import { Figtree, IBM_Plex_Mono, Newsreader } from "next/font/google";
import "./globals.css";
import { ThemeBoot } from "@/components/theme";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";

const sans = Figtree({ subsets: ["latin"], variable: "--font-sans" });
const serif = Newsreader({ subsets: ["latin"], variable: "--font-serif" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono" });

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: { default: `${APP_NAME} — ${APP_TAGLINE}`, template: `%s · ${APP_NAME}` },
  description:
    "Firstmile is a customer onboarding desk. Playbooks run kickoff, access, training, and go-live in order. Progress is completed required steps divided by required steps. A required step past its due date stalls the account. No outbound email.",
  openGraph: {
    title: `${APP_NAME} — ${APP_TAGLINE}`,
    description: "Ordered onboarding steps, a real progress percent, and a stall rule based on due dates.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <ThemeBoot />
      </head>
      <body>
        <a className="fm-skip" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
