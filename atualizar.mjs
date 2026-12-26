import fs from "fs";

const pkg = {
  name: "toryx-browser",
  version: "2.0.3",
  description: "Toryx Browser - Navegador com IA nativa da Toryx Labs",
  main: "main.js",
  type: "module",
  scripts: {
    start: "electron .",
    dist: "electron-builder --win nsis"
  },
  build: {
    appId: "com.toryxlabs.browser",
    productName: "Toryx Browser",
    publish: [
      {
        provider: "github",
        owner: "marcosantoniocarvalhodebarros-png",
        repo: "toryx-browser-releases"
      }
    ],
    win: {
      target: "nsis",
      icon: "icon.ico"
    },
    nsis: {
      oneClick: false,
      allowToChangeInstallationDirectory: true,
      createDesktopShortcut: true,
      createStartMenuShortcut: true
    }
  },
  dependencies: {
    "electron-updater": "^6.3.9"
  },
  devDependencies: {
    electron: "^35.0.0",
    "electron-builder": "^25.1.8"
  }
};

fs.writeFileSync("package.json", JSON.stringify(pkg, null, 2));
console.log("SUCESSO! package.json 2.0.1 atualizado!");
