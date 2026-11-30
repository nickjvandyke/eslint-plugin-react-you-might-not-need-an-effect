import { RuleTester } from "eslint";
import plugin from "../../src/index.ts";

/** Syntax highlights test code snippets in editor */
export const js = String.raw;

export const error = (messageId: string, data: Record<string, string>) => [
  { messageId, data },
];

export const ruleTester = new RuleTester({
  ...plugin.configs.recommended,
  rules: {},
});
