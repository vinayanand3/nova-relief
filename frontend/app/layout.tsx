import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NovaRelief — AI Emergency Response Planner",
  description: "Powered by Amazon Nova",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
