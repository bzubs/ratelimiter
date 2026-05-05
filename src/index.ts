import express from "express";

const app = express();

const limit = 3;
const cooloff = 120 * 1000; // ms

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

    // reset after cooloff
    if (!lastTime || now - lastTime > cooloff) {
        freqMap.set(ip, 1);
        timestampMap.set(ip, now);
        return res.json({ message: "Request allowed (reset window)" });
    }

    const count = freqMap.get(ip) ?? 0;

    if (count >= limit) {
        return res.status(429).json({ message: "Too many requests" });
    }

    // increment
    freqMap.set(ip, count + 1);

    res.json({ message: "Request allowed" });
});


app.listen(8000, ()=>{
    console.log("Rate Limiter working");
})

setInterval(() => {
    const now = Date.now();

    timestampMap.forEach((time, ip) => {
        if (now - time > cooloff) {
            timestampMap.delete(ip);
            freqMap.delete(ip);
        }
    });
}, 60 * 1000); // every 1 min