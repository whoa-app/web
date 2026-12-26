// Clash Display's licence doesn't allow it in a repository, so this gets it from Fontshare when it's missing.
import { existsSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { inflateRawSync } from "node:zlib";

const SOURCE = "https://api.fontshare.com/v2/fonts/download/clash-display";
const NAME = "ClashDisplay-Variable.woff2";
const target = fileURLToPath(new URL(`../app/fonts/${NAME}`, import.meta.url));

/** Reads one file out of a zip, using the central directory at its end. */
function unzip(zip, name) {
  const end = zip.lastIndexOf(Buffer.from("PK\x05\x06", "latin1"));
  if (end < 0) throw new Error("the download isn't a zip file");
  let at = zip.readUInt32LE(end + 16);
  for (let left = zip.readUInt16LE(end + 10); left > 0; left--) {
    const method = zip.readUInt16LE(at + 10);
    const size = zip.readUInt32LE(at + 20);
    const nameLength = zip.readUInt16LE(at + 28);
    const path = zip.toString("utf8", at + 46, at + 46 + nameLength);
    if (path.endsWith(`/${name}`)) {
      const local = zip.readUInt32LE(at + 42);
      const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
      const data = zip.subarray(start, start + size);
      return method === 0 ? data : inflateRawSync(data);
    }
    at += 46 + nameLength + zip.readUInt16LE(at + 30) + zip.readUInt16LE(at + 32);
  }
  throw new Error(`${name} isn't in the download`);
}

if (!existsSync(target)) {
  try {
    const response = await fetch(SOURCE, { signal: AbortSignal.timeout(60_000) });
    if (!response.ok) throw new Error(`Fontshare answered ${response.status}`);
    const font = unzip(Buffer.from(await response.arrayBuffer()), NAME);
    if (font.toString("latin1", 0, 4) !== "wOF2") throw new Error(`${NAME} isn't a woff2 file`);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(`${target}.part`, font);
    renameSync(`${target}.part`, target);
    console.log(`Downloaded ${NAME} from Fontshare.`);
  } catch (error) {
    const reason = error.cause?.message ?? error.message;
    console.error(
      `\nCouldn't get the Clash Display font: ${reason}\n\n` +
        "Download it from https://www.fontshare.com/fonts/clash-display and put\n" +
        `${NAME} (in Fonts/WEB/fonts) in app/fonts/, then try again.\n`,
    );
    process.exit(1);
  }
}
