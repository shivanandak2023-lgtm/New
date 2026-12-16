import { Metadata } from "next";

export const metadata: Metadata = {
  title: "To-Do List - Free Online | CalcTools",
  description: "Simple task manager with check/uncheck, reorder, filter, and auto-save",
  alternates: { canonical: "https://icalctools.com/tools/todo-list" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
