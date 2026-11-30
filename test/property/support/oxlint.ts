import { RuleTester } from "oxlint/plugins-dev";
import { rulePrefix } from "../../harness.ts";
import plugin from "../../../src/index.ts";
import {
  buildProgram,
  describeCombination,
  type ProgramInput,
  type Template,
} from "./builder.ts";

// oxlint's JS plugin API is alpha. Keep this import in one file so a version
// bump touches one place.
//
// The tester uses `describe` and `it` only to name cases. The property names
// every failure itself, so run each case immediately.
RuleTester.describe = (_name, run) => run();
RuleTester.it = (_name, run) => run();

type OxlintRule = Parameters<RuleTester["run"]>[1];
type OxlintCases = Parameters<RuleTester["run"]>[2];
type RuleName = keyof typeof plugin.rules;

const isRuleName = (name: string): name is RuleName => name in plugin.rules;

/**
 * Runs one generated program through oxlint's parser and AST bridge, then
 * asserts the template's rule reports exactly what the template expects.
 *
 * `RuleTester` runs one rule at a time. Config loading and the CLI stay in
 * `test/integration/oxlint.test.ts`; this checks the rule under a different AST producer.
 */
export const checkWithOxlint = (
  template: Template,
  input: ProgramInput,
): void => {
  const rule = template.rule;
  if (!rule) {
    throw new Error("The oxlint property needs a template with a rule");
  }
  if (!isRuleName(rule)) {
    throw new Error(`Unknown rule "${rule}" on the template`);
  }

  const code = buildProgram(template, input);
  const filename = input.ts.name === "none" ? "form.js" : "form.ts";
  const expected = template
    .expected(input.container)
    .filter((diagnostic) => diagnostic.ruleId === `${rulePrefix}/${rule}`)
    .map((diagnostic) => {
      if (!diagnostic.messageId) {
        throw new Error(`Expected diagnostic for ${rule} has no messageId`);
      }
      return { messageId: diagnostic.messageId };
    });

  const cases: OxlintCases = expected.length
    ? {
        valid: [],
        invalid: [{ code, filename, errors: expected }],
      }
    : {
        valid: [{ code, filename }],
        invalid: [],
      };

  try {
    new RuleTester({ eslintCompat: true }).run(
      rule,
      plugin.rules[rule] as unknown as OxlintRule,
      cases,
    );
  } catch (error) {
    throw new Error(
      `${rule}: ${describeCombination(input)}\n${code}\n${error instanceof Error ? error.message : String(error)}`,
    );
  }
};
