---
title: "Argo, Build Back Better"
date: 2026-11-30 15:00:00 -08:00
---

Most of my year has gone into [Argo B3](https://github.com/sul-dlss/argo-b3) ("Build Back Better"), a rebuild of Argo, the central application for managing materials in the Stanford Digital Repository (SDR).

It started a year ago. During a fall 2025 work cycle on Argo, for which I was the scrum lead, we concluded that some of the most sought-after features—such as excluding values from searches—would be extremely difficult to build on top of the existing code base. So we spent the last sprint of that cycle laying a new foundation. Two work cycles this year took it from there. The goal is to rebuild Argo as a simplified Rails application, moving off Blacklight, that supports depositing and editing SDR content all in one place. B3 is now feature-complete, with the cutover from the old Argo expected in spring 2027.

Along the way, B3 picked up a streamlined single-item deposit flow with direct file upload, a multiple-item deposit flow that will replace our separate Preassembly application, in-browser editing of structural metadata, a dashboard of recent deposits and pinned searches, AND/OR/NOT options within facets, and a new permissions model for collections and administrative policies. We've also ported over all of the existing Argo functionality.

Two things that came out of the work may be useful beyond Stanford.

First, [Voids](https://github.com/sul-dlss/voids), a gem of Rails form objects (a fork of Blanks). Most forms don't map to a single database table, and some don't map to the database at all. Voids gives you form objects that implement the ActiveModel interface—validations, associations, nested attributes, dirty tracking—without requiring ActiveRecord, and that work with `form_with` and `fields_for` out of the box. We [switched B3 over to it](https://github.com/sul-dlss/argo-b3/pull/533) in September.

Second, we've been using coding agents on B3, and this month we [added two agent skills](https://github.com/sul-dlss/argo-b3/pull/1289) to the repository so everyone's agent produces the same kind of pull request. One records a short, captioned screencast of a change with `playwright-cli`, covering the happy path and at least one unhappy path, and checks the frames before it counts as done. The other opens a draft pull request that flags provisional decisions and open questions and leaves inline comments for reviewers.

Elsewhere this year: our infrastructure VMs moved to Ruby 4.0, and I reviewed proposals for Open Repositories 2026, as I did for 2025. I've also been serving on the Roper Center's board of directors since 2025.

Thanks to the B3 team: Emma Stanford, Justin Littman, Laura Wrubel, Peter Mangiafico, Andrew Berger, Astrid Usong, and Vivian Wong, plus Aaron Collier and Arcadia Falcone from the fall 2025 cycle, and to the Argo users who've been testing it.
