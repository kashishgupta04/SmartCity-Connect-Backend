require("dotenv").config();
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
	host: "smtp.gmail.com",
	port: 465,
	secure: true, // SSL
	auth: {
		user: "smartcityconnect875@gmail.com",
		pass: "eyjf ufmj yvdh silm",
	},
});


(async () => {
	try {
		const info = await transporter.sendMail({
			from: '"SmartCity-Connect" <smartcityconnect875@gmail.com>',
			to: "kansalarpit81@gmail.com",
			subject: "Hello ✔",
			text: "Hello world?",
			html: "<b>Hello world?</b>",
		});

		console.log("Message sent:", info.messageId);
	} catch (error) {
		console.error("Email error:", error);
	}
})();
