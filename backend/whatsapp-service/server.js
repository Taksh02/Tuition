const {
    default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason,
    fetchLatestBaileysVersion
} = require('@whiskeysockets/baileys');

const qrcode = require('qrcode-terminal');
const express = require('express');
const pino = require('pino');

const app = express();
app.use(express.json());

let sock = null;
let isConnected = false;

async function connectWhatsApp() {
    const { state, saveCreds } = await useMultiFileAuthState('./whatsapp_session');
    const { version } = await fetchLatestBaileysVersion();

    sock = makeWASocket({
        version,
        auth: state,
        printQRInTerminal: false,
        logger: pino({ level: 'silent' }),
    });

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect, qr } = update;

        if (qr) {
            console.log('\n📱 Scan this QR code with your WhatsApp:');
            qrcode.generate(qr, { small: true });
        }

        if (connection === 'close') {
            isConnected = false;
            const shouldReconnect =
                lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;

            console.log('⚠️ Connection closed. Reconnecting:', shouldReconnect);

            if (shouldReconnect) {
                setTimeout(connectWhatsApp, 3000);
            } else {
                console.log('❌ Logged out. Delete whatsapp_session folder and restart.');
            }
        }

        if (connection === 'open') {
            isConnected = true;
            console.log('✅ WhatsApp Connected Successfully!');
            console.log('📨 Ready to send messages!\n');
        }
    });

    sock.ev.on('creds.update', saveCreds);
}

// =========================
// SEND SIMPLE MESSAGE
// =========================
app.post('/send', async (req, res) => {
    const { mobile, message } = req.body;
    try {
        const jid = `91${mobile}@s.whatsapp.net`;
        await sock.sendMessage(jid, { text: message });
        res.json({ success: true, message: 'Sent!' });
    } catch (err) {
        res.json({ success: false, error: err.message });
    }
});

// =========================
// SEND FEE RECEIPT
// =========================
app.post('/send-fee', async (req, res) => {
    const { name, mobile, amount, month, receipt_no } = req.body;
    const message = `Hello ${name} 👋\n\n✅ *Fee Receipt*\n━━━━━━━━━━━━━━\n📅 Month   : ${month}\n💰 Amount  : ₹${amount}\n🧾 Receipt : #${receipt_no}\n━━━━━━━━━━━━━━\nThank you for your payment!\n- *Dhyan Coaching Institude*`;
    try {
        const jid = `91${mobile}@s.whatsapp.net`;
        await sock.sendMessage(jid, { text: message });
        res.json({ success: true, message: 'Fee receipt sent!' });
    } catch (err) {
        res.json({ success: false, error: err.message });
    }
});

// =========================
// SEND FEE REMINDER
// =========================
app.post('/send-reminder', async (req, res) => {
    const { name, mobile, month, amount } = req.body;
    const message = `Hello ${name} 👋\n\n⚠️ *Fee Reminder*\n━━━━━━━━━━━━━━\n📅 Month   : ${month}\n💰 Due     : ₹${amount}\n━━━━━━━━━━━━━━\nPlease pay your fee as soon as possible.\n- *Dhyan Coaching InstitudeS*`;
    try {
        const jid = `91${mobile}@s.whatsapp.net`;
        await sock.sendMessage(jid, { text: message });
        res.json({ success: true, message: 'Reminder sent!' });
    } catch (err) {
        res.json({ success: false, error: err.message });
    }
});

// =========================
// SEND NOTICE TO ALL
// =========================
app.post('/send-notice', async (req, res) => {
    const { mobiles, title, message } = req.body;
    const text = `📢 *Notice*\n━━━━━━━━━━━━━━\n*${title}*\n\n${message}\n━━━━━━━━━━━━━━\n- *Dhyan Coaching Institude*`;
    let sent = 0, failed = 0;
    for (const mobile of mobiles) {
        try {
            const jid = `91${mobile}@s.whatsapp.net`;
            await sock.sendMessage(jid, { text });
            sent++;
            await new Promise(r => setTimeout(r, 1000));
        } catch { failed++; }
    }
    res.json({ success: true, sent, failed });
});

// =========================
// STATUS CHECK
// =========================
app.get('/status', (req, res) => {
    res.json({ connected: isConnected });
});

// =========================
// START
// =========================
connectWhatsApp();

app.listen(3001, () => {
    console.log('🚀 WhatsApp Service running on port 3001');
    console.log('⏳ Waiting for WhatsApp connection...\n');
});