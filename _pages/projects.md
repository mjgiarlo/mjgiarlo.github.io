---
title: "Projects"
eyebrow: "Work streams"
accent: green
accent2: blue
wide: true
permalink: /projects/
date: 2012-04-21 22:23
last_modified_at: 2026-12-13
---

{% assign projects = site.data.projects %}
{{ projects.current.size }} current projects and {{ projects.past.size | plus: projects.other.size }} past ones, from repositories and specifications to the communities around them.
{: .page-intro}

## Current

{% include projects-list.html items=projects.current %}

## Past

{% include projects-list.html items=projects.past %}

### Other past projects

{% include projects-list.html items=projects.other compact=true %}
