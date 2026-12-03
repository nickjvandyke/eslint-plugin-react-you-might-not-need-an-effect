import type { Rule, Scope } from "eslint";
import { getSynchronousCallChain, someVariableInit } from "./ast.ts";
import { isUseReducer, isUseState } from "./hooks.ts";

/**
 * Reads the local name from a pattern element, including defaults
 * like `const [count = 0, setCount] = useState()`.
 */
const getPatternName = (
  element: Rule.Node | null | undefined,
): string | undefined => {
  if (!element) return undefined;
  if (element.type === "Identifier") return element.name;
  if (element.type === "AssignmentPattern") {
    return getPatternName(element.left);
  }
  return undefined;
};

/**
 * Whether the reference is an element of a hook tuple produced by `isHook`.
 * Index 0 is the state value, index 1 is the setter.
 */
const isHookTupleElement = (
  context: Rule.RuleContext,
  ref: Scope.Reference,
  index: 0 | 1,
  isHook: (context: Rule.RuleContext, node: Rule.Node) => boolean,
): boolean =>
  someVariableInit(ref, (init, declarator) => {
    if (
      init.type !== "CallExpression" ||
      !isHook(context, init) ||
      declarator.id.type !== "ArrayPattern" ||
      declarator.id.elements.length > 2
    ) {
      return false;
    }
    return (
      getPatternName(declarator.id.elements[index]) === ref.identifier.name
    );
  });

/**
 * True when `ref` is the state value of a `useState` or `useReducer` tuple.
 * Both hooks hold component state in index 0.
 */
export const isState = (
  context: Rule.RuleContext,
  ref: Scope.Reference,
): boolean =>
  isHookTupleElement(context, ref, 0, isUseState) ||
  isHookTupleElement(context, ref, 0, isUseReducer);

/**
 * True when `ref` is the setter of a `useState` tuple.
 * A `useReducer` dispatch is not a state setter: it takes an action, not the
 * next state value.
 */
export const isStateSetter = (
  context: Rule.RuleContext,
  ref: Scope.Reference,
): boolean => isHookTupleElement(context, ref, 1, isUseState);

/** True when the synchronous call chain from `ref` reaches a state setter. */
export const isStateSetterCall = (
  context: Rule.RuleContext,
  ref: Scope.Reference,
): boolean =>
  getSynchronousCallChain(context, ref).some((callChainRef) =>
    isStateSetter(context, callChainRef),
  );

/** Returns the state or setter name for the `useState` call behind `ref`. */
export const getStateName = (
  context: Rule.RuleContext,
  ref: Scope.Reference,
): string | undefined => {
  const declarator = getUseStateDeclarator(context, ref);
  if (!declarator || declarator.id.type !== "ArrayPattern") return undefined;
  return (
    getPatternName(declarator.id.elements[0]) ??
    getPatternName(declarator.id.elements[1])
  );
};

/**
 * Returns the `useState` declarator behind the state setter call at `ref`.
 * Callers pass a ref that is already a state setter call (filtered by
 * `isStateSetterCall`), so the call chain contains the written setter.
 */
export const getUseStateDeclarator = (
  context: Rule.RuleContext,
  ref: Scope.Reference,
): (Rule.Node & { type: "VariableDeclarator" }) | undefined => {
  // Use the setter's resolved definition, not its usage node.
  // A wrapper setter may read other state before it calls the real setter,
  // so the wrapper name is not the written one.
  const setterRef = getSynchronousCallChain(context, ref).find((chainRef) =>
    isStateSetter(context, chainRef),
  );
  const setterDecl = setterRef?.resolved?.defs.find(
    (def): def is Extract<Scope.Definition, { type: "Variable" }> =>
      def.type === "Variable",
  );
  return setterDecl?.node;
};
