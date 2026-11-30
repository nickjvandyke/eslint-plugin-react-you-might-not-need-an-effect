import { RuleTester } from "eslint";
import plugin from "../../src/index.ts";

export { js } from "../harness.ts";

export const error = (messageId: string, data: Record<string, string>) => [
  { messageId, data },
];

export const ruleTester = new RuleTester({
  ...plugin.configs.recommended,
  rules: {},
});
