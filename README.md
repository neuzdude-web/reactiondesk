# ReactionDesk

[Live website](https://reactiondesk-funny-feed-627.chandrasheka-2530.chatgpt.site) · [GitHub source code](https://github.com/neuzdude-web/reactiondesk)

The private website requires ChatGPT sign-in.

ReactionDesk is a browser-based queue for discovering recent comedy clips. Generate 10 selects unseen clips and searches more topics as needed. Short batches are possible. Previous batch and Newer batch let you revisit clips without generating another set.

## Quick start

Use Node.js 20 or newer. No package installation is required. On Windows you can double-click `Start ReactionDesk.cmd` after extracting the project. Keep the console open while browsing. On other platforms use the commands below.

The portable build contains the standalone worker. Private hosting identifiers and credentials are excluded.

Run `npm run dev` and open http://127.0.0.1:47831/ on the same PC. Windows uses the built-in curl client. Run `npm test` for filter and parser checks, then `npm run build` and `npm run validate` for the standalone site.

Generate 10 scans public comedy Shorts from the handles in index.js and Dailymotion. You can supply YOUTUBE_API_KEY in the server environment for optional YouTube Data API search. Exact reported views of 100,000 or higher and an upload in the last 24 hours are required. US and English cues influence rank but cannot establish audience location. Likes are reported separately when present. The indexed links in Sources never count toward the ten.

Public page markup and counts can change. Network availability and embed restrictions may reduce the number of results. The initial public metadata cache expires per clip after 24 hours from upload. Browser storage keeps the latest matching candidates, saves, skip history and feedback. Browser-local editing requires a rights-cleared file and Chrome with MediaRecorder. Source players stay embedded. Export list saves public metadata and links. No social logins, post scheduling or uploads.
