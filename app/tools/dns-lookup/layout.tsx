import { Metadata } from "next";

export const metadata: Metadata = {
  title: "DNS Lookup - Free Online | CalcTools",
  description: "Query A, AAAA, CNAME, MX, NS, and TXT DNS records for any domain",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/dns-lookup" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
