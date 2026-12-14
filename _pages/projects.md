---
title: "Projects"
eyebrow: "Work streams"
accent: green
accent2: blue
wide: true
permalink: /projects/
date: 2012-04-21 22:23
last_modified_at: 2026-12-14
---

{% assign last_project = site.data.projects | last %}
{{ site.data.projects.size }} projects since {{ last_project.years | slice: 0, 4 }}, newest first: repositories, specifications, and the communities around them.
{: .page-intro}

{% comment %}The projects live in _data/projects.yml.{% endcomment %}
{% include projects-list.html %}
