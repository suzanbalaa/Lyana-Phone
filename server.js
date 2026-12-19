// Lyana's Phone: serves the static phone page. Works on Node or Bun.
const http = require("http"), fs = require("fs"), path = require("path"), zlib = require("zlib");
const PUB = path.join(__dirname, "public");
const TYPES = { ".html": "text/html; charset=utf-8", ".json": "application/manifest+json", ".png": "image/png" };
const files = {};
for (const f of fs.readdirSync(PUB)) {
  const buf = fs.readFileSync(path.join(PUB, f));
  files["/" + f] = { buf, gz: zlib.gzipSync(buf, { level: 9 }), type: TYPES[path.extname(f)] || "application/octet-stream" };
}
console.log("files", Object.keys(files).map(k => k + " " + files[k].buf.length).join(", "));
http.createServer((req, res) => {
  let p = (req.url || "/").split("?")[0];
  if (p === "/") p = "/index.html";
  if (p === "/apple-touch-icon.png") p = "/icon-180.png";
  const f = files[p];
  if (!f) { res.writeHead(404, { "content-type": "text/plain" }); return res.end("Not found"); }
  const gz = /\bgzip\b/.test(req.headers["accept-encoding"] || "") && !p.endsWith(".png");
  res.writeHead(200, {
    "content-type": f.type,
    "cache-control": p === "/index.html" ? "no-cache" : "public, max-age=86400",
    "x-content-type-options": "nosniff",
    ...(gz ? { "content-encoding": "gzip", vary: "accept-encoding" } : {})
  });
  res.end(gz ? f.gz : f.buf);
}).listen(process.env.PORT || 3000, () => console.log("listening", process.env.PORT || 3000));
