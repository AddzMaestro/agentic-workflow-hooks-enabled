import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["src/**/*.test.{js,ts}", "backend/**/*.test.{js,ts}"],
    reporters: "default",
  },
});
