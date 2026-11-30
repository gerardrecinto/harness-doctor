# Changelog

## Unreleased (planned v0.2.0)

- `--write-baseline FILE` and `--baseline FILE` for `check`: save the findings a repo has today and fail only on new ones, so a team can turn the linter on in CI without fixing every old pipeline first. Entries match on rule, file and message, so line shifts do not matter, and paths are compared relative to the working directory, so `.harness`, `./.harness` and an absolute path agree. The GitHub Action takes the same thing as a `baseline` input.

- Return exit 2 for malformed YAML found during directory scans, including `--fail-on never`. A parse failure no longer produces a passing lint gate.

- Rules for AI model delivery in GitHub Actions (AI001 to AI004): model weights pulled without a pinned revision, an image pushed with no vulnerability scan or SBOM, and a deploy with no rollout wait or rollback. New `examples/bad/ai-release.yml` and a matching clean file, and an AI sample in the browser demo.

- Pin executable CI actions to commit SHAs and test that failed or corrupted gitleaks downloads stop before extraction or execution.

- The README and browser site quick starts use `python3`, clone runnable examples, and explain the deliberate failure. CI verifies the same instructions in a fresh environment on macOS and Linux.

- Rules for GitHub Actions workflows (GA001 to GA009): unpinned third-party actions, a missing or `write-all` token scope, script injection from event data, `pull_request_target` checking out the PR head, secrets written into scripts, self-hosted runners on pull requests, missing job timeouts and `curl | sh`.
- Rules for Jenkins declarative pipelines (JK001 to JK007): literal credentials, `agent any`, no timeout, Groovy injection in double-quoted `sh` steps, unpinned images, a production deploy with no `input` approval and `curl | sh`.
- `check` picks the rule set from the file: Harness YAML, an Actions workflow, or a `Jenkinsfile*`. `rules` shows each rule's kind, `schema` skips files that are not Harness YAML, and suppression comments accept `//` as well as `#`.
- A second pre-commit hook, `harness-doctor-workflows`, for workflows and Jenkinsfiles.
- This repo's own workflows now pass `harness-doctor check .github/workflows --fail-on warning`: the OPA action is pinned to a commit and the gitleaks download is checksum-verified. CI enforces it.
- Dependabot auto-merge now covers patch and minor updates only.
- The browser demo loads Pyodide with a Subresource Integrity hash.

- Load the browser demo Python runtime only after Run checks or sample selection. Keep the sample and install help available before activation, with real-engine browser regression checks.

## v0.1.1

- The Action now prints GitHub annotations, so findings appear on the pull request. It printed plain text before.
- A YAML parse error no longer leaves a broken SARIF file that fails the upload step a second time.
- A failed SARIF upload (fork pull requests, repos without code scanning) no longer fails the job.
- The schema step still runs when lint fails.
- CI runs the Action on this repo's own pipelines.
- `.coverage` is no longer tracked.

## v0.1.0

- Nine lint rules (HD001 to HD009) for Harness pipelines, templates and triggers, with text, JSON, SARIF and GitHub annotation output.
- `schema` validates files against Harness's published JSON schema and points at the offending line.
- A GitHub Action, a pre-commit hook, and a Harness Governance OPA policy with tests.
- `.harness/` holds the pipelines, template and triggers that build this repo, and harness-doctor lints them on every run.
- CodeQL, gitleaks, pip-audit and weekly Dependabot run on every change. Releases carry signed build provenance and a checksum file.
