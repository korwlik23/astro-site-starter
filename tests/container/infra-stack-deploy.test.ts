// deploy/infra-stack = แม่แบบที่ InfraStack (`infra new … cms-site` / suite cms-go) คัดลอกไปเป็น project
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { parseSiteEnvironment } from "../../src/config/env";

const dir = resolve(process.cwd(), "deploy/infra-stack");
const read = (name: string) => readFileSync(resolve(dir, name), "utf8");

function envExample(): Map<string, string> {
  const values = new Map<string, string>();
  for (const raw of read(".env.example").split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const at = line.indexOf("=");
    values.set(line.slice(0, at), line.slice(at + 1));
  }
  return values;
}

// token ที่ InfraStack รู้จัก (scripts/lib/project-tokens.sh)
const knownToken =
  /^__(PROJECT|DB_USER|DB_PASSWORD|DB_RUNTIME_USER|DB_RUNTIME_PASSWORD|GENERATE|GENERATE_B64|PROXY_CIDR|ROOT:[A-Z0-9_]+|SUITE_ORIGIN:(api|admin|site)|SUITE_HOST:(api|admin|site)|SUITE_PROJECT:(api|admin|site))__$/;

// ค่าที่ InfraStack ใส่ให้ suite "shop" บนโดเมน example.com
const suite: Record<string, string> = {
  "__SUITE_ORIGIN:api__": "https://shop-api.example.com",
  "__SUITE_ORIGIN:site__": "https://shop.example.com",
  "__SUITE_HOST:site__": "shop.example.com",
  "__SUITE_PROJECT:api__": "shop-api",
  __PROJECT__: "shop-site",
};
const resolveTokens = (value: string) =>
  value.replace(/__[A-Z_]+(:[a-z]+)?__/g, (token) => suite[token] ?? token);

const withoutComments = (text: string) =>
  text
    .split("\n")
    .filter((line) => !line.trim().startsWith("#"))
    .join("\n");

describe("InfraStack deploy template", () => {
  it("has the files InfraStack requires", () => {
    expect(existsSync(resolve(dir, "docker-compose.yml"))).toBe(true);
    expect(existsSync(resolve(dir, ".env.example"))).toBe(true);
    expect(existsSync(resolve(dir, "README.md"))).toBe(true);
  });

  it("only uses tokens InfraStack replaces", () => {
    const tokens =
      read(".env.example").match(/__[A-Z_]+(:[A-Za-z0-9_]+)?__/g) ?? [];
    expect(tokens.length).toBeGreaterThan(0);
    for (const token of tokens) expect(token).toMatch(knownToken);
  });

  it("produces an environment the site accepts", () => {
    const env = envExample();
    expect(env.get("APP_IMAGE")).toBe("__PROJECT__:latest");
    expect(env.get("APP_DOMAIN")).toBe("__SUITE_HOST:site__");
    expect(env.get("ROLLOUT_SERVICE")).toBe("site");
    expect(env.get("HEALTHCHECK_PATH")).toBe("/healthz");
    expect(env.get("DEPLOY_MIGRATE")).toBe("0");

    const parsed = parseSiteEnvironment({
      SITE_API_BASE_URL: resolveTokens(env.get("SITE_API_BASE_URL") ?? ""),
      PUBLIC_SITE_URL: resolveTokens(env.get("PUBLIC_SITE_URL") ?? ""),
    });
    // network ภายใน: alias ของ API (shop-api) — ไม่ผ่าน DNS / Cloudflare
    expect(parsed.server.apiBaseUrl).toBe("http://shop-api:8080/api/v1");
    expect(parsed.public.siteUrl).toBe("https://shop.example.com");
  });

  it("keeps the compose file safe for zero-downtime deploys", () => {
    const raw = read("docker-compose.yml");
    const compose = withoutComments(raw);
    expect(raw).toContain("# build: ./src");
    expect(compose).toContain("image: ${APP_IMAGE}");
    expect(compose).not.toContain("container_name");
    expect(compose).not.toContain("env_file");
    // node slim ไม่มี wget — ใช้ node เช็ค /healthz (ไม่ผูกกับ API เหมือนหน้าแรก)
    expect(compose).toContain("test ! -f /tmp/drain && node -e");
    expect(compose).toContain("http://127.0.0.1:4321/healthz");
    expect(compose).toContain(
      "docker-rollout.pre-stop-hook=touch /tmp/drain && sleep 35",
    );
    expect(compose).toContain(
      "traefik.http.routers.__PROJECT__.rule=Host(`${APP_DOMAIN:?set in .env}`)",
    );
    expect(compose).toContain("loadbalancer.server.port=4321");
    expect(compose).not.toContain("go-lang-site");
    expect(compose).toContain("read_only: true");
    expect(compose).toContain("cap_drop: [ALL]");
    expect(compose).toContain("no-new-privileges:true");
  });
});
