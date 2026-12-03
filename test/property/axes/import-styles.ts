export interface ImportStyle {
  name: string;
  module: string | null;
  form: "named" | "aliased" | "namespace" | "namespaceAlias" | "default";
  namespace?: string;
}

export const importStyles: ImportStyle[] = [
  { name: "named import", module: "react", form: "named" },
  { name: "aliased import", module: "react", form: "aliased" },
  {
    name: "namespace import",
    module: "react",
    form: "namespace",
    namespace: "React",
  },
  {
    name: "renamed namespace import",
    module: "react",
    form: "namespaceAlias",
    namespace: "ReactAlias",
  },
  { name: "default import", module: "react", form: "default" },
  { name: "preact/hooks", module: "preact/hooks", form: "named" },
  { name: "aliased preact/hooks", module: "preact/hooks", form: "aliased" },
  { name: "preact/compat", module: "preact/compat", form: "named" },
  { name: "aliased preact/compat", module: "preact/compat", form: "aliased" },
  { name: "@wordpress/element", module: "@wordpress/element", form: "named" },
  {
    name: "aliased @wordpress/element",
    module: "@wordpress/element",
    form: "aliased",
  },
  { name: "no import", module: null, form: "named" },
];

export interface HookNames {
  useState: string;
  useReducer: string;
  useEffect: string;
  useContext: string;
  useRef: string;
  use: string;
  memo: string;
  forwardRef: string;
}

export const resolvers = (style: ImportStyle): HookNames => {
  const isNamespace =
    style.form === "namespace" || style.form === "namespaceAlias";
  const isDefault = style.form === "default";
  const namespace = style.namespace ?? "React";
  const member = (hook: string): string =>
    isNamespace
      ? `${namespace}.${hook}`
      : isDefault
        ? `ReactAlias.${hook}`
        : hook;
  return {
    useState: member(style.form === "aliased" ? "useStateAlias" : "useState"),
    useReducer: member(
      style.form === "aliased" ? "useReducerAlias" : "useReducer",
    ),
    useEffect: member(
      style.form === "aliased" ? "useEffectAlias" : "useEffect",
    ),
    useContext: member(
      style.form === "aliased" ? "useContextAlias" : "useContext",
    ),
    useRef: member(style.form === "aliased" ? "useRefAlias" : "useRef"),
    use: member(style.form === "aliased" ? "useAlias" : "use"),
    memo: member("memo"),
    forwardRef: member("forwardRef"),
  };
};

export const header = (
  style: ImportStyle,
  extras: readonly string[],
): string => {
  if (style.module === null) return "";
  if (style.form === "namespace" || style.form === "namespaceAlias") {
    return `import * as ${style.namespace ?? "React"} from '${style.module}';`;
  }
  if (style.form === "default") {
    return `import ReactAlias from '${style.module}';`;
  }
  const hooks =
    style.form === "aliased"
      ? [
          "useEffect as useEffectAlias",
          "useState as useStateAlias",
          "useReducer as useReducerAlias",
          "useContext as useContextAlias",
          "useRef as useRefAlias",
          "use as useAlias",
        ]
      : ["useEffect", "useState", "useReducer", "useContext", "useRef", "use"];
  return `import { ${[...hooks, ...extras].join(", ")} } from '${style.module}';`;
};
