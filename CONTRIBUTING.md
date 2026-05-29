# Contributing to @lavvordev/image-shrink

Thank you for your interest. This document outlines the process for reporting issues, suggesting features, and submitting code changes.

## Code of Conduct

By participating, you agree to maintain a respectful and constructive environment.

## Reporting Issues

Before creating a bug report:

1. Check existing issues to avoid duplicates.
2. Update to the latest version (`npm install @lavvordev/image-shrink@latest`).
3. Provide a minimal reproduction – include input image, options used, and expected vs actual output.
4. For CLI issues, include the exact command and output.

## Feature Requests

Open a GitHub issue with the label `enhancement`. Describe the use case and API design.

## Development Setup

```bash
git clone https://github.com/Lavvordev/image-shrink.git
cd image-shrink
npm install
npm run build
npm test
Running Examples
bash
# Generate a test image
node examples/create-test-image.js

# Run responsive sizes example
npm run example:responsive

# Test CLI locally
npm run dev -- test-image.jpg -o output.webp
Pull Request Process
Fork the repository and create a branch from develop.

Write tests for any new functionality.

Ensure all tests pass and coverage does not decrease.

Run npm run lint and npm run format.

Update README.md if API changes.

Update CHANGELOG.md with your changes.

Open a pull request against the develop branch.

Commit Convention
Use Conventional Commits:

feat: new feature

fix: bug fix

docs: documentation only

test: adding missing tests

chore: maintenance tasks

cli: CLI-specific changes

Example: feat: add batch processing mode to CLI

Testing Guidelines
Unit tests go in test/unit/

Integration tests go in test/integration/

Manual/slow tests go in test/manual/

CLI tests use child processes and real file I/O

Responsive tests generate temporary images

Release Process
Maintainers handle releases. Version bumps follow semver:

Patch: bug fixes (1.0.x)

Minor: new features (1.x.0)

Major: breaking changes (x.0.0)

Questions
Open a discussion on GitHub.