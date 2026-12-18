
const http = require("http");

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.MAGIC_HOUR_API_KEY;

const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  res.setHeader("Content-Type", "application/json");

  if (!API_KEY) {
    res.writeHead(500);
    return res.end(JSON.stringify({ error: "API key not configured" }));
  }

  try {
    if (req.method === "POST" && req.url === "/api/generate") {
      let body = "";
      for await (const chunk of req) body += chunk;

      const { prompt } = JSON.parse(body || "{}");

      if (!prompt || prompt.length > 2000) {
        res.writeHead(400);
        return res.end(JSON.stringify({ error: "Invalid prompt" }));
      }

      const response = await fetch(
        "https://api.magichour.ai/v1/text-to-video",
        {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            end_seconds: 5,
            aspect_ratio: "9:16",
            resolution: "480p",
            model: "ltx-2.5",
            audio: false,
            style: { prompt }
          })
        }
      );

      const data = await response.json();
      res.writeHead(response.status);
      return res.end(JSON.stringify(data));
    }

    res.writeHead(404);
    res.end(JSON.stringify({ error: "Not found" }));

  } catch (error) {
    res.writeHead(500);
    res.end(JSON.stringify({ error: "Server error" }));
  }
});

server.listen(PORT, () => {
  console.log(`MB AI server running on port ${PORT}`);
});
