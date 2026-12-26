import { app, BrowserWindow, Menu, dialog } from "electron";
import fs from "fs";
import path from "path";
import os from "os";
import { spawn } from "child_process";

const VERSAO_ATUAL = "2.0.3";
const REPO_RELEASES = "https://github.com";

function criarJanela() {
  const win = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 900,
    minHeight: 600,
    title: "Toryx Browser",
    icon: "icon.ico",
    backgroundColor: "#1c1b22",
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webviewTag: true
    }
  });

  win.loadFile("browser.html");

  const anexarMenuContexto = (contents) => {
    contents.on("context-menu", (event, params) => {
      const menu = Menu.buildFromTemplate([
        { label: "Voltar", enabled: contents.canGoBack(), click: () => contents.goBack() },
        { label: "Avançar", enabled: contents.canGoForward(), click: () => contents.goForward() },
        { label: "Recarregar", accelerator: "Ctrl+R", click: () => contents.reload() },
        { type: "separator" },
        {
          label: "⚡ Peça à Toryx IA",
          click: () => {
            const texto = params.selectionText ? encodeURIComponent(params.selectionText) : "";
            win.webContents.executeJavaScript(`abrirModoIA("${texto}")`);
          }
        },
        { type: "separator" },
        { label: "Copiar", role: "copy", enabled: params.editFlags.canCopy },
        { label: "Colar", role: "paste", enabled: params.editFlags.canPaste },
        { label: "Selecionar tudo", role: "selectAll" },
        { type: "separator" },
        { label: "Salvar como...", accelerator: "Ctrl+S", click: () => contents.savePage(params.pageURL || "pagina.html", "HTMLComplete") },
        { label: "Imprimir...", accelerator: "Ctrl+P", click: () => contents.print() },
        { type: "separator" },
        { label: "Inspecionar", click: () => contents.inspectElement(params.x, params.y) }
      ]);
      menu.popup();
    });
  };

  anexarMenuContexto(win.webContents);
  win.webContents.on("did-attach-webview", (event, webviewContents) => {
    anexarMenuContexto(webviewContents);
  });
}

async function checarAtualizacaoSilenciosa() {
  if (!app.isPackaged) return;
  try {
    const res = await fetch(REPO_RELEASES, { headers: { "User-Agent": "ToryxBrowser" } });
    if (!res.ok) return;
    const data = await res.json();
    const ultimaTag = String(data.tag_name || "").replace(/^v/, "");
    const exe = (data.assets || []).find(a => a.name.endsWith(".exe"));
    if (!ultimaTag || ultimaTag === VERSAO_ATUAL || !exe) return;

    // Baixa o novo instalador silenciosamente em segundo plano
    const dlRes = await fetch(exe.browser_download_url, { headers: { "User-Agent": "ToryxBrowser" } });
    if (!dlRes.ok) return;
    const buffer = Buffer.from(await dlRes.arrayBuffer());
    const tempExe = path.join(os.tmpdir(), `Toryx-Update-${ultimaTag}.exe`);
    fs.writeFileSync(tempExe, buffer);

    // Pergunta apenas para reiniciar (ou instala automaticamente ao fechar)
    const resp = await dialog.showMessageBox({
      type: "info",
      title: "Toryx Browser Atualizado",
      message: `A versão ${ultimaTag} já foi baixada em segundo plano! Deseja reiniciar o Toryx Browser agora para aplicar?`,
      buttons: ["Reiniciar Agora", "Ao Fechar"]
    });

    const aplicarUpdate = () => {
      spawn(tempExe, ["/S"], { detached: true, stdio: "ignore" }).unref();
      app.quit();
    };

    if (resp.response === 0) {
      aplicarUpdate();
    } else {
      app.once("will-quit", () => {
        spawn(tempExe, ["/S"], { detached: true, stdio: "ignore" }).unref();
      });
    }
  } catch (e) {}
}

app.whenReady().then(() => {
  criarJanela();
  setTimeout(checarAtualizacaoSilenciosa, 4000);
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
