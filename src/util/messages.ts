import type { Rule } from "eslint";
import { getComponentOrHookName } from "./components.ts";

/**
 * Joins names for a message as backtick code spans, with an Oxford comma for
 * three or more names.
 */
export const formatNames = (names: readonly string[]): string => {
  const spans = names.map((name) => `\`${name}\``);
  if (spans.length <= 2) return spans.join(" and ");
  return `${spans.slice(0, -1).join(", ")}, and ${spans.at(-1)}`;
};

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
  return name ? `\`${name}\`` : "this component";
};
