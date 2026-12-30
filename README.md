# Everyday Hero

Ordinary people. Extraordinary kindness.

The public website introduces the mobile app and its community mission. The interactive tour uses fictional examples. No account, backend, database or API keys are needed.

## Development

Serve the public directory locally with `python -m http.server 8080 --directory public` and visit http://localhost:8080. Check the mobile menu, the light and dark screen selector and the Facebook links before publishing.

## Deployment

Import this repository into Vercel from main. Use the repository root, the Other preset and no build command. The static output directory is public. GitHub Actions is not required.

Keep Android sources, personal information, service credentials and local configuration out of this public repository.

## Checks before release

Run `python scripts/check.py` with Python 3.10+ from the project root. No dependencies or network calls are needed. It checks local links, fragments, crisis URI syntax, shared navigation, structured data, canonical URLs, assets and sitemap membership. Serve the site at the origin root over HTTP. Opening a local HTML file directly will not exercise root-relative links or the tour message checks.

- Check the mobile menu at 320, 801, 960 and 961 CSS pixels with a keyboard and with scripting disabled. Check the focus ring and Escape.
- Test all nine screens in both appearances. Confirm the standalone tour, profile history, back buttons and screen selector stay in sync. When changing JS or CSS, bump its version query string in every referring page. Use a new filename when replacing a long-lived image or font. Keep the iframe sandboxed without same-origin access. Only the public view and theme may be sent to the opaque child.
- Inspect the 911 and 988 links on both safety pages. Confirm that a real device presents the intended recipient without placing a call or sending a message. Recheck resources with their providers when policies change.
- Check production redirects, headers, error status and social images separately. Preview URLs should remain on their own host. The two draft policies, 404 page and demo stay out of the sitemap.
- The DM Sans fonts are served locally. Retain the accompanying OFL.txt when redistributing them.
