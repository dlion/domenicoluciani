---
layout: default
title: Now
permalink: /now/
hide_progress: true
extra_css: [now]
extra_js: [now]
---
{% assign entries = site.data.now.timeline | default: site.now.timeline | sort: 'date' | reverse %}
{% assign earlier = entries | shift | group_by_exp: 'item', "item.date | date: '%Y'" %}
<article class="diary">
  <h1 class="ink-title">{% include section-title.html icon="now" title=page.title %}</h1>
  {% if entries.first %}
    {% include now-entry.html entry=entries.first latest=true %}
  {% endif %}
  {% if earlier.size > 0 %}
  <h2 class="diary-heading" id="earlier">{% include section-title.html icon="journal" title="Earlier updates" %}</h2>
  {% for year in earlier %}
  <section class="diary-year">
    <h3>{{ year.name }}</h3>
    {% for item in year.items %}
      {% include now-entry.html entry=item %}
    {% endfor %}
  </section>
  {% endfor %}
  {% endif %}
  <p class="now-intro">Inspired by <a href="https://nownownow.com/about">nownownow.com</a>.</p>
</article>
