# Contributing to @lavvordev/image-shrink

## Code of Conduct

By participating, you agree to maintain a respectful and constructive environment.

## Reporting Issues

Before creating a bug report:

1. Check existing issues to avoid duplicates.
2. Update to the latest version.
3. Provide a minimal reproduction – include input image, options, and expected vs actual output.

## Feature Requests

Open a GitHub issue with the label `enhancement`. Describe the use case and API design.

## Development Setup

```bash
git clone https://github.com/lavvordev/image-shrink.git
cd image-shrink
npm install
npm run build
npm test
Pull Request Process
Fork the repository and create a branch from develop.

Write tests for any new functionality.

Ensure all tests pass and coverage does not decrease.

Run npm run lint and npm run format.

Update README.md if API changes.

Open a pull request against the develop branch.

Commit Convention
Use Conventional Commits:

feat: new feature

fix: bug fix

docs: documentation only

test: adding missing tests

chore: maintenance tasks

Example: feat: add AVIF format support

Release Process
Maintainers handle releases. The CHANGELOG.md is updated automatically via standard-version.

Questions
Open a discussion on GitHub.