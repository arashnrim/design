import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

/**
 * General Sans's licence doesn't allow sharing its files through a repository,
 * so they're downloaded from Fontshare when a site builds. These are the
 * variable files listed by https://api.fontshare.com/v2/css?f[]=general-sans@1,2
 */
const FILES = {
  normal: {
    name: "GeneralSans-Variable.woff2",
    url: "https://cdn.fontshare.com/wf/LHQJ5KSAL7VGAEIDSTEXCCOIUKFLT2I6/GW57XUEG4ZBVMLZZTQZTGYPROITRRQ5W/JA3IZUEMJ2J6WWT2OQVJOAWDXO3YL4YG.woff2",
    sha256: "49d3fbd2f1bcc9850d8d939cabf107d6ade508ce08419fca466b06879e4a0a8e",
  },
  italic: {
    name: "GeneralSans-VariableItalic.woff2",
    url: "https://cdn.fontshare.com/wf/RRO6TYZXO7WQBHSH4BZYSTI7E7T2HKLF/55LXPUDQQQTSLB3M2T377FIN2EKQQWJY/3HUYMY6WP3BZQYPOVGG6IZQAM476CQDC.woff2",
    sha256: "7153724587e2d6f0ea77128262b4b563e3f4d8ca088f0a6cc34eb14b12c07190",
  },
};

const sha256 = (data) => createHash("sha256").update(data).digest("hex");

async function fetchFile(directory, file) {
  const path = join(directory, file.name);
  const saved = await readFile(path).catch(() => "");
  if (sha256(saved) === file.sha256) return path;

  try {
    const response = await fetch(file.url, {
      signal: AbortSignal.timeout(30_000),
    });
    const data = Buffer.from(await response.arrayBuffer());
    if (sha256(data) !== file.sha256) {
      throw new Error(`unexpected response (status ${response.status})`);
    }
    await writeFile(path, data);
    return path;
  } catch (cause) {
    throw new Error(
      `Couldn't download ${file.name} from Fontshare: ${cause.message}`,
      { cause },
    );
  }
}

/**
 * Downloads General Sans into `directory`, unless it's already there, and
 * returns the paths to its files. Throws if it can't, so that a site never goes
 * live without its font.
 *
 * @param {string} directory Where to keep the files. Don't commit it!
 */
export async function fetchGeneralSans(directory) {
  await mkdir(directory, { recursive: true });
  const [normal, italic] = await Promise.all([
    fetchFile(directory, FILES.normal),
    fetchFile(directory, FILES.italic),
  ]);
  return { normal, italic };
}
