import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Drywall Calculator - Free Online | CalcTools",
  description: "Calculate sheets of drywall, joint tape, compound, and screws for any room",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
