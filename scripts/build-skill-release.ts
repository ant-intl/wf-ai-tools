import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFile, mkdir, mkdtemp, readFile, readdir, rm, utimes, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { readSkillDescription, skills } from "../dist/skills/catalog.js";
import { installSkills } from "../dist/skills/install.js";

const [outputArgument, repositoryArgument, tag] = process.argv.slice(2);
if (!outputArgument || !repositoryArgument || !tag) {
  throw new Error("Usage: node scripts/build-skill-release.ts <output-directory> <repository-url> <tag>");
}

const output = resolve(outputArgument);
const repository = new URL(repositoryArgument);
const downloadBase = new URL(
  `${repository.pathname.replace(/\/+$/, "")}/releases/download/${encodeURIComponent(tag)}/`,
  repository,
);
await mkdir(dirname(output), { recursive: true });
const staging = await mkdtemp(join(dirname(output), ".skill-release-"));

try {
  const skillDirectory = join(staging, "skills");
  await installSkills(skills.map(({ name }) => name), skillDirectory);
  const entries = [];
  for (const { name } of skills) {
    const target = join(skillDirectory, name);
    const fileNames = (await readdir(target, { recursive: true, withFileTypes: true }))
      .filter((entry) => entry.isFile())
      .map((entry) => relative(target, join(entry.parentPath, entry.name)))
      .sort();

    // ZIP stores local timestamps. Fix them so a rebuild of the same tag has the same digests.
    const archiveTimestamp = new Date(2000, 0, 1);
    await Promise.all(fileNames.map((file) => utimes(join(target, file), archiveTimestamp, archiveTimestamp)));

    const archive = `${name}.zip`;
    const archivePath = join(staging, archive);
    const zip = spawnSync("zip", ["-q", "-X", archivePath, "-@"], {
      cwd: target,
      input: fileNames.join("\n") + "\n",
      encoding: "utf8",
    });
    if (zip.error) throw zip.error;
    if (zip.status !== 0) throw new Error(`Could not create ${archive}: ${zip.stderr || zip.stdout}`);

    const hash = createHash("sha256").update(await readFile(archivePath)).digest("hex");
    entries.push({
      name,
      description: await readSkillDescription(name),
      type: "archive",
      url: new URL(archive, downloadBase).href,
      digest: `sha256:${hash}`,
    });
  }

  await mkdir(output, { recursive: true });
  await Promise.all(entries.map(({ name }) => copyFile(join(staging, `${name}.zip`), join(output, `${name}.zip`))));
  const index = {
    $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
    skills: entries,
  };
  await writeFile(join(output, "index.json"), JSON.stringify(index, null, 2) + "\n");
} finally {
  await rm(staging, { recursive: true, force: true });
}
