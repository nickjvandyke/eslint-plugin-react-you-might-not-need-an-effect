import rule from "../../src/rules/no-event-handler.ts";
import { error, js, ruleTester } from "./support.ts";

ruleTester.run("no-event-handler", rule, {
  valid: [
    {
      name: "Synchronizing with external system",
      code: js`
        function Search() {
          const [query, setQuery] = useState();
          const [results, setResults] = useState();

          useEffect(() => {
            fetch('/search?query=' + query).then((data) => {
              setResults(data);
            });
          }, [query]);

          return (
            <div>
              <input
                name="query"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <ul>
                {results.map((result) => (
                  <li key={result.id}>{result.title}</li>
                ))}
              </ul>
            </div>
          )
        }
      `,
    },
    {
      name: "Short-circuit used as a value, not a guard",
      code: js`
        function Form({ dataToSubmit }) {
          useEffect(() => {
            const label = dataToSubmit && 'Submit';
            track(label);
          }, [dataToSubmit]);
        }
      `,
    },
    {
      name: "Short-circuit guard in a later callback",
      code: js`
        function Form({ dataToSubmit }) {
          useEffect(() => {
            fetch('/form').then(() => {
              dataToSubmit && submitData(dataToSubmit);
            });
          }, [dataToSubmit]);
        }
      `,
    },
    {
      // A ref belongs to this component, so the parent cannot move this write
      // into its event handler.
      // https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/issues/96
      name: "Guarded write to a ref",
      code: js`
        const SessionContext = createContext(null);

        function Tracker() {
          const session = useContext(SessionContext);
          const lastSession = useRef(session);

          useEffect(() => {
            if (session) {
              lastSession.current = session;
            }
          }, [session]);
        }
      `,
    },
  ],
  invalid: [
    {
      // https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/issues/70
      // The effect still reacts to the prop by conditionally writing to storage,
      // so wrapping the prop in a validation call does not make it valid.
      name: "Respond to prop passed to fn",
      code: js`
        import { useEffect } from 'react'

        export function useSaveReferralCode(refCode) {
          useEffect(() => {
            const valid = validateReferralCode(refCode)
            if (valid) saveReferredByCode(valid)
          }, [refCode])
        }
      `,
      errors: error("avoidPropHandler", { name: "refCode" }),
    },
    {
      // https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/issues/70
      name: "Respond to prop passed to fn in the condition",
      code: js`
        import { useEffect } from 'react'

        export function useSaveReferralCode(refCode) {
          useEffect(() => {
            if (validateReferralCode(refCode)) saveReferredByCode(refCode)
          }, [refCode])
        }
      `,
      errors: error("avoidPropHandler", { name: "refCode" }),
    },
    {
      // https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/issues/7
      name: "Derived condition from state passed to functions",
      code: js`
        function Klarna({ klarnaAppId }) {
          const [countryCode] = useState(qs.parse('countryCode=meow'));
          const klarnaEnabled = useSelector('store') && shouldEnable(countryCode);

          useEffect(() => {
            if (klarnaEnabled) loadKlarna(klarnaAppId);
          }, [klarnaEnabled, klarnaAppId]);
        }
      `,
      errors: error("avoidEventHandler", { name: "countryCode" }),
    },
    {
      name: "Using props to handle an event and call an external function",
      code: js`
        function Form({ dataToSubmit }) {
          useEffect(() => {
            if (dataToSubmit) {
              submitData(dataToSubmit);
            }
          }, [dataToSubmit]);
        }
      `,
      errors: error("avoidPropHandler", { name: "dataToSubmit" }),
    },
    {
      name: "Using context to handle an event and call an external function",
      code: js`
        function Form() {
          const { dataToSubmit } = useContext(FormContext);

          useEffect(() => {
            if (dataToSubmit) {
              submitData(dataToSubmit);
            }
          }, [dataToSubmit]);
        }
      `,
      errors: error("avoidPropHandler", { name: "dataToSubmit" }),
    },
    {
      name: "Using state to handle an event and call an external function",
      code: js`
        function Form() {
          const [name, setName] = useState();
          const [dataToSubmit, setDataToSubmit] = useState();

          useEffect(() => {
            if (dataToSubmit) {
              submitData(dataToSubmit);
            }
          }, [dataToSubmit]);

          return (
            <div>
              <input
                name="name"
                type="text"
                onChange={(e) => setName(e.target.value)}
              />
              <button onClick={() => setDataToSubmit({ name })}>Submit</button>
            </div>
          )
        }
      `,
      errors: error("avoidEventHandler", { name: "dataToSubmit" }),
    },
    {
      name: "Using state to handle an event, empty deps",
      code: js`
        function Form() {
          const [dataToSubmit, setDataToSubmit] = useState();

          useEffect(() => {
            if (dataToSubmit) {
              submitData(dataToSubmit);
            }
          }, []);
        }
      `,
      errors: error("avoidEventHandler", { name: "dataToSubmit" }),
    },
    {
      name: "Using reducer state to handle an event",
      code: js`
        function Form() {
          const [dataToSubmit] = useReducer(reducer, null);

          useEffect(() => {
            if (dataToSubmit) {
              submitData(dataToSubmit);
            }
          }, [dataToSubmit]);
        }
      `,
      errors: error("avoidEventHandler", { name: "dataToSubmit" }),
    },
    {
      name: "Using state to handle an event and call a prop",
      code: js`
        function Form({ submitData }) {
          const [dataToSubmit, setDataToSubmit] = useState();

          useEffect(() => {
            if (dataToSubmit) {
              submitData(dataToSubmit);
            }
          }, [dataToSubmit]);
        }
      `,
      errors: error("avoidEventHandler", { name: "dataToSubmit" }),
    },
    {
      name: "Early return in if test",
      code: js`
        function Form() {
          const [dataToSubmit, setDataToSubmit] = useState();

          useEffect(() => {
            if (!dataToSubmit) return;

            submitData(dataToSubmit);
          }, [dataToSubmit]);
        }
      `,
      errors: error("avoidEventHandler", { name: "dataToSubmit" }),
    },
    {
      name: "Member access and double test in condition",
      code: js`
        function Form() {
          const [dataToSubmit, setDataToSubmit] = useState();

          useEffect(() => {
            if (dataToSubmit.name && dataToSubmit.name.length > 0) {
              submitData(dataToSubmit);
            }
          }, [dataToSubmit]);
        }
      `,
      errors: error("avoidEventHandler", { name: "dataToSubmit" }),
    },
    {
      name: "Condition derived from state and props",
      code: js`
        function Form({ isValid }) {
          const [dataToSubmit] = useState();
          const ready = isValid && dataToSubmit.name;

          useEffect(() => {
            if (ready) {
              submitData(dataToSubmit);
            }
          }, [ready]);
        }
      `,
      errors: error("avoidEventHandler", { name: "dataToSubmit" }),
    },
    {
      name: "Derived prop in multiple if tests",
      code: js`
        import { useEffect } from "react";

        function Form({ value }) {
          const derived = String(value);

          useEffect(() => {
            if (derived === "a") return;
            if (derived === "b") return;
          }, [derived]);
        }
      `,
      errors: [
        {
          messageId: "avoidPropHandler",
          data: { name: "value" },
          line: 8,
        },
        {
          messageId: "avoidPropHandler",
          data: { name: "value" },
          line: 9,
        },
      ],
    },
    {
      name: "If test includes non-state",
      code: js`
        function Form() {
          const [dataToSubmit, setDataToSubmit] = useState();

          useEffect(() => {
            if (dataToSubmit && Date.now() % 2 === 0) {
              submitData(dataToSubmit);
            }
          }, [dataToSubmit]);
        }
      `,
      errors: error("avoidEventHandler", { name: "dataToSubmit" }),
    },
    {
      name: "Short-circuit guard on a prop",
      code: js`
        function Form({ dataToSubmit }) {
          useEffect(() => {
            dataToSubmit && submitData(dataToSubmit);
          }, [dataToSubmit]);
        }
      `,
      errors: error("avoidPropHandler", { name: "dataToSubmit" }),
    },
    {
      name: "Short-circuit guard on state",
      code: js`
        function Form() {
          const [dataToSubmit, setDataToSubmit] = useState();

          useEffect(() => {
            dataToSubmit && submitData(dataToSubmit);
          }, [dataToSubmit]);
        }
      `,
      errors: error("avoidEventHandler", { name: "dataToSubmit" }),
    },
    {
      name: "Short-circuit guard in a concise effect body",
      code: js`
        function Form({ dataToSubmit }) {
          useEffect(() => dataToSubmit && submitData(dataToSubmit), [
            dataToSubmit,
          ]);
        }
      `,
      errors: error("avoidPropHandler", { name: "dataToSubmit" }),
    },
    {
      name: "Chained short-circuit guards",
      code: js`
        function Form({ isValid }) {
          const [dataToSubmit] = useState();

          useEffect(() => {
            isValid && dataToSubmit && submitData(dataToSubmit);
          }, [isValid, dataToSubmit]);
        }
      `,
      errors: [
        { messageId: "avoidPropHandler", data: { name: "isValid" } },
        { messageId: "avoidEventHandler", data: { name: "dataToSubmit" } },
      ],
    },
    {
      name: "Short-circuit guard inside an if test reports once",
      code: js`
        function Form({ dataToSubmit }) {
          useEffect(() => {
            if (dataToSubmit && submitData(dataToSubmit)) return;
          }, [dataToSubmit]);
        }
      `,
      errors: error("avoidPropHandler", { name: "dataToSubmit" }),
    },
    {
      name: "Or short-circuit guard on a prop",
      code: js`
        function Form({ username }) {
          useEffect(() => {
            username || loadDefaultUser();
          }, [username]);
        }
      `,
      errors: error("avoidPropHandler", { name: "username" }),
    },
  ],
});
