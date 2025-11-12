import express from "express";
import Report from "../models/Report.js";
import multer from "multer";
import { authenticateUser } from "../middleware/auth.js";
import cloudinary from "../config/cloudinary.js";

const router = express.Router();

// Use memory storage (no local files)
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Create report
router.post(
	"/create",
	upload.single("photo"),
	async (req, res) => {
		try {
			const { heading, summary, address, date, tags, userId } = req.body;

			let photoUrl = "";

			// ✅ Upload image to Cloudinary
			if (req.file) {
				const base64Image = `data:${
					req.file.mimetype
				};base64,${req.file.buffer.toString("base64")}`;
				const uploadResponse = await cloudinary.uploader.upload(base64Image, {
					folder: "smartcity-reports",
				});
				photoUrl = uploadResponse.secure_url;
			}

			// ✅ Create report
			const report = new Report({
				userId,
				heading,
				summary,
				address,
				date,
				tags: JSON.parse(tags || "[]"),
				photoUrl,
			});

			await report.save();
			res
				.status(201)
				.json({ message: "Report submitted successfully", report });
		} catch (error) {
			console.error(error);
			res.status(500).json({ message: "Error creating report", error });
		}
	}
);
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
		{ new: true }
	);
	res.json(updated);
});

export default router;
