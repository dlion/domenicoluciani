# frozen_string_literal: true

require 'cgi'
require 'fileutils'
require 'nokogiri'
require 'set'

# Keep only navigable links, grouped by source for the weekly report.
destinations = Set.new
Dir.glob('_site/**/*.html').sort.each do |path|
  page = Nokogiri::HTML5(File.read(path))
  links = page.css('main a[href], header a[href], footer a[href]').filter_map do |a|
    next if a.ancestors('.post-share, .share-links').any?

    href = a['href'].strip.sub(/#.*/, '')
    href = "https:#{href}" if href.start_with?('//')
    next unless href.match?(%r{\Ahttps?://}i)
    next if href.match?(%r{\Ahttps?://(?:www\.)?domenicoluciani\.com(?:[/:?]|\z)}i)
    next if href.match?(%r{\Ahttps?://(?:www\.)?(?:news\.ycombinator\.com/submitlink|reddit\.com/submit|linkedin\.com/shareArticle|facebook\.com/sharer|twitter\.com/intent|x\.com/intent)}i)

    href
  end.uniq
  next if links.empty?

  destinations.merge(links)
  output = path.sub(%r{\A_site/}, 'link-sources/')
  FileUtils.mkdir_p(File.dirname(output))
  File.open(output, 'w') do |file|
    links.each { |href| file.puts %(<a href="#{CGI.escapeHTML(href)}">Link</a>) }
  end
end
abort 'No external links found' if destinations.empty?
puts "#{destinations.size} distinct external URLs"
