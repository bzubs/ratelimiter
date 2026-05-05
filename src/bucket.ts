import express from "express";

const app = express();

const capacity = 5;
const rate = 1; // tokens per second

let freqMap = new Map<string, number>();
let timestampMap = new Map<string, number>();

app.set("trust proxy", true);

app.get("/", (req, res) => {
    const ip = req.ip;

    if (!ip) {
        return res.status(401).json({ message: "User IP not found" });
    }

    const now = Date.now();
    const lastTime = timestampMap.get(ip);

    let tokens = freqMap.get(ip) ?? capacity;

    if (lastTime !== undefined) {
        const timePassed = (now - lastTime) / 1000; // convert ms → seconds
        const refill = timePassed * rate;

        tokens = Math.min(capacity, tokens + refill);
    }

    if (tokens < 1) {
        return res.status(429).json({ message: "Too many requests" });
    }

    // consume 1 token
    tokens -= 1;

    freqMap.set(ip, tokens);
    timestampMap.set(ip, now);

    res.json({ message: "Request allowed" });
});

app.listen(8000, () => {
    console.log("Rate Limiter working");
});