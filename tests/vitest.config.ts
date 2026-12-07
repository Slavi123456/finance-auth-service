import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

const env = loadEnv("test", process.cwd(), "");

if (!env.DATABASE_URL?.includes("test")) {
  throw new Error(
    "DATABASE_URL in .env.test must point to a test database, not your dev one."
  );
}

export default defineConfig({
  test: {
    env,
    include: ["tests/integration/**/*.test.ts"],
    fileParallelism: false,
    testTimeout: 15_000,
    hookTimeout: 30_000,
    setupFiles: ["./tests/integration/setup.ts"]
  },
});

