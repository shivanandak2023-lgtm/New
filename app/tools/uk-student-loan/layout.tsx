import { Metadata } from "next";

export const metadata: Metadata = {
  title: "UK Student Loan Calculator - Free Online | CalcTools",
  description: "Calculate UK student loan repayments for Plan 1, 2, 4, 5 and Postgraduate with year-by-year schedule",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/uk-student-loan" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
