# Changelog

## [1.4.2](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v1.4.1...v1.4.2) (2026-12-25)


### Bug Fixes

* classify imported hooks by resolved name ([@nickjvandyke](https://github.com/nickjvandyke)) ([987d382](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/987d3825be9f4fcb0d9c109015ed3d129956308d))
* **no-reset-all-state-on-prop-change:** skip key suggestion when a ref exists ([#98](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/issues/98)) (@BalderSKY) ([401bf40](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/401bf40911adcf8b7185c3a6861bffa69ffaa9cd))

## [1.4.1](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v1.4.0...v1.4.1) (2026-12-23)


### Bug Fixes

* avoid prototype lookups in the effect hook table ([@nickjvandyke](https://github.com/nickjvandyke)) ([915d362](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/915d362e7ba3233709259bc7e0541496c144d2d3))

## [1.4.0](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v1.3.4...v1.4.0) (2026-12-03)


### Features

* recognize `useReducer` state ([516a0a2](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/516a0a2465e0621e9fa1997d4035b06f7e5ff1e3))
* recognize React 19 `use(Context)` as a context read ([992d060](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/992d060cdc9f3498fdeb518092527d059b032872))


### Bug Fixes

* name the changing value more precisely in rule messages ([b895af7](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/b895af71b46779d30eaf9aa5a6b99fdd9cf01622))
* **no-event-handler:** report each condition source once ([2fbe0db](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/2fbe0db8075d42aa1f8c0abe3f3791add522c25d))
* **no-event-handler:** report short-circuit guards ([9fb44a5](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/9fb44a5414bb4767bf99dacbb39c3c2ad48373ec))

## [1.3.4](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v1.3.3...v1.3.4) (2026-12-01)


### Bug Fixes

* name the deletion step in the remaining messages ([9923df6](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/9923df6f0c4a255685cd356f2730c3232f24f369))
* **no-adjust-state-on-prop-change:** recommend the previous-value guard instead of a bare render-time setter ([b837a9d](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/b837a9d89c4b1e43cdb5d2ecbc0cd561c3285a2f))
* **no-chain-state-updates:** name the source state and the place to update it ([1a5f687](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/1a5f687b934662abc5ba3dcf7bfdb49828a36047))
* **no-derived-state:** say to delete the useState call ([bfff703](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/bfff7031c047778e736a74fbd882b5e332f2c765))
* **no-initialize-state:** fix duplicate quotes and clarify suggested change ([621383d](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/621383d5497041516a4fca750834e4e51df7a60f))
* **no-reset-all-state-on-prop-change:** name the component in the key suggestion ([c87996a](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/c87996a6322e1a21249fe0d038bf46e0a78c0a0d))
* standardize code demarcation in rule messages with backticks ([afe3def](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/afe3def385aecd60e8752b70ffeaeed8a241258c))

## [1.3.3](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v1.3.2...v1.3.3) (2026-11-24)


### Bug Fixes

* resolve overlapping rules; always one rule report per setter per effect ([281ef11](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/281ef11d866a82da4357741f1b2d15598221323c))

## [1.3.2](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v1.3.1...v1.3.2) (2026-11-24)


### Bug Fixes

* **no-event-handler:** flag conditions in synchronously called helpers ([0c86244](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/0c8624451f25804fd311deb536c93a49efe90264))
* **no-reset-all-state-on-prop-change:** handle helper edge cases ([d2e6473](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/d2e647359d591ee1f90b1254f5d6c72f4ee22233))
* **typescript:** handle import-equals aliases (`import x = A.b`) ([b463cf3](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/b463cf3353d32701f194d84c520e6b653330b74e))

## [1.3.1](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v1.3.0...v1.3.1) (2026-11-22)


### Bug Fixes

* follow call arguments when tracing values ([d8060f4](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/d8060f494b8caa920c516ca902b94287aa76043d))
* treat immediately invoked functions as synchronous ([aa24a42](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/aa24a42f9047ba1f08e104d11d44e24c6fdbe4ac))

## [1.3.0](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v1.2.0...v1.3.0) (2026-11-21)


### Features

* **no-adjust-state-on-prop-change:** generalize to all external values ([cd45adc](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/cd45adc89a534cf12b836ef3cdb2ad096fdfda33))
* **no-derived-state:** broaden detection to effect dependencies of _any_ kind ([47ad2c5](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/47ad2c5607a55e73045ebea1043ddd998606de17))
* **no-pass-data-to-parent:** flag data from calls and globals ([5b51bfb](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/5b51bfb5d46fc360d90d37cb32f5890f79f5b6a2))


### Bug Fixes

* correct component and hook name detection edge-cases ([469d963](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/469d96346bb36e4db93c04a83530197b16612bbb))
* do not treat calls in `async` functions as synchronous ([afe2cee](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/afe2cee7e516940865ebd91cb838803861c41343))
* ignore unrelated call arguments when following call chains ([ee32e75](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/ee32e75d037d46eb64b617efe25735261a5f791a))
* reduce overlap between no-derived-state, no-chain-state-updates, and no-adjust-state-on-prop-change ([8244481](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/824448102d992d8ad7978bda4a627a2bfc10eae0))
* treat a local alias of a global as external ([b7f5130](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/b7f51304a9246f80b0115cc6aa3ad8168e3e6fd5))
* treat configured globals like unresolved globals ([e945b9a](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/e945b9a27533495242856c03761fb0b21e28fc61))

## [1.2.0](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v1.1.0...v1.2.0) (2026-11-08)


### Features

* see through TypeScript-only syntax ([4eeb4ad](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/4eeb4ad935e7a426cf2dafbef10d7cbf31f3133c))
* support popular third-party effect wrappers ([2b32a9e](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/2b32a9e005e4fef60b635b62b25c163b51e5a4fb))
* treat context values as props ([8c1c7ec](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/8c1c7ec7015e6ee5a4be28cb5c0f37dc92717619))


### Bug Fixes

* analyze `const Component = function() {}` components ([d26fee7](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/d26fee7d22569884afd07c4fb7e402e8f54ee865))
* analyze effects with omitted or variable deps ([3e7dc7e](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/3e7dc7e3cf8aa4fd25c7c71b13eb852cfbf60b9b))
* don't fall-through to entire enclosing body when `useEffect` fn arg is opaque ([a7039f3](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/a7039f363a069883ca0cd3b02489acc895746f22))
* follow member access on aliases ([0faca35](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/0faca35e082b0a334e62a3d24451a56c790ac5de))
* follow only stable, invoked aliases in call chains ([54c13f6](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/54c13f6d3ba794892ee042f1336a35ef2740030d))
* handle defaults in useState destructuring ([36bda5f](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/36bda5f59d555282c2ed88387c4af07a1824162e))
* ignore non-function effect callbacks ([e6fa03b](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/e6fa03ba1ac5573d0b4d3e00836207d127df1c3a))
* **no-initialize-state:** treat aliased setters in deps as setters ([997216e](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/997216e2d8e68df6460cb55f6f825445d3d0cb06))
* **no-pass-live-state-to-parent:** remove duplicated quotes from message ([96a22c5](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/96a22c58dce13443cc0aa746545a9004a7761b68))
* **no-reset-all-state-on-prop-change:** count useState calls instead of state reads ([23e5bea](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/23e5bea9d275f4e9095629ed240b2c92ae33accd))
* **no-reset-all-state-on-prop-change:** flag when the same setter is called twice ([80a0ec0](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/80a0ec0501be38d90df276cbb155bc32fc277b72))
* **no-reset-all-state-on-prop-change:** handle wrapper setters ([493d052](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/493d052fad67f8e60a2940cc8634193345854e13))
* report the written state for wrapper setters ([7bf9dc9](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/7bf9dc9bec0fd729c6e4848c75b5be167bd501e0))

## [1.1.0](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v1.0.3...v1.1.0) (2026-11-01)


### Features

* support renamed React hook imports ([a4e0f09](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/a4e0f09c8767ffced39d74ab75abc1fb261b6adb))


### Bug Fixes

* **config:** name the flat configs ([b30550d](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/b30550dabbeebdb023a7a25a603b0650daf643f9))
* **config:** stop adding files to the lint set ([fefa3d1](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/fefa3d1e8002438f05b1288224b54fa9f62dd2e6))
* **no-pass-data-to-parent:** remove duplicated quotes from message ([2b2b42a](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/2b2b42afd1ebbb2b390ebdade3b9251e39530f9c))

## [1.0.3](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v1.0.2...v1.0.3) (2026-10-30)


### Bug Fixes

* stop defining/recommending browser globals for consumers ([b3ed592](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/b3ed592ef14c7c039451d2a68069b39bf446264b))

## [1.0.2](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v1.0.1...v1.0.2) (2026-08-20)


### Miscellaneous Chores

* trigger release ([3bbeb2c](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/3bbeb2caadf93f326e6cef6da0a6e968c8e40180))

## [1.0.1](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v1.0.0...v1.0.1) (2026-06-15)


### Bug Fixes

* add `homepage` and `bugs.url` to package.json ([a5395f8](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/a5395f81966b075773babd322bd157af65fbf0d5))
* update `package.json#description` ([02d3f3f](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/02d3f3fd6a9bc4f5472562e8f5d1d7b87be01f81))

## [1.0.0](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v0.11.1...v1.0.0) (2026-05-31)

This semantic v1.0.0 release signifies my confidence in the plugin's stability and reliability after many iterations.

Thank you to everyone that contributed real-world issues along the way!

### Miscellaneous Chores

* trigger release ([394a44d](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/394a44d9b66895bad8bc384ed3726f3360798441))

## [0.11.1](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v0.11.0...v0.11.1) (2026-05-30)


### Features

* add more context to messages for clarity and actionability ([efad9aa](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/efad9aac787c4f906dd4c4445e15baeb77cf9e32))

## [0.11.0](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v0.10.4...v0.11.0) (2026-05-29)


### ⚠ BREAKING CHANGES

* **no-external-store-subscription:** new recommended rule

### Features

* **no-external-store-subscription:** new recommended rule ([83267dc](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/83267dcde6315a5a1509a8edf554086e2a75ee20))

## [0.10.4](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v0.10.3...v0.10.4) (2026-05-29)


### Features

* follow call chains involving aliases ([ddbbb5d](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/ddbbb5d7458ee57dddf054a4eb879ad38b9faf05))
* follow named functions passed to `useEffect`s ([d98285e](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/d98285e166d520aa02e9ac7b4c6982a8ea86cc60))

## [0.10.3](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v0.10.2...v0.10.3) (2026-05-28)


### Features

* **no-derived-state:** remove `avoidSingleSetter` case ([06a1874](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/06a187427904fac4893ce12563fb0e7841d18dbf))


### Bug Fixes

* ignore arguments to upstream calls when searching for state/props ([b457d15](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/b457d153cd733c35fca14665bb23928302a753d4))

## [0.10.2](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v0.10.1...v0.10.2) (2026-05-24)


### Bug Fixes

* **no-event-handler:** flag at usage instead of declaration ([bffa6ab](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/bffa6ab27236c59e38fba9235c8d7e165a00e899))

## [0.10.1](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v0.10.0...v0.10.1) (2026-05-06)


### Features

* more idiomatic recommendation for passing to parent inside custom hooks ([b0dacf4](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/b0dacf4bacbe746c635f6f4efd3134b2a76173f0))
* **no-event-handler:** flag props ([d246668](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/d246668dc8f4f1c34bd9cc134d539992b38e8cb5))


### Bug Fixes

* **no-initialize-state:** analyze effects that only have setter in deps ([1a7174f](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/1a7174fc1296165fecaa8ef518d7b5b5faaecd8e))
* when deps is missing, still run rules that don't rely on them ([cefdfcd](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/cefdfcdbd1c199be0747997b0de3a4ed9476e657))

## [0.10.0](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v0.9.3...v0.10.0) (2026-05-02)


### ⚠ BREAKING CHANGES

* **no-empty-effect:** remove rule ([#67](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/issues/67))

### Features

* **no-empty-effect:** remove rule ([#67](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/issues/67)) ([1fbc74a](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/1fbc74a2833a84fee2f388fb37102d346e520d52))

## [0.9.3](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v0.9.2...v0.9.3) (2026-04-08)

### Refactors

* **build**: use tsdown, add publish validation ([cc2101a](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/cc2101a28ae83d4e11c421bbfaee11ffaa26bcb8))

### Miscellaneous Chores

* manual release ([f01d76d](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/f01d76d7e58460106c431f7d4357065688396709))

## [0.9.2](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v0.9.1...v0.9.2) (2026-03-03)


### Bug Fixes

* dont consider calls to be prop callbacks when they merely receive a prop arg ([3feb48f](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/3feb48f09e21548ff14de1185418794e2b63392e))

## [0.9.1](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v0.9.0...v0.9.1) (2026-02-15)


### Bug Fixes

* **types:** type the recommended strict configs ([e65513d](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/e65513df307ab26525f30fb026ceaa5870f6af32))

## [0.9.0](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v0.8.5...v0.9.0) (2026-02-14)


### ⚠ BREAKING CHANGES

* **no-pass-ref-to-parent:** remove rule

### Features

* **no-pass-ref-to-parent:** remove rule ([8428e47](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/commit/8428e477d5d54a24c231f5581c92ee4332a88288))
