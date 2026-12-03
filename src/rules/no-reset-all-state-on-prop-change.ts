import type { Rule } from "eslint";
import {
  findEnclosingComponentOrHook,
  isCustomHook,
} from "../util/components.ts";
import { getEffect } from "../util/effect.ts";
import { formatOwner } from "../util/messages.ts";
import { findPropUsedToResetAllState } from "../util/reset.ts";

const rule: Rule.RuleModule = {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Disallow resetting all state in an effect when a prop changes.",
      url: "https://react.dev/learn/you-might-not-need-an-effect#resetting-all-state-when-a-prop-changes",
    },
    schema: [],
    messages: {
      avoidResettingAllStateWhenAPropChanges:
        "Avoid resetting all state when the prop `{{prop}}` changes. Instead, add `key={{{prop}}}` where the parent renders {{name}}.",
    },
  },
  create: (context) => ({
    CallExpression: (node) => {
      const effect = getEffect(context, node);
      if (!effect) return;
      // Skip custom hooks because they can't receive `key` like components can.
      const containingNode = findEnclosingComponentOrHook(context, node);
      if (containingNode && isCustomHook(containingNode)) return;

      const prop = findPropUsedToResetAllState(context, effect, node);
      if (!prop) return;

      context.report({
        node: node,
        messageId: "avoidResettingAllStateWhenAPropChanges",
        data: {
          prop,
          name: formatOwner(containingNode),
        },
      });
    },
  }),
};

export default rule;
