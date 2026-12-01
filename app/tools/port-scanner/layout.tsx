import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Port Scanner - Free Online | CalcTools",
  description: "Search and explore 100+ common network ports with protocols and services",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
