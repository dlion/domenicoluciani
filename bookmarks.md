---
layout: default
title: Bookmarks
description: "A monthly collection of things I’ve saved from around the web."
permalink: /bookmarks/
hide_progress: true
extra_css: [bookmarks]
extra_js: [bookmarks]
---
{% assign collections = site.tags.bookmarks | sort: 'date' | reverse %}
{% assign years = collections | group_by_exp: 'item', "item.date | date: '%Y'" %}
{% assign total = 0 %}
{% capture shelves %}
{% for year in years %}
<details class="shelf" id="year-{{ year.name }}"{% if forloop.first %} open{% endif %}>
  <summary>{{ year.name }}</summary>
  {% for item in year.items %}
    {% assign link_count = item.content | split: '<li>' | size | minus: 1 %}
    {% assign total = total | plus: link_count %}
    <section class="collection" id="month-{{ item.date | date: '%Y-%m' }}">
      <h2><a href="{{ item.url | relative_url }}">
        {% include sketch.html name="bookmarks" %}
        <span>{{ item.date | date: '%B' }}<span class="visually-hidden"> {{ year.name }}</span></span>
        <small>{{ link_count }} link{% unless link_count == 1 %}s{% endunless %}</small>
        {% include sketch.html name="arrow" %}
      </a></h2>
      {{ item.content }}
    </section>
  {% endfor %}
</details>
{% endfor %}
{% endcapture %}
<section class="library">
  <h1 class="ink-title">{% include section-title.html icon="bookmarks" title=page.title %}</h1>
  <div class="shelf-tools">
    <label hidden>{% include explore-icon.html name="Search" %}<input type="search" aria-label="Search bookmarks by title or domain" placeholder="Search by title or domain"></label>
    <p role="status">{{ total }} links · {{ collections.size }} collections</p>
  </div>
  {{ shelves }}
</section>
