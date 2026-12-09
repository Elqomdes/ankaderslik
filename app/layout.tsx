import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "2027 Bursluluk Sınavı | Anka Derslik",
  description: "Bolu Anka Derslik 2027 bursluluk sınavı ön başvurusu. 9, 10 ve 11. sınıf öğrencileri için 9–10 Ocak 2027.",
  icons: { icon: "/anka-derslik-logo.jpeg", apple: "/anka-derslik-logo.jpeg" }
};
export default function Layout({children}: {children: React.ReactNode}) {
  return <html lang="tr"><body>{children}</body></html>;
}
