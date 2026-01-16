const express = require('express');
const cors = require('cors');
const { Worker } = require('worker_threads');
const axios = require('axios');
const path = require('path');
const app = express();

require('dotenv').config();

const ACCESS_PASSWORD = process.env.ACCESS_PASSWORD || "admin_default"; 
const TELE_TOKEN = process.env.TELE_TOKEN;
const TELE_CHAT_ID = process.env.TELE_CHAT_ID;
// ----------------------------------

app.use(cors());
app.use(express.json({ limit: '100mb' }));
app.use(express.static(path.join(__dirname)));

// Fungsi Kirim Log ke Telegram
async function sendTelegram(activity, req, detail = "") {
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'] || "Unknown Device";
    const waktu = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' });
    
    const pesan = `
🚀 *LOG AKTIVITAS FILTER*
━━━━━━━━━━━━━━
👤 *Aktivitas:* ${activity}
📍 *IP Address:* ${ip}
🕒 *Waktu:* ${waktu}
🖥️ *Device:* ${userAgent.substring(0, 60)}...
📝 *Info:* ${detail}
━━━━━━━━━━━━━━`;

    try {
        await axios.post(`https://api.telegram.org/bot${TELE_TOKEN}/sendMessage`, {
            chat_id: TELE_CHAT_ID,
            text: pesan,
            parse_mode: 'Markdown'
        });
    } catch (err) { console.error("Tele Error:", err.message); }
}

// Middleware Proteksi
const auth = (req, res, next) => {
    if (req.body.password === ACCESS_PASSWORD) return next();
    res.status(401).json({ error: "Unauthorized" });
};

// Route Tampilan Utama
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Endpoint Login
app.post('/api/login-verify', async (req, res) => {
    if (req.body.password === ACCESS_PASSWORD) {
        await sendTelegram("✅ LOGIN BERHASIL", req, "User masuk ke sistem.");
        return res.json({ status: "success" });
    }
    await sendTelegram("⚠️ PERCOBAAN LOGIN GAGAL", req, "Password salah dimasukkan.");
    res.status(401).json({ status: "fail" });
});

// Endpoint Proses Data
app.post('/api/filter-numbers', auth, async (req, res) => {
    const { rawInput, targetLength, options } = req.body;
    
    const jml = rawInput.length > 0 ? "Data Besar" : "0";
    await sendTelegram("PROSES DATA", req, `Filter ${targetLength} Digit. (Size: ${jml})`);

    const worker = new Worker('./worker-processor.js', {
        workerData: { rawInput, targetLength, options }
    });

    worker.on('message', (result) => res.json(result));
    worker.on('error', (err) => res.status(500).json({ error: "Worker Error" }));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => console.log(`Server Online di port ${PORT}`));