import type { Rule } from "eslint";
import { getComponentOrHookName } from "./components.ts";

/**
 * Joins names for a message, with one pair of quotes per name:
 * `"a"`, `"a" and "b"`, `"a" and "b" and "c"`.
 */
export const formatNames = (names: readonly string[]): string =>
  names.map((name) => `"${name}"`).join(" and ");

/**
 * Collapses whitespace in a code snippet so a message stays on one line.
 * Keeps the snippet intact so the reader can apply it verbatim.
 */
export const formatExpression = (text: string): string =>
  text.replace(/\s+/g, " ").trim();

/**
 * Names the component or custom hook that owns an effect. Falls back to a
 * generic label when the function has no name, for example
 * `export default () => { ... }`.
 *
 * An unnamed custom hook cannot exist: `isCustomHook` requires a hook name.
 */
export const formatOwner = (containingNode: Rule.Node | undefined): string => {
  const name = getComponentOrHookName(containingNode);
  return name ? `"${name}"` : "this component";
};
