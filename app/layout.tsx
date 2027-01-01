import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const clash = localFont({
  src: "./fonts/ClashDisplay-Variable.woff2",
  weight: "200 700",
  variable: "--font-clash",
  display: "swap",
});

const title = "Whoa - Things that make you go whoa, every day";
const description = "Every day, a new theme full of whoas to guess, watch and play with. Explore them all, then add your own. Try a day and join the waitlist.";

export const metadata: Metadata = {
  metadataBase: new URL("https://whoa.social"),
  title,
  description,
  openGraph: { title, description, url: "/", siteName: "whoa", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = { themeColor: "#030303", colorScheme: "dark", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`dark ${clash.variable}`} suppressHydrationWarning>
      <body>
        {children}
      </body>
    </html>
  );
}
