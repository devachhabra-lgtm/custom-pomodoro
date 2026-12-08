
const { app, BrowserWindow, ipcMain } = require("electron");
const http = require("http");
const fs = require("fs");
const path = require("path");

// All application files are in the repository root
const ROOT = __dirname;

let server;
let mainWindow;
let floatingWindow;
let port;

const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg"
};

function startServer() {
  return new Promise((resolve, reject) => {
    server = http.createServer((req, res) => {
      let pathname;

      try {
        pathname = decodeURIComponent(
          new URL(req.url, "http://127.0.0.1").pathname
        );
      } catch {
        res.writeHead(400);
        return res.end("Bad request");
      }

      if (pathname === "/") pathname = "/index.html";

      const file = path.resolve(ROOT, "." + pathname);

      if (
        file !== ROOT &&
        !file.startsWith(ROOT + path.sep)
      ) {
        res.writeHead(403);
        return res.end("Forbidden");
      }

      fs.readFile(file, (err, data) => {
        if (err) {
          res.writeHead(404);
          return res.end("Not found");
        }

        res.writeHead(200, {
          "Content-Type":
            mime[path.extname(file)] || "application/octet-stream",
          "Cache-Control": "no-store"
        });

        res.end(data);
      });
    });

    server.once("error", reject);

    server.listen(0, "127.0.0.1", () => {
      resolve(server.address().port);
    });
  });
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 850,
    minWidth: 900,
    minHeight: 650,
    backgroundColor: "#0a1020",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadURL(
    `http://127.0.0.1:${port}/index.html`
  );

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

function createFloatingWindow() {
  if (floatingWindow && !floatingWindow.isDestroyed()) {
    floatingWindow.show();
    floatingWindow.focus();
    return;
  }

  floatingWindow = new BrowserWindow({
    width: 310,
    height: 190,
    minWidth: 270,
    minHeight: 170,
    maxWidth: 520,
    maxHeight: 300,
    alwaysOnTop: true,
    frame: false,
    resizable: true,
    transparent: true,
    backgroundColor: "#00000000",
    skipTaskbar: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  // floating.html is in the repository root
  floatingWindow.loadURL(
    `http://127.0.0.1:${port}/floating.html`
  );

  floatingWindow.setAlwaysOnTop(true, "floating");

  floatingWindow.on("closed", () => {
    floatingWindow = null;
  });
}

ipcMain.handle("focus-loop:open-floating", () => {
  createFloatingWindow();
  return true;
});

ipcMain.handle("focus-loop:close-floating", () => {
  if (floatingWindow && !floatingWindow.isDestroyed()) {
    floatingWindow.close();
  }
  return true;
});

app.whenReady()
  .then(async () => {
    port = await startServer();
    createMainWindow();

    app.on("activate", () => {
      if (!mainWindow) createMainWindow();
    });
  })
  .catch(err => {
    console.error(err);
    app.quit();
  });

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("before-quit", () => {
  if (server) server.close();
});
