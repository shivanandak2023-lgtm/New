import fs from "fs";
import path from "path";

const content = fs.readFileSync("lib/constants.ts", "utf8");

const toolRegex = /\{ name: "([^"]+)", slug: "([^"]+)", description: "([^"]+)"/g;
let match;
let count = 0;

while ((match = toolRegex.exec(content)) !== null) {
  const name = match[1].replace(/"/g, '\\"');
  const slug = match[2];
  const desc = match[3].replace(/"/g, '\\"');
  const dir = path.join("app", "tools", slug);

  if (!fs.existsSync(dir)) continue;
  if (fs.existsSync(path.join(dir, "layout.tsx"))) continue;

  const layoutContent = `import { Metadata } from "next";

export const metadata: Metadata = {
  title: "${name} - Free Online | CalcTools",
  description: "${desc}",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
`;

  fs.writeFileSync(path.join(dir, "layout.tsx"), layoutContent);
  count++;
}

console.log(`Created ${count} layout files`);
