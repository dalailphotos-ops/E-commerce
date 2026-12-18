# Workspace Rules

## Git Workflow — Push Completed Changes to `main`

Whenever changes are completed and verified, commit and push them to the `main` branch before finishing the response.

### Required Commands on Completion

```powershell
# 1. Run tests to verify changes
npm test

# 2. Check git status and branch (do not commit ignored secrets/.env files)
git status -s
git branch --show-current

# 3. Stage, commit, and push to origin/main
git add -A
git commit -m "<type>(<scope>): <concise summary>"
git push origin main
```

- If currently on a branch other than `main`, switch to or merge into `main` (or run `git push origin HEAD:main` when appropriate) so `origin/main` receives the completed changes.
- Never force-push (`git push --force`) to `main`; if `origin/main` has diverged or push authentication fails, report the issue to the user.
