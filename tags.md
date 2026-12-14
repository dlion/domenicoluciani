---
layout: default
title: Tags
permalink: /tags/
updated: 2025-10-04
summary: "Browse articles by topic"
hide_progress: true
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
    {% assign years = posts | group_by_exp: 'post', "post.date | date: '%Y'" %}
    <section id="{{ slug }}" class="tag-section" data-tag="{{ slug }}" aria-labelledby="topic-{{ slug }}">
      <h2 id="topic-{{ slug }}">#{{ name | escape }} <small>{{ posts.size }} {% if posts.size == 1 %}entry{% else %}entries{% endif %}</small></h2>
      {% for year in years %}
        <div class="topic-year">
          <h3>{{ year.name }}</h3>
          <ul class="tag-posts">
            {% for post in year.items %}
              <li>
                <a href="{{ post.url | relative_url }}">
                  <time datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: "%d %b" }}</time>
                  <span class="topic-title">{{ post.title | escape }}</span>
                  {% if post.tags contains 'bookmarks' %}
                    <span class="entry-kind">{% include sketch.html name="bookmarks" %} Bookmarks</span>
                  {% elsif post.layout == 'page' %}
                    {% include page-kind.html kind=post.kind %}
                  {% else %}
                    <span class="topic-time">{% include reading-time.html body=post.content %}</span>
                  {% endif %}
                </a>
              </li>
            {% endfor %}
          </ul>
        </div>
      {% endfor %}
    </section>
  {% endfor %}
</section>
