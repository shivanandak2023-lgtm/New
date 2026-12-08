import { Metadata } from "next";

export const metadata: Metadata = {
  title: "IP Lookup - Free Online | CalcTools",
  description: "Look up geolocation, ISP, timezone, and details for any IP address",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/ip-lookup" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
