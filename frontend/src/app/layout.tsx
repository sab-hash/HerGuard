
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "HerGuard",
  description: "HerGuard - Empowering and protecting women.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
