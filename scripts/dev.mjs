import { spawn } from "node:child_process";
// Accept both Next CLI options and the managed preview runner's host/port flags.
const args = process.argv
  .slice(2)
  .flatMap((arg) => (arg === "--strictPort" ? [] : [arg === "--host" ? "--hostname" : arg]));
const proc = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", ...args], {
  stdio: "inherit",
});
for (const signal of ["SIGTERM", "SIGINT"]) process.on(signal, () => proc.kill(signal));
proc.on("exit", (code) => process.exit(code ?? 0));
