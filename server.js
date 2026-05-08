import http from "node:http";

// ── Cấu hình ────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;

// Cấu hình Proxy AI (Giữ nguyên của bạn)
const PROXY_URL     = "https://goldenglow.webn.cc/v1/chat/completions";
const PROXY_API_KEY = "gg-gcli-BkNpa_6yhUtN3oDV-VEiD2NKKhEgBHJXRT27wPSg-Ew";

// Cấu hình Fish Audio
const FISH_AUDIO_API_KEY = "627f2a7167a54c4490eb141a8d5b6012";
const FISH_VOICE_MODEL_ID = "2863e0c965a84902af37b404701d7451";
// ────────────────────────────────────────────────────────────

const server = http.createServer(async (req, res) => {
    // Cho phép CORS (để trình duyệt gọi được API)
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

    // 2. Xử lý TTS (Thay thế Google TTS bằng Fish Audio)
    else if (req.method === "POST" && req.url === "/api/tts") {
        let body = "";
        req.on("data", chunk => body += chunk);
        req.on("end", async () => {
            try {
                const { text } = JSON.parse(body);
                
                // Gọi tới Fish Audio API
                const response = await fetch("https://api.fish.audio/v1/tts", {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${FISH_AUDIO_API_KEY}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        text: text,
                        reference_id: FISH_VOICE_MODEL_ID,
                        format: "mp3",
                        latency: "normal"
                    })
                });

                if (!response.ok) {
                    throw new Error(`Lỗi Fish API: ${response.status}`);
                }

                // Chuyển đổi dữ liệu âm thanh và gửi về cho HTML
                const arrayBuffer = await response.arrayBuffer();
                
                res.writeHead(200, { "Content-Type": "audio/mpeg" });
                res.end(Buffer.from(arrayBuffer));
                
                console.log(`[${new Date().toLocaleTimeString()}] 🔊 J.A.R.V.I.S (Fish Audio) đã sẵn sàng nói.`);
            } catch (err) {
                console.error("❌ Lỗi TTS:", err.message);
                res.writeHead(500);
                res.end("Lỗi tạo giọng nói từ Fish Audio");
            }
        });
    } else {
        res.writeHead(404);
        res.end("Not found");
    }
});

server.listen(PORT, () => {
    console.log("─────────────────────────────────────────");
    console.log(` J.A.R.V.I.S Server Online (Fish Audio Integrated)`);
    console.log(` Đang lắng nghe tại: http://localhost:${PORT}`);
    console.log("─────────────────────────────────────────");
});
