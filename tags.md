---
layout: default
title: Tags
permalink: /tags/
updated: 2025-10-04
summary: "Browse articles by topic"
hide_progress: true
extra_js: [tags]
---

<section class="tags-page">
  <header class="tags-hero">
    <h1 class="ink-title">{% include section-title.html icon="tags" title=page.title %}</h1>
  </header>
  {% assign names = '' | split: '' %}
  {% for pair in site.tags %}{% assign names = names | push: pair[0] %}{% endfor %}
  {% assign names = names | sort_natural %}
  {% if site.tags.highlights %}
    {% assign names = names | where_exp: 'name', "name != 'highlights'" | unshift: 'highlights' %}
  {% endif %}
  <nav class="tag-chips" aria-label="Filter by topic" id="all">
    <a class="tag-chip is-active" data-tag="all" href="#all" aria-current="true">All</a>
    {% for name in names %}
      {% assign slug = name | slugify %}
      <a class="tag-chip" data-tag="{{ slug }}" href="#{{ slug }}">#{{ name | escape }} <span class="count">{{ site.tags[name].size }}</span></a>
    {% endfor %}
  </nav>

  {% for name in names %}
    {% assign slug = name | slugify %}
    {% assign posts = site.tags[name] | sort: 'date' | reverse %}
    <section id="{{ slug }}" class="tag-section" data-tag="{{ slug }}" aria-labelledby="topic-{{ slug }}">
      <h2 id="topic-{{ slug }}">#{{ name | escape }} <small>{{ posts.size }} {% if posts.size == 1 %}entry{% else %}entries{% endif %}</small></h2>
      {% include posts-by-year.html posts=posts %}
    </section>
  {% endfor %}
</section>
