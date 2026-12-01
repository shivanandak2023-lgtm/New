import { Metadata } from "next";

export const metadata: Metadata = {
  title: "UK Student Loan Calculator - Free Online | CalcTools",
  description: "Calculate UK student loan repayments for Plan 1, 2, 4, 5 and Postgraduate with year-by-year schedule",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
