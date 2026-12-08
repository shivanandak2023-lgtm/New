import { Metadata } from "next";

export const metadata: Metadata = {
  title: "UTM Link Builder - Free Online | CalcTools",
  description: "Add UTM parameters to URLs for campaign tracking in Google Analytics",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/utm-link-builder" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
