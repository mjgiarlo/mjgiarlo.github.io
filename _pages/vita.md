---
title: "Vita"
eyebrow: "Curriculum vitae"
accent: yellow
permalink: /vita/
date: 2012-04-21 22:28
last_modified_at: 2026-12-05
printable: true
# The sticky section nav (see _layouts/page.html). Ids match the headings in
# _includes/vita-body.md.
sections:
  - id: experience
    label: Experience
  - id: education
    label: Education
  - id: honors-and-awards
    label: Honors
  - id: professional-memberships
    label: Memberships
  - id: committees--working-groups
    label: Committees
---

{% comment %}
The vita body lives in _includes/vita-body.md so that it can be shared with
other views of the vita.
{% endcomment %}
{% include vita-body.md %}
