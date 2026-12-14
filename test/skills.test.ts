import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { skills } from "../dist/skills/catalog.js";

const root = fileURLToPath(new URL("../", import.meta.url));
const skillsRoot = join(root, "skills");
const cli = join(root, "dist", "cli.js");
const coverage = {
  "wf-api-integration-classic": { post: 20, webhook: 6, redirect: 0 },
  "wf-api-integration-enhanced": { post: 91, webhook: 0, redirect: 1 },
} as const;
const enhancedSharedRoutes = [
  ["/api/open/v1/accounts/query", [
    "references/accounts/account-information/query-account-information/GUIDE.md",
    "references/connected/connected-accounts/query-connected-account/GUIDE.md",
  ]],
];
const expectedSkillNames = Object.keys(coverage).sort();

function runCli(cwd: string, ...args: string[]) {
  return spawnSync(process.execPath, [cli, ...args], { cwd, encoding: "utf8" });
}

async function skillFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const paths = await Promise.all(entries.map((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return skillFiles(path);
    assert(entry.isFile() && (/\.(?:md|schema\.json)$/.test(path)
      || path.endsWith(join("references", "common", "rsa-example.ts"))), `Unexpected skill resource: ${path}`);
    return [path];
  }));
  return paths.flat();
}

test("bundled Skill links resolve and endpoint guides document the expected HTTP operations", async () => {
  assert.deepEqual((await readdir(skillsRoot)).sort(), expectedSkillNames);
  const rsaExample = await readFile(join(root, "examples", "rsa.ts"));
  for (const { name } of skills) {
    const directory = join(skillsRoot, name);
    const entry = await readFile(join(directory, "SKILL.md"), "utf8");
    assert(entry.startsWith(`---\nname: ${name}\ndescription:`));
    const bundledExample = join(directory, "references", "common", "rsa-example.ts");
    assert.deepEqual(await readFile(bundledExample), rsaExample, `${name}: bundled RSA example differs from examples/rsa.ts`);
    const posts = new Map<string, string[]>();
    let webhook = 0;
    let redirect = 0;

    for (const path of await skillFiles(directory)) {
      if (!path.endsWith(".md")) continue;
      const source = await readFile(path, "utf8");
      for (const match of source.matchAll(/\]\(([^)\s]+)\)/g)) {
        const target = match[1]!.split("#")[0]!;
        if (!target || /^\w+:/.test(target)) continue;
        assert(existsSync(resolve(dirname(path), target)), `${path} links to missing ${target}`);
      }

      if (basename(path) !== "GUIDE.md") continue;
      const route = source.match(/\bPOST (\/(?:api\/open\/v1|amsin\/api\/v1\/business)\/[A-Za-z0-9/]+)/)?.[1];
      if (route) {
        assert(route.startsWith(name === "wf-api-integration-classic" ? "/amsin/api/v1/business/" : "/api/open/v1/"));
        const guides = posts.get(route) ?? [];
        guides.push(relative(directory, path).split(sep).join("/"));
        posts.set(route, guides);
      } else if (basename(dirname(path)).startsWith("notify-")) {
        webhook++;
      } else {
        assert.match(source, /GET \/api\/open\/v1\/oauth\/authorize/);
        redirect++;
      }
    }
    const sharedRoutes = [...posts].filter(([, guides]) => guides.length > 1)
      .map(([route, guides]) => [route, guides.sort()]);
    assert.deepEqual(sharedRoutes, name === "wf-api-integration-enhanced" ? enhancedSharedRoutes : []);
    const post = [...posts.values()].reduce((total, guides) => total + guides.length, 0);
    assert.deepEqual({ post, webhook, redirect }, coverage[name]);
  }
});

function schemaReferences(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(schemaReferences);
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, entry]) => {
    if (key !== "$ref") return schemaReferences(entry);
    assert.equal(typeof entry, "string");
    return [entry as string];
  });
}

test("every API guide has packaged request and response schemas with resolvable references", async () => {
  const files = await skillFiles(skillsRoot);
  const schemas = new Map(await Promise.all(files.filter((path) => path.endsWith(".schema.json"))
    .map(async (path) => {
      const schema = JSON.parse(await readFile(path, "utf8")) as Record<string, unknown>;
      assert.equal(schema.$schema, "https://json-schema.org/draft/2020-12/schema");
      assert.match(String(schema.$comment), /https:\/\/(docs|developers)\.worldfirst\.com\//);
      return [path, schema] as const;
    })));

  const payloadPaths = files.filter((path) => basename(path) === "GUIDE.md")
    .map((path) => join(dirname(path), "payloads.schema.json"));
  payloadPaths.push(join(skillsRoot, "wf-api-integration-enhanced", "references", "webhooks", "payloads.schema.json"));
  for (const schemaPath of payloadPaths) {
    const schema = schemas.get(schemaPath);
    assert(schema, `Missing schema: ${schemaPath}`);
    assert.equal(schema.$ref, "#/$defs/request");
    const definitions = schema.$defs as Record<string, Record<string, unknown>>;
    assert.equal(definitions.request?.type, "object");
    assert.equal(definitions.response?.type, "object");
  }

  for (const [path, schema] of schemas) {
    for (const ref of schemaReferences(schema)) {
      const [file, pointer] = ref.split("#");
      const targetPath = file ? resolve(dirname(path), file) : path;
      let target: unknown = schemas.get(targetPath);
      assert(pointer?.startsWith("/"), `${path}: expected a JSON Pointer in ${ref}`);
      for (const segment of pointer!.slice(1).split("/")) {
        assert(target !== null && typeof target === "object", `${path}: unresolved reference ${ref}`);
        target = (target as Record<string, unknown>)[segment.replaceAll("~1", "/").replaceAll("~0", "~")];
      }
      assert(target !== undefined, `${path}: unresolved reference ${ref}`);
    }
  }
});

test("CLI installs all skills into a project, supports a custom directory and preserves local changes", async (t) => {
  const project = await mkdtemp(join(root, "dist", "install-test-"));
  t.after(() => rm(project, { recursive: true, force: true }));

  const list = runCli(project, "list");
  assert.equal(list.status, 0, list.stderr);
  const expectedList = await Promise.all(expectedSkillNames.map(async (name) => {
    const entry = await readFile(join(skillsRoot, name, "SKILL.md"), "utf8");
    const description = entry.split(/\r?\n/, 4)[2]?.slice("description: ".length);
    assert(description);
    return `${name}\t${description}`;
  }));
  assert.deepEqual(list.stdout.trim().split(/\r?\n/).sort(), expectedList);

  const initial = runCli(project, "install");
  assert.equal(initial.status, 0, initial.stderr);
  assert.deepEqual((await readdir(join(project, ".agents", "skills"))).sort(), expectedSkillNames);
  const example = await readFile(join(root, "examples", "rsa.ts"));
  for (const { name } of skills) {
    const entryPath = join(".agents", "skills", name, "SKILL.md");
    assert.deepEqual(await readFile(join(project, entryPath)), await readFile(join(skillsRoot, name, "SKILL.md")));
    const installedExample = join(project, ".agents", "skills", name, "references", "common", "rsa-example.ts");
    assert.deepEqual(await readFile(installedExample), example);
  }
  const again = runCli(project, "install");
  assert.equal(again.status, 0, again.stderr);
  assert.equal(again.stdout.match(/Already installed/g)?.length, skills.length);

  const selected = runCli(project, "install", "wf-api-integration-enhanced", "--dir", ".claude/skills");
  assert.equal(selected.status, 0, selected.stderr);
  assert.deepEqual(await readdir(join(project, ".claude", "skills")), ["wf-api-integration-enhanced"]);

  const legacy = runCli(project, "install", "wf-api-integration", "wf-api-integration-basic",
    "wf-api-integration-upgrade", "wf-api-integration-enhanced", "--dir", "legacy");
  assert.equal(legacy.status, 0, legacy.stderr);
  assert.deepEqual((await readdir(join(project, "legacy"))).sort(),
    ["wf-api-integration-classic", "wf-api-integration-enhanced"]);

  const conflict = join(project, "existing", "wf-api-integration-classic");
  await mkdir(conflict, { recursive: true });
  await writeFile(join(conflict, "SKILL.md"), "local content");
  const rejected = runCli(project, "install", "--dir", "existing");
  assert.equal(rejected.status, 1);
  assert.match(rejected.stderr, /already exists with different contents/);
  assert.equal(await readFile(join(conflict, "SKILL.md"), "utf8"), "local content");
  assert.deepEqual(await readdir(dirname(conflict)), ["wf-api-integration-classic"]);
});
