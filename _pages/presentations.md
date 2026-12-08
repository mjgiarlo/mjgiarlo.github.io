---
title: "Presentations"
eyebrow: "Talks"
accent: blue
accent2: yellow
wide: true
permalink: /presentations/
date: 2013-12-01 22:23
last_modified_at: 2026-12-05
---

{% assign first_talk = site.data.talks | last %}
{{ site.data.talks.size }} talks, panels, posters, and workshops since {{ first_talk.date | slice: 0, 4 }}.
{: .page-intro}

{% comment %}The talks live in _data/talks.yml.{% endcomment %}
{% include talks-list.html %}
