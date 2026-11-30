import { useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router";
import { Tabs } from "@base-ui/react/tabs";
import { Button, buttonVariants } from "@/components/ui/button";
import { currentPerson, stageLabels } from "./model";
import { usePrototype } from "./store";
import { Empty, PageTitle } from "./shell";
import { buildSentenceList, demoApplicants } from "./shortlist";

/** Employer candidates view: candidate sentences read verbatim, without ranking (prototype P6). */
export function EmployerShortlist({ allApplications }: { allApplications: ReactNode }) {
  const { state, run } = usePrototype();
  const person = currentPerson(state)!;
  const [params, setParams] = useSearchParams();
  const [announcement, setAnnouncement] = useState("");
  const view = params.get("widok") === "wszystkie" ? "all" : "sentences";
  const onlyJob = params.get("oferta");
  const jobs = state.jobs.filter(
    (job) =>
      job.companyId === person.companyId &&
      job.publicationStatus === "published" &&
      (!onlyJob || job.id === onlyJob),
  );

  return (
    <>
      <PageTitle>Kandydaci</PageTitle>
      <Tabs.Root
        value={view}
        onValueChange={(value) => {
          const next = new URLSearchParams(params);
          if (value === "all") next.set("widok", "wszystkie");
          else next.delete("widok");
          setParams(next, { replace: true });
        }}
      >
        <Tabs.List className="record-tabs" aria-label="Widok kandydatów" activateOnFocus>
          <Tabs.Tab value="sentences" className="record-tab" render={<Button variant="ghost" />}>
            Zdania kandydatów
          </Tabs.Tab>
          <Tabs.Tab value="all" className="record-tab" render={<Button variant="ghost" />}>
            Wszystkie zgłoszenia
          </Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="sentences" className="shortlist-panel">
          <p className="shortlist-intro">
            Każdy kandydat jednym zdaniem opisuje, co w zadaniu podobnym do projektu z ogłoszenia
            zrobił sam. Przeczytaj zdania i wybierz osoby, które chcesz zaprosić na rozmowę.{" "}
            <span className="shortlist-simulation">
              Prototyp: portal niczego tu nie ocenia ani nie układa według jakości. Kolejność jest
              przypadkowa i nie zależy od daty zgłoszenia.
            </span>
          </p>
          {jobs.length ? (
            jobs.map((job) => {
              const applications = state.applications.filter((a) => a.jobId === job.id);
              const { described, others, withoutContribution } = buildSentenceList(applications);
              const headingId = `sentences-${job.id}`;
              return (
                <section key={job.id} className="shortlist-job" aria-labelledby={headingId}>
                  <header className="shortlist-job-header">
                    <h2 id={headingId}>{job.title}</h2>
                    <p>
                      {applications.length} zgłoszeń · ze zdaniem o własnym wkładzie{" "}
                      {described.length}
                    </p>
                  </header>
                  {described.length ? (
                    <ul className="shortlist-list">
                      {described.map((application) => (
                        <li key={application.id} className="prototype-panel shortlist-card">
                          <figure className="contribution-quote">
                            <blockquote>
                              <p>„{application.contribution}”</p>
                            </blockquote>
                            <figcaption>Mój wkład — zdanie kandydata</figcaption>
                          </figure>
                          <div className="shortlist-card-foot">
                            <div className="shortlist-who">
                              <Link
                                className="shortlist-name"
                                to={`/app/kandydaci/${application.id}`}
                              >
                                {application.candidateName}
                              </Link>
                              <span className="shortlist-stage">
                                {stageLabels[application.stage]}
                              </span>
                            </div>
                            <Link
                              to={`/app/kandydaci/${application.id}`}
                              className={buttonVariants({ size: "sm" })}
                            >
                              Zobacz zgłoszenie
                            </Link>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <Empty>Nikt jeszcze nie opisał własnego wkładu w tej ofercie.</Empty>
                  )}
                  {others.length > 0 && (
                    <p className="shortlist-rest">
                      Pozostałe zgłoszenia: {others.length}
                      {withoutContribution.length
                        ? ` (w tym ${withoutContribution.length} bez opisu wkładu)`
                        : ""}
                      .{" "}
                      <Link
                        className="text-link"
                        to={`/app/kandydaci?widok=wszystkie${onlyJob ? `&oferta=${onlyJob}` : ""}`}
                      >
                        Zobacz wszystkie zgłoszenia
                      </Link>
                    </p>
                  )}
                  {described.length < demoApplicants.length && (
                    <div className="shortlist-seed">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (run({ type: "seed_shortlist", jobId: job.id }))
                            setAnnouncement(`Dodano zgłoszenia do testu w ofercie ${job.title}.`);
                        }}
                      >
                        Dodaj zgłoszenia do testu
                      </Button>
                      <span>
                        Symulacja: {demoApplicants.length} syntetycznych kandydatów z przygotowanymi
                        zdaniami.
                      </span>
                    </div>
                  )}
                </section>
              );
            })
          ) : (
            <Empty>Nie masz opublikowanych ofert.</Empty>
          )}
        </Tabs.Panel>
        <Tabs.Panel value="all">{allApplications}</Tabs.Panel>
      </Tabs.Root>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </>
  );
}
