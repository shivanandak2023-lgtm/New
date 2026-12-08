import { Metadata } from "next";

export const metadata: Metadata = {
  title: "What Is My IP - Free Online | CalcTools",
  description: "Find your public IP address, browser info, OS, screen size, and language",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/what-is-my-ip" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
