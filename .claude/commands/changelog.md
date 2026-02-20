Generate a changelog entry for this project and write it to CHANGELOG.md.

## Steps

1. **Determine version** — Use the argument if provided (e.g. `/changelog 1.0.0`). Otherwise ask the user for the version before proceeding.

2. **Gather commits** since the last tag:
   ```bash
   git describe --tags --abbrev=0 2>/dev/null   # find last tag
   git log <last-tag>..HEAD --oneline --no-merges  # commits since tag
   # If no tags exist:
   git log --oneline --no-merges
   ```

3. **Classify each commit** into Keep a Changelog sections:

   | Section    | Prefixes / keywords                          |
   |------------|----------------------------------------------|
   | Added      | feat, feature, add                           |
   | Changed    | refactor, perf, update, improve              |
   | Deprecated | deprecate                                    |
   | Removed    | remove, drop, delete                         |
   | Fixed      | fix, bug, resolve, patch                     |
   | Security   | security, cve, vulnerability                 |
   | Chore      | chore, ci, docs, test, build                 |

   - Strip the prefix/scope: `feat(auth): add login` → `Add login`
   - Capitalise first letter, no trailing period
   - Skip merge commits

4. **Format the entry** (newest first):
   ```markdown
   ## [VERSION] - YYYY-MM-DD

   ### Added
   - …

   ### Fixed
   - …
   ```
   Only include sections that have commits.

5. **Write to CHANGELOG.md** in the project root:
   - If the file does not exist, create it with this header first:
     ```markdown
     # Changelog

     All notable changes to this project will be documented in this file.
     The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

     ```
   - Insert the new version block **after the header**, before any existing entries (newest first).
   - Append a comparison link at the bottom using the GitHub remote URL from `git remote get-url origin`. Skip if no remote.

6. **Show** the generated entry to the user and confirm the file was written.
