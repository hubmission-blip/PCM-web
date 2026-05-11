import type { Metadata, Viewport } from "next";
import { Toaster } from "react-hot-toast";
import "./globals.css";
import { MobileTabBar } from "@/components/MobileTabBar";
import { APP } from "@/config/app.config";

export const metadata: Metadata = {
  title: { default: APP.name, template: `%s · ${APP.name}` },
  description: APP.description,
  openGraph: {
    title: APP.name,
    description: APP.description,
    images: [APP.ogImage],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#5b6bff",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <div className="app-shell pb-24">{children}</div>
        <MobileTabBar />
        <Toaster position="top-center" toastOptions={{ duration: 2200 }} />
      </body>
    </html>
  );
}
