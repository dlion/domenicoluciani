# Run after a production build from the repository root.
require 'nokogiri'
require 'json'
require 'uri'
require 'tmpdir'
require 'yaml'
require 'date'

def check(condition, message)
  abort message unless condition
end

def read(path)
  File.read("_site/#{path}")
end

def doc(path)
  Nokogiri::HTML5(read(path.end_with?('/') ? "#{path}index.html" : path))
end

notes = doc('notes/').css('.note-item').map { |el| "/notes/##{el['id']}" }
check(notes.uniq.size == notes.size && !notes.include?('/notes/#'), 'Missing or duplicate ID')
note_urls = JSON.parse(read('notes.json')).map { |note| note.fetch('url') }
check(note_urls.sort == notes.sort, 'Broken anchors in notes.json')
check(!File.exist?('_site/search.json'), 'Unexpected legacy search index')

urls = Nokogiri::XML(read('sitemap.xml')) { |cfg| cfg.strict }.remove_namespaces!.xpath('//loc').map { |loc| URI(loc.text).path }
articles = JSON.parse(read('posts.json')).map { |post| post['url'] }
reading_paths = YAML.safe_load_file('_data/reading_paths.yml').values
post_urls = articles.select { |url| doc(url).at_css('.article-heading') }
slugs = post_urls.map { |url| File.basename(url, '.html') }
unknown = reading_paths.flatten.uniq - slugs
check(unknown.empty?, "Unknown reading path slugs: #{unknown.join(', ')}")
articles.each do |path|
  article = doc(path)
  check(!article.at_css('.post-content script[src^="http"], .post-content script[src^="//"], .post-content iframe[src^="http"]'), "Eager embed on #{path}")
  article.css('.external-media').each do |media|
    check(media.at_css('a[href^="https://"]') && article.at_css('script[src*="embeds.js"]'), "Missing embed fallback or loader on #{path}")
  end
  if post_urls.include?(path)
    suggestions = article.css('.related-reading a').map { |a| a['href'] }
    check(suggestions.uniq.size == 2 && suggestions.size == 2 && (suggestions - (post_urls - [path])).empty?, "Invalid suggestions: #{path}")
    slug = File.basename(path, '.html')
    expected = reading_paths.select { |group| group.include?(slug) }.flatten.uniq - [slug]
    actual = suggestions.map { |url| File.basename(url, '.html') }
    check(actual.take(expected.size) == expected.take(2), "Wrong reading path: #{path}")
  end
  guide = article.at_css('.article-map')
  if guide
    check(guide.at_css('.map-label .section-lettering'), "Missing Contents lettering: #{path}")
    targets = article.css('.post-content > h2').map { |h| "##{h['id']}" }
    links = guide.css('ol a')
    check(!targets.empty? && links.map { |a| a['href'] } == targets && targets.uniq == targets, "Wrong section targets: #{path}")
    check(links.none? { |a| a.text.strip.empty? }, "Empty section link: #{path}")
  end
  if article.at_css('.dated-page')
    check(article.at_css('.entry-byline svg path') && article.at_css('.entry-byline time[datetime]'), "Missing page category or date: #{path}")
    check(!article.at_css('.page-desc'), "Duplicate introduction: #{path}")
  end
  check(article.at_css('.article-heading h1, .entry-heading h1') && article.at_css('.post-content'), "Missing article layout: #{path}")
end
check(doc('/2024/05/07/create-dns-resolver.html').at_css('.article-map'), 'Missing guide for DNS tutorial')
check(!doc('/2025/11/14/the-physics-of-software-development.html').at_css('.article-map'), 'Unexpected guide on short post')
%w[about photos notes now tags search bookmarks someday stats].each do |section|
  heading = doc("/#{section}/").at_css('h1.ink-title')
  check(heading && !heading.text.strip.empty? && heading.at_css('.section-lettering[aria-hidden="true"] path'), "Missing illustrated heading: #{section}")
end
archive = doc('bookmarks/')
months = archive.css('.collection')
paths = JSON.parse(read('bookmarks.json')).map { |m| m.fetch('url') }
check(!paths.empty? && months.map { |m| m.at_css('h2 a')['href'] } == paths, 'Bookmark archive order')
months.each_with_index do |month, i|
  page = doc(paths[i])
  links = month.css('li a').map { |a| a['href'] }
  check(!links.empty? && links == page.css('.month-list li a').map { |a| a['href'] }, "Missing links in #{paths[i]}")
  check(month.at_css('small').text.to_i == links.size && page.at_css('h1 small').text.to_i == links.size, 'Wrong bookmark count')
  check(page.at_css('.back-to-shelf')['href'] == "/bookmarks/##{month['id']}", 'Missing return link')
  check(page.at_css('.month-nav [rel=prev]')&.[]('href') == (i.zero? ? nil : paths[i-1]), 'Wrong newer month')
  check(page.at_css('.month-nav [rel=next]')&.[]('href') == paths[i+1], 'Wrong older month')
end

previews = File.exist?('_data/previews.json') ? JSON.parse(File.read('_data/previews.json')) : {}
previews.each do |source, variants|
  variants.each_value do |variant|
    check(File.size?("_site#{variant.fetch('src')}"), "Missing preview for #{source}")
  end
end
cards = doc('/photos/').css('.photo-card')
check(!cards.empty?, 'Empty photo gallery')
cards.each_with_index do |card, index|
  full = card['data-photo-src']
  img = card.at_css('.photo-img')
  check(img['loading'] == (index < 2 ? 'eager' : 'lazy'), "Photo loading order: #{full}")
  next unless full.start_with?('/assets/')
  check(File.size?("_site#{full}"), "Missing full image: #{full}")
  variants = previews[full]
  unless variants
    check(img['src'] == full, "Missing fallback: #{full}")
    next
  end
  check(img['src'] != full && img['src'] == variants.dig('480', 'src'), "Full image in grid: #{full}")
  check(img['srcset'].include?(variants.dig('900', 'src')) && img['sizes'], "Missing responsive version: #{full}")
end
diary = doc('/now/')
timeline = YAML.safe_load_file('_data/now.yml', permitted_classes: [Date]).fetch('timeline')
keys = timeline.map { |item| item.fetch('date').strftime('now-%Y%m%d') }.sort.reverse
entries = diary.css('.diary-latest, .diary-entry')
check(keys.uniq == keys && entries.map { |entry| entry['id'] } == keys, 'Missing or misplaced diary entry')
check(diary.css('.diary-latest').size == 1, 'Expected one latest update')
check(diary.css('.diary details details').empty?, 'Nested disclosures in Now')
check(diary.css('.diary-latest .diary-topic[open]').empty?, 'Latest topics should start collapsed')
entries.each do |entry|
  check(entry.at_css('.timeline-body') && entry.at_css('time'), "Incomplete diary entry #{entry['id']}")
  next unless (link = entry.at_css('.diary-photos'))
  filters = URI.decode_www_form(URI(link['href']).query).to_h
  check(cards.any? { |c| c['data-tags'].split(',').include?(filters['tag']) && c['data-year'] == filters['year'] }, 'Empty diary gallery')
end
diary.css('.timeline-body img').each do |image|
  check(image['loading'] == 'lazy', 'Eager timeline image')
end
check(doc('/about/').css('head [href*="leaflet"], script[src*="leaflet"]').empty?, 'Eager map dependency')
about = doc('/about/')
%w[experience places-ive-been open-source].each do |id|
  check(about.at_css("##{id} .section-lettering"), "Missing illustrated About section: #{id}")
end
check(about.css('.about-links a .section-lettering, .about-next a .section-lettering').size == 5, 'Incomplete About links')
check(about.at_css('.about-links a[href="/someday/"]'), 'Missing Someday link')
wishbook = doc('someday/')
wishes = wishbook.css('.wishbook li')
check(!wishes.empty? && wishbook.at_css('.wish-count').text.strip == "#{wishes.count { |w| w['class'] == 'fulfilled' }} of #{wishes.size} done", 'Incorrect wish count')
wishbook.css('.wish-note a').each do |link|
  url = URI(link['href'])
  target = doc(url.path)
  check(target.at_css("[id='#{url.fragment}']"), 'Missing wish destination') if url.fragment
  filters = URI.decode_www_form(url.query || '').to_h
  next unless filters['tag']
  check(target.css('.photo-card').any? { |card| card['data-tags'].split(',').include?(filters['tag']) && (!filters['year'] || filters['year'] == card['data-year']) }, 'Empty wish gallery')
end
locations = YAML.load_file('_data/about_places.yml')
check(about.css('[data-place-entry]').size == locations.size, 'Missing atlas entries')
check(doc('/404.html').at_css('link[href*="/directory.css"]'), 'Missing 404 styles')
archive = []
archive_size = 1 + urls.count { |url| url.start_with?('/page/') }
check(!urls.empty?, 'Empty sitemap')
urls.each do |path|
  page = doc(path)
  {
    'reading' => '.post-content',
    'code' => '.highlighter-rouge .highlight pre, .highlighter-rouge pre.highlight',
    'tags' => '.tags-page',
    'diagrams' => 'code.language-mermaid, .mermaid'
  }.each do |script, selector|
    loaded = page.css("script[src*='/assets/js/#{script}.js']")
    check(loaded.size == (page.at_css(selector) ? 1 : 0), "Incorrect #{script} script loading on #{path}")
  end
  {
    'home' => '.home-hero, .post-list',
    'post' => '.post-header',
    'directory' => '.search, .not-found, .tags-page',
    'article-map' => '.article-map'
  }.each do |sheet, selector|
    count = page.css("link[href*='/assets/css/#{sheet}.css']").size
    check(count == (page.at_css(selector) ? 1 : 0), "Incorrect #{sheet} styles on #{path}")
  end
  if page.at_css('.highlight, .highlighter-rouge')
    check(page.at_css('link[href*="/code.css"]'), "Missing code CSS on #{path}")
  end
  ids = page.css('[id]').map { |node| node['id'] }
  check(ids.uniq.size == ids.size, "Duplicate IDs in #{path}")
  check(page.css('h1').size == 1, "Heading hierarchy: #{path}")
  if path == '/' || path.start_with?('/page/')
    number = path == '/' ? 1 : Integer(path.split('/').last)
    expected_title = number == 1 ? 'Domenico Luciani' : "Tech Garden · #{number} of #{archive_size} — Domenico Luciani"
    check(page.at_css('title').text == expected_title, "Wrong archive title: #{path}")
    %w[meta[property="og:title"] meta[name="twitter:title"]].each do |selector|
      check(page.at_css(selector)['content'] == expected_title, "Wrong social title: #{path}")
    end
    links = page.css('.post-card-title a').map { |node| node['href'] }
    check(!links.empty?, "Empty page: #{path}")
    page.css('.post-card').each do |card|
      target = card.at_css('.post-card-title a')['href']
      detail = doc(target)
      estimate = card.at_css('.reading-time')
      kind = card.at_css('.entry-kind')
      if detail.at_css('.dated-page')
        check(!estimate && kind && kind.text.strip == detail.at_css('.entry-kind').text.strip, "Wrong page label: #{target}")
      else
        check(!kind && estimate && estimate.text.strip == detail.at_css('.reading-time').text.strip, "Wrong reading time: #{target}")
      end
    end
    archive.concat(links)
  end
  page.css('main a[href]').each do |link|
    href = link['href']
    next unless href.start_with?('/') && !href.start_with?('//')
    target = href.split(/[?#]/).first
    check(File.exist?("_site#{target}"), "Broken link in #{path}: #{href}")
  end
  meta = page.css('meta[property]').to_h { |node| [node['property'], node['content']] }
  next unless meta['og:image']
  src = URI(meta['og:image']).path
  next unless File.file?("_site#{src}")
  dimensions = [meta['og:image:width'], meta['og:image:height']].map(&:to_i)
  check(dimensions.all?(&:positive?), "Missing cover size: #{src}")
end
check(archive.sort == articles.sort, 'Archive must list every article once')
feed = Nokogiri::XML(read('feed.xml')) { |cfg| cfg.strict }.remove_namespaces!
check(!feed.xpath('//item').empty?, 'Empty RSS')
check(feed.xpath('//encoded').size == feed.xpath('//item').size, 'Missing feed bodies')
feed.xpath('//encoded').each do |entry|
  Nokogiri::HTML5.fragment(entry.text).css('[href],[src]').each do |el|
    %w[href src].each do |key|
      check(!el[key] || el[key].match?(/^[a-z][a-z0-9+.-]*:/i), "Relative RSS URL: #{el[key]}")
    end
  end
end
script = File.expand_path('scripts/new-post.sh')
Dir.mktmpdir do |dir|
  Dir.chdir(dir) do
    title = 'CI/CD & "R&D": caffè'
    check(system(script, title), 'Generator failed')
    file = Dir['_drafts/*.md'].fetch(0)
    check(YAML.safe_load(File.read(file))['title'] == title, 'Title changed')
    check(!system(script, title, err: File::NULL), 'Overwrote draft')
    check(!system(script, '!', err: File::NULL), 'Accepted empty slug')
  end
end

home = doc('index.html')
check(home.css('.home-section-title .section-lettering path').any?, 'Missing home lettering')
check(home.css('.home-section-title .visually-hidden').map(&:text) == ['Garden updates', 'Latest entries'], 'Missing home heading labels')
updates = home.css('.garden-sections section')
check(updates.size == 2, 'Expected two garden sections')
check(updates.map { |s| s.at_css('h3')['id'] }.uniq.size == 2, 'Repeated section')
dates = updates.map { |s| Date.iso8601(s.at_css('time')['datetime']) }
check(dates == dates.sort.reverse, 'Garden updates out of order')
updates.each do |section|
  check(!section.at_css('svg path')['d'].empty?, 'Missing section icon')
  check(section.css('a').size == 1, 'Expected one link per update')
  link = section.at_css('a.garden-entry')
  check(link && link.at_css('.ink-arrow'), 'Missing garden entry or arrow')
  check(!link.text.include?('**') && !link.text.match?(/\[[^\]]*\]\(|\[[^\]]*…$/), 'Unrendered Markdown in garden entry')
  path, anchor = link['href'].split('#')
  check(!link.text.strip.empty?, 'Empty update')
  check(doc(path).at_css("[id='#{anchor}']"), "Missing #{anchor}") if anchor
end
check(doc('page/2/').css('.garden-log').empty?, 'Updates repeated in archive')


rss_page = doc('/rss/')
preview_links = rss_page.css('.feed-sheet > .feed-list a').map { |link| link['href'] }
check(preview_links == feed.xpath('//item/link').map { |node| URI(node.text).path }, 'RSS preview differs from feed')
older_links = rss_page.css('.feed-year a').map { |link| link['href'] }
all_links = preview_links + older_links
check(all_links.uniq.size == all_links.size && all_links.sort == (articles + paths).sort, 'Incomplete RSS archive')
stylesheet = Nokogiri::XSLT(read('assets/rss.xsl'))
check(stylesheet.transform(Nokogiri::XML(read('feed.xml'))).xpath('//li').size == preview_links.size, 'Invalid RSS stylesheet')

%w[notes photos].each do |section|
  page = doc("/#{section}/")
  check(page.at_css('.explore-empty a')['href'] == "/#{section}/", "No reset for #{section}")
  check(page.at_css('script[src*="/explore.js"]'), "Missing shared filters for #{section}")
end

journal = doc('/stats/')
rows = journal.css('.stats-table-wrap tbody tr').map { |row| row.css('td').map { |cell| Integer(cell.text) } }
check(rows.sum { |row| row[1] } == articles.size, 'Yearly original totals differ from archive')
check(rows.sum { |row| row[2] } == paths.size, 'Yearly bookmark totals differ from archive')
check(rows.sum { |row| row[4] } == notes.size, 'Yearly note totals differ from archive')
check(journal.css('.year-output').size == [10, rows.size].min, 'Unexpected history length')
check(journal.css('.queue-list a').size <= 3, 'Review queue too long')

articles.each do |path|
  page = doc(path)
  check(page.at_css("article > .post-content"), "Missing shared typography on #{path}")
  next unless page.at_css('.footnotes')
  check(page.at_css('link[href*="footnotes.css"]'), "Missing footnote styles on #{path}")
  check(page.at_css('#article-footnotes .section-lettering'), "Missing footnote heading on #{path}")
  page.css('a.footnote').each do |ref|
    note = page.at_xpath('//*[@id=$id]', nil, { 'id' => ref['href'].delete_prefix('#') })
    check(note && note.css('.reversefootnote[aria-label]').any? { |a| a['href'] == "##{ref.parent['id']}" }, "Broken round trip on #{path}")
  end
end

puts "#{urls.size} URLs, #{articles.size} articles, #{notes.size} notes, RSS, garden and draft checks passed"

require_relative 'posts'
