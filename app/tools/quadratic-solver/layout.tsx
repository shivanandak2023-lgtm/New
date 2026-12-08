import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Quadratic Solver - Free Online | CalcTools",
  description: "Solve quadratic equations, find roots, discriminant, vertex, and graph the parabola",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/quadratic-solver" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
