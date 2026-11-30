import { describe, it } from "node:test";
import fc from "fast-check";
import { combination } from "./support/builder.ts";
import { runProperty } from "./support/check.ts";
import { templates } from "./support/fixtures.ts";
import { oneOf } from "./support/helpers.ts";
import { checkWithOxlint } from "./support/oxlint.ts";

describe("property: oxlint's parser preserves every finding", () => {
  it("reports the expected diagnostics for every combination", () => {
    runProperty(
      fc.property(oneOf(templates), combination(), (template, input) => {
        checkWithOxlint(template, input);
      }),
    );
  });
});
