import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { getApiUrl } from "@/lib/services";

export const dynamic = "force-dynamic";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ShieldOps RMS — National Police, Civil Registry & Traffic Operations Portal",
  description:
    "Unified records management for criminal cases, real-time biometrics, vehicle & traffic accidents, civil & family registries, dormant case recovery, and board-approved deletions with Cloud Vault backup.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const apiUrl = getApiUrl();
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-slate-950 text-slate-100">
        <script
          dangerouslySetInnerHTML={{
            __html: `window.__ENV__=${JSON.stringify({ API_URL: apiUrl })};`,
          }}
        />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
