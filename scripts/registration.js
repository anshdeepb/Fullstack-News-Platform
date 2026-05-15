const form = document.getElementById("form");

form.addEventListener("submit", async (e) => {
	e.preventDefault();

	const username = form.username.value;
	const password = form.password.value;

	try {
		const response = await fetch("/add-user", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({ username, password }),
		});

		if (!response.ok) {
			throw new Error(response.status);
		}

		const result = await response.json();

		console.log(result.success);

		if (result.success) {
			window.location.href = "/login";
		} else {
			const error_message = document.getElementById("error-message");
			error_message.textContent = result.message;
			error_message.style.display = "flex";
		}

		console.log(result);
	} catch (error) {
		console.error(error);
	}
});

const password = document.getElementById("password");
const hint = document.getElementById("hint");

password.addEventListener("mouseenter", () => {
	hint.style.display = "flex";
});

password.addEventListener("mouseleave", () => {
	hint.style.display = "none";
});
