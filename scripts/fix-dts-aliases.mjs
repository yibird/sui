import fs from "node:fs";
import path from "node:path";

const esSrcDir = path.resolve(import.meta.dirname, "..", "es", "src");

const ALIAS_ROOTS = {
  "@sui": esSrcDir,
  _utils: path.join(esSrcDir, "_utils"),
  _hooks: path.join(esSrcDir, "_hooks"),
  _icon: path.join(esSrcDir, "_icon"),
};

const IMPORT_RE = /(from\s+|import\s*\(\s*)(["'])(@sui|_utils|_hooks|_icon)(?:\/([^"']*))?\2/g;

function walkDts(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkDts(full));
    } else if (entry.name.endsWith(".d.ts")) {
      files.push(full);
    }
  }
  return files;
}

if (!fs.existsSync(esSrcDir)) {
  throw new Error(`Missing declaration directory: ${esSrcDir}`);
}

for (const file of walkDts(esSrcDir)) {
  const orig = fs.readFileSync(file, "utf8");
  const fileDir = path.dirname(file);

  const next = orig.replace(IMPORT_RE, (match, prefix, quote, alias, subpath) => {
    const targetBase = ALIAS_ROOTS[alias];
    if (!targetBase) return match;
    const target = subpath ? path.join(targetBase, subpath) : path.join(targetBase, "index");
    let rel = path.relative(fileDir, target).replace(/\\/g, "/");
    if (!rel.startsWith(".")) {
      rel = `./${rel}`;
    }
    return `${prefix}${quote}${rel}${quote}`;
  });

  if (next !== orig) {
    fs.writeFileSync(file, next, "utf8");
  }
}
