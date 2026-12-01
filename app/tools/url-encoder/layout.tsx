import { Metadata } from "next";

export const metadata: Metadata = {
  title: "URL Encoder - Free Online | CalcTools",
  description: "Encode and decode URLs with percent-encoding for special characters",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
