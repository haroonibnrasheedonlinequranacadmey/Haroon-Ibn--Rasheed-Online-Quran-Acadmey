# 24/7 Autonomous AI Developer

This repository includes a daily, quota-aware AI maintenance workflow.

## What it does
- Runs daily at 02:17 Pakistan Standard Time (21:17 UTC), and can also be started manually.
- Uses the Gemini API free tier when available; Google controls model eligibility and quotas.
- Reviews a limited set of existing JavaScript files and may propose up to three low-risk replacements.
- Runs `node --check` on every changed file.
- Opens a **draft pull request**. It never merges, deploys, or writes to Supabase.
- If the Gemini key is missing or quota is exhausted, it makes no source changes.

## One-time setup required
1. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/app/apikey). Choose a project that remains on the Free tier; do not enable billing if you want to stay free.
2. In this GitHub repository, open **Settings → Secrets and variables → Actions → New repository secret**.
3. Name the secret exactly `GEMINI_API_KEY` and paste the key as its value.
4. Merge this pull request into `main`. Scheduled workflows only run from the repository's default branch.
5. Open **Actions → 24/7 Autonomous AI Developer → Run workflow** for the first test.

## Safety boundaries
The agent is deliberately limited to existing JavaScript files under `js/`, `teacher/`, `student/`, `academy-owner/`, and `platform-admin/`. It skips files whose names indicate authentication, login, configuration, secrets, payments, billing, or Supabase. It does not edit SQL, migrations, database policies, secrets, HTML, or workflow files.

Review each draft pull request and test the live application before merging. The free API tier has account-specific request/token limits and may be unavailable; this is not guaranteed unlimited AI compute. Public repository Actions standard runners are free under GitHub's current policy.
