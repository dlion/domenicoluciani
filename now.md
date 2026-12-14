---
layout: page
title: Now
sketch: now
permalink: /now/
hide_progress: true
updated: 2025-10-04
extra_css: [timeline, now]
---

<p class="now-intro">What I’m up to these days. <span>Inspired by <a href="https://nownownow.com/about">nownownow.com</a>.</span></p>

{% assign base_timeline = site.data.now.timeline | default: site.now.timeline %}
{% if base_timeline %}
{% assign timeline_entries = base_timeline | sort: "date" | reverse %}
<ol class="timeline">
  {% for entry in timeline_entries %}
  <li class="timeline-item" id="now-{{ entry.date | date: '%Y%m%d' }}">
    <div class="timeline-dot" aria-hidden="true"></div>
    <div class="timeline-body">
      <div class="timeline-head">
        {% capture display_date %}
          {% if entry.date %}
            {{ entry.date | date: "%d %b %Y" }}
          {% else %}
            Update
          {% endif %}
        {% endcapture %}
        <h3>{{ display_date | strip }}</h3>
      </div>
      {% capture heading_prefix %} id="now-{{ entry.date | date: "%Y%m%d" }}-{% endcapture %}
      {% assign body_html = entry.body | markdownify | replace: ' id="', heading_prefix %}
      {% include inline-images.html html=body_html %}
    </div>
  </li>
  {% endfor %}
</ol>
{% endif %}

---

Want to say hi? 👋🏻 You’ll find my links in the footer. 👇🏻
