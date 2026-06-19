const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// ── Gmail SMTP Transporter ──────────────────────────────
// Uses your Gmail directly — no Resend, no Web3Forms needed
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,  // your gmail address
    pass: process.env.GMAIL_PASS   // your gmail app password (not your normal password)
  }
});

// ── Health check ────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({ status: 'World Cup Cosmos Backend Running ✅' });
});

// ── Send Prediction Email ───────────────────────────────
app.post('/api/send-prediction', async (req, res) => {
  try {
    const { name, email, semis, finals, champion, timestamp } = req.body;

    if (!name || !semis || !finals || !champion) {
      return res.status(400).json({ success: false, error: 'Missing fields' });
    }

    const htmlEmail = `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f0f0f5;font-family:-apple-system,sans-serif">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f0f5;padding:32px 16px">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#080d1e;border-radius:20px;overflow:hidden">

  <!-- HEADER -->
  <tr>
    <td style="background:linear-gradient(135deg,#7B2CBF,#00B4D8);padding:36px 32px;text-align:center">
      <div style="font-size:48px;margin-bottom:8px">🌌</div>
      <h1 style="margin:0;color:#fff;font-size:24px;font-weight:900;letter-spacing:2px">FIFA WORLD CUP 2026</h1>
      <p style="margin:10px 0 0;color:rgba(255,255,255,0.8);font-size:13px;letter-spacing:3px;text-transform:uppercase">New Prediction Received</p>
    </td>
  </tr>

  <!-- SUBMITTER INFO -->
  <tr>
    <td style="padding:28px 32px 0">
      <table width="100%" cellpadding="0" cellspacing="0">
        <tr><td style="padding:12px 0;border-bottom:1px solid rgba(255,255,255,0.08)">
          <div style="color:#8899bb;font-size:11px;letter-spacing:2px;text-transform:uppercase;margin-bottom:4px">👤 NAME</div>
          <div style="color:#ffffff;font-size:17px;font-weight:700">${name}</div>
        </td></tr>
        <tr><td style="padding:12px 0;border-bottom:1px solid rgba(255,255,255,0.08)">
          <div style="color:#8899bb;font-size:11px;letter-spacing:2px;text-transform:uppercase;margin-bottom:4px">📧 EMAIL</div>
          <div style="color:#e8eeff;font-size:15px">${email || 'Not provided'}</div>
        </td></tr>
        <tr><td style="padding:12px 0">
          <div style="color:#8899bb;font-size:11px;letter-spacing:2px;text-transform:uppercase;margin-bottom:4px">🕐 SUBMITTED</div>
          <div style="color:#e8eeff;font-size:14px">${timestamp}</div>
        </td></tr>
      </table>
    </td>
  </tr>

  <!-- SEMI FINALISTS -->
  <tr>
    <td style="padding:24px 32px 0">
      <div style="color:#8899bb;font-size:11px;letter-spacing:3px;text-transform:uppercase;margin-bottom:14px">⚡ SEMI-FINALISTS</div>
      ${semis.map((s, i) => `
      <div style="background:rgba(123,44,191,0.25);border:1px solid rgba(123,44,191,0.5);border-radius:12px;padding:14px 18px;margin-bottom:10px">
        <span style="color:rgba(255,255,255,0.4);font-size:12px;margin-right:10px">${i + 1}.</span>
        <span style="color:#e8eeff;font-size:16px;font-weight:700">${s}</span>
      </div>`).join('')}
    </td>
  </tr>

  <!-- FINALISTS -->
  <tr>
    <td style="padding:20px 32px 0">
      <div style="color:#8899bb;font-size:11px;letter-spacing:3px;text-transform:uppercase;margin-bottom:14px">🔥 FINALISTS</div>
      ${finals.map((f, i) => `
      <div style="background:rgba(255,100,0,0.18);border:1px solid rgba(255,150,0,0.4);border-radius:12px;padding:14px 18px;margin-bottom:10px">
        <span style="color:rgba(255,255,255,0.4);font-size:12px;margin-right:10px">${i + 1}.</span>
        <span style="color:#e8eeff;font-size:16px;font-weight:700">${f}</span>
      </div>`).join('')}
    </td>
  </tr>

  <!-- CHAMPION -->
  <tr>
    <td style="padding:20px 32px 32px">
      <div style="color:#8899bb;font-size:11px;letter-spacing:3px;text-transform:uppercase;margin-bottom:14px">🏆 CHAMPION</div>
      <div style="background:linear-gradient(135deg,rgba(255,214,10,0.25),rgba(123,44,191,0.25));border:2px solid rgba(255,214,10,0.5);border-radius:16px;padding:28px;text-align:center">
        <div style="font-size:48px;margin-bottom:10px">${champion.split(' ')[0]}</div>
        <div style="color:#FFD60A;font-size:22px;font-weight:900;letter-spacing:1px">${champion.split(' ').slice(1).join(' ')}</div>
      </div>
    </td>
  </tr>

  <!-- FOOTER -->
  <tr>
    <td style="padding:18px 32px 26px;text-align:center;border-top:1px solid rgba(255,255,255,0.07)">
      <p style="margin:0;color:#4455aa;font-size:12px;letter-spacing:1px">
        Crafted by <span style="color:#c7b8ff">Ashraful Islam</span> · The World Cup Cosmos ✦
      </p>
    </td>
  </tr>

</table>
</td></tr>
</table>
</body>
</html>`;

    await transporter.sendMail({
      from: `"World Cup Cosmos ⚽" <${process.env.GMAIL_USER}>`,
      to: process.env.GMAIL_USER, // sends to yourself
      replyTo: email || process.env.GMAIL_USER,
      subject: `🌍 FIFA 2026 Prediction — ${name}`,
      html: htmlEmail,
      text: `FIFA 2026 Prediction from ${name}\nEmail: ${email || 'N/A'}\nSemis: ${semis.join(', ')}\nFinals: ${finals.join(' vs ')}\nChampion: ${champion}\nTime: ${timestamp}`
    });

    console.log(`✅ Email sent for prediction by: ${name}`);
    return res.status(200).json({ success: true });

  } catch (err) {
    console.error('❌ Email error:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
