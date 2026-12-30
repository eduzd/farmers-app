// Object storage signing check against a local mock S3 endpoint (no real account).
//   npx tsx tests/check-object-storage.mts
import http from "http";

let seen: { method?: string; url?: string; auth?: string; sha?: string; body?: Buffer } = {};
const server = http.createServer((req, res) => {
  const chunks: Buffer[] = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => {
    seen = { method: req.method, url: req.url, auth: req.headers.authorization, sha: req.headers["x-amz-content-sha256"] as string, body: Buffer.concat(chunks) };
    res.writeHead(200).end();
  });
});
await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
const port = (server.address() as any).port;
process.env.STORAGE_S3_ENDPOINT = `http://127.0.0.1:${port}`;
process.env.STORAGE_S3_BUCKET = "farmers-media";
process.env.STORAGE_S3_ACCESS_KEY_ID = "test-access";
process.env.STORAGE_S3_SECRET_ACCESS_KEY = "test-secret";
process.env.STORAGE_PUBLIC_BASE_URL = "https://media.example.com";

const { objectStorageReady, putObject } = await import("../server/objectStorage");
let pass = 0, fail = 0;
const ok = (cond: boolean, label: string) => { cond ? pass++ : fail++; console.log(`${cond ? "PASS" : "FAIL"}  ${label}`); };

ok(objectStorageReady, "storage ready when env set");
const url = await putObject("uploads/pic 1.jpg", Buffer.from("jpeg-bytes"), "image/jpeg");
ok(url === "https://media.example.com/uploads/pic 1.jpg", "public URL returned");
ok(seen.method === "PUT" && seen.url === "/farmers-media/uploads/pic%201.jpg", "PUT to bucket/key path");
ok(!!seen.auth?.startsWith("AWS4-HMAC-SHA256 Credential=test-access/"), "SigV4 authorization header");
ok(seen.body?.toString() === "jpeg-bytes", "body sent unchanged");
ok(/^[0-9a-f]{64}$/.test(seen.sha || ""), "payload hash header present");

server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
