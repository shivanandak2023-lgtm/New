import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Slang Dictionary - Free Online | CalcTools",
  description: "Look up 200+ internet and Gen-Z slang terms with meanings and examples",
  alternates: { canonical: "https://icalctools.com/tools/slang-dictionary" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
