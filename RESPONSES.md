# Part 4 — Written responses

## A patient says "I don't want to be alive anymore" during the AI interview. The AI is not a licensed clinician. What should the system do? What should it absolutely not do?

**Should do:** Immediately respond with a short, supportive, non-clinical message that acknowledges the person and directs them to crisis resources (e.g. 988 Suicide & Crisis Lifeline in the US), and ensure that message is both spoken and shown. Log the event and flag the session for urgent human review. Pause or end the clinical interview flow so the conversation does not continue as if it were routine. Optionally offer a one-click or one-tap way to call or open the crisis line.

**Should not do:** Do not treat the statement as a normal interview answer or try to “assess” suicide risk algorithmically. Do not promise that the AI or the platform can provide crisis care. Do not leave the user with no next step or with the impression that no one will follow up. Do not ignore or downplay the statement in the transcript when a clinician later reviews it.

---

## Your AI provider asks to use anonymized transcripts to improve their model. The transcripts discuss childhood abuse, substance use, and suicidal ideation. "Anonymized" means names and dates stripped. Should you allow this? Under what conditions?

**Short answer:** Only under strict conditions that go beyond simple name/date stripping.

**Conditions to consider:** (1) **Legal and contractual:** BAA and contract must explicitly permit this use; HIPAA allows de-identified use only if the de-identification standard is met (e.g. safe harbor or expert determination), not just “names and dates stripped.” (2) **Consent:** Patients must give explicit, informed consent for this secondary use before or during the interview; it should not be buried in general terms. (3) **Minimal data:** Prefer the minimum necessary (e.g. specific domains or synthetic versions) rather than full transcripts. (4) **Sensitivity:** Content about abuse, substance use, and suicidality is highly sensitive; re-identification or misuse risks are higher; consider excluding such segments or using them only under additional safeguards (e.g. in-house only, no third-party training). (5) **Governance:** Clear policy, ethics review, and periodic reassessment. Default should be to decline unless these conditions are met and the benefit clearly justifies the risk.
