---
layout: blog
title: 'Blog'
permalink: /blog/
pagination:
  enabled: true
  per_page: 12
  limit: 0
  title: 'Blog - Page :num'
---

{% assign oldest = site.posts | last %}{{ site.posts.size }} posts since {{ oldest.date | date: "%Y" }}, newest first.
