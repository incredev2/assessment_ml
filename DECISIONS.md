# Key decisions, trade-offs, and future improvements

## Architecture

- **Monorepo (client + server)**  
  Single repo with `client/` (Vite + React + TS + Tailwind) and `server/` (Node + Express + TS). Keeps the prototype simple and runnable with one clone and one set of commands. With more time: separate deployables, API versioning, OpenAPI spec.

- **In-memory state**  
  Sessions, queue, and transcripts live in process memory. No DB or Redis. Chosen for zero setup and fast iteration. Production would use a database (e.g. Postgres) for sessions/segments and Redis (or similar) for rate-limit and queue state so they survive restarts and scale across instances.

## Part 1 – Frontend (interview experience)

- **Lifecycle and agent state**  
  Lifecycle (preparing → in-progress → interrupted → resuming → completed) is shown in a compact top banner. Agent state (speaking / listening / thinking) is shown with small indicators and short labels so the patient always knows what the system is doing without a clinical feel.

- **Uncomfortable silence**  
  When the agent is “thinking”, a reassurance block is shown: “I’m here. Taking a moment to reflect on what you shared.” and “You’re not alone.” This avoids dead silence after heavy disclosures. With more time: optional subtle audio (e.g. very low ambient tone) or optional short pre-recorded “I’m still with you” clip.

- **Mobile-first**  
  Layout and touch targets are tuned for phone; typography and contrast chosen for low light (e.g. 11pm). Single column, large primary actions, minimal chrome. Safe-area insets used for notched devices.

- **Mock agent**  
  The “AI” is fully mocked in the frontend (prompts, timing). No real voice or STT/TTS. We’re not evaluating the AI integration, so this keeps the scope on UX and backend behavior.

## Part 2 – Backend

- **Session recovery**  
  Sessions are keyed by `sessionId`. State includes `lifecycle`, `segments`, and `lastActivityAt`. A dropped session is represented by `lifecycle: 'interrupted'`. **Resume rules** (enforced in `session/resumeRules.ts` and PATCH):  
  - **Can resume:** `lifecycle` is `interrupted`, `resuming`, `in-progress`, or `preparing`, and `lastActivityAt` is within the last 24 hours.  
  - **Should not resume:** `lifecycle === 'completed'` (interview is done); or `lastActivityAt` older than 24 hours (resume window expired).  
  API: `GET /api/sessions/:id/can-resume` returns `{ canResume, reason }`. PATCH to `in-progress`/`resuming` returns 400 with `resume_not_allowed` when the session cannot be resumed.

- **Transcript stitching**  
  `stitchTranscript(sessionId, segments)` orders segments by `startedAt`, deduplicates utterances by a simple (timestamp + speaker + text prefix) key to handle overlap, and inserts a single gap marker between segments: “[Session was briefly interrupted. You reconnected.]”. The stitched result is returned as ordered segments plus a linear list of utterances (with optional `gapBefore`). Production might add segment-level checksums or sequence numbers for stronger consistency.

- **Rate limiting with dignity**  
  Provider cap (50 concurrent) is enforced at session start: if at capacity, the server still creates a session but returns 503 with `session` and `sessionId` and suggests waiting. The client can call “join wait”; the server maintains a queue and, when a slot frees, notifies (in the prototype, the client would poll or use long-poll; production would use WebSockets or Server-Sent Events). Messaging is honest (“All interview slots are in use”, “You’re #N in line”, “Keep this page open”) instead of a generic error.

## Part 3 – System design (summary)

- **Scaling 500 → 50k monthly with 50 concurrent**  
  Use a queue: all requests that exceed 50 active sessions wait. Process the queue when a session ends. With 50 concurrent and ~30 min/session, throughput is on the order of 100 sessions/hour; 50k/month is ~70/hour peak, so you need either more provider capacity (multiple providers or higher concurrency) or longer acceptable wait times. The design doc expands with a simple diagram and options (multi-provider, tiered wait, overflow to “schedule later”).

- **PHI**  
  Transcripts and session state are PHI. The design doc maps where data lives (browser, app server, AI provider, storage) and states encryption in transit (TLS), at rest, access control, and minimal retention. No PHI in logs.

- **Monitoring and alerts**  
  Monitor: session start/end rates, error rates, queue depth, provider latency, and “session never completed” (started but no completion within a threshold). Alert on error spike, queue above N, or silent failures (e.g. no successful completions in a time window at 3am).

## Part 4 – Written responses (in REPONSES.md)

- Crisis (“I don’t want to be alive anymore”): what the system should and should not do.  
- Anonymized transcripts for model improvement: conditions and considerations.  

(See `RESPONSES.md` for the short written answers.)

## What we’d do differently with more time

- **Persistence**  
  DB for sessions and segments; Redis for queue and rate-limit; optional blob store for raw audio/transcripts.

- **Real voice pipeline**  
  Integrate STT, LLM, TTS; streaming; backchannel (“mm-hmm”) during thinking; crisis detection and escalation (e.g. prompt for crisis line + log for review).

- **Resume UX**  
  Detect disconnect (e.g. heartbeat), auto-reconnect when back online, restore transcript and replay last agent line so the patient doesn’t repeat.

- **Queue UX**  
  WebSocket or SSE for “you’re next” instead of polling; estimated wait that updates.

- **Security and compliance**  
  Auth (patient and clinician), audit logs, BAA with provider, consent flows, and formal PHI handling.

- **Testing**  
  Unit tests for stitch logic and rate-limit, integration tests for session lifecycle, E2E for interview and resume flows.
