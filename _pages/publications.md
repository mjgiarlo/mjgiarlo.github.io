---
title: "Publications"
eyebrow: "Writing"
accent: red
accent2: cyan
wide: true
permalink: /publications/
date: 2013-12-21 22:28
last_modified_at: 2026-12-05
---

{% assign first_pub = site.data.publications | last %}
{{ site.data.publications.size }} articles, reports, chapters, and posters since {{ first_pub.year }}.
{: .page-intro}

{% comment %}The publications live in _data/publications.yml.{% endcomment %}
{% include publications-list.html %}
