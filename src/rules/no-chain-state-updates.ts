import type { Rule } from "eslint";
import { getCallExpr, getUpstreamRefs, isSynchronous } from "../util/ast.ts";
import {
  getDependencyVariables,
  getEffect,
  getSetterArgumentVariables,
} from "../util/effect.ts";
import { getStateName, isState, isStateSetterCall } from "../util/state.ts";
import { formatNames } from "../util/messages.ts";

const rule: Rule.RuleModule = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Disallow chaining state changes in an effect.",
      url: "https://react.dev/learn/you-might-not-need-an-effect#chains-of-computations",
    },
    schema: [],
    messages: {
      avoidChainingStateUpdates:
        "Avoid chaining state changes. The effect sets `{{state}}` when the state {{sources}} changes. Instead, compute `{{state}}` during render, or set it in the same event handler that changes {{sources}}.",
    },
  },
  create: (context) => ({
    CallExpression: (node) => {
      const effect = getEffect(context, node);
      if (!effect || effect.cleanup) return;

      const stateRefs = effect.depsRefs
        .flatMap((ref) => getUpstreamRefs(context, ref))
        .filter((ref) => isState(context, ref));
      if (stateRefs.length === 0) return;

      const sources = formatNames([
        ...new Set(stateRefs.map((ref) => ref.identifier.name)),
      ]);

      const depVariables = getDependencyVariables(context, effect);

      effect.fnRefs
        .filter((ref) => isSynchronous(ref.identifier, effect.fn))
        .filter((ref) => isStateSetterCall(context, ref))
        .forEach((ref) => {
          const callExpr = getCallExpr(ref);
          if (!callExpr) return;

          // Avoid overlap with no-derived-state: a value written from a
          // dependency is derived, not chained.
          const isSomeArgsFromDeps = getSetterArgumentVariables(
            context,
            ref,
          ).some((variable) => depVariables.has(variable));
          if (isSomeArgsFromDeps) return;

          const stateName = getStateName(context, ref);
          if (!stateName) return;

          context.report({
            node: callExpr,
            messageId: "avoidChainingStateUpdates",
            data: { state: stateName, sources },
          });
        });
    },
  }),
};

export default rule;
