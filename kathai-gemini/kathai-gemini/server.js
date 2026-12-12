// Kathai – OpenRouter backend. Node 18+, no dependencies.
// Run: OPENROUTER_API_KEY=your-key node server.js   then open http://localhost:3000
const http = require("http");
const fs = require("fs");
const path = require("path");

const KEY = process.env.OPENROUTER_API_KEY;
const MODEL = process.env.OPENROUTER_MODEL || "meta/muse-ember-1.1:free";
const PORT = process.env.PORT || 3000;
if (!KEY) {
  console.error("Set OPENROUTER_API_KEY first. Create a key at https://openrouter.ai/keys");
  process.exit(1);
}

const page = fs.readFileSync(path.join(__dirname, "public", "index.html"));

http.createServer(async (req, res) => {
  const sendJson = (status, data) => {
    res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(data));
  };

  if (req.method === "GET" && (req.url === "/" || req.url === "/index.html")) {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(page);
  }
  if (req.method === "POST" && req.url === "/api/write") {
    let body = "";
    let tooLarge = false;
    req.on("data", c => {
      if (tooLarge) return;
      body += c;
      if (body.length > 50000) tooLarge = true;
    });
    req.on("end", async () => {
      try {
        if (tooLarge) return sendJson(413, { error: "Request is too large. Shorten your idea and try again." });
        const payload = JSON.parse(body);
        const messages = payload?.messages;
        if (!Array.isArray(messages) || messages.length === 0) {
          return sendJson(400, { error: "No writing prompt was provided." });
        }
        // Accept only the conversation roles used by Kathai's browser client.
        const validMessages = messages.filter(m =>
          m && (m.role === "user" || m.role === "assistant") &&
          typeof m.content === "string" && m.content.trim()
        );
        if (validMessages.length !== messages.length) {
          return sendJson(400, { error: "The conversation contains an invalid message." });
        }
        const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: "Bearer " + KEY },
          body: JSON.stringify({
            model: MODEL,
            messages: [
              { role: "system", content: "You are a skilled creative writer in English, Tamil and Tanglish. Follow the user's requested language, format, tone and length." },
              ...validMessages
            ],
          }),
        });
        const responseText = await r.text();
        let data;
        try {
          data = responseText ? JSON.parse(responseText) : null;
        } catch {
          throw new Error("OpenRouter returned an invalid response (HTTP " + r.status + ").");
        }
        if (!r.ok) {
          const upstreamMessage = data?.error?.message || "OpenRouter request failed.";
          throw new Error(upstreamMessage + " (HTTP " + r.status + ").");
        }
        const text = data?.choices?.[0]?.message?.content;
        if (typeof text !== "string" || !text.trim()) {
          throw new Error("OpenRouter returned an empty answer. Check the selected model and try again.");
        }
        sendJson(200, { text });
      } catch (e) {
        console.error("Write request failed:", e.message);
        sendJson(502, { error: e.message || "OpenRouter request failed." });
      }
    });
    return;
  }
  res.writeHead(404); res.end("Not found");
}).listen(PORT, () => console.log("Kathai running at http://127.0.0.1:" + PORT));
