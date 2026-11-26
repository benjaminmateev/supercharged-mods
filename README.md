# Supercharged mods

Claude Code plugins we hand to clients and workshop participants: mods that run inside a session (2.1.287 or newer) and can watch, change or block what the agent does and draw their own UI, plus skills.

## Install

```bash
claude plugin marketplace add benjaminmateev/supercharged-mods
claude plugin install context-band@supercharged --scope user
claude plugin install anti-ki-text@supercharged --scope user
```

Then run `/reload-plugins` in an open session, or start a new one.

A mod runs with the same access Claude Code has. Read the source before installing; each mod here is one file under `<mod>/hooks/`.

## Plugins

| Plugin | What it does | Status |
| --- | --- | --- |
| `context-band` | Band above the prompt: context window fill, 5-hour and weekly rate limits, a hint to start a fresh session from 75%. | ready |
| `anti-ki-text` | Two skills for German text that doesn't read like a language model wrote it: short rules for posts and mails, a full version for long texts. | ready |

## Working on a mod

```bash
claude plugin validate ./context-band
claude plugin test ./context-band
claude --plugin-dir ./context-band   # try it in one session, hot-reloads on save
```

Only one mod draws the band above the prompt. A client-specific mod that draws its own band replaces `context-band` rather than sitting beside it.

MIT licence, see LICENSE.
