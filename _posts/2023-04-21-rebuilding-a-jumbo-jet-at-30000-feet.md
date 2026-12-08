---
title: "Rebuilding a jumbo jet at 30,000 feet"
date: 2023-04-21 10:00:00 -07:00
---

My team at Stanford, along with metadata analyst Arcadia Falcone, wrote a paper about how we migrated the back end of the Stanford Digital Repository (SDR), and it's out in the latest issue of the Code4Lib Journal: [Strategies for Digital Library Migration](https://journal.code4lib.org/articles/17290). Justin Littman and I also presented the work last month at Code4Lib 2023 as [*How to Rebuild a Jumbo Jet at 30,000 Feet*](https://2023.code4lib.org/talks/how-to-rebuild-a-jumbo-jet-at-30-000-feet-strategies-for-digital-library-migration).

SDR is a network of systems and services that house Stanford Libraries' digital collections: Google-scanned books, dissertations and theses, University Archives, Allen Ginsberg's papers, the Parker Library, and the Fugitive U.S. Agencies Web Archive, to name a handful. As of late 2022, it held over 5 million digital objects made up of more than 530 million files, and it is heterogeneous in just about every way—content types, file types, and so on. For about four years, we worked toward moving SDR from Fedora 3 to a new datastore and data model, and we finished the migration last year.

The paper describes our motivations and the strategies we used, which may be useful in other production migrations:

1. Adopt a validatable data model.
2. Abstract the datastore behind an API.
3. Separate concerns.
4. Test metadata mappings against production.
5. Write reports to understand complex data.
6. Template unit tests.
7. Perform a rolling migration (no "flag days": SDR stayed available throughout, reading from Postgres when it could and falling back to Fedora when it couldn't).
8. Incorporate migration into ongoing project work.

Meanwhile, the deposit side keeps improving. Our product owner, Amy Hodge, recently made a [short demo](https://www.youtube.com/watch?v=Kh8jUp1cuGE&t=325s) of new features in SDR: uploading file hierarchies as zip files, and depositing large files via Globus.

Credit to Justin for the heavy lifting on the paper, to my co-authors Peter Mangiafico, Laura Wrubel, Naomi Dushay, Aaron Collier, and Arcadia, and to Kiru for shepherding it through the editorial process.
