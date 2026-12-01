import { Metadata } from "next";

export const metadata: Metadata = {
  title: "SSL Checker - Free Online | CalcTools",
  description: "Verify HTTPS status and check security headers for any website",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
