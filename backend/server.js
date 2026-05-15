const express = require("express");
const session = require("express-session");
const app = express();

const path = require("path");
const db = require("../db");
const fs = require("fs");
const bcrypt = require("bcrypt");
const crypto = require("crypto");

const port = 8000;

const assets = path.join(process.cwd(), "assets");
const scripts = path.join(process.cwd(), "scripts");
const pages = path.join(process.cwd(), "templates");

app.use("/assets", express.static(assets));
app.use("/scripts", express.static(scripts));
app.use(express.json());

const sessionSecret = crypto.randomBytes(64).toString("hex");
app.use(
	session({
		secret: sessionSecret,
		resave: false,
		saveUninitialized: false,
		cookie: {
			maxAge: 1000 * 60 * 30,
		},
	})
);

function ValidatePassword(password) {
	if (password.length < 16) {
		return false;
	}

	if (!password.includes(" ")) {
		return false;
	}

	const hasUpper = /[A-Z]/.test(password);
	const hasLower = /[a-z]/.test(password);
	const hasDigit = /\d/.test(password);
	const hasSpecial = /[!@#$%^&*()_\-+=[{\]}|;:'",.<>/?~]/.test(password);

	return hasUpper && hasLower && hasDigit && hasSpecial;
}

async function HashPassword(password) {
	const saltRounds = 10;
	const salt = await bcrypt.genSalt(saltRounds);
	const hash = await bcrypt.hash(password, salt);

	return hash;
}

app.get("/", (req, res) => {
	const isLoggedIn =
		req.session && req.session.user && req.session.user.loggedIn;
	let html = fs.readFileSync(path.join(pages, "index.html"), "utf-8");

	if (isLoggedIn) {
		html = html.replace("{user}", req.session.user.username);
		setting_options = `<a href="/logout" class="user">Logout</a>`;
	} else {
		html = html.replace("{user}", "");

		setting_options = `
                <a href="/registration" class="user">Registration</a>
                <a href="/login" class="user">Login</a>`;
	}
	html = html.replace("{setting_options}", setting_options);

	db.query("SELECT * FROM articles", (error, data) => {
		if (error) {
			res.sendFile(path.join(pages, "error.html"));
		} else {
			let articlesHtml = "";
			data.forEach((article) => {
				articlesHtml += `
                            <div class="article-container">
                                <span class="article-title">${article.a_title}</span>
                                <span class="article-teaser">${article.a_teaser}</span>
                                <a href="/article/${article.a_slug}" class="article-button">Read More</a>
                            </div>
                        `;
			});

			html = html.replace("{articlesHtml}", articlesHtml);
			res.send(html);
		}
	});
});

app.get("/article/:slug", (req, res) => {
	const slug = req.params.slug;

	const isLoggedIn =
		req.session && req.session.user && req.session.user.loggedIn;
	let html = fs.readFileSync(path.join(pages, "article-page.html"), "utf-8");
	let setting_options;

	if (isLoggedIn) {
		html = html.replace("{user}", req.session.user.username);
		setting_options = `<a href="/logout" class="user">Logout</a>`;
	} else {
		html = html.replace("{user}", "");

		setting_options = `
                <a href="/registration" class="user">Registration</a>
                <a href="/login?redirect=${encodeURIComponent(
									"/article/" + slug
								)}" class="user">Login</a>`;
	}
	html = html.replace("{setting_options}", setting_options);

	db.query("SELECT * FROM articles WHERE a_slug = ?", [slug], (err, data) => {
		if (err || data.length === 0) {
			res.sendFile(path.join(pages, "error.html"));
		} else {
			if (data[0].is_premium) {
				if (isLoggedIn) {
					articleHtml = `
                    <div class="article-page">
                        <span class="title">${data[0].a_title}</span>
                        <span class="content">${data[0].a_content}</span>
                    </div>
                    `;
				} else {
					articleHtml = `
                    <div class="article-page">
                        <span class="title">${data[0].a_title}</span>
                        <span class="teaser">${data[0].a_teaser}
                        <span class="teaser">(Log in or sign up to view the full article.)</span>
                        </span>
                    </div>
                    `;
				}
			} else {
				articleHtml = `
                    <div class="article-page">
                        <span class="title">${data[0].a_title}</span>
                        <span class="content">${data[0].a_content}</span>
                    </div>
                    `;
			}

			html = html.replace("{articleHtml}", articleHtml);
			res.send(html);
		}
	});
});

app.get("/registration", (req, res) => {
	const filepath = path.join(pages, "registration.html");

	const html = fs.readFileSync(filepath, "utf-8");

	res.send(html);
});

app.get("/login", (req, res) => {
	const filepath = path.join(pages, "login.html");

	const html = fs.readFileSync(filepath, "utf-8");

	res.send(html);
});

app.get("/logout", (req, res) => {
	req.session.destroy((err) => {
		if (err) {
			console.error("Error destroying session:", err);
			return res.status(500).send("Could not log out.");
		}
		res.clearCookie("connect.sid");
		res.redirect("/");
	});
});

app.post("/add-user", async (req, res) => {
	const saltRounds = 10;
	let plainTextPassword = req.body.password;
	const email = req.body.username.trim();

	if (!ValidatePassword(plainTextPassword)) {
		res.json({ success: false, message: "Password does not meet criteria" });
		return;
	}
	const hashedPassword = await HashPassword(plainTextPassword);

	db.query("SELECT * FROM users WHERE email = ?", [email], (err, data) => {
		if (err) {
			res.json({
				success: false,
				message: "Error adding to the database",
			});
		} else if (data.length > 0) {
			res.json({
				success: false,
				message: "This email is already registered",
			});
			return;
		} else {
			db.query(
				"INSERT into users (email, password_hash) VALUES (?,?)",
				[email, hashedPassword],
				(err, data) => {
					if (err) {
						res.json({
							success: false,
							message: "Error with Registration!",
						});
					} else {
						res.json({
							success: true,
							message: "Successfully Registered!",
						});
					}
				}
			);
		}
	});
});

app.post("/login-user", (req, res) => {
	const email = req.body.username.trim();
	let password = req.body.password;

	db.query(
		"SELECT password_hash FROM users WHERE email = ?",
		[email],
		async (err, data) => {
			if (err) {
				res.json({ success: false, message: "Error fetching user" });
				return;
			}
			if (data.length === 0) {
				res.json({
					success: false,
					message: "Account not found, please register!",
				});
				return;
			}

			const passwordMatch = await bcrypt.compare(
				password,
				data[0].password_hash
			);

			if (passwordMatch) {
				req.session.user = {
					username: email,
					loggedIn: true,
				};

				req.session.save((err) => {
					if (err) {
						res.json({ success: false, message: "Session error" });
					} else {
						res.json({
							success: true,
							message: "Successfully logged in!",
							slug: req.body.redirect,
						});
					}
				});
			} else {
				res.json({ success: false, message: "Incorrect password!" });
			}
		}
	);
});

app.listen(port, () => {
	console.log(`Server running on port ${port}`);
});
