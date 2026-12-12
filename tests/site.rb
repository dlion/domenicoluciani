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
%w[notes search].each do |key|
  urls = JSON.parse(read("#{key}.json")).map { |n| n['url'] }.grep(%r{^/notes/#})
  check(urls.sort == notes.sort, "Broken anchors in #{key}.json")
end

urls = Nokogiri::XML(read('sitemap.xml')) { |cfg| cfg.strict }.remove_namespaces!.xpath('//loc').map { |loc| URI(loc.text).path }
articles = JSON.parse(read('posts.json')).map { |post| post['url'] }
archive = []
check(!urls.empty?, 'Empty sitemap')
urls.each do |path|
  page = doc(path)
  ids = page.css('[id]').map { |node| node['id'] }
  check(ids.uniq.size == ids.size, "Duplicate IDs in #{path}")
  check(page.css('h1').size == 1, "Heading hierarchy: #{path}")
  if path == '/' || path.start_with?('/page/')
    links = page.css('.post-card-title a').map { |node| node['href'] }
    check(!links.empty?, "Empty page: #{path}")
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

updates = doc('index.html').css('.garden-sections section')
check(updates.size == 2, 'Expected two garden sections')
check(updates.map { |s| s.at_css('h3')['id'] }.uniq.size == 2, 'Repeated section')
dates = updates.map { |s| Date.iso8601(s.at_css('time')['datetime']) }
check(dates == dates.sort.reverse, 'Garden updates out of order')
updates.each do |section|
  check(!section.at_css('svg path')['d'].empty?, 'Missing section icon')
  check(section.css('a').size == 1, 'Expected one link per update')
  link = section.at_css('a.garden-entry')
  check(link && link.at_css('.ink-arrow'), 'Missing garden entry or arrow')
  check(!link.text.include?('**'), 'Unrendered Markdown in garden entry')
  path, anchor = link['href'].split('#')
  check(!link.text.strip.empty?, 'Empty update')
  check(doc(path).at_css("[id='#{anchor}']"), "Missing #{anchor}") if anchor
end
check(doc('page/2/').css('.garden-log').empty?, 'Updates repeated in archive')
puts "#{urls.size} URLs, #{articles.size} articles, #{notes.size} notes, RSS, garden and draft checks passed"
