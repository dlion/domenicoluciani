require 'tmpdir'
require 'open3'

def run(script, *args, success: true)
  output, status = Open3.capture2e(RbConfig.ruby, File.expand_path("../scripts/#{script}.rb", __dir__), *args)
  abort "#{args.inspect}: #{output}" unless status.success? == success
end

Dir.mktmpdir do |dir|
  Dir.chdir(dir) do
    run('new-post', 'Tiny test', '--description', 'A: test', '--tags', 'go,ruby', '--cover', '/assets/test.jpg')
    draft = '_drafts/tiny-test.md'
    day = '2025-03-01'
    run('post', 'check', draft, day, success: false)
    File.open(draft, 'a') { |io| io.puts 'A paragraph.' }
    run('post', 'check', draft, day, success: false)
    Dir.mkdir('assets')
    File.write('assets/test.jpg', 'fixture')
    original = File.read(draft)
    run('post', 'publish', draft, '2025-02-29', success: false)
    run('post', 'publish', '_drafts/../tiny-test.md', day, success: false)
    run('post', 'check', draft, day)
    abort if File.exist?('_posts') || File.read(draft) != original
    run('post', 'publish', draft, day)
    target = "_posts/#{day}-tiny-test.md"
    abort if File.exist?(draft) || File.read(target) != original
    File.write(draft, original + 'new version')
    run('post', 'publish', draft, day, success: false)
    abort unless File.exist?(draft) && File.read(target) == original
  end
end
puts 'Draft validation, dry run, publication and collision checks passed'
