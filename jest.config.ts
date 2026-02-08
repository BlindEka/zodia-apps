import type { Config } from "jest";

const config: Config = {
  preset: "ts-jest",
  testEnvironment: "node",
  roots: ["<rootDir>/tests"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1",
    "^@app/(.*)$": "<rootDir>/app/$1",
    "^@lib/(.*)$": "<rootDir>/lib/$1",
    "^@public/(.*)$": "<rootDir>/public/$1",
  },
};

export default config;
