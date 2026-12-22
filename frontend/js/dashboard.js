
const API_URL = (window.location.pathname.startsWith("/ui/") ? window.location.origin : "http://" + (window.location.hostname || "127.0.0.1") + ":8000");
const token = sessionStorage.getItem("admin_token");

// Redirection si l'administrateur n'est pas connecté
if (!token) {
    window.location.href = "login.html";
}
// Déconnexion administrateur
const logoutButton = document.getElementById("logoutButton");

logoutButton.addEventListener("click", () => {
    sessionStorage.removeItem("admin_token");
    window.location.href = "login.html";
});

// Afficher un pourcentage avec deux chiffres après la virgule
function formatPercent(value) {
    return `${Number(value || 0).toFixed(2)}%`;
}

// Charger les statistiques depuis le backend
async function loadDashboardStats() {
    const loadingMessage = document.getElementById("loadingMessage");
    const errorMessage = document.getElementById("errorMessage");
    const dashboardContent = document.getElementById("dashboardContent");

    loadingMessage.classList.remove("hidden");
    errorMessage.classList.add("hidden");
    dashboardContent.classList.add("hidden");

    try {
          const response = await fetch(`${API_URL}/dashboard/stats`, {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });

    if (response.status === 401 || response.status === 403) { sessionStorage.removeItem("admin_token"); window.location.href = "login.html"; return; }
    if (!response.ok) {
        throw new Error("Erreur lors du chargement des statistiques");
    }

        if (response.status === 401 || response.status === 403) { sessionStorage.removeItem("admin_token"); window.location.href = "login.html"; return; }
    if (!response.ok) {
            throw new Error("Erreur lors du chargement des statistiques");
        }

        const data = await response.json();

        // Cartes principales
        document.getElementById("totalParticipants").textContent =
            data.participants.total;

        document.getElementById("totalAttempts").textContent =
            data.quiz.total_attempts;

        document.getElementById("averageScore").textContent =
            formatPercent(data.quiz.average_score);

        document.getElementById("successRate").textContent =
            formatPercent(data.answers.success_rate);

        // Réponses correctes et incorrectes
        const total = Number(data.answers.total) || 0;
        const correct = Number(data.answers.correct) || 0;
        const incorrect = Number(data.answers.incorrect) || 0;

        document.getElementById("correctAnswers").textContent = correct;
        document.getElementById("incorrectAnswers").textContent = incorrect;
        document.getElementById("totalAnswers").textContent = total;

        const correctWidth = total ? (correct / total) * 100 : 0;
        const incorrectWidth = total ? (incorrect / total) * 100 : 0;

        document.getElementById("correctBar").style.width =
            `${correctWidth}%`;

        document.getElementById("incorrectBar").style.width =
            `${incorrectWidth}%`;

        // Consentement
        document.getElementById("consentedParticipants").textContent =
            data.participants.consented;

        // Résultats par catégorie
        const categoryContainer = document.getElementById("categoryStats");
        categoryContainer.replaceChildren();

        if (!data.categories || data.categories.length === 0) {
            const message = document.createElement("p");
            message.textContent = "Aucune donnée disponible pour le moment.";
            categoryContainer.appendChild(message);
        } else {
            data.categories.forEach((category) => {
                const item = document.createElement("div");
                item.className = "category-item";

                const header = document.createElement("div");
                header.className = "category-header";

                const name = document.createElement("strong");
                name.textContent = category.category;

                const rate = document.createElement("span");
                rate.textContent = formatPercent(category.success_rate);

                header.append(name, rate);

                const details = document.createElement("p");
                details.textContent =
                    `${category.correct_answers} bonnes réponses / ` +
                    `${category.total_answers} réponses`;

                const track = document.createElement("div");
                track.className = "category-track";

                const fill = document.createElement("div");
                fill.className = "category-fill";

                const percentage = Math.max(
                    0,
                    Math.min(100, Number(category.success_rate) || 0)
                );

                fill.style.width = `${percentage}%`;

                track.appendChild(fill);
                item.append(header, details, track);
                categoryContainer.appendChild(item);
            });
        }

        // Date de dernière actualisation
        document.getElementById("lastUpdated").textContent =
            `Dernière actualisation : ${new Date().toLocaleString("fr-FR")}`;

        loadingMessage.classList.add("hidden");
        dashboardContent.classList.remove("hidden");

    } catch (error) {
        console.error("Erreur Dashboard :", error);
        loadingMessage.classList.add("hidden");
        errorMessage.classList.remove("hidden");
    }
}

// Actualiser les statistiques avec le bouton
document.getElementById("refreshButton").addEventListener("click", () => {
    loadDashboardStats();
});

// Chargement automatique à l'ouverture de la page
loadDashboardStats();

