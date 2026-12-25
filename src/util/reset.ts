import type { Rule, Scope } from "eslint";
import type { CallExpressionNode } from "./ast.ts";
import {
  getCallExpr,
  getDownstreamNodes,
  getRef,
  getSynchronousCallChain,
  getUpstreamRefs,
  isDefined,
  isSynchronous,
} from "./ast.ts";
import { findEnclosingComponentOrHook } from "./components.ts";
import type { Effect } from "./effect.ts";
import { isUseReducer, isUseRef, isUseState } from "./hooks.ts";
import { formatReference } from "./messages.ts";
import { isProp } from "./props.ts";
import { getUseStateDeclarator, isStateSetterCall } from "./state.ts";
import { unwrapExpression } from "./typescript.ts";

/**
 * Returns the prop that triggers a full state reset, if any.
 *
 * The effect must reset every state value in the component to its initial
 * value. Any prop in the effect dependencies is then the trigger.
 */
export const findPropUsedToResetAllState = (
  context: Rule.RuleContext,
  effect: Effect,
  effectNode: Rule.Node,
): string | undefined => {
  if (!isFullStateReset(context, effect, effectNode)) {
    return undefined;
  }

  return findTriggerPropName(context, effect.depsRefs);
};

/**
 * Returns the name of the first dependency prop, following upstream aliases.
 */
const findTriggerPropName = (
  context: Rule.RuleContext,
  depsRefs: Scope.Reference[],
): string | undefined => {
  const triggerRef = depsRefs
    .flatMap((depRef) => getUpstreamRefs(context, depRef))
    .find((ref) => isProp(context, ref));
  if (!triggerRef) return undefined;

  // Name the dependency expression when it reads the trigger directly, so
  // `[user.id]` yields `user.id` and not the whole `user` object. A trigger
  // reached through a local alias keeps the name the parent changes.
  return depsRefs.includes(triggerRef)
    ? formatReference(context, triggerRef)
    : triggerRef.identifier.name;
};

/**
 * True when the effect resets every state hook in its component to its
 * initial value.
 */
const isFullStateReset = (
  context: Rule.RuleContext,
  effect: Effect,
  effectNode: Rule.Node,
): boolean => {
  // Only `useState` has a setter. A reducer dispatch takes an action, not the
  // next state value, so only `useState` setter calls count as resets here.
  const synchronousUseStateSetterRefs = effect.fnRefs
    // A setter inside a callback that may run later does not reset state when
    // the effect runs, so it does not count.
    .filter((ref) => isSynchronous(ref.identifier, effect.fn))
    .filter((ref) => isStateSetterCall(context, ref));

  // Check every call before deduplicating. An effect that resets state and then
  // overwrites it in a second call is not a reset, even though the state itself
  // only appears once after deduplication.
  const everySetterCallWritesInitialValue = synchronousUseStateSetterRefs.every(
    (ref) => writesInitialStateValue(context, ref),
  );
  if (!everySetterCallWritesInitialValue) return false;

  // The same setter can be reached more than once in one effect, e.g. by a
  // helper call and a direct call. Count each state once.
  const resetUseStateDeclarators = new Set(
    synchronousUseStateSetterRefs
      .map((ref) => getUseStateDeclarator(context, ref))
      .filter(isDefined),
  );
  if (resetUseStateDeclarators.size === 0) return false;

  const componentNode = findEnclosingComponentOrHook(context, effectNode);
  const hooksResetByKey = countHooksResetByKey(context, componentNode);

  // Reducer state and refs have no setter that resets their values here, so
  // they prevent a full reset. Otherwise every `useState` hook must be reset.
  return (
    hooksResetByKey.useReducer === 0 &&
    hooksResetByKey.useRef === 0 &&
    resetUseStateDeclarators.size === hooksResetByKey.useState
  );
};

/**
 * True when `node` is an identifier that resolves to a function parameter.
 * This means a wrapper function forwards the value it receives.
 */
const isParameterIdentifier = (
  context: Rule.RuleContext,
  node: Rule.Node | undefined,
): boolean => {
  if (!node) return false;
  const identifier = unwrapExpression(node);
  if (identifier.type !== "Identifier") return false;
  const ref = getRef(context, identifier);
  return ref?.resolved?.defs.some((def) => def.type === "Parameter") ?? false;
};

/**
 * Returns the state setter call that writes the value, following wrapper
 * setters that forward a parameter.
 */
const getSetterCall = (
  context: Rule.RuleContext,
  setterRef: Scope.Reference,
): CallExpressionNode | undefined => {
  // A helper or alias may call the state setter itself. The chain runs from the
  // outermost call to the call that reaches the setter. Start at the innermost
  // call, which carries the written value, and step outward only while that
  // value is a parameter of the wrapping helper. For example:
  //   const run = (fallback) => setUser(userId ?? fallback);
  //   run(null);
  // `setUser(userId ?? fallback)` carries the value. It is not the parameter,
  // so the written value is not `null`.
  const setterCalls = getSynchronousCallChain(context, setterRef)
    .filter(
      (chainRef) =>
        getCallExpr(chainRef) !== undefined &&
        isStateSetterCall(context, chainRef),
    )
    .reverse();
  let index = 0;
  let callExpr = getCallExpr(setterCalls[index] ?? setterRef);
  while (
    callExpr !== undefined &&
    index < setterCalls.length - 1 &&
    isParameterIdentifier(context, callExpr.arguments[0])
  ) {
    index++;
    callExpr = getCallExpr(setterCalls[index]);
  }
  return callExpr;
};

/** True when `node` is missing or is the identifier `undefined`. */
const isUndefinedValue = (node: Rule.Node | undefined): boolean =>
  node === undefined || ("name" in node && node.name === "undefined");

/**
 * True when the setter writes the same value that `useState` uses as its
 * initial value. Follows wrapper setters and treats a missing argument as
 * `undefined`. Compares the source text of the written value and the
 * initializer.
 */
const writesInitialStateValue = (
  context: Rule.RuleContext,
  setterRef: Scope.Reference,
): boolean => {
  const callExpr = getSetterCall(context, setterRef);
  if (!callExpr) return false;
  const rawSetStateToValue = callExpr.arguments[0];
  const setStateToValue = rawSetStateToValue
    ? unwrapExpression(rawSetStateToValue)
    : undefined;
  const useStateDecl = getUseStateDeclarator(context, setterRef);
  if (!useStateDecl || !useStateDecl.init) return false;
  const useStateInit = unwrapExpression(useStateDecl.init);
  if (useStateInit.type !== "CallExpression") return false;
  const rawStateInitialValue = useStateInit.arguments[0];
  const stateInitialValue = rawStateInitialValue
    ? unwrapExpression(rawStateInitialValue)
    : undefined;

  // `useState()` (with no args) defaults to `undefined`,
  // so omitting the arg is equivalent to passing `undefined`.
  // Technically this would false positive if they shadowed
  // `undefined` in only one of the scopes (only possible via `var`),
  // but I hope no one would do that.
  if (
    isUndefinedValue(setStateToValue) &&
    isUndefinedValue(stateInitialValue)
  ) {
    return true;
  }

  // TODO: This is one of the few times we compare just the immediate nodes,
  // not upstream variables - that seems pretty complicated here?
  // At the least, upstream functions would have to return literals for us to consider too, not just variables...
  if (!setStateToValue || !stateInitialValue) return false;
  return (
    context.sourceCode.getText(setStateToValue) ===
    context.sourceCode.getText(stateInitialValue)
  );
};

/**
 * Counts each hook whose value a `key` remount resets.
 *
 * `useReducer` holds component state, but this detector does not treat a
 * dispatch action as resetting it to the initial value. `useRef` also resets on
 * a `key` remount. Full reset detection must know when either exists, because
 * reporting the effect would change behavior.
 */
const countHooksResetByKey = (
  context: Rule.RuleContext,
  componentNode: Rule.Node | undefined,
): { useState: number; useReducer: number; useRef: number } => {
  if (!componentNode) {
    return { useState: 0, useReducer: 0, useRef: 0 };
  }

  // Includes call arguments, so wrappers like `memo` and `forwardRef` expose
  // the function body that holds the hooks.
  const hooks = getDownstreamNodes(context, componentNode, "CallExpression");
  return {
    useState: hooks.filter((call) => isUseState(context, call)).length,
    useReducer: hooks.filter((call) => isUseReducer(context, call)).length,
    useRef: hooks.filter((call) => isUseRef(context, call)).length,
  };
};
