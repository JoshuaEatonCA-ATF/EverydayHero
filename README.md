# Everyday Hero

Ordinary people. Extraordinary kindness.

The public website introduces the mobile app and its community mission. The interactive tour uses fictional examples. No account, backend, database or API keys are needed.

## Development

Serve the public directory locally with `python -m http.server 8080 --directory public` and visit http://localhost:8080. Check the mobile menu, the light and dark screen selector and the Facebook links before publishing.

## Deployment

Import this repository into Vercel from main. Use the repository root, the Other preset and no build command. The static output directory is public. GitHub Actions is not required.

Keep Android sources, personal information, service credentials and local configuration out of this public repository.
