# System design (short)

## 1. Scaling 500 → 50,000 monthly sessions (50 concurrent provider limit)

```
                    ┌─────────────────┐
   Patients         │   App / API     │         ┌──────────────────┐
   ────────►        │   + Queue       │ ──────► │ Voice AI provider │
                    │   (50 slots)    │  50     │ (50 concurrent)   │
                    └────────┬────────┘         └──────────────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │ Session store   │
                    │ (DB + cache)    │
                    └─────────────────┘
```

- **Orchestration:** Treat the provider as a fixed pool of 50 concurrent sessions. Every new session first checks capacity; if under 50, start immediately; if at 50, put the session in a **queue** and start it when a slot frees (session ends or drops).
- **Throughput:** At ~30 min/session, 50 concurrent ≈ 100 sessions/hour. 50k/month ≈ 70/hour peak, so the queue will grow at peak unless we add capacity or accept wait times.
- **Options with more time:** (1) Multiple providers or higher concurrency per provider; (2) “Schedule later” when queue is long; (3) Priority queue (e.g. crisis vs routine); (4) Horizontal scaling of app/queue; state in DB/Redis so any instance can serve.

---

## 2. PHI — where patient data lives and how it’s protected

| Stage | Where data lives | Protection |
|-------|-------------------|------------|
| During interview | Browser (transcript in memory); app server (session state, segments) | TLS; no PHI in URLs or client logs |
| Stored transcript | App DB / blob store | Encryption at rest; access control; audit log |
| Sent to AI provider | Provider API (if real integration) | BAA; minimal payload; no retention beyond contract |
| Clinician review | Clinician app + same DB/store | Auth; role-based access; audit |
| Backups / logs | DB backups; app logs | No PHI in logs; backups encrypted and access-controlled |

- **In transit:** TLS only.  
- **At rest:** Encrypt transcripts and session data; keys in a secret manager.  
- **Access:** Only authorized roles (e.g. clinicians) can read transcripts; all access logged.  
- **Retention:** Define and enforce retention (e.g. delete or anonymize after N years).

---

## 3. Knowing when sessions silently fail at 3am

**Monitor:**

- **Session lifecycle:** started, completed, interrupted, resumed.
- **Throughput:** sessions started/hour, completed/hour.
- **Errors:** 5xx, provider errors, timeouts.
- **Queue:** current length and max wait time.
- **Liveness:** heartbeat from provider or “last successful completion” timestamp.

**Alert triggers (examples):**

1. **Silent failure:** No completed session in the last 60 minutes (e.g. 2am–3am) despite traffic or queue depth.
2. **Error spike:** Error rate above X% over 5–10 minutes.
3. **Queue stuck:** Queue depth not decreasing for Y minutes while sessions are ending (suggests queue processor or provider issue).
4. **Provider down:** All requests to provider failing or timing out.

**Actions:** Page on-call; runbooks (check provider status, restart queue worker, failover); dashboard for queue depth and completion rate.
