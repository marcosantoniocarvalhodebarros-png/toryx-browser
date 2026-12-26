import fs from "fs";
import https from "https";
import { execSync } from "child_process";

const url = new URL(
  "/electron/electron/releases/download/v35.0.0/electron-v35.0.0-win32-x64.zip",
  "https://github.com"
).toString();

console.log("Conectando em:", url);

function baixar(u) {
  https.get(u, { headers: { "User-Agent": "Node.js" } }, res => {
    if (res.statusCode > 300 && res.statusCode < 400 && res.headers.location) {
      return baixar(res.headers.location);
    }
    if (res.statusCode !== 200) {
      console.error("Erro HTTP:", res.statusCode);
      return;
    }
    const tot = Number(res.headers["content-length"] || 0);
    let cur = 0;
    const f = fs.createWriteStream("el_ok.zip");
    res.on("data", c => {
      cur += c.length;
      if (tot) process.stdout.write("\rBaixando Chromium: " + Math.round((cur / tot) * 100) + "%");
    });
    res.pipe(f);
    f.on("finish", () => {
      f.close();
      console.log("\nExtraindo com tar...");
      fs.mkdirSync("node_modules/electron/dist", { recursive: true });
      execSync("tar -xf el_ok.zip -C node_modules/electron/dist");
      fs.writeFileSync("node_modules/electron/path.txt", "electron.exe");
      fs.unlinkSync("el_ok.zip");
      console.log("SUCESSO TOTAL! Agora rode: npm.cmd start");
    });
  }).on("error", err => console.error("Erro de rede:", err.message));
}

baixar(url);
