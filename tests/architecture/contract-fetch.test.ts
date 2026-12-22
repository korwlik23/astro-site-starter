import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { afterEach, describe, expect, it } from "vitest";

import { fetchContracts } from "../../scripts/contracts/fetch-openapi.mjs";

const temporaryDirectories: string[] = [];
const publicPath = "openapi/dist/public.openapi.yaml";
const siteServerPath = "openapi/dist/site-server.openapi.yaml";
const publicContents = "openapi: 3.1.0\ninfo: { title: public }\n";
const siteServerContents = "openapi: 3.1.0\ninfo: { title: site-server }\n";

afterEach(async () => {
  await Promise.all(
    temporaryDirectories
      .splice(0)
      .map((directory) => rm(directory, { recursive: true, force: true })),
  );
});

describe("immutable Site OpenAPI acquisition", () => {
  it("copies both checksum-verified artifacts from the locked API commit", async () => {
    const directory = await temporaryDirectory();
    const outputRoot = join(directory, "output");
    const { root, lock } = await lockedCheckout();
    const lockPath = join(directory, "lock.json");
    await writeFile(lockPath, JSON.stringify(lock));

    await fetchContracts({ lockPath, localRoot: root, outputRoot });

    await expect(readFile(join(outputRoot, "public.openapi.yaml"), "utf8")).resolves.toBe(
      publicContents,
    );
    await expect(
      readFile(join(outputRoot, "site-server.openapi.yaml"), "utf8"),
    ).resolves.toBe(siteServerContents);
  });

  it("rejects a checksum mismatch before publishing either artifact", async () => {
    const directory = await temporaryDirectory();
    const { root, lock } = await lockedCheckout();
    lock.artifacts.public.sha256 = "0".repeat(64);
    const lockPath = join(directory, "invalid.json");
    await writeFile(lockPath, JSON.stringify(lock));

    await expect(
      fetchContracts({
        lockPath,
        localRoot: root,
        outputRoot: join(directory, "output"),
      }),
    ).rejects.toThrow("checksum");
  });

  it("rejects mutable commits and paths that escape the checkout", async () => {
    const directory = await temporaryDirectory();
    const { root, lock: source } = await lockedCheckout();
    const { commit } = source;

    source.commit = "main";
    const mutablePath = join(directory, "mutable.json");
    await writeFile(mutablePath, JSON.stringify(source));
    await expect(
      fetchContracts({
        lockPath: mutablePath,
        localRoot: root,
        outputRoot: join(directory, "mutable-output"),
      }),
    ).rejects.toThrow("invalid or mutable");

    source.commit = commit;
    source.artifacts.public.artifactPath = "../secret";
    const traversalPath = join(directory, "traversal.json");
    await writeFile(traversalPath, JSON.stringify(source));
    await expect(
      fetchContracts({
        lockPath: traversalPath,
        localRoot: root,
        outputRoot: join(directory, "traversal-output"),
      }),
    ).rejects.toThrow("artifact path");
  });
});

const execute = promisify(execFile);
const repository = "https://github.com/korwlik23/go-api-starter.git";

// A throwaway API checkout, so the test also runs where ../api does not exist (CI).
async function apiCheckout(files: Record<string, string>) {
  const root = await temporaryDirectory();
  const git = (...args: string[]) => execute("git", ["-C", root, ...args]);
  await git("init", "--quiet");
  await git("config", "core.autocrlf", "false");
  await git("remote", "add", "origin", repository);
  await mkdir(join(root, "openapi/dist"), { recursive: true });
  for (const [path, contents] of Object.entries(files)) {
    await writeFile(join(root, path), contents);
  }
  await git("add", ".");
  await git(
    "-c", "user.name=test", "-c", "user.email=test@example.com", "-c", "commit.gpgsign=false",
    "commit", "--quiet", "--no-verify", "-m", "fixture",
  );
  const { stdout } = await git("rev-parse", "HEAD");
  return { root, commit: stdout.trim() };
}

function sha256(contents: string): string {
  return createHash("sha256").update(contents).digest("hex");
}

async function lockedCheckout() {
  const { root, commit } = await apiCheckout({
    [publicPath]: publicContents,
    [siteServerPath]: siteServerContents,
  });
  const lock = {
    repository,
    commit,
    artifacts: {
      public: { artifactPath: publicPath, sha256: sha256(publicContents) },
      siteServer: { artifactPath: siteServerPath, sha256: sha256(siteServerContents) },
    },
  };
  return { root, lock };
}

async function temporaryDirectory(): Promise<string> {
  const directory = await mkdtemp(join(tmpdir(), "site-contract-"));
  temporaryDirectories.push(directory);
  return directory;
}
