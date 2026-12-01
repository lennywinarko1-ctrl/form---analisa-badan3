import type { Metadata } from "next";
import {
  Geist,
  Geist_Mono,
  Bebas_Neue,
  Poppins,
  Baloo_2,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";
import PageTransition from "@/components/PageTransition";
import PromoModal from "@/components/PromoModal";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const bebasNeue = Bebas_Neue({ weight: "400", variable: "--font-bebas-neue", subsets: ["latin"] });
const poppins = Poppins({ weight: ["400", "600", "700", "800"], variable: "--font-poppins", subsets: ["latin"] });
const baloo2 = Baloo_2({ weight: ["500", "600", "700", "800"], subsets: ["latin"] });
const plusJakarta = Plus_Jakarta_Sans({ weight: ["400", "500", "600", "700"], subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Cek Skor BahaGIA",
  description:
    "No. 1 Healthy Catering Indonesia. 1.300 variasi menu, gratis konsultasi nutritionist, free ongkir, dan flexible jadwal.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${bebasNeue.variable} ${poppins.variable} ${baloo2.className} ${plusJakarta.className} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <PromoModal />
        <PageTransition>{children}</PageTransition>
      </body>
    </html>
  );
}