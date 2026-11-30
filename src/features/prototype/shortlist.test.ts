import { describe, expect, it } from "vitest";
import { initialState, jobSchema, transition } from "./model";
import { buildSentenceList, demoApplicants } from "./shortlist";

describe("candidate sentences without ranking (prototype P6)", () => {
  it("seeds eight test applicants once and lists everyone with a sentence", () => {
    let s = transition(initialState(), { type: "select_person", id: "employer-brightlabs" });
    const job = s.jobs.find((j) => j.slug === "ai-operations-specialist")!;
    s = transition(s, { type: "seed_shortlist", jobId: job.id }, "2026-11-30T10:00:00.000Z");
    s = transition(s, { type: "seed_shortlist", jobId: job.id }, "2026-11-30T11:00:00.000Z");
    const applications = s.applications.filter((a) => a.jobId === job.id);
    expect(applications).toHaveLength(demoApplicants.length);
    const { described, others, withoutContribution } = buildSentenceList(applications);
    expect(described).toHaveLength(8);
    expect(others).toHaveLength(0);
    expect(withoutContribution).toHaveLength(0);
    expect(new Set(applications.map((a) => a.score))).toEqual(new Set([72]));
  });
  it("orders neither by submission time nor by score, and is stable", () => {
    let s = transition(initialState(), { type: "select_person", id: "employer-brightlabs" });
    const job = s.jobs.find((j) => j.slug === "ai-operations-specialist")!;
    s = transition(s, { type: "seed_shortlist", jobId: job.id }, "2026-11-30T10:00:00.000Z");
    const applications = s.applications.filter((a) => a.jobId === job.id);
    const byTime = [...applications]
      .sort((a, b) => a.events[0].at.localeCompare(b.events[0].at))
      .map((a) => a.id);
    const first = buildSentenceList(applications).described.map((a) => a.id);
    expect(first).not.toEqual(byTime);
    expect(buildSentenceList([...applications].reverse()).described.map((a) => a.id)).toEqual(
      first,
    );
  });
  it("keeps applications without a sentence outside the sentence list but reachable", () => {
    const s = initialState();
    const { described, others, withoutContribution } = buildSentenceList(s.applications);
    expect(described.length + others.length).toBe(s.applications.length);
    for (const a of withoutContribution) expect(others).toContain(a);
  });
  it("rejects seeding another company's offer", () => {
    const s = transition(initialState(), { type: "select_person", id: "employer-brightlabs" });
    const foreign = s.jobs.find((j) => j.companyId !== s.people[2].companyId)!;
    expect(() => transition(s, { type: "seed_shortlist", jobId: foreign.id })).toThrow();
  });
  it("accepts jobs with and without the first-project fields", () => {
    const s = initialState();
    const withProject = s.jobs.find((j) => j.slug === "ai-operations-specialist")!;
    expect(withProject.project?.firstProject).toMatch(/powtarzalny krok/);
    const { project: _omit, ...legacy } = withProject;
    void _omit;
    expect(jobSchema.safeParse(legacy).success).toBe(true);
  });
});
