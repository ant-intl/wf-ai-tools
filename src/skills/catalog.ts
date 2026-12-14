import { readFile } from "node:fs/promises";

export const skills = [
  { name: "wf-api-integration-classic" },
  { name: "wf-api-integration-enhanced" },
] as const;

export type SkillName = typeof skills[number]["name"];

const legacySkillNames = new Map<string, SkillName>([
  ["wf-api-integration", "wf-api-integration-classic"],
  ["wf-api-integration-basic", "wf-api-integration-classic"],
  ["wf-api-integration-upgrade", "wf-api-integration-enhanced"],
]);

export async function readSkillDescription(name: SkillName): Promise<string> {
  const source = await readFile(new URL(`../../skills/${name}/SKILL.md`, import.meta.url), "utf8");
  const frontmatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1];
  // Bundled skills use a single plain-text line for description.
  const description = frontmatter?.match(/^description: ([A-Za-z][^\r\n]*)$/m)?.[1]?.trim();
  if (!description) throw new Error(`Missing single-line description in ${name}/SKILL.md`);
  return description;
}

export function isSkillName(value: string): value is SkillName {
  return skills.some(({ name }) => value === name);
}

export function resolveSkillName(value: string): SkillName | undefined {
  return isSkillName(value) ? value : legacySkillNames.get(value);
}
