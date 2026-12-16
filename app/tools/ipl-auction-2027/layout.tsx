import { Metadata } from "next";

export const metadata: Metadata = {
  title: "IPL 2027 Auction Live Tracker — Players Sold, Prices & Squad List | CalcTools",
  description: "IPL 2027 mini auction live tracker. Complete list of players sold with prices, team-wise squads, remaining purse, and auction highlights.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/ipl-auction-2027" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
