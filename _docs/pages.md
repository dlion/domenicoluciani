# Publishing Tech Garden

This workflow requires the responsive gallery and scripts/prepare-images.rb from the image optimization change. Keep those sources in Git. Leave assets/previews/ and _data/previews.json untracked. The workflow never commits generated files.

## One-time migration

1. Apply the automation changes alongside the responsive gallery. If you already staged generated images, unstage those paths before committing. Check with `git ls-files assets/previews _data/previews.json` (expect no output).
2. Push the sources to gh-pages. The workflow builds a Pages artifact. With branch publishing still selected, the first deployment may fail. Verify the build job before switching.
3. In repository Settings → Pages → Build and deployment → Source, select GitHub Actions. Keep domenicoluciani.com configured. In Actions → Build and publish Tech Garden, run the workflow on gh-pages. Verify the deployment URL, /photos/, a full-size image and /.well-known/.
4. To roll back, disable the custom workflow and restore Pages publishing from gh-pages at the repository root. The templates fall back to original images without a manifest.

## Everyday workflow

Push original images and content to gh-pages as usual. Every push runs generation before Jekyll, including text-only changes. Cached files are reused when available. Deleting a source also requires removing its references. The build rejects missing files, removes orphaned generated WebPs from the cache directory, and checks both thumbnail sizes in the rendered gallery before uploading _site. A failed build leaves the last successful deployment in place.

A bot using the default GITHUB_TOKEN must send a repository_dispatch event of type garden-content-updated after a successful content push. The Bluesky workflow already handles this case. Other importers using personal tokens or a GitHub App normally trigger the push workflow directly.

## Local reproduction

Use Ruby 3.4.1, Bundler and ImageMagick 7 with WebP support.

```sh
bundle install
ruby scripts/prepare-images.rb
ruby scripts/check-previews.rb
JEKYLL_ENV=production bundle exec jekyll build
bundle exec ruby scripts/check-previews.rb --site
```

For normal writing, `bundle exec jekyll serve` is enough. Run the generator locally if you want to inspect fresh previews before pushing. If a cache is corrupt, delete the previews-v1 cache under Actions → Caches and rerun the workflow.
