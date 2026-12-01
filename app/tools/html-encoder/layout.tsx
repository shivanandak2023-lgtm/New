import { Metadata } from "next";

export const metadata: Metadata = {
  title: "HTML Encoder - Free Online | CalcTools",
  description: "Encode and decode HTML entities — convert special characters safely",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
