import type { Rule, Scope } from "eslint";
import {
  getDefinitionValueNode,
  getDownstreamNodes,
  getDownstreamRefs,
  getSynchronousCallChain,
  getUpstreamRefs,
  isDefined,
  isFunction,
  isSynchronous,
  type FunctionNode,
} from "../util/ast.ts";
import { getEffect, type Effect } from "../util/effect.ts";
import { isProp } from "../util/props.ts";
import { isRefCurrent } from "../util/refs.ts";
import { isState } from "../util/state.ts";
import { unwrapExpression } from "../util/typescript.ts";

const rule: Rule.RuleModule = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Disallow using state and an effect as an event handler.",
      url: "https://react.dev/learn/you-might-not-need-an-effect#sharing-logic-between-event-handlers",
    },
    schema: [],
    messages: {
      avoidEventHandler:
        "Avoid using state and effects as an event handler. Instead, move this code into the event handler that changes `{{name}}`.",
      avoidPropHandler:
        "Avoid using props and effects as an event handler. Instead, move this code into the parent's event handler that changes `{{name}}`.",
    },
  },
  create: (context) => ({
    CallExpression: (node) => {
      const effect = getEffect(context, node);
      if (!effect || effect.cleanup) return;

      // TODO: Can we also flag this when the deps are internal, and the body calls internal stuff?
      // That'd overlap with other rules though... maybe just useRefs?

      getSynchronousFunctions(context, effect).forEach((fn) => {
        getGuardTests(context, fn).forEach((guardTest) => {
          getDownstreamRefs(context, guardTest)
            // A callback that may run later is not an event handler driven by
            // the effect, so its conditions do not count.
            .filter((guardRef) => isSynchronous(guardRef.identifier, fn))
            .reduce((findings, guardRef) => {
              const upstreamRefs = getUpstreamRefs(context, guardRef);

              // Name the value that changes, not a local derived from it.
              // When `if (valid)` reads a local computed from a prop, the
              // parent changes the prop, not `valid`.
              const stateRef = upstreamRefs.find((ref) =>
                isState(context, ref),
              );
              // Internal state wins: a condition that derives from both
              // state and props reports the event handler, not the prop.
              const propRef = stateRef
                ? undefined
                : upstreamRefs.find((ref) => isProp(context, ref));
              const sourceRef = stateRef ?? propRef;
              if (!sourceRef) return findings;

              // One condition can read the same source several times, e.g.
              // `if (data.name && data.name.length > 0)`. Keep the first
              // report per source, so each source is reported once.
              const source = sourceRef.resolved ?? sourceRef;
              return findings.has(source)
                ? findings
                : findings.set(source, {
                    node: guardRef.identifier,
                    messageId: stateRef
                      ? "avoidEventHandler"
                      : "avoidPropHandler",
                    data: { name: sourceRef.identifier.name },
                  });
            }, new Map<Scope.Reference | Scope.Variable, Rule.ReportDescriptor>())
            .forEach((descriptor) => context.report(descriptor));
        });
      });
    },
  }),
};

/**
 * The expressions that decide whether the effect runs an action, standing in
 * for the event handler's condition: the test of an `if` with no `else`, and
 * the left side of a discarded short-circuit chain such as
 * `dataToSubmit && submit(dataToSubmit)`.
 *
 * A chain's left side holds every condition, so the action at the end does not
 * count.
 */
const getGuardTests = (
  context: Rule.RuleContext,
  fn: FunctionNode,
): Rule.Node[] => [
  ...getDownstreamNodes(context, fn, "IfStatement")
    .filter(
      (ifNode) =>
        !ifNode.alternate && !onlyWritesRefCurrent(context, ifNode.consequent),
    )
    .map((ifNode) => ifNode.test),
  ...getDownstreamNodes(context, fn, "LogicalExpression")
    .filter(
      (logicalNode) =>
        (logicalNode.operator === "&&" || logicalNode.operator === "||") &&
        // Only a discarded value acts as a guard. An assigned or returned
        // chain is data. A concise arrow body is discarded too.
        (logicalNode.parent === fn ||
          logicalNode.parent.type === "ExpressionStatement"),
    )
    .map((logicalNode) => logicalNode.left),
];

/** Whether the statement's body only writes to a ref's `current` property. */
const onlyWritesRefCurrent = (
  context: Rule.RuleContext,
  consequent: Rule.Node,
): boolean => {
  const statements =
    consequent.type === "BlockStatement" ? consequent.body : [consequent];
  return (
    statements.length > 0 &&
    statements.every(
      (statement) =>
        statement.type === "ExpressionStatement" &&
        isRefCurrentWrite(context, statement.expression),
    )
  );
};

const isRefCurrentWrite = (
  context: Rule.RuleContext,
  node: Rule.Node,
): boolean => {
  const expression = unwrapExpression(node);
  if (
    expression.type !== "AssignmentExpression" ||
    expression.operator !== "="
  ) {
    return false;
  }
  const target = unwrapExpression(expression.left);
  if (
    target.type !== "MemberExpression" ||
    target.property.type !== "Identifier" ||
    target.property.name !== "current"
  ) {
    return false;
  }
  return getDownstreamRefs(context, target.object).some(isRefCurrent);
};

/** The function held by a definition, if the definition holds one. */
const getFunctionNode = (def: Scope.Definition): FunctionNode | undefined => {
  // A `FunctionDeclaration` is already the function node.
  if (def.type === "FunctionName") return def.node;
  const valueNode = getDefinitionValueNode(def);
  if (!valueNode) return undefined;
  const resolved = unwrapExpression(valueNode);
  return isFunction(resolved) ? resolved : undefined;
};

/**
 * Returns every function that runs to completion when the effect runs: the
 * effect function itself, plus each helper it calls synchronously, directly or
 * through other helpers.
 */
const getSynchronousFunctions = (
  context: Rule.RuleContext,
  effect: Effect,
): Set<FunctionNode> => {
  const functions = new Set<FunctionNode>([effect.fn]);

  effect.fnRefs
    .filter((ref) => isSynchronous(ref.identifier, effect.fn))
    .flatMap((ref) => getSynchronousCallChain(context, ref))
    .flatMap((ref) => ref.resolved?.defs ?? [])
    .map(getFunctionNode)
    .filter(isDefined)
    .forEach((fn) => functions.add(fn));

  return functions;
};

export default rule;
