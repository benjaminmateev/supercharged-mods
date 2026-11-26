# learn

Two skills that turn things you watch and read into notes you can use.

- `youtube`: give it a link. You get a clean transcript, an analysis and a digest note. Uses the [transcribe-mcp](https://github.com/benjaminmateev/transcribe-mcp) `youtube_transcript` tool when installed (captions first, local fallback). Without it, it falls back to `yt-dlp` and any local transcriber.
- `digest`: turns raw notes, transcripts and articles into one knowledge note per topic, in three layers: Learn, Apply, Teach. Existing notes are updated, not duplicated.

Notes go to a folder you choose, by default the current directory. Put one line about what you work on in `learn-context.md` in that folder (for example "I run a small design studio and teach workshops"). Relevance scores and the Apply layer use it.

Triggers: a YouTube link, "analyze this video", "digest", "what do I know about X".
