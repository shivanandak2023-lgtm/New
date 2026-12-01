import { Metadata } from "next";

export const metadata: Metadata = {
  title: "WHOIS Lookup - Free Online | CalcTools",
  description: "Check domain info, registration status, and explore TLD reference",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
