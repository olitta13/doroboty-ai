import type { JobProject } from "./types";

/** Field labels shared by the employer editor and public views (prototype P6). */
export const jobProjectFields = [
  {
    key: "firstProject",
    label: "Pierwszy projekt",
    hint: "Co nowa osoba zbuduje lub zmieni w pierwszych miesiącach i dla kogo.",
  },
  {
    key: "decisionScope",
    label: "Zakres decyzji",
    hint: "O czym nowa osoba zdecyduje sama, a co uzgadnia z innymi.",
  },
  { key: "team", label: "Zespół", hint: "Z kim będzie pracować na co dzień." },
  { key: "process", label: "Przebieg rekrutacji", hint: "Kolejne kroki rekrutacji." },
] as const satisfies readonly { key: keyof JobProject; label: string; hint: string }[];

export function hasJobProject(project?: JobProject): project is JobProject {
  return Boolean(project && jobProjectFields.some(({ key }) => project[key].trim()));
}

export function JobProjectFacts({
  project,
  compact = false,
}: {
  project: JobProject;
  compact?: boolean;
}) {
  return (
    <dl className={compact ? "job-project job-project-compact" : "job-project"}>
      {jobProjectFields
        .filter(({ key }) => project[key].trim())
        .map(({ key, label }) => (
          <div key={key}>
            <dt>{label}</dt>
            <dd>{project[key]}</dd>
          </div>
        ))}
    </dl>
  );
}
