
const API_URL = (window.location.pathname.startsWith("/ui/") ? window.location.origin : "http://" + (window.location.hostname || "127.0.0.1") + ":8000");

const registrationForm = document.getElementById("registrationForm");
const registration = document.getElementById("registration");
const quizContainer = document.getElementById("quizContainer");
const resultContainer = document.getElementById("resultContainer");

let participantCode = "";
let questions = [];
let currentQuestion = 0;
let selectedAnswers = [];
let isSubmitting = false;

// Participant session is established by participant-auth.js.
let pendingSubmission = false;
const participantSession = document.getElementById("participantSession");
const participantSessionName = document.getElementById("participantSessionName");

window.addEventListener("participantAuthenticated", async event => {
    participantCode = event.detail.participant_code;
    registration.classList.add("hidden");
    participantSession.classList.remove("hidden");
    participantSessionName.textContent = "Connecté : " + participantCode;
    if (pendingSubmission) {
        pendingSubmission = false;
        quizContainer.classList.remove("hidden");
        await submitQuiz();
    } else {
        window.dispatchEvent(new CustomEvent("participantRegistered"));
    }
});

document.getElementById("participantLogout").addEventListener("click", () => {
    sessionStorage.removeItem("participant_token");
    window.location.href = "index.html#quiz";
    window.location.reload();
});
// CHARGEMENT DES QUESTIONS
async function loadQuiz() {
    try {
        const response = await fetch(`${API_URL}/quiz/questions`);

        if (!response.ok) {
            throw new Error("Impossible de récupérer les questions.");
        }

        questions = await response.json();

        if (!questions.length) {
            throw new Error("Aucune question disponible.");
        }

        currentQuestion = 0;
        selectedAnswers = [];

        displayQuiz();

    } catch (error) {
        alert(error.message);
        registration.classList.remove("hidden");
    }
}

// AFFICHAGE DU QUIZ
function displayQuiz() {
    quizContainer.classList.remove("hidden");

    const question = questions[currentQuestion];
    const progress = ((currentQuestion + 1) / questions.length) * 100;

    const difficulty = {
        easy: "Facile",
        medium: "Intermédiaire",
        hard: "Difficile"
    };

    quizContainer.innerHTML = `
        <div class="quiz-header">
            <span class="quiz-category">${question.category || "Sensibilisation"}</span>
            <span class="quiz-difficulty">${difficulty[question.difficulty] || question.difficulty}</span>
        </div>

        <div class="quiz-progress-info">
            <span>Question ${currentQuestion + 1} sur ${questions.length}</span>
            <span>${Math.round(progress)}%</span>
        </div>

        <div class="quiz-progress">
            <div class="quiz-progress-bar" style="width: ${progress}%"></div>
        </div>

        <div class="quiz-question">
            <h2>${question.title}</h2>

            <div class="quiz-scenario">
                <span class="scenario-label">SCÉNARIO FICTIF</span>
                <p>${question.message_example}</p>
            </div>

            <h3 class="answer-title">Quelle est votre réaction ?</h3>

            <div class="quiz-options">
                ${Object.entries(question.options).map(([key, value]) => `
                    <label class="quiz-option" data-option="${key}">
                        <input
                            type="radio"
                            name="answer"
                            value="${key}"
                        >
                        <span class="option-letter">${key}</span>
                        <span class="option-text">${value}</span>
                    </label>
                `).join("")}
            </div>
        </div>

        <div id="feedbackBox" class="feedback-box hidden"></div>

        <div class="quiz-navigation">
            <button type="button" id="validateAnswer" class="primary-button">
                Valider ma réponse →
            </button>
            <button type="button" id="nextQuestion" class="primary-button hidden">
                ${currentQuestion === questions.length - 1 ? "Terminer le quiz" : "Question suivante →"}
            </button>
        </div>
    `;

    document.querySelectorAll(".quiz-option").forEach(option => {
        option.addEventListener("click", function () {
            const input = this.querySelector("input");

            if (input.disabled) return;

            document.querySelectorAll(".quiz-option").forEach(item => {
                item.classList.remove("selected");
            });

            input.checked = true;
            this.classList.add("selected");
        });
    });

    document.getElementById("validateAnswer").addEventListener(
        "click",
        validateAnswer
    );

    document.getElementById("nextQuestion").addEventListener(
        "click",
        nextQuestion
    );
}

// VALIDATION DE LA REPONSE
function validateAnswer() {
    const selected = document.querySelector('input[name="answer"]:checked');

    if (!selected) {
        alert("Veuillez sélectionner une réponse.");
        return;
    }

    const question = questions[currentQuestion];

    selectedAnswers[currentQuestion] = {
        question_id: question.id,
        selected_option: selected.value
    };

    document.querySelectorAll(".quiz-option").forEach(option => {
        const input = option.querySelector("input");
        input.disabled = true;
        option.classList.add("disabled");
    });

    const validateButton = document.getElementById("validateAnswer");
    validateButton.classList.add("hidden");

    const feedback = document.getElementById("feedbackBox");
    feedback.classList.remove("hidden");

    feedback.innerHTML = `
        <div class="feedback-title">
            <span>✓</span>
            Réponse enregistrée
        </div>
        <p>Votre choix a été enregistré. Découvrez la correction à la fin du quiz.</p>
    `;

    document.getElementById("nextQuestion").classList.remove("hidden");
}

// QUESTION SUIVANTE
function nextQuestion() {
    if (currentQuestion < questions.length - 1) {
        currentQuestion++;
        displayQuiz();
    } else {
        submitQuiz();
    }
}

// ENVOI DES REPONSES
async function submitQuiz() {
    if (isSubmitting) return;

    isSubmitting = true;

    const nextButton = document.getElementById("nextQuestion");
    nextButton.disabled = true;
    nextButton.textContent = "Correction en cours...";

    try {
        const response = await fetch(`${API_URL}/quiz/submit`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json", "Authorization": "Bearer " + sessionStorage.getItem("participant_token")
            },
            body: JSON.stringify({
                answers: selectedAnswers
            })
        });

        const data = await response.json();
        if (response.status === 401 || response.status === 403) {
            pendingSubmission = true;
            isSubmitting = false;
            nextButton.disabled = false;
            nextButton.textContent = "Terminer le quiz";
            quizContainer.classList.add("hidden");
            participantSession.classList.add("hidden");
            registration.classList.remove("hidden");
            window.dispatchEvent(new CustomEvent("participantSessionExpired", {
                detail: { participant_code: participantCode }
            }));
            registration.scrollIntoView({ behavior: "smooth", block: "start" });
            return;
        }
        if (!response.ok) throw new Error(data.detail || "Erreur lors de l'envoi des réponses.");

        let results = data;
        if (!Array.isArray(data.answers)) {
            const resultResponse = await fetch(API_URL + "/quiz/results/" + data.attempt_id);
            if (!resultResponse.ok) throw new Error("Impossible de récupérer les corrections.");
            results = await resultResponse.json();
        }

        quizContainer.classList.add("hidden");
        displayResult(results);

    } catch (error) {
        alert(error.message);
        nextButton.disabled = false;
        nextButton.textContent = "Réessayer";
        isSubmitting = false;
    }
}

// AFFICHAGE DU RESULTAT ET DES CORRECTIONS
function displayResult(data) {
    resultContainer.classList.remove("hidden");

    let message = "";

    if (data.percentage === 100) {
        message = "Excellent ! Vous maîtrisez les bons réflexes de cybersécurité.";
    } else if (data.percentage >= 60) {
        message = "Bon travail ! Continuez à développer votre vigilance.";
    } else {
        message = "Continuez à apprendre. La vigilance est essentielle face au phishing.";
    }

    const corrections = data.answers.map((answer, index) => {
        const correct = answer.is_correct;

        return `
            <div class="correction-card ${correct ? "correct" : "incorrect"}">
                <div class="correction-heading">
                    <span>Question ${index + 1}</span>
                    <span>${correct ? "✓ Correcte" : "✗ Incorrecte"}</span>
                </div>

                <h3>${answer.title}</h3>

                <p>
                    <strong>Votre réponse :</strong>
                    ${answer.selected_option} - ${answer.options[answer.selected_option]}
                </p>

                <p>
                    <strong>Bonne réponse :</strong>
                    ${answer.correct_option} - ${answer.options[answer.correct_option]}
                </p>

                <div class="explanation">
                    <strong>Pourquoi ?</strong>
                    <p>${answer.explanation}</p>
                </div>
            </div>
        `;
    }).join("");

    resultContainer.innerHTML = `
        <div class="result-summary">
            <div class="quiz-icon">🏆</div>
            <span class="result-label">VOTRE RÉSULTAT</span>
            <h2>${data.percentage}%</h2>

            <p class="result-score">
                ${data.score} bonne(s) réponse(s) sur ${data.total_questions}
            </p>

            <p>${message}</p>

            <div class="result-progress">
                <div style="width: ${data.percentage}%"></div>
            </div>
        </div>

        <div class="corrections-section">
            <h2>Correction détaillée</h2>
            <p>Découvrez les bonnes réponses et les explications.</p>
            ${corrections}
        </div>

        <p class="attempt-id">
            Référence de votre résultat : #${data.attempt_id}
        </p>
    `;

    resultContainer.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

console.log("AI Phishing Awareness Lab - Interactive Quiz loaded");

window.addEventListener("courseCompleted", async () => {
    await loadQuiz();
    if (!quizContainer.classList.contains("hidden")) {
        quizContainer.scrollIntoView({ behavior: "smooth", block: "start" });
    }
});