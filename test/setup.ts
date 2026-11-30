// This file is preloaded in every test process with `--import ./test/setup.ts`.
import { describe, it } from "node:test";
import { RuleTester } from "eslint";
import fc from "fast-check";

// ESLint's RuleTester does not integrate with `node:test` directly.
// Point it at the Node.js test runner's functions instead of relying on globals.
RuleTester.describe = describe;
RuleTester.it = it;

/**
 * Every property draws from the same eight-axis syntax matrix, which holds
 * 3,888,000 combinations and 1,406 value pairs. 1000 draws reached every pair
 * in measurement; 100 draws covered 84%. Properties that add axes or draw a
 * template inside the generator see fewer effective draws per template.
 *
 * Set `FC_RUNS` for a faster local loop. It must be a positive integer.
 * Set `FC_SEED` to replay a failure from the seed that fast-check prints.
 */
const DEFAULT_RUNS = 1000;

const parseRuns = (value: string | undefined): number => {
  if (value === undefined || value === "") return DEFAULT_RUNS;
  const runs = Number(value);
  if (!Number.isInteger(runs) || runs < 1) {
    throw new Error(`FC_RUNS must be a positive integer, got "${value}"`);
  }
  return runs;
};

const parseSeed = (value: string | undefined): number | undefined => {
  if (value === undefined || value === "") return undefined;
  const seed = Number(value);
  if (value.trim() === "" || !Number.isInteger(seed)) {
    throw new Error(`FC_SEED must be an integer, got "${value}"`);
  }
  return seed;
};

const numRuns = parseRuns(process.env.FC_RUNS);
const seed = parseSeed(process.env.FC_SEED);

// Apply the configuration once per test process, before any property runs.
// `fc.assert` merges these defaults with call-site options.
fc.configureGlobal(seed === undefined ? { numRuns } : { numRuns, seed });
