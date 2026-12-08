import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Prime Number Checker - Free Online | CalcTools",
  description: "Check if a number is prime, generate prime lists, and visualize the Sieve of Eratosthenes",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/prime-number-checker" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
