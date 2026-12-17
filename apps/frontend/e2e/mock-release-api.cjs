const { createServer } = require("node:http");

const releases = new Map([
  ["BE-S-01", { title: "Love Me Do", format: "Single" }],
  ["BE-A-01", { title: "Please Please Me", format: "Album" }],
  ["BE-S-02", { title: "Please Please Me", format: "Single" }],
]);

const host = process.env.HOST || "127.0.0.1";
const port = Number(process.env.PORT);

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

createServer((request, response) => {
  if (request.method === "OPTIONS") {
    response.writeHead(204, cors).end();
    return;
  }

  const url = new URL(request.url, `http://${host}`);
  if (url.pathname === "/") {
    response.writeHead(200, cors).end();
    return;
  }
  const release =
    url.pathname === "/tracks/release"
      ? releases.get(url.searchParams.get("catalogCode"))
      : undefined;
  response
    .writeHead(release ? 200 : 404, {
      ...cors,
      "Content-Type": "application/json",
    })
    .end(JSON.stringify(release ?? { message: "Not found" }));
}).listen(port, host);
