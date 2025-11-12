import jwt from "jsonwebtoken";

export const authenticateUser = (req, res, next) => {
	try {
		const token = req.header("Authorization")?.replace("Bearer ", "");
		if (!token) {
			return res.status(401).json({ message: "No token provided" });
		}

		const decoded = jwt.verify(token, process.env.JWT_SECRET);
		req.user = decoded; // decoded contains userId and role
		next();
	} catch (error) {
		res.status(401).json({ message: "Invalid or expired token" });
	}
};
