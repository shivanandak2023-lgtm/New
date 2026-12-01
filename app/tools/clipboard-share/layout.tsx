import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Online Clipboard - Share Text & Files - Free Online | CalcTools",
  description: "Share text and files between devices with a 4-digit code",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
