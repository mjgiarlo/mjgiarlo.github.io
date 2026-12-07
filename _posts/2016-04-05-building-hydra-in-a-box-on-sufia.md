---
title: "Building Hydra-in-a-Box on Sufia"
date: 2016-04-05 14:00:00 -07:00
---

I wrote a post for the Hydra-in-a-Box blog, [Leveraging Community Software](https://samvera-labs.github.io/hyku.github.io/archive/2016/04/05/leveraging_community_software.html), about one of the earliest technical decisions our team made: to build our repository product on existing Hydra community software instead of a fork or something bespoke.

Specifically, we're building on [Sufia](https://web.archive.org/web/20160627203135/http://sufia.io/), a collaboratively maintained gem that has been under active development since late 2012 and has two to three dozen known implementations. Sufia already bundles many of the features we'd otherwise have to build—a user dashboard, batch editing, a work-based data model using PCDM, and so on—and it has a track record of clear upgrade paths and up-to-date documentation.

The decision cuts both ways, which is the point. Features we build can go into Sufia or one of its dependencies, so they're available to more of the community, and our developers add to the pool of people working on Sufia. Thus our investment helps sustain the software we depend on.

We're already working with Penn State and others on the upcoming Sufia 7.0.0 release, and so far it's proceeding swimmingly. If you have thoughts on the decision, I'd welcome hearing them.
