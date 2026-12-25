import type { Rule, Scope } from "eslint";
import { getRef, getUpstreamRefs } from "./ast.ts";
import { unwrapExpression } from "./typescript.ts";

/**
 * React-compatible packages that expose the same hook API.
 * Kept intentionally small: renamed imports from other packages still fall
 * back to name matching.
 */
const REACT_MODULES = new Set([
  "react",
  "preact/hooks",
  "preact/compat",
  "@wordpress/element",
]);

/**
 * Third-party hooks with `useEffect` semantics, matched by module + export.
 * Layout, update-only, async, debounced, conditional, and interval wrappers are
 * excluded because their timing or cleanup differs.
 */
const EFFECT_HOOKS: Map<string, Set<string>> = new Map([
  [
    "react-use",
    new Set([
      "useMount",
      "useEffectOnce",
      "useDeepCompareEffect",
      "useCustomCompareEffect",
    ]),
  ],
  ["ahooks", new Set(["useMount", "useDeepCompareEffect"])],
  ["@react-hookz/web", new Set(["useMountEffect", "useDeepCompareEffect"])],
  ["@mantine/hooks", new Set(["useShallowEffect"])],
  ["primereact/hooks", new Set(["useMountEffect"])],
  ["use-deep-compare-effect", new Set(["default"])],
]);

/**
 * Resolves an identifier to the module it was imported from and the export name.
 * Returns `default` or `namespace` for default and namespace imports.
 */
const getImportBinding = (
  context: Rule.RuleContext,
  node: Rule.Node,
): { source: string; imported: string } | undefined => {
  if (node.type !== "Identifier") return undefined;

  const def = getRef(context, node)?.resolved?.defs.find(
    (def) => def.type === "ImportBinding",
  );
  if (!def) return undefined;

  // The TypeScript scope manager also reports `import x = A.b` as an
  // `ImportBinding`. That definition names a local alias, not a module, so it
  // has no `source`.
  if (!("source" in def.parent)) return undefined;

  const source = def.parent.source.value;
  if (typeof source !== "string") return undefined;

  if (def.node.type === "ImportSpecifier") {
    return {
      source,
      imported:
        def.node.imported.type === "Identifier"
          ? def.node.imported.name
          : String(def.node.imported.value),
    };
  }

  return {
    source,
    imported:
      def.node.type === "ImportDefaultSpecifier" ? "default" : "namespace",
  };
};

/**
 * Resolves an identifier to the name it was imported from a React-compatible
 * package. Returns `default` or `namespace` for default and namespace imports.
 * Returns `undefined` when the identifier is not such an import.
 */
const getReactImport = (
  context: Rule.RuleContext,
  node: Rule.Node,
): string | undefined => {
  const binding = getImportBinding(context, node);
  if (!binding || !REACT_MODULES.has(binding.source)) {
    return undefined;
  }

  return binding.imported;
};

/**
 * Detects third-party effect wrappers by module + export:
 * - `import { useMount } from "react-use"`
 * - `import * as reactUse from "react-use"` + `reactUse.useMount`
 * - `import useDeepCompareEffect from "use-deep-compare-effect"`
 */
const isThirdPartyEffectHook = (
  context: Rule.RuleContext,
  node: Rule.Node,
): boolean => {
  if (node.type !== "CallExpression") return false;

  const callee = unwrapExpression(node.callee);
  if (callee.type === "Identifier") {
    const binding = getImportBinding(context, callee);
    if (!binding) return false;

    return EFFECT_HOOKS.get(binding.source)?.has(binding.imported) ?? false;
  }

  if (callee.type === "MemberExpression" && !callee.computed) {
    const property = callee.property;
    if (property.type !== "Identifier") return false;

    if (callee.object.type === "Identifier") {
      const binding = getImportBinding(context, callee.object);

      if (binding?.imported === "namespace") {
        return EFFECT_HOOKS.get(binding.source)?.has(property.name) ?? false;
      }
    }
  }

  return false;
};

const isReactNamespace = (
  context: Rule.RuleContext,
  node: Rule.Node,
): boolean => {
  if (node.type !== "Identifier") return false;

  // Fast path, also covers globals, UMD builds, and auto-imported `React`.
  if (node.name === "React") return true;

  const imported = getReactImport(context, node);
  return imported === "default" || imported === "namespace";
};

/**
 * Detects React hook calls, including renamed imports:
 * - `useState`
 * - `import { useState as stateUser } from "react"`
 * - `React.useState`
 * - `import * as R from "react"` + `R.useState`
 * - `import R from "react"` + `R.useState`
 *
 * Takes the `CallExpression` node.
 */
const isReactHook = (
  context: Rule.RuleContext,
  node: Rule.Node,
  hookName: string,
): boolean => {
  if (node.type !== "CallExpression") return false;

  const callee = unwrapExpression(node.callee);

  if (callee.type === "Identifier") {
    // Prefer the resolved import, so `import { useState as useRef }` is
    // classified only as `useState`. Fall back to the local name for globals,
    // UMD builds, and auto-imported hooks.
    const imported = getReactImport(context, callee);
    return imported !== undefined
      ? imported === hookName
      : callee.name === hookName;
  }

  if (callee.type === "MemberExpression") {
    return (
      !callee.computed &&
      callee.property.type === "Identifier" &&
      callee.property.name === hookName &&
      isReactNamespace(context, unwrapExpression(callee.object))
    );
  }

  return false;
};

export const isUseState = (
  context: Rule.RuleContext,
  node: Rule.Node,
): boolean => isReactHook(context, node, "useState");

export const isUseReducer = (
  context: Rule.RuleContext,
  node: Rule.Node,
): boolean => isReactHook(context, node, "useReducer");

export const isUseRef = (context: Rule.RuleContext, node: Rule.Node): boolean =>
  isReactHook(context, node, "useRef");

export const isUseMemo = (
  context: Rule.RuleContext,
  node: Rule.Node,
): boolean => isReactHook(context, node, "useMemo");

export const isUseCallback = (
  context: Rule.RuleContext,
  node: Rule.Node,
): boolean => isReactHook(context, node, "useCallback");

/**
 * Context variables follow the React naming convention: `ThemeContext`,
 * `UserContext`. An imported context cannot be inspected, so its name is the
 * only signal.
 */
const CONTEXT_NAME = /Context$/;

/** True when `node` calls `createContext`, e.g. `createContext(null)`. */
const isCreateContext = (context: Rule.RuleContext, node: Rule.Node): boolean =>
  isReactHook(context, node, "createContext");

/** True when a definition of `ref` creates a context with `createContext`. */
const isCreateContextRef = (
  context: Rule.RuleContext,
  ref: Scope.Reference,
): boolean =>
  (ref.resolved?.defs ?? []).some(
    (def) =>
      def.type === "Variable" &&
      def.node.init != null &&
      isCreateContext(context, unwrapExpression(def.node.init)),
  );

/**
 * True when `ref` reads a context, either by the `...Context` name convention
 * or through a local `createContext` call, including a local alias.
 */
const isContextRef = (
  context: Rule.RuleContext,
  ref: Scope.Reference,
): boolean =>
  getUpstreamRefs(context, ref).some(
    (upRef) =>
      CONTEXT_NAME.test(upRef.identifier.name) ||
      isCreateContextRef(context, upRef),
  );

/**
 * True when the first argument of React 19's `use` is a context, not a
 * promise. `use(Context)` behaves like `useContext(Context)`, while
 * `use(promise)` returns a value that the plugin cannot resolve.
 */
const isContextArgument = (
  context: Rule.RuleContext,
  node: Rule.Node,
): boolean => {
  if (node.type !== "CallExpression") return false;
  const argument = node.arguments[0];
  if (!argument) return false;

  const expression = unwrapExpression(argument);
  if (expression.type === "Identifier") {
    const ref = getRef(context, expression);
    return ref !== undefined && isContextRef(context, ref);
  }

  return (
    expression.type === "MemberExpression" &&
    !expression.computed &&
    expression.property.type === "Identifier" &&
    CONTEXT_NAME.test(expression.property.name)
  );
};

/**
 * True when `node` reads a context: `useContext(Context)`, or React 19's
 * `use(Context)`.
 *
 * A context value is owned by a parent, just like a prop. It changes outside
 * the component and re-renders the component on change.
 */
export const isUseContext = (
  context: Rule.RuleContext,
  node: Rule.Node,
): boolean =>
  isReactHook(context, node, "useContext") ||
  (isReactHook(context, node, "use") && isContextArgument(context, node));

/**
 * True when `node` calls `useEffect`, including third-party wrappers with
 * `useEffect` semantics.
 *
 * Does not include `useLayoutEffect`.
 * When used correctly, it interacts with the DOM = external system = (probably) valid effect.
 * When used incorrectly, it's probably too difficult to accurately analyze anyway.
 */
export const isUseEffect = (
  context: Rule.RuleContext,
  node: Rule.Node,
): boolean =>
  isReactHook(context, node, "useEffect") ||
  isThirdPartyEffectHook(context, node);
