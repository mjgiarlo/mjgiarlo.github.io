---
title: "H2, and leaving Fedora 3 behind"
date: 2021-09-09 15:00:00 -07:00
---

Stanford Libraries has released H2 to production. H2 is the new application for depositing content—mostly of the institutional repository variety—to the Stanford Digital Repository (SDR), and it replaces Hydrus, the self-deposit system we've run since 2013. Hannah Frost announced the release to the Samvera partners today.

The first release had a few primary goals:

1. Replace the aged Hydrus codebase with a new, modernized application ([source on GitHub](https://github.com/sul-dlss/happy-heron)).
2. Remove the dependency on Fedora 3, depositing via the [SDR API](https://sul-dlss.github.io/sdr-api/) instead.
3. Replace a loose, Fedora-coupled data model with [Cocina](https://sul-dlss.github.io/cocina-models/), a JSON-based data model that is validatable and decoupled from any back-end system.
4. Build a new user interface with accessibility features tested against WCAG 2.0 guidelines.

My part this year was largely getting content from the old system into the new one. Over a series of test migrations of production Hydrus content into H2's staging environment, we [worked out](https://github.com/sul-dlss-deprecated/happy-heron/issues/1167) what had to come along—event history, update dates, contributor roles, the distinction between collections and their versions—and how to keep a migration running when an item or one of its files went missing.

H2 is one piece of a larger effort. Around the same time, we've been decoupling other SDR applications, such as our [indexing service](https://github.com/sul-dlss-deprecated/dor_indexing_app/issues/588) and parts of Argo, from Fedora and the older object models, in favor of Cocina. That work traces back to the [white paper on Fedora's role in our repository evolution]({% post_url 2019-06-12-why-repository-sustainability-matters %}) we shared in 2019.

Behind those goals were bigger ones: better integrating self-deposit with the rest of Stanford's digital library and research information ecosystem, positioning SDR for open access and FAIR mandates, and keeping SDR's campus services sustainable, maintainable, and upgradeable, so we can avoid long fallow periods. H2 also did away with the old distinction between self-deposit objects and everything else in SDR. Now it's all one kind of object.

Kudos to Hannah, Amy Hodge, and the rest of the H2 team!
