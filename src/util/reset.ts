import type { Rule, Scope } from "eslint";
import {
  getCallExpr,
  getDownstreamNodes,
  getRef,
  getSynchronousCallChain,
  getUpstreamRefs,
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
  const synchronousSetterRefs = effect.fnRefs
    // A setter inside a callback that may run later does not reset state when
    // the effect runs, so it does not count.
    .filter((ref) => isSynchronous(ref.identifier, effect.fn))
    .filter((ref) => isStateSetterCall(context, ref));

  // Check every call before deduplicating. An effect that resets state and then
  // overwrites it in a second call is not a reset, even though the state itself
  // only appears once after deduplication.
  const everySynchronousCallSetsInitialValue = synchronousSetterRefs.every(
    (ref) => isSetStateToInitialValue(context, ref),
  );

  const seenDeclarators = new Set<Rule.Node>();
  const stateSetterRefs = synchronousSetterRefs
    // The same setter can be reached more than once in one effect, e.g. by a
    // helper call and a direct call. Count each state once.
    .filter((ref) => {
      const declarator = getUseStateDeclarator(context, ref);
      if (!declarator || seenDeclarators.has(declarator)) return false;
      seenDeclarators.add(declarator);
      return true;
    });

  const isAllStateReset =
    stateSetterRefs.length > 0 &&
    everySynchronousCallSetsInitialValue &&
    stateSetterRefs.length ===
      countStateCalls(
        context,
        findEnclosingComponentOrHook(context, effectNode),
      );

  if (!isAllStateReset) return undefined;

  for (const depRef of effect.depsRefs) {
    const triggerRef = getUpstreamRefs(context, depRef).find((ref) =>
      isProp(context, ref),
    );
    if (!triggerRef) continue;

    // Name the dependency expression when it reads the trigger directly, so
    // `[user.id]` yields `user.id` and not the whole `user` object. A trigger
    // reached through a local alias keeps the name the parent changes.
    return triggerRef === depRef
      ? formatReference(context, depRef)
      : triggerRef.identifier.name;
  }
  return undefined;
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
 * True when the setter writes the same value that `useState` uses as its
 * initial value. Follows wrapper setters and treats a missing argument as
 * `undefined`. Compares the source text of the written value and the
 * initializer.
 */
const isSetStateToInitialValue = (
  context: Rule.RuleContext,
  setterRef: Scope.Reference,
): boolean => {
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
  // so ommitting the arg is equivalent to passing `undefined`.
  // Technically this would false positive if they shadowed
  // `undefined` in only one of the scopes (only possible via `var`),
  // but I hope no one would do that.
  const isUndefined = (node: Rule.Node | undefined): boolean =>
    node === undefined || ("name" in node && node.name === "undefined");
  if (isUndefined(setStateToValue) && isUndefined(stateInitialValue)) {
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
 * Counts the state hooks inside the component.
 *
 * `useReducer` counts too, because its tuple holds component state. The effect
 * cannot be a full reset unless it also resets the reducer state, and a
 * dispatch is not a state setter. A `key` remount would reset that reducer
 * state, so reporting the effect would change behavior.
 *
 * `useRef` counts too, because a `key` remount would reset the ref as well,
 * which the effect leaves alone.
 */
const countStateCalls = (
  context: Rule.RuleContext,
  componentNode: Rule.Node | undefined,
): number => {
  if (!componentNode) {
    return 0;
  }

  // Includes call arguments, so wrappers like `memo` and `forwardRef` expose
  // the function body that holds the hooks.
  return getDownstreamNodes(context, componentNode, "CallExpression").filter(
    (node) =>
      isUseState(context, node) ||
      isUseReducer(context, node) ||
      isUseRef(context, node),
  ).length;
};
