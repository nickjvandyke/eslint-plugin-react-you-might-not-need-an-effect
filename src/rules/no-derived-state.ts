import type { Rule } from "eslint";
import { getCallExpr, isSynchronous } from "../util/ast.ts";
import {
  getDependencyVariables,
  getEffect,
  getSetterArgumentVariables,
} from "../util/effect.ts";
import { getStateName, isStateSetterCall } from "../util/state.ts";

const rule: Rule.RuleModule = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Disallow storing derived state in an effect.",
      url: "https://react.dev/learn/you-might-not-need-an-effect#updating-state-based-on-props-or-state",
    },
    schema: [],
    messages: {
      avoidDerivedState:
        "Avoid storing derived state. Instead, compute `{{state}}` during render and delete the corresponding `useState` call.",
    },
  },
  create: (context) => ({
    CallExpression: (node) => {
      const effect = getEffect(context, node);
      if (!effect || effect.cleanup) return;

      // Every dependency is available during render, by definition.
      // An omitted dependency array yields no dependencies, so mount-only
      // effects fall out here (`no-initialize-state` covers those).
      const depVariables = getDependencyVariables(context, effect);
      if (depVariables.size === 0) return;

      effect.fnRefs
        .filter((ref) => isSynchronous(ref.identifier, effect.fn))
        .filter((ref) => isStateSetterCall(context, ref))
        .forEach((ref) => {
          const callExpr = getCallExpr(ref);
          if (!callExpr) return;

          // If any value written to state comes from an effect dependency, the
          // state can be computed during render instead.
          const isSomeArgsFromDeps = getSetterArgumentVariables(
            context,
            ref,
          ).some((variable) => depVariables.has(variable));
          if (!isSomeArgsFromDeps) return;

          const stateName = getStateName(context, ref);
          if (!stateName) return;

          context.report({
            node: callExpr,
            messageId: "avoidDerivedState",
            data: { state: stateName },
          });
        });
    },
  }),
};

export default rule;
