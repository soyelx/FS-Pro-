## Summary of Changes

Briefly describe what this pull request changes and why.

## Related Issue

Closes #

## Verification Checklist

Please confirm you have run the local verification suite before requesting a review:

- [ ] `ruff check . && ruff format --check .` passes with zero warnings
- [ ] `python -m tools.validate` confirms all 47 font files are valid
- [ ] `python -m tools.manifest --check` confirms `fonts/manifest.json` is up to date
- [ ] `pytest` passes all Python unit and integrity tests
- [ ] `npm run lint && npm test && npm run build` passes for the web studio
- [ ] Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/)
