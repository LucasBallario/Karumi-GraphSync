import { Octokit } from "octokit";

export function createOctokit(token: string) {
  return new Octokit({ auth: token });
}

export async function listOpenPulls(token: string, repo: string) {
  const [owner, name] = repo.split("/");
  if (!owner || !name) throw new Error("GITHUB_REPO must be owner/name");
  const octokit = createOctokit(token);
  const { data } = await octokit.rest.pulls.list({
    owner,
    repo: name,
    state: "open",
    per_page: 20,
  });
  return data;
}

export async function fetchPullDiff(
  token: string,
  repo: string,
  number: number,
): Promise<string> {
  const [owner, name] = repo.split("/");
  const octokit = createOctokit(token);
  const { data: files } = await octokit.rest.pulls.listFiles({
    owner,
    repo: name!,
    pull_number: number,
    per_page: 100,
  });
  return files
    .filter((f) => f.patch)
    .map((f) => `diff --git a/${f.filename} b/${f.filename}\n${f.patch}`)
    .join("\n");
}
