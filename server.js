import http from "node:http";

// ── Cấu hình ────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
const PROXY_URL     = "https://goldenglow.webn.cc/v1/chat/completions";
const PROXY_API_KEY = "gg-gcli-BkNpa_6yhUtN3oDV-VEiD2NKKhEgBHJXRT27wPSg-Ew";
// ────────────────────────────────────────────────────────────

const server = http.createServer(async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin",  "*");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

    if (req.method === "OPTIONS") {
        res.writeHead(204);
        res.end();
        return;
    }

    // 1. Xử lý Proxy AI
    if (req.method === "POST" && req.url === "/api") {
        let body = "";
        req.on("data", chunk => body += chunk);
        req.on("end", async () => {
            try {
                const upstream = await fetch(PROXY_URL, {
                    method:  "POST",
                    headers: {
                        "Content-Type":  "application/json",
                        "Authorization": `Bearer ${PROXY_API_KEY}`
                    },
                    body: body
                });
                const data = await upstream.text();
                res.writeHead(upstream.status, { "Content-Type": "application/json" });
                res.end(data);
                console.log(`[${new Date().toLocaleTimeString()}] ✅ AI Proxy OK`);
            } catch (err) {
                res.writeHead(502);
                res.end(JSON.stringify({ error: "Lỗi Proxy AI" }));
            }
        });
    } 

    // 2. Xử lý TTS (Zero-Library - Không cần cài thêm gì cả)
    else if (req.method === "POST" && req.url === "/api/tts") {
        let body = "";
        req.on("data", chunk => body += chunk);
        req.on("end", async () => {
            try {
                const { text } = JSON.parse(body);
                // Sử dụng Google TTS API công khai (Tiếng Việt)
                const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=vi&client=tw-ob`;
                
                const response = await fetch(ttsUrl);
                const arrayBuffer = await response.arrayBuffer();

                res.writeHead(200, { "Content-Type": "audio/mpeg" });
                res.end(Buffer.from(arrayBuffer));
                
                console.log(`[${new Date().toLocaleTimeString()}] 🔊 J.A.R.V.I.S đã sẵn sàng nói.`);
            } catch (err) {
                console.error("❌ Lỗi TTS:", err.message);
                res.writeHead(500);
                res.end("Lỗi tạo giọng nói");
            }
        });
    } else {
        res.writeHead(404);
        res.end("Not found");
    }
});

server.listen(PORT, () => {
    console.log("─────────────────────────────────────────");
    console.log(` J.A.R.V.I.S Server Online (No-Library Mode)`);
    console.log(` Đang lắng nghe tại: http://localhost:${PORT}`);
    console.log("─────────────────────────────────────────");
});