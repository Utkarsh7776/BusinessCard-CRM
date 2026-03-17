import nodemailer from "nodemailer";
import { EMAIL_USER, EMAIL_PASS } from "../config.js";

export const sendBroadcast = async (req, res) => {
    try {
        const { recipients, subject, message } = req.body;

        if (!recipients || !Array.isArray(recipients) || recipients.length === 0) {
            return res.status(400).json({ error: "No recipients provided" });
        }
        if (!subject || !message) {
            return res.status(400).json({ error: "Subject and message are required" });
        }
        if (!EMAIL_USER || !EMAIL_PASS) {
            return res.status(500).json({ error: "Email configuration (EMAIL_USER/EMAIL_PASS) is missing in .env" });
        }

        // Configure nodemailer transporter (Assuming Gmail for simplicity, can be changed via config)
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: EMAIL_USER,
                pass: EMAIL_PASS,
            },
            tls: {
                rejectUnauthorized: false
            }
        });

        // Send emails individually for personalization
        const promises = recipients.map((recipient) => {
            // Support both old array of strings and new array of objects
            const recipientEmail = typeof recipient === 'string' ? recipient : recipient.email;
            const recipientName = typeof recipient === 'string' ? "" : (recipient.name || "");
            const recipientCompany = (typeof recipient === 'object' && recipient.company) ? ` from ${recipient.company}` : "";

            const greetingText = recipientName ? `Dear <strong>${recipientName}</strong>${recipientCompany},` : "Hello,";

            const htmlTemplate = `
<div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
    <div style="background-color: #ffffff; padding: 25px; text-align: center; border-bottom: 2px solid #f1f5f9;">
        <img src="cid:refactorqlogo" alt="RefactorQ Logo" style="height: 40px; object-fit: contain;" onerror="this.outerHTML='<h1 style=\\'color: #1e3a8a; margin: 0;\\'>REFACTOR<span style=\\'color: #f97316;\\'>Q</span></h1>'" />
    </div>
    <div style="padding: 35px; background-color: #ffffff;">
        <p style="font-size: 16px; color: #475569; margin-top: 0; margin-bottom: 25px;">
            ${greetingText}
        </p>
        <div style="font-size: 15px; line-height: 1.6; color: #334155;">
            ${message.replace(/\n/g, "<br>")}
        </div>
    </div>
    <div style="background-color: #f8fafc; padding: 20px; text-align: center; border-top: 1px solid #e2e8f0;">
        <p style="font-size: 12px; color: #94a3b8; margin: 0;">
            Sent by <strong>${req.user.email}</strong> via RefactorQ CRM
        </p>
    </div>
</div>
            `;

            return transporter.sendMail({
                from: `"${req.user.email}" <${EMAIL_USER}>`,
                to: recipientEmail,
                replyTo: req.user.email,
                subject: subject,
                text: `Dear ${recipientName}${recipientCompany},\n\n${message}`,
                html: htmlTemplate,
                attachments: [{
                    filename: 'refactorq-logo.png',
                    path: '../frontend/public/refactorq-logo-560dcc15.png', // Resolves correctly relative to the backend CWD
                    cid: 'refactorqlogo'
                }]
            });
        });

        // Wait for all emails to be sent
        await Promise.all(promises);

        res.status(200).json({ message: `Successfully sent personalized broadcasts to ${recipients.length} leads.` });
    } catch (err) {
        console.error("Broadcast error:", err);
        res.status(500).json({ error: "Failed to send broadcast: " + err.message });
    }
};
