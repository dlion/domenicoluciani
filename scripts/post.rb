# frozen_string_literal: true

require 'date'
require 'fileutils'
require 'yaml'

ENV['TZ'] = 'Europe/Madrid'
action, file, day = ARGV
abort 'Usage: ruby scripts/post.rb check|publish _drafts/slug.md [YYYY-MM-DD]' unless
  %w[check publish].include?(action) && file && ARGV.length <= 3
abort 'Use a Markdown file directly in _drafts/' unless
  file.match?(%r{\A_drafts/[\p{L}\p{N}][\p{L}\p{N}_-]*\.md\z}) &&
  File.file?(file) && !File.symlink?(file) && !File.symlink?('_drafts')
abort 'Refusing a symlinked _posts directory' if File.symlink?('_posts')

begin
  header, body = File.read(file).match(/\A---[ \t]*\r?\n(.*?)^---[ \t]*\r?\n(.*)\z/m)&.captures
  abort 'Expected YAML front matter between --- lines' unless header
  meta = YAML.safe_load(header, permitted_classes: [Date, Time])
  abort 'Expected post front matter' unless meta.is_a?(Hash) && meta['layout'] == 'post'
  abort 'Use YYYY-MM-DD' if day && !day.match?(/\A\d{4}-\d\d-\d\d\z/)
  date = day ? Date.iso8601(day) : Date.today
  if meta.key?('date')
    abort 'Front matter date differs from publication date' unless DateTime.parse(meta['date'].to_s).to_date == date
  end
rescue Psych::Exception, Date::Error => e
  abort "Invalid metadata or date: #{e.message}"
end

errors = []
%w[title description].each do |field|
  errors << "Missing #{field}" unless meta[field].is_a?(String) && !meta[field].strip.empty?
end
tags = meta['tags']
errors << 'Provide a list of tags' unless tags.is_a?(Array) && tags.any? &&
  tags.all? { |tag| tag.is_a?(String) && !tag.strip.empty? }
errors << 'Empty article' if body.strip.empty?
errors << 'Draft is marked as unpublished' unless meta.fetch('published', true) == true && !meta['draft']
cover = meta['image'] || meta['cover']
if cover
  local = cover.to_s.delete_prefix('/')
  errors << 'Invalid or missing cover' unless cover.to_s.match?(%r{\Ahttps?://[^/\s]+(?:/\S*)?\z}) ||
    (local.start_with?('assets/') && !local.split('/').include?('..') && File.file?(local))
end
target = "_posts/#{date.iso8601}-#{File.basename(file)}"
errors << "Already exists: #{target}" if File.exist?(target) || File.symlink?(target)
abort errors.join("\n") unless errors.empty?

puts "Ready for #{target}"
warn 'Future post requires a new build on or after publication.' if date > Date.today
exit if action == 'check'

FileUtils.mkdir_p('_posts')
# Exclusive creation protects existing posts even if two commands race.
File.open(target, 'wx') { |out| IO.copy_stream(file, out) }
File.delete(file)
puts "Moved to #{target}. Review and commit the file to publish."
