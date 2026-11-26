# chief-of-staff

For anyone who keeps notes in a markdown folder (Obsidian or similar) and works with Claude in it. Start Claude Code in the notes folder.

- Logs every note Claude creates or changes with Write or Edit as one line in `LOG.md`, once per file and day, at the end of the turn. If Claude already wrote its own entry for a file today, the mod adds none.
- Refuses to create a new `.md` note without `provenance:` (`human`, `claude`, `mixed` or `external`) in its frontmatter, so you can always tell who wrote what.
- `/cockpit` shows your standing reminders and the notes changed in this session.
- Optional: a band above the prompt with the reminders.

Log line: `| 2026-10-07 20:00 | created | Projects/Note.md | auto (chief-of-staff mod): <your prompt> |`

Changes made through Bash (moves, deletes) are not seen. Dotfolders (`.obsidian`, `.claude`), the log and the reminders file are ignored.

## Config

Set in `/config` or `pluginConfigs` in settings. Paths are relative to the session's working directory.

| Option | Default | |
| --- | --- | --- |
| `logFile` | `LOG.md` | Where log lines are appended. |
| `remindersFile` | `REMINDERS.md` | Every `- ` line is one reminder. Edit it like any note. |
| `band` | `false` | Show the reminders above the prompt. |
| `requireProvenance` | `true` | Enforce the frontmatter rule. |

## Band and context-band

Only one mod may draw the band above the prompt. The band here is off by default, so the mod sits beside `context-band` without conflict. Turn it on only if you do not use another band mod; `/cockpit` shows the same reminders either way.

## Writes

Appends to `logFile`. Reads `remindersFile`. Creates and changes nothing else.
