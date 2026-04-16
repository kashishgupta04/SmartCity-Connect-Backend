import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
	{
		userId: {
			type: String,
			required: true,
		},

		summary: {
			type: String,
			required: true,
		},

		address: {
			type: String,
			required: true,
		},

		date: {
			type: String,
			required: true,
		},

		// ✅ AI-determined single tag
		tag: {
			type: String,
			enum: [
				"Broken Streetlight",
				"Open Manholes",
				"Broken Footpath",
				"Open or damaged Potholes",
				"Water Blockage",
				"Garbage dump",
				"Sanitation Issues",
				"Others",
			],
			default: "Others",
		},

		photoUrl: {
			type: String, // Cloudinary URL
		},

		status: {
			type: String,
			enum: ["Submitted", "In Progress", "Completed", "Not Proceeding"],
			default: "Submitted",
		},
	},
	{ timestamps: true }
);

export default mongoose.model("Report", reportSchema);
