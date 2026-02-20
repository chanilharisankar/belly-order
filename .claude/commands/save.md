Export the current conversation to the project's `.claude/conversations/` directory.

## Steps

1. Generate a filename using the current date and a short summary of the session topic:
   - Format: `YYYY-MM-DD-<short-topic>.md` (e.g. `2026-02-20-setup-project-config.md`)
   - If an argument is provided (e.g. `/save api-design`), use that as the topic
   - Otherwise, infer a 2-4 word topic from the conversation

2. Write a markdown file to `.claude/conversations/<filename>` containing:
   - A `# Session: <topic>` heading
   - `**Date:** YYYY-MM-DD`
   - `**Model:** <model used>`
   - A `---` separator
   - Then list every user prompt and a brief summary of what was done in response, in chronological order:
     ```
     ### Prompt 1
     > <user's prompt>
     **Actions:** <brief summary of what was done>
     **Files changed:** <list of files created/modified, if any>
     ```

3. Confirm the file was saved and show the path.
