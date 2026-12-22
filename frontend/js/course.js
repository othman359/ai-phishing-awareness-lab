"use strict";

(() => {
    const courseContainer = document.getElementById("courseContainer");

    if (!courseContainer) {
        console.error("Course container not found.");
        return;
    }

    const modules = [
        {
            title: "Menaces et ingénierie sociale",
            icon: "🎣",
            lessons: [
                {
                    title: "Phishing et ingénierie sociale",
                    duration: "8 min",
                    intro: "Le phishing est une technique de fraude qui cherche à tromper une personne pour obtenir des informations confidentielles, provoquer une action ou compromettre un compte.",
                    points: [
                        ["Phishing par email", "Un message imite une organisation connue pour inciter à cliquer sur un lien ou ouvrir une pièce jointe."],
                        ["Smishing", "Une tentative de phishing transmise par SMS."],
                        ["Vishing", "Une manipulation réalisée par appel téléphonique."],
                        ["Usurpation d'identité", "Un fraudeur se fait passer pour un collègue, un responsable ou un fournisseur."]
                    ],
                    scenario: "Exemple fictif : un salarié reçoit un email prétendant provenir du service informatique. Le message annonce une suspension imminente de son compte et demande une connexion immédiate.",
                    warning: "Les signes à examiner : urgence inhabituelle, expéditeur inattendu, adresse de domaine différente et demande d'informations confidentielles.",
                    question: "Quelle est la meilleure réaction face à un email inattendu qui demande de confirmer immédiatement son mot de passe ?",
                    options: {
                        A: "Cliquer rapidement pour éviter le blocage",
                        B: "Répondre avec son mot de passe",
                        C: "Vérifier la demande par un canal officiel indépendant et signaler le message",
                        D: "Transférer le message à tous ses collègues"
                    },
                    answer: "C",
                    explanation: "Il ne faut jamais transmettre son mot de passe. Une demande urgente doit être vérifiée par un canal officiel indépendant, sans utiliser les liens ou coordonnées du message suspect."
                },
                {
                    title: "IA générative et nouvelles menaces",
                    duration: "8 min",
                    intro: "L'intelligence artificielle générative peut produire des textes, des images, des voix et des vidéos réalistes. Elle peut aussi être détournée pour rendre certaines tentatives de fraude plus convaincantes.",
                    points: [
                        ["Messages générés par IA", "Un texte frauduleux peut être bien rédigé et personnalisé. L'absence de fautes ne garantit donc pas son authenticité."],
                        ["Deepfakes", "Une image ou une vidéo peut imiter l'apparence d'une personne."],
                        ["Clonage vocal", "Une voix artificielle peut imiter un responsable ou un proche."],
                        ["Vérification indépendante", "Une demande inhabituelle doit être confirmée via un numéro ou un canal déjà connu."]
                    ],
                    scenario: "Exemple fictif : un employé reçoit un appel avec une voix ressemblant à celle de son directeur. La personne demande un transfert urgent et confidentiel.",
                    warning: "La voix, la vidéo et le style d'écriture ne suffisent plus à prouver l'identité d'un interlocuteur.",
                    question: "Un responsable vous demande un paiement urgent par un appel vidéo inhabituel. Que devez-vous faire ?",
                    options: {
                        A: "Exécuter immédiatement la demande",
                        B: "Confirmer la demande par une procédure officielle et un canal indépendant",
                        C: "Se fier uniquement à la voix et à l'image",
                        D: "Envoyer ses identifiants pour confirmer son identité"
                    },
                    answer: "B",
                    explanation: "Une demande financière ou sensible doit suivre une procédure de validation connue. Une vidéo ou une voix peut être imitée."
                }
            ]
        },
        {
            title: "Analyse technique et investigation",
            icon: "🔬",
            lessons: [
                {
                    title: "Analyse réseau : DNS, TCP et Wireshark",
                    duration: "10 min",
                    intro: "L'analyse réseau permet d'observer les communications entre les systèmes, de comprendre les échanges et d'identifier des comportements inhabituels.",
                    points: [
                        ["DNS Query Name", "Ce champ permet d'identifier le nom de domaine demandé dans une requête DNS."],
                        ["TCP SYN", "Un paquet SYN participe à l'initialisation d'une connexion TCP."],
                        ["Scan de ports", "Des tentatives SYN vers plusieurs ports peuvent révéler une activité de reconnaissance."],
                        ["Retransmissions TCP", "Elles peuvent être liées à des pertes de paquets ou à la congestion. Elles ne prouvent pas automatiquement une attaque."]
                    ],
                    scenario: "Cas pratique : dans Wireshark, un analyste observe plusieurs paquets TCP SYN vers différents ports d'un même serveur. Il doit examiner les ports, les adresses et les réponses avant de conclure.",
                    warning: "Une anomalie réseau est un indice à investiguer, pas une preuve suffisante à elle seule.",
                    question: "Dans une requête DNS classique, quel champ contient le nom de domaine demandé ?",
                    options: {
                        A: "Transaction ID",
                        B: "DNS Query Name",
                        C: "Ethernet Destination",
                        D: "TCP Window Size"
                    },
                    answer: "B",
                    explanation: "Le champ DNS Query Name contient le nom de domaine recherché par le client."
                },
                {
                    title: "Analyse de fichiers : hash, type et sandbox",
                    duration: "10 min",
                    intro: "L'analyse de fichiers consiste à vérifier leur intégrité, leur véritable format et leur comportement, sans exposer le système de production.",
                    points: [
                        ["Empreinte SHA-256", "Une empreinte permet de comparer l'intégrité de fichiers. Deux empreintes différentes indiquent des contenus binaires différents."],
                        ["Type réel du fichier", "Une extension comme .pdf ne garantit pas le format réel. La signature et la structure doivent être examinées."],
                        ["Sandbox", "Un environnement isolé permet d'observer le comportement d'un fichier suspect."],
                        ["Analyse comportementale", "La création de processus, les modifications de démarrage et les connexions réseau sont des éléments à investiguer."]
                    ],
                    scenario: "Cas pratique : un fichier nommé facture.pdf est identifié comme un exécutable Windows. Il ne doit pas être ouvert sur le poste habituel.",
                    warning: "Ne lancez jamais un fichier suspect sur votre machine principale. Utilisez un environnement d'analyse isolé et contrôlé.",
                    question: "Un fichier nommé facture.pdf est identifié comme un exécutable PE Windows. Quelle réaction est appropriée ?",
                    options: {
                        A: "Faire confiance à son extension",
                        B: "Vérifier uniquement sa taille",
                        C: "Le renommer et l'exécuter",
                        D: "Considérer son type réel et l'analyser dans un environnement isolé"
                    },
                    answer: "D",
                    explanation: "L'extension peut être trompeuse. Le type réel du fichier doit être vérifié et tout fichier suspect doit être analysé dans un environnement isolé."
                }
            ]
        },
        {
            title: "Protection, authentification et détection",
            icon: "🛡️",
            lessons: [
                {
                    title: "Authentification : MFA, JWT et AiTM",
                    duration: "10 min",
                    intro: "L'authentification permet de vérifier l'identité d'un utilisateur. Elle doit être protégée contre le vol d'identifiants, les sessions compromises et les demandes frauduleuses.",
                    points: [
                        ["MFA", "L'authentification multifacteur combine plusieurs facteurs. Une demande de validation non initiée doit être refusée et signalée."],
                        ["JWT", "Un jeton JWT doit être vérifié cryptographiquement : signature, algorithme autorisé et claims pertinents, notamment exp."],
                        ["Attaque AiTM", "Une attaque Adversary-in-the-Middle peut intercepter des éléments d'une session en relayant les échanges."],
                        ["Bonnes pratiques", "Utiliser des mots de passe uniques, un gestionnaire de mots de passe et des méthodes résistantes au phishing, comme les passkeys."]
                    ],
                    scenario: "Cas pratique : un utilisateur reçoit une notification MFA alors qu'il n'essaie pas de se connecter. Il ne reconnaît pas cette demande.",
                    warning: "Ne validez jamais une demande MFA que vous n'avez pas initiée. Ne communiquez jamais un code OTP à une autre personne.",
                    question: "Vous recevez une demande de validation MFA que vous n'avez pas initiée. Que faites-vous ?",
                    options: {
                        A: "Vous l'acceptez pour éviter un blocage",
                        B: "Vous ignorez systématiquement l'événement",
                        C: "Vous refusez la demande et signalez l'événement",
                        D: "Vous partagez le code OTP avec le support"
                    },
                    answer: "C",
                    explanation: "Une demande inattendue peut indiquer une tentative d'accès frauduleuse. Il faut la refuser et prévenir le support ou l'équipe de sécurité."
                },
                {
                    title: "SOC et SIEM : détection et investigation",
                    duration: "10 min",
                    intro: "Un SOC surveille les systèmes d'information et traite les alertes de sécurité. Un SIEM centralise et corrèle les événements provenant de différentes sources.",
                    points: [
                        ["Logs", "Les journaux enregistrent les événements liés aux systèmes, aux applications et aux authentifications."],
                        ["Corrélation", "Plusieurs événements rapprochés dans le temps peuvent révéler un comportement suspect."],
                        ["IOC", "Une adresse IP, un nom de domaine ou un hash peuvent être des indicateurs de compromission potentiels."],
                        ["Investigation", "L'analyste établit une chronologie, vérifie le contexte, corrèle les sources et préserve les preuves."]
                    ],
                    scenario: "Cas pratique : un SIEM détecte plusieurs échecs d'authentification suivis d'une connexion réussie sur le même compte. L'analyste doit examiner les horaires, les adresses IP et les événements associés.",
                    warning: "Un IOC isolé ou une alerte automatique ne constitue pas toujours une preuve définitive de compromission.",
                    question: "Après plusieurs échecs d'authentification suivis d'une connexion réussie, quelle approche est la plus pertinente ?",
                    options: {
                        A: "Ignorer les événements",
                        B: "Supprimer les journaux",
                        C: "Examiner et corréler les événements pour vérifier une éventuelle compromission",
                        D: "Conclure automatiquement à une exfiltration"
                    },
                    answer: "C",
                    explanation: "Il faut corréler les événements, examiner le contexte et préserver les journaux avant de tirer une conclusion."
                }
            ]
        }
    ];

    const allLessons = modules.flatMap((module, moduleIndex) =>
        module.lessons.map((lesson, lessonIndex) => ({
            ...lesson,
            moduleTitle: module.title,
            moduleIcon: module.icon,
            moduleIndex,
            lessonIndex
        }))
    );

    // Independent reading view for the three learning modules.
    const readingNotes = [
        [
            ["Comprendre la manipulation", "Le phishing exploite la confiance, l'urgence ou la peur de perdre un accès. Un nom d'expéditeur familier peut être imité. Examinez le domaine complet et le contexte de la demande."],
            ["Vérifier une demande", "Ouvrez vous-même le site officiel ou contactez la personne par un numéro déjà connu. Évitez les liens et pièces jointes inattendus. Signalez le message à votre équipe de sécurité."],
            ["Exercice de réflexion", "Un email annonce la fermeture de votre compte dans dix minutes. Identifiez l'urgence, la demande inhabituelle et le canal indépendant qui permettrait de vérifier l'information."]
        ],
        [
            ["Contenus générés par IA", "Un texte fluide ou une image réaliste peut être synthétique. Le style et l'apparence ne suffisent pas à déterminer l'origine d'un message."],
            ["Vérification des demandes sensibles", "Pour un paiement ou une modification de coordonnées bancaires, suivez la procédure habituelle de validation. Rappelez le demandeur sur un numéro connu et faites confirmer la demande par une seconde personne si la procédure le prévoit."],
            ["Réagir à un contenu suspect", "Conservez les éléments utiles selon la politique de votre organisation, évitez de diffuser le contenu et signalez le doute. Une analyse technique peut aider à établir les faits."]
        ],
        [
            ["Lire une requête DNS", "Le client demande la résolution d'un nom. Le champ de nom de requête indique le domaine recherché, tandis que l'identifiant de transaction aide à associer la réponse à la demande."],
            ["Comprendre TCP", "Une connexion TCP commence généralement par un échange SYN, SYN-ACK puis ACK. Les retransmissions peuvent signaler une perte de paquets. Comparez les échanges et les réponses avant de conclure à une anomalie."],
            ["Observer une capture", "Dans une capture autorisée, examinez les adresses source et destination, les ports, les horodatages et les réponses. Un filtre d'affichage DNS ou TCP aide à isoler les échanges pertinents. Documentez le contexte et les limites de la capture."]
        ],
        [
            ["Vérifier l'intégrité", "Une empreinte SHA-256 représente le contenu binaire d'un fichier. Comparez-la à une valeur de référence obtenue auprès d'une source fiable. Une correspondance ne garantit pas à elle seule que le fichier est sûr."],
            ["Identifier le format", "Le nom et l'extension peuvent être trompeurs. Examinez la signature et la structure du fichier avec des outils d'analyse adaptés avant de décider de son traitement."],
            ["Utiliser un environnement isolé", "Confiez les fichiers suspects à un environnement d'analyse contrôlé. Notez les processus, modifications et connexions observés. Évitez d'exécuter le fichier sur un poste de production."]
        ],
        [
            ["Les facteurs d'authentification", "La MFA combine des facteurs de catégories différentes, par exemple un secret et un appareil. Les passkeys peuvent offrir une protection contre le phishing grâce à leur liaison au service légitime."],
            ["Les jetons de session", "Un JWT peut transporter des informations signées. Le service doit vérifier la signature, l'algorithme autorisé, l'expiration et les autres claims attendus. Protégez les jetons comme des secrets de session."],
            ["Demandes inattendues", "Refusez une validation MFA que vous n'avez pas initiée. Vérifiez l'activité du compte depuis le service officiel et contactez le support. Les attaques relayant une session justifient des protections adaptées aux sessions."]
        ],
        [
            ["Collecter les événements", "Les journaux d'authentification, d'applications et de systèmes donnent des éléments complémentaires. Vérifiez les horodatages, les sources et la couverture des données disponibles."],
            ["Corréler les alertes", "Un SIEM rapproche des événements de plusieurs sources. Des échecs de connexion suivis d'un succès peuvent être légitimes ou suspects. Examinez le compte, l'adresse source, l'heure et les activités suivantes."],
            ["Conduire une investigation", "Un SOC qualifie l'alerte, construit une chronologie et conserve les éléments utiles selon les procédures. Si la compromission est confirmée, l'équipe applique les mesures de réponse prévues et documente ses décisions."]
        ]
    ];

    function installModuleReader() {
        const cards = Array.from(document.querySelectorAll(".training-card"));
        if (cards.length !== modules.length) return;

        const style = document.createElement("style");
        style.textContent = `
            .module-read-button, .reader-tab, .reader-close { cursor: pointer; font: inherit; }
            .module-read-button { display:inline-block; margin-top:16px; padding:9px 15px; border:1px solid #5186d9; border-radius:9px; background:#21436b; color:#fff; }
            .training-card:has(.module-read-button) { cursor:pointer; }
            .module-reader { width:min(900px, 92vw); max-height:88vh; overflow:auto; padding:26px; border:1px solid #344b69; border-radius:18px; background:#142136; color:#e7efff; }
            .module-reader::backdrop { background:rgba(3,9,20,.75); }
            .module-reader h2, .module-reader h3 { color:#f1f5ff !important; }
            .module-reader p { color:#c7d5eb !important; line-height:1.75; }
            .reader-header { display:flex; align-items:start; justify-content:space-between; gap:12px; }
            .reader-close, .reader-tab { border:1px solid #466080; border-radius:9px; background:#20334d; color:#edf4ff; padding:9px 12px; }
            .reader-tabs { display:flex; flex-wrap:wrap; gap:8px; margin:18px 0; }
            .reader-tab[aria-pressed="true"] { background:#285ca0; border-color:#75b3ff; }
            .reader-note { padding:14px 0; border-bottom:1px solid #344b69; }
            .reader-close:focus-visible, .reader-tab:focus-visible, .module-read-button:focus-visible { outline:3px solid #79c7ff; outline-offset:3px; }
        `;
        document.head.appendChild(style);
        const dialog = document.createElement("dialog");
        dialog.className = "module-reader";
        dialog.setAttribute("aria-labelledby", "moduleReaderTitle");
        document.body.appendChild(dialog);
        let opener = null;

        function showLesson(moduleIndex, lessonIndex) {
            const module = modules[moduleIndex];
            const lesson = module.lessons[lessonIndex];
            const globalIndex = modules.slice(0, moduleIndex).reduce((sum, item) => sum + item.lessons.length, 0) + lessonIndex;
            dialog.replaceChildren();
            const header = document.createElement("div");
            header.className = "reader-header";
            const title = document.createElement("h2");
            title.id = "moduleReaderTitle";
            title.textContent = module.title;
            const close = document.createElement("button");
            close.type = "button";
            close.className = "reader-close";
            close.textContent = "Fermer";
            close.addEventListener("click", () => dialog.close());
            header.append(title, close);
            dialog.appendChild(header);

            const tabs = document.createElement("div");
            tabs.className = "reader-tabs";
            module.lessons.forEach((item, index) => {
                const tab = document.createElement("button");
                tab.type = "button";
                tab.className = "reader-tab";
                tab.setAttribute("aria-pressed", String(index === lessonIndex));
                tab.textContent = "Leçon " + (index + 1) + " · " + item.title;
                tab.addEventListener("click", () => {
                    showLesson(moduleIndex, index);
                    dialog.querySelectorAll(".reader-tab")[index].focus();
                });
                tabs.appendChild(tab);
            });
            dialog.appendChild(tabs);
            const body = document.createElement("div");
            const addText = (tag, value, parent = body) => {
                const element = document.createElement(tag);
                element.textContent = value;
                parent.appendChild(element);
                return element;
            };
            addText("h3", lesson.title);
            addText("p", "Durée indicative · " + lesson.duration);
            addText("p", lesson.intro);
            lesson.points.forEach(([heading, description]) => {
                const section = document.createElement("section");
                section.className = "reader-note";
                addText("h3", heading, section);
                addText("p", description, section);
                body.appendChild(section);
            });
            (readingNotes[globalIndex] || []).forEach(([heading, description]) => {
                const section = document.createElement("section");
                section.className = "reader-note";
                addText("h3", heading, section);
                addText("p", description, section);
                body.appendChild(section);
            });
            addText("h3", "Cas pratique");
            addText("p", lesson.scenario);
            addText("h3", "À retenir");
            addText("p", lesson.warning);
            dialog.appendChild(body);
            dialog.scrollTop = 0;
        }

        cards.forEach((card, index) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "module-read-button";
            button.textContent = "Lire le cours →";
            const open = () => {
                opener = button;
                showLesson(index, 0);
                dialog.showModal();
            };
            button.addEventListener("click", event => {
                event.stopPropagation();
                open();
            });
            card.appendChild(button);
            card.addEventListener("click", open);
        });
        dialog.addEventListener("close", () => { if (opener) opener.focus(); });
    }
    installModuleReader();


    let currentIndex = 0;
    const completed = new Set();

    window.addEventListener("participantRegistered", () => {
        currentIndex = 0;
        completed.clear();
        courseContainer.classList.remove("hidden");
        renderLesson();
        courseContainer.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    function renderLesson() {
        const lesson = allLessons[currentIndex];
        const progress = Math.round((completed.size / allLessons.length) * 100);

        courseContainer.innerHTML = `
            <div class="course-topline">
                <span class="course-eyebrow">CENTRE D'APPRENTISSAGE</span>
                <span class="course-counter">Leçon ${currentIndex + 1} / ${allLessons.length}</span>
            </div>

            <div class="course-progress">
                <div style="width:${progress}%"></div>
            </div>

            <div class="course-module-label">
                ${lesson.moduleIcon} ${lesson.moduleTitle}
            </div>

            <h2 class="course-lesson-title">${lesson.title}</h2>
            <p class="course-duration">⏱ ${lesson.duration} de lecture</p>
            <p class="course-intro">${lesson.intro}</p>

            <div class="course-points">
                ${lesson.points.map(([title, description]) => `
                    <article class="course-point">
                        <h3>${title}</h3>
                        <p>${description}</p>
                    </article>
                `).join("")}
            </div>

            <div class="course-scenario">
                <span class="course-small-label">CAS PRATIQUE FICTIF</span>
                <p>${lesson.scenario}</p>
            </div>

            <div class="course-warning">
                <strong>À retenir</strong>
                <p>${lesson.warning}</p>
            </div>

            <div class="course-check">
                <span class="course-small-label">VÉRIFICATION DES CONNAISSANCES</span>
                <h3>${lesson.question}</h3>
                <div class="course-options">
                    ${Object.entries(lesson.options).map(([key, value]) => `
                        <button type="button" class="course-option" data-answer="${key}">
                            <span>${key}</span>
                            <span>${value}</span>
                        </button>
                    `).join("")}
                </div>
                <div id="courseFeedback" class="course-feedback hidden"></div>
            </div>

            <div class="course-navigation">
                <button type="button" id="coursePrevious" class="course-secondary"
                    ${currentIndex === 0 ? "disabled" : ""}>
                    ← Leçon précédente
                </button>
                <button type="button" id="courseNext" class="primary-button" disabled>
                    ${currentIndex === allLessons.length - 1 ? "Terminer la formation" : "Leçon suivante →"}
                </button>
            </div>

            <p class="course-completion-text">
                ${completed.size} / ${allLessons.length} leçons validées
            </p>
        `;

        courseContainer.querySelectorAll(".course-option").forEach(button => {
            button.addEventListener("click", () => checkAnswer(button.dataset.answer));
        });

        document.getElementById("coursePrevious").addEventListener("click", () => {
            if (currentIndex > 0) {
                currentIndex--;
                renderLesson();
            }
        });

        document.getElementById("courseNext").addEventListener("click", () => {
            if (!completed.has(currentIndex)) return;

            if (currentIndex < allLessons.length - 1) {
                currentIndex++;
                renderLesson();
                courseContainer.scrollIntoView({ behavior: "smooth", block: "start" });
            } else {
                showCompletion();
            }
        });
    }

    function checkAnswer(selected) {
        const lesson = allLessons[currentIndex];
        const feedback = document.getElementById("courseFeedback");
        const nextButton = document.getElementById("courseNext");
        if (completed.has(currentIndex)) return;

        if (!document.getElementById("courseAnswerStyles")) {
            const style = document.createElement("style");
            style.id = "courseAnswerStyles";
            style.textContent = ".course-option.is-incorrect { border-color: #ef4444 !important; background: rgba(239,68,68,.16) !important; color: #fecaca !important; } .course-option.is-correct { border-color: #22c55e !important; background: rgba(34,197,94,.14) !important; } .course-feedback.incorrect { border-color: #ef4444 !important; color: #fecaca !important; background: rgba(239,68,68,.12) !important; }";
            document.head.appendChild(style);
        }

        const correct = selected === lesson.answer;
        courseContainer.querySelectorAll(".course-option").forEach(button => {
            button.classList.remove("is-incorrect", "is-correct");
            button.setAttribute("aria-pressed", String(button.dataset.answer === selected));
            if (button.dataset.answer === selected) {
                button.classList.add(correct ? "is-correct" : "is-incorrect");
            }
        });

        feedback.className = "course-feedback " + (correct ? "correct" : "incorrect");
        feedback.setAttribute("role", "status");
        feedback.replaceChildren();

        const heading = document.createElement("strong");
        heading.textContent = correct ? "Bonne r\u00e9ponse !" : "R\u00e9ponse incorrecte.";
        feedback.appendChild(heading);

        if (!correct) {
            const answer = document.createElement("p");
            answer.textContent = "Bonne r\u00e9ponse : " + lesson.answer + " - " + lesson.options[lesson.answer];
            feedback.appendChild(answer);
        }
        const explanation = document.createElement("p");
        explanation.textContent = "Explication : " + lesson.explanation;
        feedback.appendChild(explanation);

        if (correct) {
            completed.add(currentIndex);
            nextButton.disabled = false;
            courseContainer.querySelectorAll(".course-option").forEach(button => {
                button.disabled = true;
            });
            courseContainer.querySelector(".course-completion-text").textContent =
                completed.size + " / " + allLessons.length + " le\u00e7ons valid\u00e9es";
        }
    }
    function showCompletion() {
        courseContainer.innerHTML = `
            <div class="course-finish">
                <div class="course-finish-icon">🎓</div>
                <span class="course-eyebrow">FORMATION TERMINÉE</span>
                <h2>Félicitations !</h2>
                <p>Vous avez validé les six leçons de sensibilisation et les vérifications pédagogiques.</p>
                <div class="course-finish-summary">
                    <strong>3 modules</strong>
                    <strong>6 leçons validées</strong>
                    <strong>6 mini-évaluations réussies</strong>
                </div>
                <button type="button" id="startFinalQuiz" class="primary-button">
                    Accéder au quiz final →
                </button>
            </div>
        `;

        document.getElementById("startFinalQuiz").addEventListener("click", () => {
            courseContainer.classList.add("hidden");
            window.dispatchEvent(new CustomEvent("courseCompleted"));
        });

        courseContainer.scrollIntoView({ behavior: "smooth", block: "start" });
    }
})();
