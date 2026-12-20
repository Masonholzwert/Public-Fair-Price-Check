// Rebrand the website from "Fair Price Check" to "Preisblick".
// Run in ~/Projects/fair-price:  node scripts/rebrand-preisblick.js
// Safe to run twice. Undo with: git checkout -- .
const fs = require("fs");

const TEXT_FILES = [
  "messages/en.json",
  "messages/de.json",
  "app/manifest.ts",
  "app/[locale]/layout.tsx",
  "app/[locale]/datenschutz/page.tsx",
  "app/[locale]/email-confirmed/page.tsx",
  "app/[locale]/reset-password/page.tsx",
  "app/[locale]/impressum/page.tsx",
  "app/[locale]/support/page.tsx",
  "app/[locale]/delete-account/page.tsx",
  "components/CityWelcome.tsx",
  "components/legal/SupportContent.tsx",
  "README.md",
];

const NAME_SWAPS = [
  [/Fair Price Check App/g, "Preisblick App"],
  [/Fair Price Check app/g, "Preisblick app"],
  [/Fair Price Check/g, "Preisblick"],
  [/Fair Price App/g, "Preisblick App"],
  [/Fair Price app/g, "Preisblick app"],
  [/Fair Price phone app/g, "Preisblick phone app"],
];

let changed = 0;
function edit(file, fn) {
  if (!fs.existsSync(file)) return;
  const before = fs.readFileSync(file, "utf8");
  const after = fn(before);
  if (after !== before) {
    fs.writeFileSync(file, after);
    changed++;
    console.log("✓ " + file);
  }
}

for (const f of TEXT_FILES) {
  edit(f, (s) => NAME_SWAPS.reduce((acc, [re, to]) => acc.replace(re, to), s));
}

edit("app/manifest.ts", (s) =>
  s.replace(/short_name:\s*"FairPrice"/, 'short_name: "Preisblick"').replace(/theme_color:\s*"#0e9f6e"/i, 'theme_color: "#0C8A63"')
);

// Header: old green box with a € icon -> new logo image
edit("app/[locale]/layout.tsx", (s) => {
  const box = /<span className="flex size-8 items-center justify-center rounded-xl bg-primary text-white">\s*<BadgeEuro className="size-5" aria-hidden \/>\s*<\/span>/;
  if (!box.test(s)) return s;
  s = s.replace(box, '<Image src="/logo-mark.png" alt="" width={32} height={32} className="size-8" priority />');
  if (!s.includes("<BadgeEuro")) s = s.replace('import { BadgeEuro } from "lucide-react";\n', "");
  if (!s.includes('from "next/image"')) s = 'import Image from "next/image";\n' + s;
  return s;
});

const left = TEXT_FILES.filter((f) => fs.existsSync(f) && /Fair Price (Check|App|app)/.test(fs.readFileSync(f, "utf8")));
console.log(`\nDone: ${changed} file(s) changed.` + (left.length ? ` Still says "Fair Price" in: ${left.join(", ")}` : " No old name left in the page texts."));
