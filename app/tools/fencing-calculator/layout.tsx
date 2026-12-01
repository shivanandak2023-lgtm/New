import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Fencing Calculator - Free Online | CalcTools",
  description: "Calculate posts, rails, panels, and cost for your fence",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
