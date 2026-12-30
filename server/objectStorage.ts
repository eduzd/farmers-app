import crypto from "crypto";

/**
 * Optional S3-compatible object storage for uploaded images (Cloudflare R2, AWS S3,
 * Backblaze B2, MinIO...). Set STORAGE_S3_* in the environment and uploads go there
 * instead of the server's local disk, so they survive restarts on hosts with an
 * ephemeral filesystem (Render free plan) and never fill the database.
 * Without the settings, uploads stay on local disk exactly as before.
 */
const endpoint = (process.env.STORAGE_S3_ENDPOINT || "").replace(/\/+$/, "");
const bucket = process.env.STORAGE_S3_BUCKET || "";
const accessKey = process.env.STORAGE_S3_ACCESS_KEY_ID || "";
const secretKey = process.env.STORAGE_S3_SECRET_ACCESS_KEY || "";
const region = process.env.STORAGE_S3_REGION || "auto";
const publicBase = (process.env.STORAGE_PUBLIC_BASE_URL || "").replace(/\/+$/, "");

export const objectStorageReady = !!(endpoint && bucket && accessKey && secretKey);

const sha256 = (data: string | Buffer) => crypto.createHash("sha256").update(data).digest("hex");
const hmac = (key: string | Buffer, data: string) => crypto.createHmac("sha256", key).update(data).digest();

/** Uploads one object and returns its public URL. Throws on any non-2xx reply. */
export async function putObject(key: string, body: Buffer, contentType: string): Promise<string> {
  const url = new URL(`${endpoint}/${bucket}/${key.split("/").map(encodeURIComponent).join("/")}`);
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = sha256(body);
  const headers: Record<string, string> = {
    host: url.host,
    "content-type": contentType,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
  };
  const signedHeaders = Object.keys(headers).sort().join(";");
  const canonicalHeaders = Object.keys(headers).sort().map((h) => `${h}:${headers[h]}\n`).join("");
  const canonicalRequest = ["PUT", url.pathname, "", canonicalHeaders, signedHeaders, payloadHash].join("\n");
  const scope = `${dateStamp}/${region}/s3/aws4_request`;
  const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha256(canonicalRequest)].join("\n");
  const kDate = hmac(`AWS4${secretKey}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, "s3");
  const kSigning = hmac(kService, "aws4_request");
  const signature = crypto.createHmac("sha256", kSigning).update(stringToSign).digest("hex");
  headers.authorization =
    `AWS4-HMAC-SHA256 Credential=${accessKey}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const res = await fetch(url, { method: "PUT", headers, body: new Uint8Array(body) });
  if (!res.ok) throw new Error(`Object storage upload failed (${res.status})`);
  return publicBase ? `${publicBase}/${key}` : url.toString();
}
