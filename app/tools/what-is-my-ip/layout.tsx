import { Metadata } from "next";

export const metadata: Metadata = {
  title: "What Is My IP - Free Online | CalcTools",
  description: "Find your public IP address, browser info, OS, screen size, and language",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
