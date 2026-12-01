import { Metadata } from "next";

export const metadata: Metadata = {
  title: "JWT Decoder - Free Online | CalcTools",
  description: "Decode JWT tokens to view header, payload, signature, and expiry status",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
