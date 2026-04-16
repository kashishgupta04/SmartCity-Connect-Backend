import express from "express";
import multer from "multer";
import dotenv from "dotenv";
import fs from "fs";
import {
	GoogleGenAI,
	createUserContent,
	createPartFromUri,
} from "@google/genai";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Multer setup (for image upload)
const upload = multer({ dest: "uploads/" });

// Gemini client
const ai = new GoogleGenAI({
	apiKey: process.env.GOOGLE_API_KEY,
});

// Middleware
app.use(express.json());

// Health check
app.get("/", (req, res) => {
	res.send("🚀 Gemini server is running");
});

// Image analysis endpoint
app.post("/analyze-image", upload.single("image"), async (req, res) => {
	try {
		if (!req.file) {
			return res.status(400).json({ error: "No image uploaded" });
		}

		// Read image as base64
		const imageBuffer = fs.readFileSync(req.file.path);
		const base64Image = imageBuffer.toString("base64");

		const response = await ai.models.generateContent({
			model: "gemini-2.5-flash",
			contents: [
				{
					role: "user",
					parts: [
						{ text: "Give only one option answer and tell which of the following option is in the image: Broken Streetlight,Open Manholes,Broken Footpath,Open or damaged Potholes,Water Blockage,Garbage dump, Sanitation Issues,Others" },
						{
							inlineData: {
								mimeType: req.file.mimetype, // ✅ works
								data: base64Image,
							},
						},
					],
				},
			],
		});

		res.json({
			success: true,
			result: response.text,
		});
	} catch (err) {
		console.error(err);
		res.status(500).json({
			success: false,
			error: err.message,
		});
	}
});



// Start server
app.listen(port, () => {
	console.log(`✅ Server running on http://localhost:${port}`);
});
