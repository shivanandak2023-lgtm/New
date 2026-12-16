import { Metadata } from "next";

export const metadata: Metadata = {
  title: "What Is My IP - Free Online | CalcTools",
  description: "Find your public IP address, browser info, OS, screen size, and language",
  alternates: { canonical: "https://icalctools.com/tools/what-is-my-ip" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
