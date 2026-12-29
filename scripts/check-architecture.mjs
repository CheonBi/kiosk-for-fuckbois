import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";

const root = process.cwd();
const layers = ["shared", "entities", "features", "widgets", "_pages", "_app"];
const violations = [];

function* sourceFiles(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) yield* sourceFiles(file);
    else if (/\.tsx?$/.test(entry.name)) yield file;
  }
}

function locate(file) {
  const parts = path.relative(root, file).split(path.sep);
  if (parts[0] === "app") return { layer: "router", rank: layers.length, boundary: "app" };
  if (parts[0] !== "src") return null;
  const layer = parts[1];
  const rank = layers.indexOf(layer);
  if (rank === -1 || !parts[2]) return null;
  return { layer, rank, boundary: path.join("src", layer, parts[2]) };
}

function resolveImport(source, specifier) {
  if (specifier.startsWith("@/")) return path.resolve(root, "src", specifier.slice(2));
  if (specifier.startsWith(".")) return path.resolve(path.dirname(source), specifier);
  return null;
}

function isPublicApi(target, boundary) {
  const relative = path.relative(path.join(root, boundary), target);
  return relative === "" || /^index\.(ts|tsx|css)$/.test(relative);
}

for (const file of [
  ...sourceFiles(path.join(root, "app")),
  ...sourceFiles(path.join(root, "src")),
]) {
  const source = locate(file);
  if (!source) {
    violations.push(`${path.relative(root, file)}: unknown FSD layer or slice`);
    continue;
  }

  const imports = ts.preProcessFile(readFileSync(file, "utf8"), true, true).importedFiles;
  for (const { fileName: specifier } of imports) {
    const targetFile = resolveImport(file, specifier);
    if (!targetFile) continue;
    const target = locate(targetFile);
    const fail = (reason) =>
      violations.push(`${path.relative(root, file)} -> ${specifier}: ${reason}`);
    if (!target) {
      fail("local imports must stay within the FSD layers");
      continue;
    }
    if (target.rank > source.rank) {
      fail("imports must point towards lower layers");
    } else if (
      target.rank === source.rank &&
      target.boundary !== source.boundary &&
      !["_app", "shared", "router"].includes(source.layer)
    ) {
      fail("slices in the same layer must not import one another");
    } else if (target.boundary !== source.boundary && !isPublicApi(targetFile, target.boundary)) {
      fail("cross-slice imports must use the public index");
    }
  }
}

if (violations.length) {
  console.error(violations.join("\n"));
  process.exitCode = 1;
} else {
  console.log("FSD architecture checks passed.");
}
