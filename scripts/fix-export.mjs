// Post-build step for `output: "export"`.
// Next writes route-segment prefetch files as nested folders
// (e.g. dashboard/qr/__next.dashboard/qr/__PAGE__.txt), while the client router
// requests the flat name (dashboard/qr/__next.dashboard.qr.__PAGE__.txt).
// On a static host that mismatch 404s every prefetch and forces full page reloads.
// This copies each nested segment file to its flat name.
// Usage: node scripts/fix-export.mjs [outDir]
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] ?? "out");
let copied = 0;

function walkFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walkFiles(p) : [p];
  });
}

function visit(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = path.join(dir, entry.name);
    if (dir === root && entry.name === "_next") continue;
    if (entry.name.startsWith("__next.")) {
      for (const file of walkFiles(full)) {
        const rel = path.relative(full, file).split(path.sep).join(".");
        const flat = path.join(dir, `${entry.name}.${rel}`);
        if (!fs.existsSync(flat)) {
          fs.copyFileSync(file, flat);
          copied++;
        }
      }
    } else {
      visit(full);
    }
  }
}

if (!fs.existsSync(root)) {
  console.error(`fix-export: ${root} not found`);
  process.exit(1);
}
visit(root);
console.log(`fix-export: wrote ${copied} flat segment file(s) in ${path.basename(root)}/`);
