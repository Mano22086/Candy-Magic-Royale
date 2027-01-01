"use strict";

const express = require("express");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";
const ROOT_DIR = __dirname;
const PUBLIC_DIR = path.join(ROOT_DIR, "public");

app.disable("x-powered-by");

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  next();
});

const blockedPaths = new Set([
  "/server.js",
  "/package.json",
  "/package-lock.json",
  "/metadata.json",
]);

function guardSensitiveFiles(req, res, next) {
  const reqPath = req.path.replace(/^\/Candy-Magic-Royale(?=\/|$)/, "") || "/";
  if (
    blockedPaths.has(reqPath) ||
    reqPath.startsWith("/node_modules") ||
    reqPath.startsWith("/android") ||
    reqPath.startsWith("/.git") ||
    /\.test\.js$/i.test(reqPath)
  ) {
    return res.status(404).end();
  }
  return next();
}

const staticPublic = express.static(PUBLIC_DIR, {
  dotfiles: "ignore",
  index: false,
  fallthrough: true,
});

const staticRoot = express.static(ROOT_DIR, {
  dotfiles: "ignore",
  index: "index.html",
  fallthrough: true,
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use(guardSensitiveFiles);
app.use(staticPublic);
app.use(staticRoot);

// Alias for legacy GitHub Pages subpath references
app.use("/Candy-Magic-Royale", staticPublic, staticRoot);

app.use((req, res) => {
  const isNavRequest =
    req.method === "GET" &&
    !path.extname(req.path) &&
    (req.headers.accept || "").includes("text/html");

  if (isNavRequest) {
    return res.sendFile(path.join(ROOT_DIR, "index.html"));
  }
  return res.status(404).type("text/plain").send("Not Found");
});

if (require.main === module) {
  app.listen(PORT, HOST, () => {
    console.log(`Candy Magic Royale running at http://${HOST}:${PORT}`);
  });
}

module.exports = app;
