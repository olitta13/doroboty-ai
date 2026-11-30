# P6 — job posting with a concrete first project, read candidate sentences without ranking

## Intent

AIPH3 Supersprint week 2, cycle revision of 30 November 2026. The selected opportunity is OP2 („Kupię ponownie, jeśli za zakup dostanę kilka osób, z którymi warto przejść dalej, bez godzin przesiewania”). The selected solution P6 replaces the earlier P1 shortlist: the employer describes a concrete first project in four fields, the candidate writes one sentence about what they did themselves in similar work, and the employer reads those sentences verbatim, without automatic ordering, labels or Match Score.

The prototype supports planned test E3 (not executed): five non-technical recruiters (A) fill the four project fields and (B) choose 4 of 8 applications on AI Operations Specialist by the candidate sentence. Case signals are observations from fictional course data (S7: continuation 50.2% vs 15.9% for postings with a concrete project; S3: own-role sentence associated with continuation), not proof that the solution works.

## Scope

1. Job schema: optional `project` with `firstProject`, `decisionScope`, `team`, `process` (legacy jobs and imports stay valid).
2. Employer job editor: four required fields in a „Pierwszy projekt w tej roli” group; values saved with the job; existing jobs edit their values.
3. Public offer page and the application offer preview show the four fields when present.
4. AI Operations Specialist seed job receives the four fields, derived from its existing „Jak zaczniemy” text.
5. Candidate question refers to the project from the posting; the sentence stays required (20–300 chars).
6. Employer candidates view: tab „Zdania kandydatów” lists every open application with a sentence, in a stable pseudo-random order (not by submission date, score or rule), without rank numbers, signal labels or Match Score. „Wszystkie zgłoszenia” is unchanged.
7. Test seed: „Dodaj zgłoszenia do testu” adds 8 synthetic applicants whose sentences are the eight Apply-category draft sentences used in the course audit (4 own scope, 4 supporting role). Names, CVs and answers are synthetic and neutral; Match Score values are equalised so the full list does not hint. The answer key lives only in this note.
8. Remove the P1 ranking rule and its labels (dead code after this change).

## Acceptance

- Karolina: Moje oferty → Dodaj ofertę → cannot publish without the four project fields; a published job shows them on its public page.
- Candidate on AI Operations Specialist sees the project in the preview and the question that refers to it; cannot submit without the sentence.
- Karolina: Zdania kandydatów → seed → sees 8 applications with sentences, no rank, labels or Match Score; order does not follow submission time; can open each and record decisions on the existing path.
- Legacy saves/imports without `project` load.
- ./scripts/verify passes or actual failures are reported.

## Test key for E3 task B (do not show in the UI)

Own scope: „Wprowadziłem zmianę w pracy zespołu i sprawdzałem, jak ludzie z niej korzystają.”, „Odpowiadałem za przejście od prototypu do codziennej pracy.”, „Zmieniłem konkretny krok procesu z właścicielem operacji.”, „Prowadziłem obserwacje procesu, rozmowy z użytkownikami i wdrożenie w jednym zespole.”
Supporting role: „Zrobiłem demonstrację rozwiązania na własnych danych.”, „Pisałem instrukcje do prototypu.”, „Uczestniczyłem w warsztatach i tworzyłem przykładowe prompty.”, „Przygotowałem opis możliwych zastosowań i prezentację dla zespołu.”

## Evidence (local, 2026-11-30, Node 22.23.5 in agent workspace)

- `prettier --check`, `eslint --max-warnings=0`, `tsc --noEmit`, `vitest run` (32 tests), `npm run verify:packet`, `vite build`: passed.
- `playwright test`: 40 passed, including the updated publication journey (four project fields required) and the new P6 sentences journey.
- `node docs/design-system/verify-kit.mjs`: 67 files match 1.0.0. The kit's own `npm --prefix docs/design-system/agent-kit run check` and therefore `./scripts/verify` stop at the Node 24 guard (workspace has Node 22); kit files are unchanged.
- Scripted screenshots at 1440 px and 390 px: job editor project group, AI Operations Specialist project section, candidate question with „Projekt z ogłoszenia”, „Zdania kandydatów” with 8 seeded sentences; no horizontal overflow (scrollWidth equals viewport width).
- Not done: deployment, human review of the change, real E3 sessions. Browsers with an older saved scenario keep their stored jobs; „Ustawienia → reset” loads the new AI Operations Specialist fields.

## Review pass

- Ranking code, labels and rank styles removed; no remaining imports of the P1 rule.
- Match Score is still visible in „Wszystkie zgłoszenia” and application records; E3 uses only „Zdania kandydatów”.
- Editing any existing job now requires the four project fields before republishing (intended for P6).
