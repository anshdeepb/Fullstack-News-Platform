const urlParams = new URLSearchParams(window.location.search);
const redirectInput = document.querySelector('input[name="redirect"]');
redirectInput.value = urlParams.get("redirect") || "/";

const form = document.getElementById("form");

form.addEventListener("submit", async (e) => {
	e.preventDefault();

	const username = form.username.value;
	const password = form.password.value;

	try {
		const response = await fetch("/login-user", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				username,
				password,
				redirect: form.redirect.value,
			}),
		});

		if (!response.ok) {
			throw new Error(response.status);
		}

		const result = await response.json();

		if (result.success === true) {
			window.location.href = `${result.slug}`;
		} else {
			const error_message = document.getElementById("error-message");
			error_message.textContent = result.message;
			error_message.style.display = "flex";
		}
	} catch (error) {
		console.error(error);
	}
});
