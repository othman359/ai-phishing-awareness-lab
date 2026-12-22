const API_URL = (window.location.pathname.startsWith("/ui/") ? window.location.origin : "http://" + (window.location.hostname || "127.0.0.1") + ":8000");

const loginForm = document.getElementById("loginForm");
const loginButton = document.getElementById("loginButton");
const loginMessage = document.getElementById("loginMessage");

// Si une session existe déjà, ouvrir le Dashboard
if (sessionStorage.getItem("admin_token")) {
    window.location.href = "dashboard.html";
}

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    loginMessage.textContent = "";
    loginButton.disabled = true;
    loginButton.textContent = "Connexion...";

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username: username,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Identifiants incorrects.");
        }

        sessionStorage.setItem("admin_token", data.access_token);

        window.location.href = "dashboard.html";

    } catch (error) {
        loginMessage.textContent =
            error.message === "Failed to fetch"
                ? "Impossible de contacter le serveur."
                : error.message;

    } finally {
        loginButton.disabled = false;
        loginButton.textContent = "Se connecter";
    }
});
