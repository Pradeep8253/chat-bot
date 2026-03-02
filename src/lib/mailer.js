import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendLeadNotification(lead) {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; color: #333; margin: 0; padding: 0; }
        .header { background: linear-gradient(135deg, #3b5bdb, #2340b0); color: white; padding: 30px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; }
        .body { padding: 30px; }
        .field { margin-bottom: 16px; }
        .label { font-size: 12px; color: #888; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px; }
        .value { font-size: 16px; font-weight: 600; color: #222; }
        .badge { display: inline-block; background: #ff6b2b; color: white; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; }
        .cta { background: #3b5bdb; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; display: inline-block; margin-top: 20px; }
        .footer { background: #f5f5f5; padding: 20px; text-align: center; font-size: 12px; color: #999; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>🚀 New Lead from Chatbot</h1>
        <span class="badge">HOT LEAD</span>
      </div>
      <div class="body">
        <div class="field">
          <div class="label">Name</div>
          <div class="value">${lead.name}</div>
        </div>
        <div class="field">
          <div class="label">Email</div>
          <div class="value"><a href="mailto:${lead.email}">${lead.email}</a></div>
        </div>
        <div class="field">
          <div class="label">Phone / WhatsApp</div>
          <div class="value"><a href="https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}">${lead.phone}</a></div>
        </div>
        <div class="field">
          <div class="label">Requirement</div>
          <div class="value">${lead.requirement}</div>
        </div>
        <div class="field">
          <div class="label">Source</div>
          <div class="value">${lead.source}</div>
        </div>
        <a href="https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}?text=Hi ${encodeURIComponent(lead.name)}, I'm from InfoGain Soft. I saw your inquiry about ${encodeURIComponent(lead.requirement)}. Can we discuss further?" class="cta">
          📱 Reply on WhatsApp
        </a>
      </div>
      <div class="footer">
        This lead was captured via the InfoGain Soft AI Chatbot • ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST
      </div>
    </body>
    </html>
  `;

  await transporter.sendMail({
    from: `"InfoGain Chatbot" <${process.env.SMTP_USER}>`,
    to: process.env.LEAD_NOTIFY_EMAIL,
    subject: `🔥 New Lead: ${lead.name} – ${lead.requirement.substring(0, 50)}`,
    html,
  });
}

export async function sendLeadConfirmation(lead) {
  const html = `
    <!DOCTYPE html>
    <html>
    <body style="font-family: Arial, sans-serif; color: #333; margin: 0; padding: 0;">
      <div style="background: linear-gradient(135deg, #3b5bdb, #2340b0); color: white; padding: 30px; text-align: center;">
        <h1 style="margin: 0;">Thank you, ${lead.name}! 🎉</h1>
        <p style="margin: 10px 0 0;">We've received your inquiry</p>
      </div>
      <div style="padding: 30px;">
        <p>Hi ${lead.name},</p>
        <p>Thank you for reaching out to <strong>InfoGain Soft</strong>! We've received your inquiry about:</p>
        <blockquote style="background: #f5f7ff; border-left: 4px solid #3b5bdb; padding: 12px 20px; margin: 20px 0; border-radius: 0 8px 8px 0;">
          ${lead.requirement}
        </blockquote>
        <p>Our team will get back to you within <strong>24 hours</strong>.</p>
        <p>For urgent queries, WhatsApp us at <a href="https://wa.me/${process.env.WHATSAPP_NUMBER}">+${process.env.WHATSAPP_NUMBER}</a></p>
        <p>Best regards,<br><strong>InfoGain Soft Team</strong></p>
      </div>
    </body>
    </html>
  `;

  await transporter.sendMail({
    from: `"InfoGain Soft" <${process.env.SMTP_USER}>`,
    to: lead.email,
    subject: `We received your inquiry – InfoGain Soft`,
    html,
  });
}
