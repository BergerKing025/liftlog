// Copy the built web app into www/ for the iOS app (Capacitor's webDir).
import fs from "fs";
import path from "path";
const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, "www");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
for (const f of fs.readdirSync(root)) {
  if (/^(index\.html|app\.js|manifest\.webmanifest)$/.test(f) || /\.png$/.test(f))
    fs.copyFileSync(path.join(root, f), path.join(out, f));
}
fs.cpSync(path.join(root, "fonts"), path.join(out, "fonts"), { recursive: true });
fs.cpSync(path.join(root, "kaiju"), path.join(out, "kaiju"), { recursive: true });
console.log("www ready");
