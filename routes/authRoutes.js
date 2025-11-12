import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();

// Signup
// Signup
router.post("/signup", async (req, res) => {
  try {
    let { name, email, password, role } = req.body;

    // By default, all signups become 'citizen'
    if (!role || role !== "government") role = "citizen";

    // Optional: if government, reject until approved manually
    if (role === "government") {
      return res.status(403).json({
        message: "Government registration requires approval. Please contact admin."
      });
    }

    const userExists = await User.findOne({ email });
    if (userExists)
      return res.status(400).json({ message: "User already exists" });

    const user = await User.create({ name, email, password, role });
    res.status(201).json({ message: "Signup successful", user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// Login
router.post("/login", async (req, res) => {
	try {
		const { email, password } = req.body;

		const user = await User.findOne({ email });
		if (!user) return res.status(404).json({ message: "User not found" });

		const isMatch = await user.matchPassword(password);
		if (!isMatch)
			return res.status(401).json({ message: "Invalid credentials" });

		const token = jwt.sign(
			{ id: user._id, role: user.role },
			process.env.JWT_SECRET,
			{ expiresIn: "7d" }
		);

		res.json({
			token,
			user: { id: user._id, name: user.name, role: user.role },
		});
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
});

export default router;
