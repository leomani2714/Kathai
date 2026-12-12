# Kathai (Google Gemini version, free tier)

Needs Node.js 18 or newer and a free Gemini API key.

1. Get a key at https://aistudio.google.com/apikey (sign in with Google, click "Create API key"; no card needed).
2. Unzip this folder and open a terminal inside it.
3. Mac/Linux: `GEMINI_API_KEY=your-key node server.js`
   Windows (PowerShell): `$env:GEMINI_API_KEY="your-key"; node server.js`
4. Open http://localhost:3000

Optional: set `GEMINI_MODEL` to use another model from AI Studio, and `PORT` to change the port.
Keep your key out of index.html; it stays on the server only.
Free-tier limits are shown in AI Studio. Free-tier prompts may be used by Google to improve its products.
