const user_settings = document.getElementById("user-settings");

user_settings.addEventListener("click", () => {
	const options = document.getElementById("setting-options");

	if (getComputedStyle(options).display === "none") {
		options.style.display = "flex";
	} else {
		options.style.display = "none";
	}
});
