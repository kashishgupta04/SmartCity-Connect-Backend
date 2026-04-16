import express from "express";
import transporter from "../config/mailer.js";

const router = express.Router();

/**
 * POST /api/mail/send
 * body: { to, subject, text, html }
 */
router.post("/send", async (req, res) => {
    const { to, subject, text, html } = req.body;

    // basic validation
    if (!to || !subject || (!text && !html)) {
        return res.status(400).json({
            success: false,
            message: "Missing required fields",
        });
    }

    try {
        const info = await transporter.sendMail({
            from: `"SmartCity-Connect" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            text,
            html,
        });

        res.status(200).json({
            success: true,
            message: "Email sent successfully",
            messageId: info.messageId,
        });
    } catch (error) {
        console.error("Email send error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to send email",
        });
    }
});

export default router;
