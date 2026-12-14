# frozen_string_literal: true

require 'json'
require 'set'
require 'date'
require 'yaml'

Dir.chdir(File.expand_path('..', __dir__))
manifest = JSON.parse(File.read('_data/previews.json'))
expected = Set.new
site = ARGV.include?('--site')
manifest.each do |source, variants|
  variants.each_value do |variant|
    path = variant.fetch('src')
    next if path == source
    abort "Unexpected preview #{path}" unless path.match?(%r{\A/assets/previews/[0-9a-f]{16}-\d+\.webp\z})
    file = path.delete_prefix('/')
    expected << file
    file = "_site/#{file}" if site
    abort "Invalid preview #{file}" unless File.file?(file) && File.binread(file, 12)&.match?(/\ARIFF....WEBP/m)
  end
end

photos = YAML.safe_load_file('_data/photos.yml', permitted_classes: [Date])
local = photos.filter_map do |photo|
  path = photo.is_a?(String) ? photo : photo['src'] || photo['image']
  path.sub(/\.heic$/i, '.webp') if path&.start_with?('/assets/')
end
local.each do |path|
  %w[480 900].each do |width|
    abort "Missing #{width}px preview for #{path}" unless manifest.dig(path, width, 'src')&.start_with?('/assets/previews/')
  end
end

if site
  require 'nokogiri'
  gallery = Nokogiri::HTML5(File.read('_site/photos/index.html'))
  cards = gallery.css('.photo-card')
  abort 'Incomplete gallery' unless cards.size == photos.size
  cards.each do |card|
    path = card['data-photo-src']
    next unless path&.start_with?('/assets/')
    img = card.at_css('.photo-img')
    variants = manifest.fetch(path)
    abort "Missing viewer image #{path}" unless File.size?("_site#{path}")
    abort "Wrong thumbnail #{path}" unless img['src'] == variants.fetch('480').fetch('src') &&
      img['srcset'].to_s.include?(variants.fetch('900').fetch('src'))
  end
else
  # Only remove generated files left behind by a previous build cache.
  Dir.glob('assets/previews/*.webp').each do |file|
    next unless File.basename(file).match?(/\A[0-9a-f]{16}-\d+\.webp\z/)
    File.delete(file) unless expected.include?(file)
  end
end
puts "#{expected.size} previews checked for #{local.size} gallery images and other content"
