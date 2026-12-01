import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Miles Per Gallon Calculator - Free Online | CalcTools",
  description: "Calculate your vehicle's fuel efficiency in MPG",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
