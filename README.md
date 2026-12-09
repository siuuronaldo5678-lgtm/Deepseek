# DeepSeek Studio Web

A mobile-friendly dark chat UI/PWA frontend. It is **not an AI model** and does not run a 763B model in the browser.

## Run locally
Open `index.html` for UI preview. For PWA installation and service worker support, serve the folder over HTTPS or localhost.

## Publish free with GitHub Pages
1. Create a public GitHub repository.
2. Upload all files in this folder to the repository root.
3. Open Settings → Pages.
4. Select Deploy from a branch → `main` → `/ (root)` → Save.
5. Open the published HTTPS URL in Chrome. Use Chrome menu → Install app / Add to Home screen.

## Connect an AI backend
Open Settings in the app and enter an HTTPS endpoint that implements the OpenAI-compatible `POST /v1/chat/completions` request/response format. The endpoint must permit CORS from your deployed site.

The frontend deliberately stores no API secret and does not include an API-key field. Do not put provider secrets in browser JavaScript or public repositories. If a provider requires a secret, use a server-side proxy and keep the secret in that server's environment/secrets manager.

## Free-use note
A free static website does not provide free GPU inference. Provider quotas, model availability, account requirements, and rate limits vary. This app starts in Demo mode until a compatible endpoint is configured. Never assume a model is free or available without checking the provider's current terms.

## Privacy
Chat history and settings are stored in this browser's localStorage. Clearing site data removes them. Do not use this on a shared device for sensitive conversations.
