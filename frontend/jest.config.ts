import type { Config } from "jest";
import nextJest from "next/jest.js";

const createJestConfig = nextJest({
  dir: "./",
});

const config: Config = {
  coverageProvider: "v8",
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  moduleNameMapper: {
    "^until-async$": "<rootDir>/src/__mocks__/until-async.js",
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  testMatch: ["**/__tests__/**/*.test.{ts,tsx}", "**/*.test.{ts,tsx}"],
  collectCoverageFrom: [
    "src/**/*.{ts,tsx}",
    "!src/app/**/*.tsx",
    "!src/app/**/*.ts",
    "!src/types/**/*.ts",
    "!src/**/*.d.ts",
    "!src/__mocks__/**",
  ],
};

export default createJestConfig(config);
