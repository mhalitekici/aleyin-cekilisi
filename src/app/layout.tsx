import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/playfair-display/wght-italic.css";
import "./style.css";
import { Header, Logo } from "@/components/shared";
import Link from "next/link";
export const metadata: Metadata = {
  title: "Aleyin Çekilişi · Hediye Çekilişi",
  description:
    "Sevdiklerinle aynı torbada buluş. Tek bir bağlantı ve kişisel kodlarla ailece hediye çekilişi yapın.",
  metadataBase: new URL(
    "https://" +
      (process.env.VERCEL_PROJECT_PRODUCTION_URL ||
        "aleyin-cekilisi.vercel.app"),
  ),
  openGraph: { images: ["/social.jpg"], locale: "tr_TR" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body>
        <Header />
        {children}
        <footer>
          <Logo />
          <div>
            <Link href="/privacy">Gizlilik</Link>
            <Link href="/#nasil">Nasıl Çalışır?</Link>
          </div>
          <small>© 2026 · Sevdikleriniz için, sevgiyle tasarlandı. ❤️</small>
        </footer>
      </body>
    </html>
  );
}
