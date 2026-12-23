import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import { AppRouterCacheProvider } from "@mui/material-nextjs/v15-appRouter";
import ScrollToTop from "./components/ScrollToTop";
import AIChatbot from "./components/AIChatbot";

export const metadata = {
  title: "FundExplorer | Elite Mutual Fund Analysis",
  description: "Real-time mutual fund tracking, analysis, and wealth planning.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AppRouterCacheProvider>
          {children}
          <AIChatbot />
          <ScrollToTop />
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
