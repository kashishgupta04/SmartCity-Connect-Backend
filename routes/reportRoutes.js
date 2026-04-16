import express from "express";
import Report from "../models/Report.js";
import multer from "multer";
import { authenticateUser } from "../middleware/auth.js";
import cloudinary from "../config/cloudinary.js";
import ai from "../config/gemini.js";
import User from "../models/User.js";
import transporter from "../config/mailer.js";

const router = express.Router();

// Use memory storage (no local files)
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Create report
router.post("/create", upload.single("photo"), async (req, res) => {
	try {
		const { summary, userId, lat, lng } = req.body;

		if (!req.file) {
			return res.status(400).json({ message: "Photo is required" });
		}

		/* -------------------- ADDRESS -------------------- */
		let address = "Unknown location";

		if (lat !== undefined && lng !== undefined) {
			console.log(lat, lng);
			try {
				const locRes = await fetch(
					`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
					{
						headers: {
							"User-Agent": "my-app",
						},
					},
				);

				if (!locRes.ok) {
					throw new Error(`Status: ${locRes.status}`);
				}

				const data = await locRes.json();
				address = data.display_name || address;
			} catch (e) {
				console.warn("Geocoding failed:", e.message);
			}
		}

		const date = new Date().toISOString();

		/* -------------------- CLOUDINARY -------------------- */
		const base64Image = `data:${
			req.file.mimetype
		};base64,${req.file.buffer.toString("base64")}`;
		const uploadResponse = await cloudinary.uploader.upload(base64Image, {
			folder: "smartcity-reports",
		});

		const photoUrl = uploadResponse.secure_url;

		/* -------------------- GEMINI TAG -------------------- */
		let detectedTag = "Others";

		try {
			const geminiResponse = await ai.models.generateContent({
				model: "gemini-3-flash-preview",
				contents: [
					{
						role: "user",
						parts: [
							{
								text: `Classify the issue in this image.
Return ONLY one of these exact values:
Broken Streetlight,
Open Manholes,
Broken Footpath,
Open or damaged Potholes,
Water Blockage,
Garbage dump,
Sanitation Issues,
Others`,
							},
							{
								inlineData: {
									mimeType: req.file.mimetype,
									data: req.file.buffer.toString("base64"),
								},
							},
						],
					},
				],
			});

			detectedTag = geminiResponse.text?.trim().replace(/\.$/, "") || "Others";
		} catch (err) {
			console.warn("Gemini failed, fallback to Others");
		}

		/* -------------------- DUPLICATE CHECK -------------------- */
		const duplicate = await Report.findOne({
			tag: detectedTag,
			address,
		});

		if (duplicate) {
			return res.status(409).json({
				message: "Similar issue already reported at this location.",
			});
		}

		/* -------------------- SAVE -------------------- */
		const report = new Report({
			userId,
			summary,
			address,
			date,
			tag: detectedTag, // ✅ CORRECT FIELD
			photoUrl,
		});

		await report.save();
		setImmediate(async () => {
			try {
				const governmentUsers = await User.find(
					{ role: "government" },
					{ email: 1 },
				);

				const emails = governmentUsers.map((u) => u.email).filter(Boolean);

				if (emails.length > 0) {
					await transporter.sendMail({
						from: `"SmartCity-Connect" <${process.env.EMAIL_USER}>`,
						bcc: emails, // privacy-safe
						subject: "🚨 New SmartCity Issue Reported",
						html: `
					<h2>🚨 New Issue Reported</h2>
					<p><strong>Category:</strong> ${detectedTag}</p>
					<p><strong>Summary:</strong> ${summary}</p>
					<p><strong>Address:</strong> ${address}</p>
					<p><strong>Date:</strong> ${new Date(date).toLocaleString()}</p>
					<hr/>
					<p>Please log in to the SmartCity government dashboard to review and take action.</p>
				`,
					});
				}
			} catch (mailErr) {
				console.error("Government mail error:", mailErr);
			}
		});

		res.status(201).json({
			message: "Report submitted successfully",
			report,
		});
	} catch (error) {
		console.error(error);
		res.status(500).json({
			message: "Error creating report",
			error: error.message,
		});
	}
});

// routes/reportRoutes.js
router.get("/user/:userId", async (req, res) => {
	try {
		const { userId } = req.params;
		const reports = await Report.find({ userId });
		res.json(reports);
	} catch (error) {
		res.status(500).json({ error: "Failed to fetch reports" });
	}
});

router.get("/", async (req, res) => {
	const reports = await Report.find();
	res.json(reports);
});

router.put("/:id", async (req, res) => {
	const { status } = req.body;
	const updated = await Report.findByIdAndUpdate(
		req.params.id,
		{ status },
		{ new: true },
	);
	res.json(updated);
});

export default router;
