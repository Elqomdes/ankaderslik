import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Bursluluk Deneme Sınavı | Anka Derslik",
  description: "Bolu Anka Derslik bursluluk deneme sınavına online başvuru. 9, 10 ve 11. sınıf öğrencileri için.",
  icons: { icon: "/favicon.svg" }
};
export default function Layout({children}: {children: React.ReactNode}) {
  return <html lang="tr"><body>{children}</body></html>;
}
