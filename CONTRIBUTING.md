# Contributing

Thanks for helping improve the plugin. The most valuable contribution is a report from real code. Pull requests are welcome too.

## Ways to help

### Report a false positive or false negative

Open an issue with the [bug report form](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/issues/new?template=bug_report.yml). Include:

- The smallest code snippet that shows the behavior
- The rule name
- What you expected and what you got
- The plugin version and the linter version

Crashes and missed patterns are as useful as wrong reports. A real snippet from your app beats a description. Remove secrets and proprietary code first.

### Share a real-world codebase signal

Run the recommended config on a real app. Report the noise it produces and the effects it misses. Partial or redacted snippets are fine.

### Suggest a new detection

Open an issue with the [feature request form](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/issues/new?template=feature_request.yml) before a large pull request. Describe the pattern, show the effect code, and name the closest existing rule. The plugin's design decisions stay with the maintainer.

### Send a pull request

Bug fixes and small improvements are welcome. If you use an AI assistant, reproduce the issue yourself before you post it.

Run the checks before you open a pull request:

```bash
yarn typecheck
yarn lint
yarn format:check
yarn build
yarn test
```

Include a test with each behavior change. Read [AGENTS.md](./AGENTS.md) for test placement and conventions. Follow its [commit message policy](./AGENTS.md#commit-messages); release-please releases a new version from the commit type. Do not add runtime dependencies.

Contributions are released under the [MIT license](./LICENSE).

## Code of conduct

Be kind. Read [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) for the full expectations and the reporting contact.
