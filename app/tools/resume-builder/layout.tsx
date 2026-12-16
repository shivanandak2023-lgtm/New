import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Resume Builder - Free Online | CalcTools",
  description: "Create professional resumes with live preview and multiple templates",
  alternates: { canonical: "https://icalctools.com/tools/resume-builder" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
