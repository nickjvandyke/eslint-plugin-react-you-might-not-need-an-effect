import type { Rule } from "eslint";
import { getCallExpr, getUpstreamRefs, isSynchronous } from "../util/ast.ts";
import { getEffect, getSubscribedStateSetters } from "../util/effect.ts";
import { formatExpression } from "../util/messages.ts";
import {
  getStateName,
  isStateSetter,
  isStateSetterCall,
} from "../util/state.ts";

const rule: Rule.RuleModule = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Disallow initializing state in an effect.",
      url: "https://tkdodo.eu/blog/avoiding-hydration-mismatches-with-use-sync-external-store",
    },
    schema: [],
    messages: {
      avoidInitializingState:
        "Avoid initializing state in an effect. Instead, initialize `{{state}}` with `useState({{arguments}})` and remove this setter call. For SSR hydration, prefer `useSyncExternalStore`.",
    },
  },
  create: (context) => ({
    CallExpression: (node) => {
      const effect = getEffect(context, node);
      if (!effect) return;

      const isEffectRunOnlyOnMount =
        effect.depsRefs.filter(
          (ref) =>
            !getUpstreamRefs(context, ref).some((upRef) =>
              isStateSetter(context, upRef),
            ),
        ).length === 0;
      if (!isEffectRunOnlyOnMount) return;

      // Subscription setters belong to `no-external-store-subscription`.
      // The cleanup references the setter, so the effect is a subscription.
      const subscribedSetters = new Set(
        getSubscribedStateSetters(context, effect),
      );

      effect.fnRefs
        .filter((ref) => isSynchronous(ref.identifier, effect.fn))
        .filter((ref) => isStateSetterCall(context, ref))
        .filter((ref) => !subscribedSetters.has(ref))
        .forEach((ref) => {
          const callExpr = getCallExpr(ref);
          if (!callExpr) return;
          const stateName = getStateName(context, ref);
          if (!stateName) return;
          let argumentText = "undefined";
          if (callExpr.arguments[0]) {
            argumentText = formatExpression(
              context.sourceCode.getText(callExpr.arguments[0]),
            );
          }

          context.report({
            node: callExpr,
            messageId: "avoidInitializingState",
            data: { state: stateName, arguments: argumentText },
          });
        });
    },
  }),
};

export default rule;
