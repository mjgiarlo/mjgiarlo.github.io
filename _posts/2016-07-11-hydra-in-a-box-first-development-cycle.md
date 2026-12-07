---
title: "Hydra-in-a-Box: our first development cycle"
date: 2016-07-11 15:30:00 -07:00
---

The Hydra-in-a-Box technical team's first development cycle, which ran from March through June, is complete. I wrote up a [July Progress Report](https://samvera-labs.github.io/hyku.github.io/archive/2016/07/11/july_update.html) for the project blog, including a demo of much of the feature work.

Our goal for the cycle was to deploy an application based on Sufia 7 to Amazon Web Services. Here's where things stand:

1. The application is multi-tenant: a single installation can run multiple instances, each with its own users, look and feel, and configuration.
2. It deploys to AWS using a number of Amazon's built-in services; our [CloudFormation templates](https://github.com/hybox/aws) are on GitHub.
3. It supports generic multi-file works, and in the interim, before more content types land, we've wired that model up to the IIIF Image and Presentation APIs to support image-based works.
4. It has a user interface for configuring the application without touching Ruby or YAML, an administrative dashboard (focused, for now, on high-level statistics), and a CSV-based bulk import tool.

None of this would have been possible in a ten-week cycle without help. Penn State contributed 2.5 FTE over eight weeks, and Northwestern contributed 3 FTE for two full weeks; both were active participants in our week-long sprints, working with us on the Sufia 7 code underlying our application. Kudos to them, and to everyone else in the Hydra and Fedora communities who's been helping out!

Our second development cycle starts in August. If your institution would like to contribute developers to it, the [report](https://samvera-labs.github.io/hyku.github.io/archive/2016/07/11/july_update.html) says how to get in touch.
