import { Metadata } from "next";

export const metadata: Metadata = {
  title: "IP Lookup - Free Online | CalcTools",
  description: "Look up geolocation, ISP, timezone, and details for any IP address",
  alternates: { canonical: "https://icalctools.com/tools/ip-lookup" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
