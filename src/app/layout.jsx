import { Geist, Geist_Mono } from "next/font/google";
import { DirectionProvider } from "@/components/ui/direction"
import { ThemeProvider } from "@/components/theme-provider";
import localFont from "next/font/local";
import { AuthProvider } from "@/contexts/auth-context";


import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Makkiyoon Ai",
  description: "Makkiyoon",
};

const readexPro = localFont({
  src: [
    {
      path: "../../public/fonts/ReadexPro-ExtraLight.ttf",
      weight: "200",
      style: "normal",
    },
    {
      path: "../../public/fonts/ReadexPro-Light.ttf",
      weight: "300",
      style: "normal",
    },
    {
      path: "../../public/fonts/ReadexPro-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/ReadexPro-Medium.ttf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../public/fonts/ReadexPro-SemiBold.ttf",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../public/fonts/ReadexPro-Bold.ttf",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-readex-pro",
  display: "swap",
});

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className={`${readexPro.className} ${geistMono.variable}`} >
        <DirectionProvider dir="rtl">
          <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
        </DirectionProvider>
      </body>
    </html>
  );
}
