---
layout: page
title: About
sketch: about
permalink: /about/
updated: 2026-07-19
summary: "Explore my work and travel map"
extra_css: [about]
extra_js: [about]
hide_progress: true
---

{% assign about_experience = site.data.about_experience | default: site.about.experience %}
{% assign about_places = site.data.about_places | default: site.about.places %}

<section class="about-hero" id="introduction">
  {% assign avatar_pos = site.about.avatar_pos | default: '50% 50%' %}
  {% assign current_job = about_experience | where: "to", "present" | first %}
  <div class="about-portrait">
    <img class="about-avatar" src="{{ site.data.previews[site.author_avatar]['160'].src | default: site.author_avatar | relative_url }}" alt="" width="120" height="150" style="object-position: {{ avatar_pos }};">
    <svg aria-hidden="true" viewBox="0 0 144 178" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" fill="none">
      <path d="M6 57Q6 35 9 7L65 8M4 35L6 12M136 123L135 171Q111 169 79 172M140 145L138 167"/>
      <path d="M118 5L121 17M141 12L131 21M143 31L135 30"/>
    </svg>
  </div>
  <div class="about-intro">
    <div class="about-identity">
      <h2 class="about-name">{% if site.author == "Domenico Luciani" %}<span class="visually-hidden">{{ site.author }}</span>{% include author-lettering.html %}{% else %}{{ site.author }}{% endif %}</h2>
      {% if current_job %}<a class="about-role" href="#experience">{{ current_job.roles.first.role | default: current_job.role | escape }} at {{ current_job.org | escape }}</a>{% endif %}
    </div>
    {% if site.about.tagline %}
      <div class="about-tagline">{{ site.about.tagline | markdownify }}</div>
    {% endif %}
    <ul class="about-meta">
      {% if site.about.hometown %}<li>{% include sketch.html name="home" %}From {{ site.about.hometown }}</li>{% endif %}
      {% if site.about.location %}<li>{% include sketch.html name="pin" %}Working remotely from {{ site.about.location }}</li>{% endif %}
      {% if site.bluesky_handle %}<li><a href="https://bsky.app/profile/{{ site.bluesky_handle }}">{% include sketch.html name="bluesky" %} Say hello on Bluesky ↗</a></li>{% endif %}
    </ul>
  </div>
</section>

<nav class="about-links" aria-label="More about me">
  {% include about-link.html path="/now/" icon="now" title="Now" label="My latest update" %}
  {% include about-link.html path="/someday/" icon="someday" title="Someday" label="My wish list" %}
  {% include about-link.html path="/bookmarks/" icon="bookmarks" title="Bookmarks" label="My reading list" %}
</nav>

<h2 class="about-section" id="experience">{% include section-title.html icon="career" title="Experience" %}</h2>

{% assign recent_jobs = about_experience | slice: 0, 4 %}
{% assign earlier_jobs = about_experience | slice: 4, about_experience.size %}
{% include career.html jobs=recent_jobs %}
{% if earlier_jobs.size > 0 %}
  <details class="experience-more">
    <summary>{% include sketch.html name="journal" %} Earlier roles ({{ earlier_jobs.size }})</summary>
    {% include career.html jobs=earlier_jobs %}
  </details>
{% endif %}

<h2 class="about-section" id="places-ive-been">{% include section-title.html icon="atlas" title="Places I’ve been" %}</h2>

<div class="places-explorer">
  <div class="places-map-column">
    <div id="placesMap" class="places-map" role="region" tabindex="0" aria-label="Interactive map of places I've been" aria-describedby="placesMapHint"></div>
    <div class="map-legend" aria-label="Map legend">
      <span><span class="leg living"></span>Living</span>
      <span><span class="leg lived"></span>Lived</span>
      <span><span class="leg visited"></span>Visited</span>
      <button type="button" class="atlas-reset" id="atlasReset" hidden>Show all places</button>
      <span class="hint" id="placesMapHint">Select the map before zooming.</span>
    </div>
  </div>

  <aside class="places-directory" aria-labelledby="placesDirectoryTitle">
    <div class="places-tools">
      <h3 id="placesDirectoryTitle" class="about-link-title">{% include section-title.html icon="search" title="Find a place" %}</h3>
      <span class="places-count" id="placesCount" aria-live="polite">{{ about_places.size }} places</span>
      <label class="visually-hidden" for="placesSearch">Search by city or country</label>
      <input id="placesSearch" class="places-search" type="search" placeholder="Search by city or country" autocomplete="off">
    </div>
    {% assign place_kinds = 'living,lived,visited' | split: ',' %}
    {% for kind in place_kinds %}
      {% assign kind_places = about_places | where: 'kind', kind %}
      {% if kind_places.size > 0 %}
        <details class="places-group" data-place-group="{{ kind | capitalize }}" {% unless kind == 'visited' %}open data-expanded{% endunless %}>
          <summary>{{ kind | capitalize }} <span data-count>{{ kind_places.size }}</span></summary>
          <ul>
            {% for place in kind_places %}
              {% assign country_name = site.data.countries[place.country] | default: place.country %}
              <li data-place-entry data-place-search="{{ place.name | append: ' ' | append: place.country | append: ' ' | append: country_name | downcase | escape }}">
                <button class="place-focus" type="button" data-country="{{ place.country }}" disabled data-place-name="{{ place.name | escape }}">{{ place.name | escape }}<span>, {{ country_name | escape }}</span></button>
                <a class="place-photos" aria-label="Photos from {{ place.name | escape }}" hidden href="{{ '/photos/' | relative_url }}?place={{ place.name | url_encode }}">Photos →</a>
              </li>
            {% endfor %}
          </ul>
        </details>
      {% endif %}
    {% endfor %}
    <p class="places-empty" id="placesEmpty" hidden>No places match that search.</p>
  </aside>
</div>

<script>
  window.ABOUT_PLACES = {{ about_places | jsonify }};
  window.ABOUT_PHOTOS = {{ site.data.photos | map: "location" | compact | uniq | jsonify }};
</script>

<section class="open-projects" aria-labelledby="open-source">
  <h2 class="about-section" id="open-source">{% include section-title.html icon="project" title="Open source" %}</h2>
  <a class="open-source-link" href="https://github.com/{{ site.about.github.username }}" rel="me">All projects on GitHub ↗</a>
  {% assign projects = site.data.about_projects | sort: 'stars' | reverse %}
  <ul class="project-list" aria-label="Most starred projects">
    {% for project in projects limit: 3 %}
      <li>
        <a href="https://github.com/{{ site.about.github.username }}/{{ project.name }}">
          <span>{{ project.name | escape }}</span>
          <span class="project-stars">{% include sketch.html name="star" %} {{ project.stars }}<span class="visually-hidden"> stars</span></span>
        </a>
      </li>
    {% endfor %}
  </ul>
</section>

<nav class="about-next" aria-label="Keep exploring">
  {% include about-link.html path="/photos/" icon="photos" title="Wander through places" label="Explore the photo archive" %}
  {% include about-link.html path="/notes/" icon="notes" title="Follow the thoughts" label="Read my notes" %}
</nav>
