# frozen_string_literal: true

require 'fileutils'
require 'yaml'

title = ARGV.join(' ').strip
abort 'Usage: scripts/new-post.sh "Article title"' if title.empty?
slug = title.unicode_normalize(:nfkd).gsub(/\p{Mn}/, '').downcase
            .gsub(/[^\p{L}\p{N}]+/, '-').gsub(/\A-|-\z/, '')
abort 'Title needs at least one letter or number' if slug.empty?

_, front, body = File.read(File.expand_path('../_templates/post.md', __dir__)).split(/^---[ \t]*\n/, 3)
metadata = YAML.safe_load(front).merge('title' => title)
content = YAML.dump(metadata) + "---\n" + body
FileUtils.mkdir_p('_drafts')
file = "_drafts/#{slug}.md"
begin
  File.open(file, 'wx') { |io| io.write(content) }
rescue Errno::EEXIST
  abort "Draft already exists: #{file}"
end
puts "Created #{file}"
