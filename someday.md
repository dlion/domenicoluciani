---
layout: default
title: Someday
permalink: /someday/
updated: 2026-01-21
summary: "I finally saw the Northern Lights"
extra_css: [someday]
hide_progress: true
# Add done: true to tick a wish. Notes and links are optional.
wishes:
  - wish: Travel to at least six continents
    note: "I’ve been to Africa, Asia, Europe and North America. I’ll pick two more from Antarctica, Australia and South America."
  - wish: See the Northern Lights in person
    done: true
    note: Iceland · January 2026
    story: /now/#now-20260204
    photos: /photos/?tag=iceland
  - wish: Live abroad
    done: true
    note: Barcelona, Las Palmas and Málaga
  - wish: Ride in a hot air balloon
  - wish: Go skydiving
  - wish: Go on safari in South Africa
  - wish: Buy an apartment
  - wish: Visit Japan
    done: true
    note: April 2024
    photos: /photos/?tag=japan&year=2024
  - wish: Have a dog
  - wish: Surf in Hawaii
  - wish: Watch the sunrise and sunset in the Sahara
    done: true
    note: Morocco · October 2023
    photos: /photos/#photo-17873331617978707
  - wish: Sail around the Caribbean
  - wish: Watch a bullfight in Spain
    done: true
    note: Málaga · August 2024
  - wish: Get married
  - wish: Swim with whales
  - wish: Play the ukulele
  - wish: Learn a fifth language
---

{% assign finished = page.wishes | where: 'done', true | size %}
<article class="wishbook">
  <header>
    <h1 class="ink-title">{% include section-title.html icon="someday" title=page.title %}</h1>
    <p class="wish-count">
      <svg aria-hidden="true" width="70" height="10" viewBox="0 0 70 10" preserveAspectRatio="none">
        <path d="M2 6Q21 3 68 5" stroke="var(--border)" stroke-width="2" fill="none"/>
        <path d="M2 6Q21 3 68 5" pathLength="{{ page.wishes.size }}" stroke-dasharray="{{ finished }} {{ page.wishes.size }}" stroke="currentColor" stroke-width="3" stroke-linecap="round" fill="none"/>
      </svg>
      {{ finished }} of {{ page.wishes.size }} done
    </p>
  </header>
  <p class="wish-intro">Things I’d love to do, places I’d like to see, and a few I can already cross off.</p>
  <ul role="list">
    {% for item in page.wishes %}
    <li{% if item.done %} class="fulfilled"{% endif %}>
      <svg class="wish-mark" aria-hidden="true" viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
        <path d="M5 8Q12 6 24 6L25 25Q16 25 5 27L4 7"/>
        {% if item.done %}<path stroke-width="2.8" d="M8 15Q12 18 14 22Q22 9 30 3"/>{% endif %}
      </svg>
      <div>
        <span class="visually-hidden">{% if item.done %}Done{% else %}Someday{% endif %} · </span>
        <span class="wish-text">{{ item.wish | escape }}</span>
        {% if item.note or item.story or item.photos %}
        <div class="wish-note">
          {% if item.note %}<span>{{ item.note | escape }}</span>{% endif %}
          {% if item.story %}<a href="{{ item.story | relative_url }}" aria-label="Story · {{ item.wish | escape }}">{% include sketch.html name="journal" %}Story</a>{% endif %}
          {% if item.photos %}<a href="{{ item.photos | relative_url | escape }}" aria-label="Photos · {{ item.wish | escape }}">{% include sketch.html name="photos" %}Photos</a>{% endif %}
        </div>
        {% endif %}
      </div>
    </li>
    {% endfor %}
  </ul>
</article>
