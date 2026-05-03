import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const casesPath = path.join(root, "evals", "definitions", "smoke_cases.jsonl");

const cases = fs
  .readFileSync(casesPath, "utf8")
  .split("\n")
  .map((line) => line.trim())
  .filter(Boolean)
  .map((line) => JSON.parse(line));

if (cases.length === 0) {
  throw new Error("No smoke cases defined.");
}

for (const testCase of cases) {
  const fixturePath = path.join(root, testCase.fixture);
  if (!fs.existsSync(fixturePath)) {
    throw new Error(`Missing fixture for case ${testCase.case_id}: ${fixturePath}`);
  }

  if (!Array.isArray(testCase.expected_specialists) || testCase.expected_specialists.length === 0) {
    throw new Error(`Case ${testCase.case_id} must define expected_specialists.`);
  }
}

console.log(`Validated ${cases.length} smoke case(s).`);
