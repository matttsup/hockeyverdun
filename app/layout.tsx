import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gestion Équipe Hockey",
  description: "Gérez votre équipe de hockey, les pratiques et la disponibilité des joueurs",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1",
  icons: {
    icon: "https://ahmverdun.com/assets/images/hockey/logo.png",
    apple: "https://ahmverdun.com/assets/images/hockey/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="min-h-screen bg-hockey-ice antialiased">{children}</body>
    </html>
  );
}
