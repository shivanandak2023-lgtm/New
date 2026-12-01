import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Internet Speed Test - Free Online | CalcTools",
  description: "Check your internet connection speed and network information",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
