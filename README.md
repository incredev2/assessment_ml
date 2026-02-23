# Voice AI Doctor — Patient Interview Platform

Prototype of a healthcare platform where an AI voice agent conducts structured patient interviews. The conversation is transcribed and stored for clinician review.

## Stack

- **Client:** React 18, TypeScript, Vite, TailwindCSS
- **Server:** Node.js, Express, TypeScript

## Prerequisites

- Node.js 18+
- npm (or yarn/pnpm)

## Setup

1. Clone the repo and go to the project root:
   ```bash
   cd d:\work\assessment
   ```

2. Install root dependency (for running client + server together):
   ```bash
   npm install
   ```

3. Install client and server dependencies:
   ```bash
   npm install --prefix client
   npm install --prefix server
   ```

## Environment variables

- **Server**
  - `PORT` — optional; default `3000`
- No other env vars required for the prototype.

## Build and run

**Development (client + server):**
```bash
npm run dev
```
- Client: http://localhost:5173  
- API: http://localhost:3000  
- Vite proxies `/api` to the server.

**Client only:**
```bash
npm run dev:client
```
Requires the server running for API calls.

**Server only:**
```bash
npm run dev:server
```

**Production build and run:**
```bash
npm run build
npm run start
```
Serves the API only; serve the built client from `client/dist` with any static host (e.g. nginx, or the same server with static middleware).

## Project layout

- `client/` — React app (interview UI, bonus timeline/Gantt)
- `server/` — Express API (sessions, queue, transcript stitching)
- `DECISIONS.md` — Design and trade-off notes
- `DESIGN.md` — System design (scaling, PHI, monitoring)
- `RESPONSES.md` — Part 4 written answers (crisis, anonymized data)

## Main flows

1. **Interview:** Open `/`, click “Start interview”. Use “I’m speaking” to simulate turns and “Simulate drop” then “Reconnect” to test resume.
2. **Timeline (bonus):** Open `/timeline` for the Gantt-style patient history from the sample CSV.
