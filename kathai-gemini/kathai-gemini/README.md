# Kathai (OpenRouter version)

Needs Node.js 18 or newer and an OpenRouter API key.

1. Create an API key at https://openrouter.ai/keys.
2. Unzip this folder and open a terminal inside it.
3. Mac/Linux: `OPENROUTER_API_KEY=your-key node server.js`
   Windows (PowerShell): `$env:OPENROUTER_API_KEY="your-key"; node server.js`
4. Open http://localhost:3000

Optional: set `OPENROUTER_MODEL` to use another model available on OpenRouter, and `PORT` to change the port.
The default model is `meta/muse-ember-1.1:free`.
Keep your API key out of `index.html` and source control; it is read by the server only.
OpenRouter model availability, free-tier limits and provider policies may change. Check the model page for current details.
