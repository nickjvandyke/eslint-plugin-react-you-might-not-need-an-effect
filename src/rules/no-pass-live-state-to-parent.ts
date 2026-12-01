import type { Rule } from "eslint";
import {
  getArgsUpstreamRefs,
  getCallExpr,
  isSynchronous,
} from "../util/ast.ts";
import {
  findEnclosingComponentOrHook,
  isCustomHook,
} from "../util/components.ts";
import { getEffect } from "../util/effect.ts";
import { formatNames, formatOwner } from "../util/messages.ts";
import { isProp, isPropCall } from "../util/props.ts";
import { isState } from "../util/state.ts";

const rule: Rule.RuleModule = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Disallow passing live state to parents in an effect.",
      url: "https://react.dev/learn/you-might-not-need-an-effect#notifying-parent-components-about-state-changes",
    },
    schema: [],
    messages: {
      avoidPassingLiveStateToParentInComponent:
        "Avoid passing live state to parents in an effect. Instead, delete the effect and the local state, lift {{state}} to the parent, and pass it down to {{name}} as a prop.",
      avoidPassingLiveStateToParentInHook:
        "Avoid passing live state to parents in an effect. Instead, delete the effect and the local state, and return {{state}} from {{name}}.",
    },
  },
  create: (context) => ({
    CallExpression: (node) => {
      const effect = getEffect(context, node);
      if (!effect) return;

      effect.fnRefs
        .filter((ref) => isSynchronous(ref.identifier, effect.fn))
        .filter((ref) => isPropCall(context, ref))
        .forEach((ref) => {
          const callExpr = getCallExpr(ref);
          if (!callExpr) return;

          const stateRefs = getArgsUpstreamRefs(context, ref, isProp).filter(
            (r) => isState(context, r),
          );
          if (stateRefs.length === 0) return;

          const containingNode = findEnclosingComponentOrHook(context, node);
          const isInCustomHook = containingNode && isCustomHook(containingNode);

          context.report({
            node: callExpr,
            messageId: isInCustomHook
              ? "avoidPassingLiveStateToParentInHook"
              : "avoidPassingLiveStateToParentInComponent",
            data: {
              state: formatNames(stateRefs.map((r) => r.identifier.name)),
              name: formatOwner(containingNode),
            },
          });
        });
    },
  }),
};

export default rule;
