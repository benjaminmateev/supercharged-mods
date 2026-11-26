---
name: youtube
description: Turn a YouTube video into three notes, a clean transcript, an analysis and a digest. Use when the user shares a youtube.com or youtu.be link, or says "analyze this video" or "transcribe this".
allowed-tools: Bash, Read, Write, Edit, Glob, Grep
---

# YouTube

Given a link, write three notes: transcript, analysis, digest.

## Setup

- **Notes folder:** where the user says, otherwise the current directory. Use `transcripts/`, `analyses/` and the digest folder inside it.
- **Your context:** read the first line of `learn-context.md` in the notes folder (what the user works on). If missing, ask once and save it. It drives the relevance score.

## 1. Get the transcript

1. If the `youtube_transcript` tool (transcribe-mcp) is available, call it with the URL. It returns details, chapters and text from captions, or a local transcription when there are none.
2. Otherwise try captions: `yt-dlp --skip-download --write-auto-subs --sub-langs "en.*,de.*" -o "/tmp/yt-inbox/%(id)s" URL`.
3. No captions: download audio (`yt-dlp -x --audio-format mp3 -o "/tmp/yt-inbox/%(id)s.%(ext)s" URL`) and run any local transcriber you have (parakeet-mlx, whisper). Delete the audio afterwards. If nothing is installed, say so and stop.

Note the text source (captions or local) in the transcript note.

## 2. Transcript note

`transcripts/YYYY-MM-DD-slug.md`. Frontmatter: title, source_url, channel, speaker, duration, language, text source. Then Short Summary (3-5 sentences), Key Insights (5-7 bullets), Chapters with timestamps, and the transcript.

Clean the transcript: drop filler words, fix punctuation, break into paragraphs by topic. Stay faithful to what was said, no paraphrasing. Keep the source language and its diacritics.

## 3. Analysis note

`analyses/YYYY-MM-DD-slug.md`, linking to the transcript. Only what is in the transcript. Sections:

- **Summary:** one paragraph, the core thesis and the single most important takeaway.
- **Core theses:** the 10 main claims, each with a bold label.
- **Data points:** table of every number, date and amount with its context.
- **Stories and analogies:** each one, briefly.
- **Subtext:** what the speaker implies but doesn't say, and what is missing.
- **Mental models:** named frameworks the speaker uses, and patterns they use without naming. For each: a descriptive name (no author name), the mechanism in 2-3 sentences, an if-then rule. Propose at most 3. Don't create separate files for them.
- **Relevance:** score 1-10 against your context, with one sentence why. Boost what matches what the user works on, lower entertainment and hype.

## 4. Digest note

Follow the `digest` skill's note format on this video's topic: Learn, Apply, Teach. Pick a topic folder in the notes folder (create it if needed). If a note on the topic exists, update it and add this video as a source. Use a plain topic title, not the video title.

## Rules

- Always all three notes.
- Link the notes to each other.
- Report the three file paths and the relevance score at the end.
