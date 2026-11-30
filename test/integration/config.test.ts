import { ESLint } from "eslint";
import { LegacyESLint } from "eslint/use-at-your-own-risk";
import assert from "assert";
import { describe, it } from "node:test";
import plugin from "../../src/index.ts";
import { js } from "../harness.ts";

describe("config", () => {
  const codeThatDerivesState = js`
    import { useState, useEffect } from "react";

    const MyComponent = () => {
      const [, setState] = useState(0);
      const [otherState, setOtherState] = useState(0);

      useEffect(() => {
        setState(otherState * 2);
      }, [otherState]);
    };
  `;

  (["flat", "legacy"] as const).forEach((configType) => {
    (["recommended", "strict"] as const).forEach((severity) => {
      it(`${configType} - ${severity}`, async () => {
        const eslint =
          configType === "flat"
            ? // Internally imports the ESM plugin
              new ESLint({
                // Use `overrideConfig` and `overrideConfigFile: true` to ignore the project's config
                overrideConfigFile: true,
                overrideConfig: [plugin.configs[severity]],
              })
            : // Internally requires the CJS plugin (from `dist`)
              // NOTE: Thus must `yarn build` before running this test!
              new LegacyESLint({
                overrideConfig: {
                  extends: [
                    `plugin:react-you-might-not-need-an-effect/legacy-${severity}`,
                  ],
                  parserOptions: {
                    // To support the syntax in the code under test
                    ecmaVersion: 2020,
                    sourceType: "module",
                  },
                },
              });
        const results = await eslint.lintText(codeThatDerivesState);

        assert.equal(
          results[0].messages.find(
            (m) =>
              m.ruleId ===
              "react-you-might-not-need-an-effect/no-derived-state",
          )?.severity,
          severity === "recommended" ? 1 : 2,
        );
      });
    });
  });
});
