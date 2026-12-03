export interface PartitionHelpers {
  /** The expression that reads the named prop or callback. */
  prop: (name: string) => string;
  useReducer: string;
  useRef: string;
  useContext: string;
  /** React 19 `use`, which reads a context or unwraps a promise. */
  use: string;
}

export interface TriggerSource {
  name: string;
  isState: boolean;
  isExternal: boolean;
  expression: (helpers: PartitionHelpers) => string;
  declarations: (helpers: PartitionHelpers) => string[];
}

export const triggerSources: TriggerSource[] = [
  {
    name: "internal state",
    isState: true,
    isExternal: false,
    expression: () => "a",
    declarations: () => [],
  },
  {
    // `useReducer` holds component state in index 0, like `useState`.
    name: "reducer state",
    isState: true,
    isExternal: false,
    expression: () => "reduced",
    declarations: (helpers) => [
      `const [reduced, reduce] = ${helpers.useReducer}(reducer, 0);`,
    ],
  },
  {
    name: "prop",
    isState: false,
    isExternal: true,
    expression: (helpers) => helpers.prop("items"),
    declarations: () => [],
  },
  {
    name: "external hook value",
    isState: false,
    isExternal: true,
    expression: () => "data",
    declarations: () => ["const { data } = useQuery('/data');"],
  },
  {
    name: "ref current",
    isState: false,
    isExternal: false,
    expression: () => "nodeRef.current",
    declarations: (helpers) => [`const nodeRef = ${helpers.useRef}();`],
  },
  {
    name: "context value",
    isState: false,
    isExternal: true,
    expression: () => "theme",
    declarations: (helpers) => [
      `const theme = ${helpers.useContext}(ThemeContext);`,
    ],
  },
  {
    name: "React 19 context value",
    isState: false,
    isExternal: true,
    expression: () => "theme",
    declarations: (helpers) => [`const theme = ${helpers.use}(ThemeContext);`],
  },
  {
    name: "global alias",
    isState: false,
    isExternal: false,
    expression: () => "globalAlias.title",
    declarations: () => ["const globalAlias = window;"],
  },
];

export interface WrittenSource {
  name: string;
  value: (dependency: string) => string;
}

export const writtenSources: WrittenSource[] = [
  { name: "dependency", value: (dependency) => dependency },
  { name: "literal", value: () => "null" },
  { name: "internal state", value: () => "a" },
];
