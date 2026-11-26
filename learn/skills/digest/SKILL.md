---
name: digest
description: Synthesize raw notes, transcripts and articles into one knowledge note per topic with three layers, Learn, Apply, Teach. Use when the user says "digest", "what do I know about X", "synthesize" or "connect the dots", or has several notes on one topic.
allowed-tools: Read, Write, Edit, Glob, Grep
---

# Digest

Turn scattered inputs into one note per topic. You only understand something when you can teach it, so every note has three layers.

## Setup

- **Notes folder:** where the user says, otherwise the current directory. Inputs: any notes, transcripts or articles there, or the files the user names. Output: `<topic>/<Topic Name>.md`.
- **Your context:** the first line of `learn-context.md` (what the user works on). Layer 2 is written against it. If missing, ask once and save it.

## Modes

- **Full:** "digest": process notes not yet marked `digested: true`, 10 per run at most.
- **Topic:** "what do I know about X": search everything on X, write one focused note.
- **Patterns:** "connect the dots": read existing digest notes, flag recurring ideas and contradictions in a short synthesis note.

## Steps

1. Read the inputs. Group them by topic.
2. For each topic, check whether a note exists. If yes, update it: merge the new sources, strengthen the teach layer. If no, create it.
3. Write the note (below).
4. Mark each processed input with `digested: true` in its frontmatter. Never delete or move inputs.
5. Report: notes created or updated, the 2-3 most transferable ideas, patterns spotted, actions, what was skipped.

## Note format

```markdown
---
type: knowledge
topic: <Topic Name>
sources: <number>
last_updated: YYYY-MM-DD
status: seed | growing | mature
tags: []
---

# <Topic Name>

## The Gist
2-4 sentences: what this is and why it matters to you.

## Layer 1: Learn
What it actually means, organised by insight, not by source. Bullets under sub-headers. Flag contradictions between sources.

## Layer 2: Apply
Where this lands in your work, concretely, not "one could use this to". Then:
**Highest-leverage use now:** one thing.
**Actions:** - [ ] next step

## Layer 3: Teach
Write it for a smart person who hasn't met the idea. Not a summary.
**One-liner:** the idea in one repeatable sentence.
**Explanation:** 3-6 plain sentences, built from scratch.
**Example:** one concrete case, ideally from the sources.
**Hook:** a phrase or image that makes it stick.

## Open Questions
What is unclear, what to learn next.

## Sources
- links to the inputs
```

## Status

`seed`: 1-2 sources. `growing`: 3-4. `mature`: 5+, with a strong teach layer.

## Rules

- All three layers, every time. No example, no teach layer.
- Be opinionated: say what you think it means for the user, not balanced neutrality.
- Update over create.
- When the same idea shows up independently in several sources, flag it as a pattern.
- If a note's topic fits no existing folder, create one.
