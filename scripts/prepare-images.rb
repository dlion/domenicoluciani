#!/usr/bin/env ruby
# frozen_string_literal: true

# Run before Jekyll when adding photos, timeline images or covers.
require 'date'
require 'digest'
require 'fileutils'
require 'json'
require 'yaml'

Dir.chdir(File.expand_path('..', __dir__))
output = 'assets/previews'
FileUtils.mkdir_p(output)
manifest = '_data/previews.json'
previous = File.exist?(manifest) ? JSON.parse(File.read(manifest)) : {}
jobs = {}
YAML.safe_load_file('_data/photos.yml', permitted_classes: [Date]).each do |photo|
  path = photo.is_a?(String) ? photo : photo['src'] || photo['image']
  jobs[path.sub(/\.heic$/i, '.webp')] = [480, 900] if path&.start_with?('/assets/')
end
File.read('_data/now.yml').scan(/src="(\/assets\/images\/about\/travels\/[^"]+)"/).flatten.each { |p| jobs[p] = [320, 640] }
YAML.safe_load_file('_data/about_photos.yml').each { |p| jobs[p.fetch('src')] = [720] }
Dir['assets/images/covers/*.{png,jpg,jpeg,webp}'].each { |path| jobs["/#{path}"] = [800, 1600] }
Dir['assets/images/posts/*.{jpg,jpeg,png}'].each do |path|
  jobs["/#{path}"] = [1600] if File.size(path) > 100_000
end
jobs['/assets/images/profile.png'] = [160]

def resize(source, width, cropped)
  geometry = cropped ? "#{width}x#{width * 3 / 4}" : "#{width}x"
  args = ['magick', source, '-auto-orient', '-colorspace', 'sRGB', '-strip']
  if cropped
    args += ['-thumbnail', "#{geometry}^", '-gravity', 'center', '-extent', geometry]
  else
    args += ['-thumbnail', "#{geometry}>"]
  end
  args + ['-quality', cropped ? '80' : '84']
end

results = {}
jobs.sort.each do |url, widths|
  source = url.delete_prefix('/')
  raise "Missing source: #{url}" unless File.file?(source)
  cropped = url.start_with?('/assets/images/photos/')
  digest = Digest::SHA256.file(source).hexdigest
  record = results[url] = {}
  widths.each do |width|
    args = resize(source, width, cropped)
    key = Digest::SHA256.hexdigest([digest, *args].join("\0"))[0, 16]
    dest = "#{output}/#{key}-#{width}.webp"
    cached = previous.dig(url, width.to_s)
    reuse_source = cached && cached['key'] == key && cached['src'] == url
    unless File.exist?(dest) || reuse_source
      abort "Conversion failed: #{url}" unless system(*args, dest)
    end
    if File.exist?(dest) && File.size(dest) >= File.size(source) && !cropped
      FileUtils.rm(dest)
    end
    target = File.exist?(dest) ? dest : source
    record[width] = { key: key, src: "/#{target}" }
    if width == 800 && url.start_with?('/assets/images/covers/')
      bright = cached['bright'] if cached && cached['key'] == key
      if bright.nil?
        sample = IO.popen(['magick', target, '-thumbnail', '32x32', '-background', 'black',
                           '-alpha', 'remove', '-colorspace', 'Gray', '-format', '%[fx:mean]', 'info:'], &:read)
        bright = Float(sample) >= 0.64
      end
      record[width][:bright] = bright
    end
    if [320, 640].include?(width) || url.start_with?('/assets/images/posts/')
      size = cached && cached['key'] == key && cached['size']
      size ||= IO.popen(['magick', 'identify', '-format', '%w %h', target], &:read).split.map(&:to_i)
      raise "Invalid dimensions: #{url}" unless size.size == 2 && size.all?(&:positive?)
      record[width][:size] = size
    end
  end
end
File.write(manifest, JSON.pretty_generate(results) + "\n")
puts "Prepared #{results.size} sources"
