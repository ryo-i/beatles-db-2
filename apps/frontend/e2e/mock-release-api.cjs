const { createServer } = require("node:http");
const trackDetail = require("./track-detail.json");

const releases = new Map([
  ["BE-S-01", { title: "Love Me Do", format: "Single" }],
  ["BE-A-01", { title: "Please Please Me", format: "Album" }],
  ["BE-S-02", { title: "Please Please Me", format: "Single" }],
]);

const host = process.env.HOST || "127.0.0.1";
const port = Number(process.env.PORT);

createServer((request, response) => {
  const url = new URL(request.url, `http://${host}`);
  if (url.pathname === "/") {
    response.writeHead(200).end();
    return;
  }
  if (url.pathname === "/tracks/count") {
    response
      .writeHead(200, { "Content-Type": "application/json" })
      .end(JSON.stringify({ total: 1 }));
    return;
  }
  if (url.pathname === "/tracks/1") {
    response
      .writeHead(200, { "Content-Type": "application/json" })
      .end(JSON.stringify(trackDetail));
    return;
  }
  const release =
    url.pathname === "/tracks/release"
      ? releases.get(url.searchParams.get("catalogCode"))
      : undefined;
  response
    .writeHead(release ? 200 : 404, { "Content-Type": "application/json" })
    .end(JSON.stringify(release ?? { message: "Not found" }));
}).listen(port, host);
