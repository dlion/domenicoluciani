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
  <header class="diary-top">
    <h1 class="ink-title">{% include section-title.html icon="now" title=page.title %}</h1>
    {% if earlier.size > 0 %}<a href="#earlier">Earlier updates {% include sketch.html name="arrow" %}</a>{% endif %}
  </header>
  <p class="now-intro">What I’m up to these days. <span>Inspired by <a href="https://nownownow.com/about">nownownow.com</a>.</span></p>
  {% if entries.first %}
    {% include now-entry.html entry=entries.first latest=true %}
  {% endif %}
  {% if earlier.size > 0 %}
  <h2 class="diary-heading" id="earlier">{% include section-title.html icon="journal" title="Earlier updates" %}</h2>
  {% for year in earlier %}
  <details class="diary-year"{% if forloop.first %} open{% endif %}>
    <summary>{{ year.name }} <small>{{ year.items.size }} update{% unless year.items.size == 1 %}s{% endunless %}</small></summary>
    {% for item in year.items %}
      {% include now-entry.html entry=item %}
    {% endfor %}
  </details>
  {% endfor %}
  {% endif %}
</article>
