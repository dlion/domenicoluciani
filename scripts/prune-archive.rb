# jekyll-paginate counts monthly bookmarks too. Leave missing archive pages
# to GitHub Pages so it serves 404.html with the correct HTTP status.
require 'nokogiri'
require 'uri'

Dir.chdir(File.expand_path('../_site', __dir__)) do
  sitemap = Nokogiri::XML(File.read('sitemap.xml')) { |config| config.strict }
  paths = sitemap.remove_namespaces!.xpath('//loc').map { |loc| URI(loc.text).path }
  abort 'Missing 404 page' unless File.file?('404.html')
  abort 'Missing archive root' unless paths.include?('/')

  Dir.glob('page/*/index.html').each do |file|
    next unless file.match?(%r{\Apage/\d+/index\.html\z})
    page = Nokogiri::HTML5(File.read(file))
    directory = File.dirname(file)
    listed = paths.include?("/#{directory}/")
    placeholder = page.at_css('main > .not-found')
    next if listed && !placeholder
    abort "Unexpected archive content in #{file}" if listed || !placeholder || page.at_css('#entries')

    File.delete(file)
    Dir.rmdir(directory) if Dir.empty?(directory)
    puts "Excluded placeholder #{file}"
  end
end
