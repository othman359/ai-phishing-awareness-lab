(() => {
  "use strict";
  const form = document.getElementById("registrationForm");
  if (!form) return;
  const api = (location.pathname.startsWith("/ui/") ? location.origin : "http://" + (location.hostname || "127.0.0.1") + ":8000");
  const standalone = document.body.dataset.participantAuth === "standalone";
  const code = document.getElementById("participantCode");
  const password = document.getElementById("participantPassword");
  const confirm = document.getElementById("participantConfirmPassword");
  const confirmLabel = document.getElementById("participantConfirmLabel");
  const consent = document.getElementById("consent");
  const consentLabel = document.getElementById("participantConsent");
  const login = document.getElementById("participantLoginMode");
  const register = document.getElementById("participantRegisterMode");
  const message = document.getElementById("participantAuthMessage");
  const submit = form.querySelector('button[type="submit"]');
  if (location.protocol === "http:" && !["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)) {
    const warning = document.createElement("p");
    warning.className = "participant-http-warning";
    warning.textContent = "Connexion HTTP non chiffrée. Utilisez uniquement un mot de passe de test pour ce laboratoire.";
    form.prepend(warning);
  }
  let mode = "login";
  let expectedCode = "";

  function setMode(value) {
    mode = value;
    const creating = mode === "register";
    login.setAttribute("aria-pressed", String(!creating));
    register.setAttribute("aria-pressed", String(creating));
    confirm.classList.toggle("hidden", !creating);
    confirmLabel.classList.toggle("hidden", !creating);
    consentLabel.classList.toggle("hidden", !creating);
    confirm.required = creating;
    consent.required = creating;
    password.autocomplete = creating ? "new-password" : "current-password";
    password.minLength = creating ? 12 : 1;
    submit.textContent = creating ? "Créer mon compte →" : "Se connecter →";
    const title = document.getElementById("participantAuthTitle");
    if (title) title.textContent = creating ? "Créer un compte" : "Connexion";
    message.textContent = "";
    confirm.value = "";
  }
  function authenticated(participantCode) {
    password.value = "";
    confirm.value = "";
    if (standalone) {
      location.href = "index.html#quiz";
    } else {
      window.dispatchEvent(new CustomEvent("participantAuthenticated", {
        detail: { participant_code: participantCode }
      }));
    }
  }
  login.addEventListener("click", () => setMode("login"));
  register.addEventListener("click", () => {
    if (!expectedCode) setMode("register");
  });
  form.addEventListener("submit", async event => {
    event.preventDefault();
    message.textContent = "";
    const participantCode = code.value.trim();
    if (expectedCode && participantCode !== expectedCode) {
      message.textContent = "Reconnectez-vous avec le compte utilisé pour ce parcours.";
      return;
    }
    if (mode === "register" && (password.value.length < 12 || password.value !== confirm.value || !consent.checked)) {
      message.textContent = "Choisissez un mot de passe de 12 caractères minimum, confirmez-le et acceptez le consentement.";
      return;
    }
    submit.disabled = true;
    const previousText = submit.textContent;
    submit.textContent = "Connexion en cours…";
    try {
      const body = { participant_code: participantCode, password: password.value };
      if (mode === "register") body.consent_given = consent.checked;
      const response = await fetch(api + "/participant-auth/" + mode, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Connexion impossible.");
      sessionStorage.setItem("participant_token", data.access_token);
      expectedCode = "";
      authenticated(data.participant_code);
    } catch (error) {
      message.textContent = error instanceof TypeError ? "Serveur inaccessible. Vérifiez la connexion." : error.message;
    } finally {
      submit.disabled = false;
      submit.textContent = previousText;
    }
  });
  window.addEventListener("participantSessionExpired", event => {
    sessionStorage.removeItem("participant_token");
    expectedCode = event.detail.participant_code;
    setMode("login");
    code.value = expectedCode;
    register.disabled = true;
    message.textContent = "Session expirée. Reconnectez-vous pour envoyer vos réponses.";
  });
  setMode("login");
  const token = sessionStorage.getItem("participant_token");
  if (token) {
    fetch(api + "/participant-auth/me", { headers: { Authorization: "Bearer " + token } })
      .then(async response => {
        if (response.status === 401 || response.status === 403) {
          sessionStorage.removeItem("participant_token");
          return;
        }
        if (!response.ok) throw new Error("Serveur inaccessible.");
        const data = await response.json();
        authenticated(data.participant_code);
      })
      .catch(() => { message.textContent = "Impossible de vérifier la session. Vérifiez la connexion au serveur."; });
  }
})();
