---
layout: page
title: Photos
sketch: photos
description: "Small moments, wide places."
permalink: /photos/
hide_progress: true
extra_css: [explore, photos]
extra_js: [explore, photos]
---

<section class="photos-page">
  {% assign photos = site.data.photos | default: site.photos %}
  {% if photos and photos.size > 0 %}
    {% assign photo_records = '' | split: '' %}
    {% for photo in photos %}
      {% assign ts = photo.date | date: "%s" | plus: 0 %}
      {% assign ts_str = ts | append: "" %}
      {% assign ts_pad = ts_str | prepend: "0000000000000" | slice: -13, 13 %}
      {% assign rec = ts_pad | append: "::" | append: forloop.index0 %}
      {% assign photo_records = photo_records | push: rec %}
    {% endfor %}
    {% assign photo_records = photo_records | sort | reverse %}
    {% assign sorted_photos = '' | split: '' %}
    {% for rec in photo_records %}
      {% assign idx = rec | split: "::" | last | plus: 0 %}
      {% assign sorted_photos = sorted_photos | push: photos[idx] %}
    {% endfor %}

    {% assign photo_years = '' | split: '' %}
    {% assign all_photo_tags = '' | split: '' %}
    {% for photo in sorted_photos %}
      {% assign photo_year = photo.date | date: "%Y" %}
      {% assign photo_years = photo_years | push: photo_year %}
      {% if photo.tags and photo.tags.size > 0 %}
        {% assign all_photo_tags = all_photo_tags | concat: photo.tags %}
      {% endif %}
    {% endfor %}
    {% assign photo_years = photo_years | uniq | sort | reverse %}
    {% assign tag_groups = all_photo_tags | group_by_exp: 'tag', 'tag' %}
    {% assign all_photo_tags = all_photo_tags | uniq | sort_natural %}
    {% assign all_note_tags = '' | split: '' %}
    {% for note in site.data.notes %}
      {% if note.tags and note.tags.size > 0 %}{% assign all_note_tags = all_note_tags | concat: note.tags %}{% endif %}
    {% endfor %}
    {% assign all_note_tags = all_note_tags | uniq %}

    <section class="explore-panel" aria-labelledby="photos-explore-title">
      <div class="explore-head">
        <p class="explore-summary" id="photos-explore-title">
          <span class="visually-hidden">Explore photos</span><span aria-live="polite" id="photosResultSummary">{{ sorted_photos.size }} photos · {{ photo_years.last }}–{{ photo_years.first }}</span>
        </p>
      </div>
      <form class="explore-form" id="photosExploreForm" action="{{ '/photos/' | relative_url }}" method="get" role="search">
        <label class="explore-field">
          {% include explore-icon.html name="Search" %}<span class="visually-hidden">Search</span>
          <input class="explore-input" id="photosSearch" name="q" type="search" placeholder="Search places or tags…" autocomplete="off">
        </label>
        <label class="explore-field">
          {% include explore-icon.html name="Year" %}<span class="visually-hidden">Year</span>
          <select class="explore-select" id="photosYear" name="year">
            <option value="">All years</option>
            {% for year in photo_years %}<option value="{{ year }}">{{ year }}</option>{% endfor %}
          </select>
        </label>
        <label class="explore-field">
          {% include explore-icon.html name="Tag" %}<span class="visually-hidden">Tag</span>
          <select class="explore-select" id="photosTag" name="tag">
            <option value="">All tags</option>
            {% for tag in all_photo_tags %}<option value="{{ tag | downcase | escape }}">#{{ tag }}</option>{% endfor %}
          </select>
        </label>
      </form>
      <div class="explore-actions" aria-label="Photo browsing actions">
        <button class="explore-button" id="photosSurprise" type="button">{% include explore-icon.html name="Shuffle" %}Surprise me</button>
        <a class="explore-link" id="photosClear" href="{{ '/photos/' | relative_url }}">Clear filters</a>
      </div>
    </section>


    <div class="photo-grid" id="photoGrid">
      {%- for photo in sorted_photos %}
        {%- assign src = photo.src | default: photo.image | default: photo %}
        {%- assign web_src = src %}
        {%- if src contains '.heic' %}{%- assign web_src = src | replace: '.heic', '.webp' %}{%- endif %}
        {%- assign location = photo.location | default: photo.place | default: '' %}
        {%- assign taken = photo.date %}
        {%- assign photo_year = taken | date: "%Y" %}
        {%- assign tags = photo.tags | default: '' %}
        {%- assign tags_attr = '' %}
        {%- if tags and tags.size > 0 %}
          {%- assign tags_attr = tags | join: ',' | downcase %}
        {%- endif %}
        {%- assign photo_file = src | split: '/' | last | split: '.' | first %}
        {%- assign photo_id = 'photo-' | append: photo_file | slugify %}
        {%- assign note_trail_tag = '' %}
        {%- for tag in tags %}
          {%- if note_trail_tag == '' and all_note_tags contains tag %}{%- assign note_trail_tag = tag %}{%- endif %}
        {%- endfor %}

        {%- assign related_min = 999999 %}
        {%- assign related_tag = '' %}
        {%- if tags and tags.size > 0 %}
          {%- for tag in tags %}
            {%- assign tag_down = tag | downcase %}
            {%- unless tag_down == 'travels' or tag_down == 'travel' or tag_down == 'spain' or tag_down == 'italy' %}
              {%- assign tag_group = tag_groups | where: 'name', tag | first %}
              {%- assign related_count = tag_group.size | minus: 1 %}
              {%- if related_count > 0 and related_count < related_min %}
                {%- assign related_min = related_count %}
                {%- assign related_tag = tag %}
              {%- endif %}
            {%- endunless %}
          {%- endfor %}
        {%- endif %}

        <figure class="photo-card"
                id="{{ photo_id }}"
                data-photo-id="{{ photo_id }}"
                data-photo-src="{{ web_src | relative_url }}"
                data-photo-original="{{ src | relative_url }}"
                data-photo-location="{{ location | escape }}"
                data-photo-date="{{ taken | date: '%d %b %Y' }}"
                data-photo-note-tag="{{ note_trail_tag | downcase | escape }}"
                data-year="{{ photo_year }}"
                data-tags="{{ tags_attr }}"
                data-search="{{ location | append: ' ' | append: tags_attr | append: ' ' | append: photo_year | downcase | escape }}">
          <button class="photo-frame photo-open" type="button" aria-label="Open photo{% if location %} from {{ location | escape }}{% endif %}, {{ taken | date: '%d %B %Y' }}" data-photo-open>
            {% assign variants = site.data.previews[web_src] %}
            <img class="photo-img" width="480" height="360"
                 src="{{ variants['480'].src | default: web_src | relative_url }}"
                 {% if variants['900'] %}srcset="{{ variants['480'].src | relative_url }} 480w, {{ variants['900'].src | relative_url }} 900w"
                 sizes="(min-width: 980px) 450px, (min-width: 840px) calc(50vw - 40px), calc(100vw - 48px)"{% endif %}
                 alt="{% if photo.alt %}{{ photo.alt | escape }}{% elsif location %}Photo taken in {{ location | escape }} on {{ taken | date: '%d %B %Y' }}{% else %}Photo taken on {{ taken | date: '%d %B %Y' }}{% endif %}"
                 decoding="async"
                 {% if forloop.index <= 2 %}loading="eager"{% else %}loading="lazy"{% endif %}
                 {% if forloop.first %}fetchpriority="high"{% endif %}>
          </button>
          <figcaption class="photo-meta" id="{{ photo_id }}-caption">
            <div class="photo-line">
              {% if location %}<span class="photo-location">{{ location }}</span>{% endif %}
              {% if location and taken %}<span class="photo-sep" aria-hidden="true">·</span>{% endif %}
              {% if taken %}<time class="photo-date" datetime="{{ taken | date_to_xmlschema }}">{{ taken | date: "%d %b %Y" }}</time>{% endif %}
              <a class="photo-permalink" href="#{{ photo_id }}" aria-label="Link to this photo">Link</a>
            </div>
            {% if tags and tags.size > 0 %}
              <div class="photo-tags">
                {% for tag in tags %}<a class="photo-tag" href="{{ '/photos/' | relative_url }}?tag={{ tag | downcase | url_encode }}">#{{ tag }}</a>{% endfor %}
                {% if related_tag != '' %}
                  <a class="photo-related" href="{{ '/photos/' | relative_url }}?tag={{ related_tag | downcase | url_encode }}">{{ related_min }} more from #{{ related_tag }}</a>
                {% endif %}
              </div>
            {% endif %}
          </figcaption>
        </figure>
      {% endfor %}
    </div>

    <section class="explore-empty" id="photosEmpty" hidden>
      <h2 class="home-section-title">{% include section-title.html icon="search" title="No photos found" %}</h2>
      <p>Try a different place or <a href="{{ '/photos/' | relative_url }}">clear all filters</a>.</p>
    </section>

    <dialog class="photo-viewer" id="photoViewer" aria-labelledby="photoViewerLocation" aria-describedby="photoViewerDate">
      <div class="photo-viewer-shell">
        <div class="photo-viewer-bar">
          {% include sketch.html name="photos" %}
          <div aria-live="polite" aria-atomic="true">
            <h2 id="photoViewerLocation">Photos</h2>
            <p id="photoViewerDate"></p>
          </div>
          <button type="button" data-photo-close aria-label="Close" title="Close (Esc)">
            <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5Q11 10 19 19M19 5Q14 9 5 19"/></svg>
          </button>
        </div>
        <div class="photo-viewer-stage">
          <img id="photoViewerImage" alt="Selected photo">
        </div>
        <div class="photo-viewer-actions">
          <div class="viewer-nav">
            <button type="button" data-photo-prev aria-label="Previous" title="Previous (←)">
              <svg width="34" height="24" viewBox="0 0 34 24" aria-hidden="true"><path d="M30 12Q18 11 3 12M11 5Q8 9 2 12Q7 14 11 19"/></svg>
            </button>
            <span id="photoPosition"></span>
            <button type="button" data-photo-next aria-label="Next" title="Next (→)">
              <svg width="34" height="24" viewBox="0 0 34 24" aria-hidden="true"><path d="M3 12Q20 11 31 12M23 5Q26 9 32 12Q27 14 23 19"/></svg>
            </button>
          </div>
          <a id="photoViewerNotes" hidden>Related notes</a>
          <button type="button" data-photo-copy aria-live="polite">Copy link</button>
          <a id="photoViewerOriginal" target="_blank" rel="noopener">Original
            <svg width="17" height="17" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16L16 4M6 4h10v10"/></svg>
          </a>
        </div>
      </div>
    </dialog>
  {% else %}
    <p class="muted">No photos yet.</p>
  {% endif %}
</section>
