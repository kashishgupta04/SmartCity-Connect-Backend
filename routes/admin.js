import express from "express";
import User from "../models/User.js";
import jwt from "jsonwebtoken";

const router = express.Router();

// Middleware: verify token + admin role
const verifyAdmin = (req, res, next) => {
	try {
		const authHeader = req.headers.authorization;
		if (!authHeader) return res.status(401).json({ message: "No token" });

		const token = authHeader.split(" ")[1];
		const decoded = jwt.verify(token, process.env.JWT_SECRET);

		if (decoded.role !== "admin")
			return res.status(403).json({ message: "Access denied" });

		req.user = decoded;
		next();
	} catch (err) {
		res.status(401).json({ message: "Invalid token" });
	}
};

// Get all users
router.get("/users", verifyAdmin, async (req, res) => {
	const users = await User.find({}, "-password"); // hide password
	res.json(users);
});

// Create user
router.post("/users", verifyAdmin, async (req, res) => {
	try {
		const { name, email, password, role } = req.body;
		const exists = await User.findOne({ email });
		if (exists) return res.status(400).json({ message: "User already exists" });

		const newUser = await User.create({ name, email, password, role });
		res.status(201).json(newUser);
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
});

// Delete user
router.delete("/users/:id", verifyAdmin, async (req, res) => {
	try {
		await User.findByIdAndDelete(req.params.id);
		res.json({ message: "User deleted successfully" });
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
});

export default router;
