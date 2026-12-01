import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Email Generator - Free Online | CalcTools",
  description: "Create professional emails for job applications, meetings, follow-ups, and more",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
