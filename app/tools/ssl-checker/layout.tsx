import { Metadata } from "next";

export const metadata: Metadata = {
  title: "SSL Checker - Free Online | CalcTools",
  description: "Verify HTTPS status and check security headers for any website",
  alternates: { canonical: "https://icalctools.com/tools/ssl-checker" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
