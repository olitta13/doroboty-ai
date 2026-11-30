import type { Application } from "./model";
import { MIN_CONTRIBUTION_LENGTH } from "./constants";
export { MIN_CONTRIBUTION_LENGTH };

/**
 * Candidate sentences about their own contribution (prototype P6).
 *
 * The employer reads every open application's sentence verbatim. The portal does not
 * rank, label or score the sentences: the order is a stable pseudo-random shuffle by
 * application ID, so it follows neither submission time nor Match Score. Employers
 * always keep access to all applications.
 */
const closedStages = new Set(["rejected", "withdrawn", "hired"]);

/** FNV-1a hash used only to produce a stable, neutral display order. */
function neutralOrderKey(value: string) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Splits one job's applications into those with a sentence (neutral order) and the rest. */
export function buildSentenceList(applications: Application[]) {
  const open = applications.filter((a) => !closedStages.has(a.stage));
  const described = open
    .filter((a) => a.contribution.trim().length >= MIN_CONTRIBUTION_LENGTH)
    .sort((a, b) => neutralOrderKey(a.id) - neutralOrderKey(b.id) || a.id.localeCompare(b.id));
  const withoutContribution = open.filter(
    (a) => a.contribution.trim().length < MIN_CONTRIBUTION_LENGTH,
  );
  const shown = new Set(described.map((a) => a.id));
  const others = applications.filter((a) => !shown.has(a.id));
  return { described, others, withoutContribution };
}

const demoAnswer =
  "Interesuje mnie praca blisko ludzi, którzy korzystają z nowych narzędzi. Chętnie opowiem o swoim doświadczeniu na rozmowie.";
const demoHeadline = "Specjalista ds. usprawnień procesów";
const demoSummary = "Przykładowe zgłoszenie do testu. Dane syntetyczne.";

/**
 * Prepared synthetic applicants for test E3 (SIMULATION, not real people).
 * Sentences are draft sentences from the fictional AIPH3 course data; names, CVs and
 * answers are synthetic and deliberately neutral, and scores are equal so nothing hints.
 * The answer key is documented in docs/tasks/p6-project-in-job-posting.md, not in the UI.
 */
export const demoApplicants = [
  [
    "adam",
    "Adam Kaczmarek",
    "Wprowadziłem zmianę w pracy zespołu i sprawdzałem, jak ludzie z niej korzystają.",
  ],
  ["bartosz", "Bartosz Wieczorek", "Zrobiłem demonstrację rozwiązania na własnych danych."],
  ["cezary", "Cezary Majewski", "Odpowiadałem za przejście od prototypu do codziennej pracy."],
  ["damian", "Damian Olszewski", "Pisałem instrukcje do prototypu."],
  ["emil", "Emil Jaworski", "Zmieniłem konkretny krok procesu z właścicielem operacji."],
  ["filip", "Filip Malinowski", "Uczestniczyłem w warsztatach i tworzyłem przykładowe prompty."],
  [
    "grzegorz",
    "Grzegorz Pawłowski",
    "Prowadziłem obserwacje procesu, rozmowy z użytkownikami i wdrożenie w jednym zespole.",
  ],
  ["hubert", "Hubert Sikora", "Przygotowałem opis możliwych zastosowań i prezentację dla zespołu."],
].map(([key, name, contribution]) => ({
  key,
  name,
  contribution,
  headline: demoHeadline,
  score: 72,
  answer: demoAnswer,
  summary: demoSummary,
}));

export const DEMO_PREFIX = "demo-";
