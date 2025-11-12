import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
	{
		userId: { type: String, required: true },
		heading: { type: String, required: true },
		summary: { type: String, required: true },
		address: { type: String, required: true },
		date: { type: String, required: true },
		tags: { type: [String], default: [] },
		photoUrl: { type: String }, // optional
		status: {
			type: String,
			enum: ["Submitted", "In Progress", "Completed", "Not Proceeding"],
			default: "Submitted",
		},
	},
	{ timestamps: true }
);

export default mongoose.model("Report", reportSchema);
