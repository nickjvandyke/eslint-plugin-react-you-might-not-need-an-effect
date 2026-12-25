# ESLint – React – You Might Not Need An Effect

[![NPM version](https://img.shields.io/npm/v/eslint-plugin-react-you-might-not-need-an-effect?color=3BB143)](https://www.npmjs.com/package/eslint-plugin-react-you-might-not-need-an-effect?activeTab=versions)
[![NPM Downloads](https://img.shields.io/npm/dm/eslint-plugin-react-you-might-not-need-an-effect?color=000080&cacheSeconds=25200)](https://www.npmjs.com/package/eslint-plugin-react-you-might-not-need-an-effect)

[ESLint](https://eslint.org/) (and [Oxlint](#oxlint)) plugin to catch [unnecessary `useEffect`s](https://react.dev/learn/you-might-not-need-an-effect) to make your React code easier to follow, faster to run, and less error-prone. Highly recommended for new React developers as you learn React's mental model. Even experienced developers will likely learn something new!

```js
function Form() {
  const [firstName, setFirstName] = useState("Nick");
  const [lastName, setLastName] = useState("van Dyke");

  const [fullName, setFullName] = useState("");
  useEffect(() => {
    // ❌ Avoid storing derived state. Instead, compute `fullName` during render.
    // 📖 react.dev/learn/you-might-not-need-an-effect#updating-state-based-on-props-or-state
    setFullName(firstName + " " + lastName);
  }, [firstName, lastName]);
}
```

- **Actionable guidance:** Reports each anti-pattern with a specific suggested alternative and a docs link.
- **Deep analysis:** Analyzes state, props, contexts, refs, and their upstream sources.
- **Dependency-conscious:** Considers _when_ an effect runs to determine if its logic is actually redundant.
- **Edge-case obsessed:** Focuses on unusual syntax and heuristics to keep the signal-to-noise ratio high.
- **Library-aware:** Recognizes popular third-party `useEffect` wrappers.

> **Used by** [Docusaurus](https://github.com/meta/docusaurus) (Meta), [Primer](https://github.com/primer/react) (GitHub), [Sentry](https://github.com/getsentry/sentry), [Langfuse](https://github.com/langfuse/langfuse), [Clerk](https://github.com/clerk/javascript) and [700+ GitHub public repositories](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/network/dependents).

## 📦 Installation

### NPM

```bash
npm install --save-dev eslint-plugin-react-you-might-not-need-an-effect
```

### Yarn

```bash
yarn add -D eslint-plugin-react-you-might-not-need-an-effect
```

## ⚙️ Configuration

### Flat Config

```javascript
// eslint.config.js
import reactYouMightNotNeedAnEffect from "eslint-plugin-react-you-might-not-need-an-effect";

export default [
  // Enable every rule as a warning
  reactYouMightNotNeedAnEffect.configs.recommended,
  // Or enable every rule as an error
  reactYouMightNotNeedAnEffect.configs.strict,
  // Or enable only specific rules
  {
    plugins: {
      reactYouMightNotNeedAnEffect,
    },
    rules: {
      "reactYouMightNotNeedAnEffect/no-derived-state": "warn",
    },
    languageOptions: {
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
  },
];
```

### Legacy Config

```jsonc
// .eslintrc
{
  "extends": [
    // Enable every rule as a warning
    "plugin:react-you-might-not-need-an-effect/legacy-recommended",
    // Or enable every rule as an error
    "plugin:react-you-might-not-need-an-effect/legacy-strict",
  ],
  // Or enable only specific rules
  "plugins": ["react-you-might-not-need-an-effect"],
  "rules": {
    "react-you-might-not-need-an-effect/no-derived-state": "warn",
  },
  "parserOptions": {
    "ecmaFeatures": {
      "jsx": true,
    },
  },
}
```

### Oxlint

Use this plugin with [Oxlint](https://oxc.rs/docs/guide/usage/linter.html) thanks to their [JS plugin support](https://oxc.rs/docs/guide/usage/linter/js-plugins.html)!

```ts
// oxlint.config.ts
import reactYouMightNotNeedAnEffect from "eslint-plugin-react-you-might-not-need-an-effect";
import { defineConfig } from "oxlint";

export default defineConfig({
  jsPlugins: ["eslint-plugin-react-you-might-not-need-an-effect"],
  rules: {
    // Enable every rule as a warning
    ...reactYouMightNotNeedAnEffect.configs.recommended.rules,
    // Or enable every rule as an error
    ...reactYouMightNotNeedAnEffect.configs.strict.rules,
    // Or enable only specific rules
    "react-you-might-not-need-an-effect/no-derived-state": "warn",
  },
});
```

> **Why not an Oxlint-native port?** The plugin takes [~0.5% of lint time on `meta/docusaurus`](./benchmark/README.md#why-not-an-oxlint-native-port). One ESLint plugin serves both linters. The Oxlint bridge is [tested](./test/integration/oxlint.test.ts) to [preserve findings](./test/property/oxlint.test.ts) in CI and weekly against the latest Oxlint.

### Suggested

Enforce these other rules in your codebase for more accurate analysis:

- [`react-hooks/exhaustive-deps`](https://www.npmjs.com/package/eslint-plugin-react-hooks) — the plugin assumes your effects receive correct dependencies.
- [`typescript-eslint/no-floating-promises`](https://typescript-eslint.io/rules/no-floating-promises/) — helps the plugin infer calls to asynchronous functions.

## 🔎 Rules

See the [rule tests](./test/rules) for extensive (in)valid examples and the [property tests](./test/property) for the generated syntax combinations each rule is tested against.

> React's [`eslint-plugin-react-hooks/set-state-in-effect`](https://react.dev/reference/eslint-plugin-react-hooks/lints/set-state-in-effect) rule flags synchronous `setState` calls inside effects, helping prevent unnecessary re-renders. However, unnecessary _effects_ go far beyond this.

### [no-derived-state](https://react.dev/learn/you-might-not-need-an-effect#updating-state-based-on-props-or-state)

Disallow storing derived state in an effect:

```js
function Form() {
  const [firstName, setFirstName] = useState("Nick");
  const [lastName, setLastName] = useState("van Dyke");

  const [fullName, setFullName] = useState("");
  useEffect(() => {
    // ❌ Avoid storing derived state. Instead, compute `fullName` during render.
    // 📖 react.dev/learn/you-might-not-need-an-effect#updating-state-based-on-props-or-state
    setFullName(firstName + " " + lastName);
  }, [firstName, lastName]);
}
```

### [no-chain-state-updates](https://react.dev/learn/you-might-not-need-an-effect#chains-of-computations)

Disallow chaining state updates in an effect:

```js
function Game() {
  const [round, setRound] = useState(1);
  const [isGameOver, setIsGameOver] = useState(false);

  useEffect(() => {
    if (round > 10) {
      // ❌ Avoid chaining state changes. The effect sets `isGameOver` when the state `round` changes. Instead, compute `isGameOver` during render, or set it in the same event handler that changes `round`.
      // 📖 react.dev/learn/you-might-not-need-an-effect#chains-of-computations
      setIsGameOver(true);
    }
  }, [round]);
}
```

### [no-event-handler](https://react.dev/learn/you-might-not-need-an-effect#sharing-logic-between-event-handlers)

Disallow using state and an effect as an event handler:

```js
function Form() {
  const [dataToSubmit, setDataToSubmit] = useState();

  useEffect(() => {
    if (dataToSubmit) {
      // ❌ Avoid using state and effects as an event handler. Instead, move this code into the event handler that changes `dataToSubmit`.
      // 📖 react.dev/learn/you-might-not-need-an-effect#sharing-logic-between-event-handlers
      submitData(dataToSubmit);
    }
  }, [dataToSubmit]);
}
```

Disallow using props and an effect as an event handler:

```js
function ProductPage({ product, addToCart }) {
  useEffect(() => {
    if (product.isInCart) {
      // ❌ Avoid using props and effects as an event handler. Instead, move this code into the parent's event handler that changes `product`.
      // 📖 react.dev/learn/you-might-not-need-an-effect#sharing-logic-between-event-handlers
      showNotification(`Added ${product.name} to the shopping cart!`);
    }
  }, [product]);
}
```

### [no-adjust-state-on-prop-change](https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes)

Disallow adjusting state in an effect when an external value changes. External values are props, `useContext` values, and hook return values.

```js
function List({ items }) {
  const [isReverse, setIsReverse] = useState(false);
  const [selection, setSelection] = useState(null);

  useEffect(() => {
    // ❌ Avoid adjusting state in response to `items`. Instead, update `selection` during render, guarded by a comparison with a state variable that stores the previous value; an unguarded setter re-renders forever. Or refactor the state so it needs no adjustment.
    // 📖 react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes
    setSelection(null);
  }, [items]);
}
```

Hook return values behave the same as props, because the hook owns the value:

```js
function Items() {
  const { data } = useQuery("/items");
  const [selection, setSelection] = useState(null);

  useEffect(() => {
    // ❌ Avoid adjusting state in response to `data`. Instead, update `selection` during render, guarded by a comparison with a state variable that stores the previous value; an unguarded setter re-renders forever. Or refactor the state so it needs no adjustment.
    // 📖 react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes
    setSelection(null);
  }, [data]);
}
```

### [no-reset-all-state-on-prop-change](https://react.dev/learn/you-might-not-need-an-effect#resetting-all-state-when-a-prop-changes)

Disallow resetting all state in an effect when a prop changes:

```js
function List({ items }) {
  const [selection, setSelection] = useState(null);

  useEffect(() => {
    // ❌ Avoid resetting all state when the prop `items` changes. Instead, add `key={items}` where the parent renders `List`.
    // 📖 react.dev/learn/you-might-not-need-an-effect#resetting-all-state-when-a-prop-changes
    setSelection(null);
  }, [items]);
}
```

### [no-pass-live-state-to-parent](https://react.dev/learn/you-might-not-need-an-effect#notifying-parent-components-about-state-changes)

Disallow passing live state to parents in an effect from a component:

```js
function Child({ onTextChanged }) {
  const [text, setText] = useState();

  useEffect(() => {
    // ❌ Avoid passing live state to parents in an effect. Instead, lift `text` to the parent and pass it down to `Child` as a prop.
    // 📖 react.dev/learn/you-might-not-need-an-effect#notifying-parent-components-about-state-changes
    onTextChanged(text);
  }, [onTextChanged, text]);
}
```

Disallow passing live state to parents in an effect from a custom hook:

```js
const useCustomHook = ({ onTextChanged }) => {
  const [text, setText] = useState();

  useEffect(() => {
    // ❌ Avoid passing live state to parents in an effect. Instead, return `text` from `useCustomHook`.
    // 📖 react.dev/learn/you-might-not-need-an-effect#notifying-parent-components-about-state-changes
    onTextChanged(text);
  }, [onTextChanged, text]);
};
```

### [no-pass-data-to-parent](https://react.dev/learn/you-might-not-need-an-effect#passing-data-to-the-parent)

Disallow passing data to parents in an effect from a component:

```js
function Child({ onDataFetched }) {
  const { data } = useQuery("/data");

  useEffect(() => {
    // ❌ Avoid passing data to parents in an effect. Instead, load or compute `data` in the parent and pass it down to `Child` as a prop.
    // 📖 react.dev/learn/you-might-not-need-an-effect#passing-data-to-the-parent
    onDataFetched(data);
  }, [data, onDataFetched]);
}
```

Disallow passing data to parents in an effect from a custom hook:

```js
const useCustomHook = ({ onFetched }) => {
  const { data } = useQuery("/data");

  useEffect(() => {
    // ❌ Avoid passing data to parents in an effect. Instead, return `data` from `useCustomHook`.
    // 📖 react.dev/learn/you-might-not-need-an-effect#passing-data-to-the-parent
    onFetched(data);
  }, [onFetched, data]);
};
```

### [no-external-store-subscription](https://react.dev/learn/you-might-not-need-an-effect#subscribing-to-an-external-store)

Disallow subscribing to an external store in an effect:

```js
function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    function updateState() {
      setIsOnline(navigator.onLine);
    }

    updateState();
    window.addEventListener("online", updateState);
    window.addEventListener("offline", updateState);
    return () => {
      // ❌ Avoid using an effect to subscribe to an external store. Instead, use `useSyncExternalStore` to manage `isOnline`.
      // 📖 react.dev/learn/you-might-not-need-an-effect#subscribing-to-an-external-store
      window.removeEventListener("online", updateState);
      window.removeEventListener("offline", updateState);
    };
  }, []);
}
```

### [no-initialize-state](https://tkdodo.eu/blog/avoiding-hydration-mismatches-with-use-sync-external-store)

Disallow initializing state in an effect:

```js
function Greeting() {
  const [greeting, setGreeting] = useState();

  useEffect(() => {
    // ❌ Avoid initializing state in an effect. Instead, initialize `greeting` with `useState("Hello World")` and remove this setter call. For SSR hydration, prefer `useSyncExternalStore`.
    // 📖 tkdodo.eu/blog/avoiding-hydration-mismatches-with-use-sync-external-store
    setGreeting("Hello World");
  }, []);
}
```

## 💬 Feedback

The ways to (mis)use an effect in real-world code are practically endless! This plugin is not exhaustive, but tries to be. If you encounter unexpected behavior or see opportunities for improvement, please open an issue or pull request. Your feedback helps improve the plugin for everyone!

## 📖 Learn More

Deep-dives from the official React documentation:

- [useEffect](https://react.dev/reference/react/useEffect)
- [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)
- [Synchronizing with Effects](https://react.dev/learn/synchronizing-with-effects)
- [Separating Events from Effects](https://react.dev/learn/separating-events-from-effects)
- [Lifecycle of Reactive Effects](https://react.dev/learn/lifecycle-of-reactive-effects)
