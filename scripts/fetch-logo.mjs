import fs from "node:fs";

const HOME = "https://www.chitkara.edu.in/";
const OUT = "D:/awesome-chitkara-projects/media/chitkara-logo";

async function main() {
  const html = await (await fetch(HOME, { signal: AbortSignal.timeout(20000) })).text();
  const pat = /(?:src|href|content)=["']([^"']+\.(?:png|svg|webp|jpg|jpeg))["']/gi;
  const hits = [];
  let m;
  while ((m = pat.exec(html))) hits.push(m[1]);
  const logoish = [...new Set(hits.filter((u) => /logo/i.test(u)))];
  console.log("LOGO_CANDIDATES");
  logoish.slice(0, 15).forEach((u) => console.log(u));
  const abs = (u) => (u.startsWith("http") ? u : new URL(u, HOME).href);
  const pick =
    logoish.find((u) => /\.svg$/i.test(u) && /logo/i.test(u)) ||
    logoish.find((u) => /\.png$/i.test(u)) ||
    logoish.find((u) => /\.jpg|jpeg|webp$/i.test(u)) ||
    null;
  if (!pick) {
    console.log("NO_LOGO_FOUND");
    return;
  }
  const url = abs(pick);
  const res = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) {
    console.log("DOWNLOAD_" + res.status);
    return;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  console.log("SAVED", res.status, buf.length, "bytes from", url);
  const ext = /\.svg$/i.test(pick) ? "svg" : /\.png$/i.test(pick) ? "png" : "img";
  fs.writeFileSync(`${OUT}.${ext}`, buf);
}

main().catch((e) => console.log("ERR", e.message));