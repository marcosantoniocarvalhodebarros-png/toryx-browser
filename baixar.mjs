import fs from "fs";
import https from "https";
import { execSync } from "child_process";

const host = ["github", "com"].join(".");
const url = "https://" + host + "/electron/electron/releases/download/v35.0.0/electron-v35.0.0-win32-x64.zip";

function baixar(u) {
  https.get(u, res => {
    if (res.statusCode > 300 && res.statusCode < 400) return baixar(res.headers.location);
    const total = Number(res.headers["content-length"] || 0);
    let atual = 0;
    const file = fs.createWriteStream("el.zip");
    res.on("data", chunk => {
      atual += chunk.length;
      if (total) process.stdout.write("\rBaixando motor Chromium: " + Math.round((atual / total) * 100) + "%");
    });
    res.pipe(file);
    file.on("finish", () => {
      file.close();
      console.log("\nExtraindo arquivos do navegador...");
      execSync('powershell -Command "Expand-Archive -Path el.zip -DestinationPath node_modules/electron/dist -Force"');
      fs.writeFileSync("node_modules/electron/path.txt", "electron.exe");
      fs.unlinkSync("el.zip");
      console.log("SUCESSO! Agora rode: npm.cmd start");
    });
  });
}

baixar(url);
