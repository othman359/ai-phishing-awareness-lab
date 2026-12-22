"use strict";

(() => {
    const API_URL = (window.location.pathname.startsWith("/ui/") ? window.location.origin : "http://" + (window.location.hostname || "127.0.0.1") + ":8000");
    const token = sessionStorage.getItem("admin_token");

    const form = document.getElementById("aiScenarioForm");
    const topicInput = document.getElementById("aiTopic");
    const difficultyInput = document.getElementById("aiDifficulty");
    const generateButton = document.getElementById("aiGenerateButton");
    const refreshButton = document.getElementById("aiRefreshButton");
    const status = document.getElementById("aiGenerationStatus");
    const history = document.getElementById("aiScenarioHistory");
    const result = document.getElementById("aiScenarioResult");
    const resultTitle = document.getElementById("aiResultTitle");
    const resultContent = document.getElementById("aiResultContent");

    if (!form || !history || !result) {
        console.error("AI Learning Lab : éléments HTML introuvables.");
        return;
    }

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    async function apiRequest(path, options = {}) {
        const response = await fetch(`${API_URL}${path}`, {
            ...options,
            headers: {
                "Authorization": `Bearer ${token}`,
                ...(options.headers || {})
            }
        });

        if (response.status === 401 || response.status === 403) {
            sessionStorage.removeItem("admin_token");
            window.location.href = "login.html";
            throw new Error("Session expirée. Reconnectez-vous.");
        }

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(
                data.detail || `Erreur API (${response.status})`
            );
        }

        return data;
    }

    function createTextElement(tag, text, className = "") {
        const element = document.createElement(tag);
        element.textContent = text || "";
        if (className) element.className = className;
        return element;
    }

    function createList(items) {
        const list = document.createElement("ul");

        (Array.isArray(items) ? items : []).forEach(item => {
            list.appendChild(createTextElement("li", item));
        });

        return list;
    }

    function displayScenario(scenario) {
        resultTitle.textContent = scenario.title || "Scénario pédagogique";
        resultContent.replaceChildren();

        const sections = [
            ["Contexte", scenario.context],
            ["Message fictif", scenario.message],
            ["Techniques d'ingénierie sociale",
                scenario.social_engineering_techniques],
            ["Indices de détection", scenario.detection_clues],
            ["Explication pédagogique", scenario.educational_explanation]
        ];

        sections.forEach(([title, content]) => {
            const article = document.createElement("article");
            article.className = "ai-result-block";

            article.appendChild(createTextElement("h3", title));

            if (Array.isArray(content)) {
                article.appendChild(createList(content));
            } else {
                article.appendChild(createTextElement("p", content));
            }

            resultContent.appendChild(article);
        });

        const difficultyLabels = {
            beginner: "Débutant",
            intermediate: "Intermédiaire",
            advanced: "Avancé"
        };

        const metadata = createTextElement(
            "p",
            `Niveau : ${difficultyLabels[scenario.difficulty] || scenario.difficulty}`
        );

        metadata.className = "ai-result-metadata";
        resultContent.appendChild(metadata);

        result.classList.remove("hidden");
        result.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    async function loadHistory() {
        history.replaceChildren(
            createTextElement("p", "Chargement des scénarios...")
        );

        try {
            const scenarios = await apiRequest(
                "/ai-message-lab/scenarios"
            );

            history.replaceChildren();

            if (!Array.isArray(scenarios) || scenarios.length === 0) {
                history.appendChild(
                    createTextElement("p", "Aucun scénario disponible.")
                );
                return;
            }

            scenarios.forEach(scenario => {
                const card = document.createElement("article");
                card.className = "ai-history-card";

                card.appendChild(
                    createTextElement("h3", scenario.title)
                );

                card.appendChild(
                    createTextElement(
                        "p",
                        `Niveau : ${scenario.difficulty}`
                    )
                );

                const button = createTextElement(
                    "button",
                    "Consulter"
                );

                button.type = "button";

                button.addEventListener("click", () => {
                    displayScenario(scenario);
                });

                card.appendChild(button);
                history.appendChild(card);
            });

        } catch (error) {
            history.replaceChildren(
                createTextElement("p", error.message)
            );
        }
    }

    form.addEventListener("submit", async event => {
        event.preventDefault();

        const topic = topicInput.value.trim();
        const difficulty = difficultyInput.value;

        if (topic.length < 5) {
            status.textContent = "Le thème doit contenir au moins 5 caractères.";
            return;
        }

        generateButton.disabled = true;
        generateButton.textContent = "Génération en cours...";
        status.textContent = "Gemini prépare votre scénario pédagogique.";

        try {
            const scenario = await apiRequest(
                "/ai-message-lab/generate",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ topic, difficulty })
                }
            );

            displayScenario(scenario);
            status.textContent = "Scénario généré et enregistré avec succès.";

            await loadHistory();

        } catch (error) {
            status.textContent = error.message;
            console.error("Erreur génération IA :", error);

        } finally {
            generateButton.disabled = false;
            generateButton.textContent = "✨ Générer un scénario";
        }
    });

    refreshButton.addEventListener("click", loadHistory);

    loadHistory();
})();
