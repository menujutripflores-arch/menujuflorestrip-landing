import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

export const metadata = {
  title: "Flores Trip | Jelajahi Keindahan Labuan Bajo",
  description: "Paket trip terbaik di Flores dan Komodo. Tim profesional, pengalaman tak terlupakan.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      className={`${inter.variable} ${jakarta.variable} antialiased`}
    >
      <body className="font-inter">{children}</body>
    </html>
  );
}

