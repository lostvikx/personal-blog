---
title: "Collaboration in Software Projects"
author: "Vikram S. Negi"
date: 2026-04-16
description: "A guide on how to collaborate with team members when developing code."
tags: ["dev", "guide"]
---

Working on a shared codebase with other devs can get unruly fast. A few git habits go a long way toward keeping `main` stable and making the repository easier to work in.

This guide assumes you know the basics of `git`. I use GitHub terms like pull requests and issues, but the same ideas apply to most hosting platforms.

## A New Branch

Never work directly on `main`. Create a branch for each feature, fix, or refactor, and keep it focused on one change.

```bash
git checkout main
git pull origin main
git checkout -b feature/add-login
```

This keeps unfinished work out of production and makes each change easier to isolate and review.

## Small Pull Requests

Always push your branch and then open a pull request (PR) instead of merging locally. A PR gives the team a place to review code and record whats changed and why.

A good PR is usually a small change around 100 to 1000 lines. Larger PRs are allowed if a feature is complicated are requires a lot of code changes. 

## Keep Repo Tidy

Commit messages should make the change obvious at a glance:

```bash
git commit -m "Add pagination to blog posts"
git commit -m "Fix login redirect after signup"
```

Keep the summary under about 50 characters and use the body to explain why. Branch names should be clear too: `feature/user-authentication`, `bug/login-redirect`, `docs/update-readme`, or `refactor/api-cleanup`.

Use `.gitignore` to keep generated files and secrets out of the repository:

```
node_modules/
__pycache__/
.env
*.log
```

## Sync Regularly

Pull in the latest `main` often so conflicts stay small:

```bash
git fetch origin
git merge origin/main
```

You can rebase instead if you prefer a linear history. Either way, do it before opening a PR.

## Review Code Carefully

Code review is more than approving a diff. Check the logic, look for edge cases, verify tests, and ask questions when something is unclear. A good review improves the code and shares knowledge across the team.

## Track Work

Use issues for bugs, feature requests, and tasks. Link commits to issues so the context is easy to find later:

```
Fix login redirect (#42)
```

Repository owners can protect `main` by requiring PR reviews and disallowing direct pushes. This keeps accidental breaking changes from landing without review.

## Simple Loop

The loop is simple:

1. Create an issue
2. Branch from `main`
3. Make the change
4. Commit and push
5. Open a PR
6. Review and merge

> If I had to pick one rule, it would be this: never push directly to `main`, always use a pull request.
