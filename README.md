# AI Phishing Awareness Lab

Plateforme locale de sensibilisation à la cybersécurité réalisée dans le cadre du module « Piratage éthique ». Elle propose des cours, des QCM avec explications, un espace participant et une console administrateur. Le laboratoire IA prépare des scénarios pédagogiques fictifs avec Gemini.

## Fonctionnalités

- Parcours de formation et exemples pratiques.
- Inscription et connexion des participants, puis passage du QCM.
- Correction des réponses, explications et enregistrement des résultats.
- Console administrateur avec statistiques et résultats par catégorie.
- Génération et historique de scénarios pédagogiques via Gemini, si une clé API est configurée.

## Technologies

- Python, FastAPI et Uvicorn pour l’API.
- SQLAlchemy et SQLite pour les données.
- HTML, CSS et JavaScript pour les interfaces.
- JWT et hachage Argon2 pour l’authentification.
- SDK Google Gen AI pour la génération facultative de scénarios.

## Structure

```text
backend/app/              API, routes, modèles et services
backend/app/services/     Questions initiales et service Gemini
frontend/                 Pages participant et administrateur
frontend/css/             Styles
frontend/js/              Logique des interfaces et des cours
database/                 Base SQLite locale, créée au démarrage
setup_lab.py              Initialisation locale et questions
start-lab.cmd             Lanceur Windows
start-lab.ps1             Script de démarrage Windows
.env.example              Exemple de configuration sans secrets
requirements.txt          Dépendances Python
```

## Installation sous Windows

Prérequis

- Python 3.11 ou ultérieur et le lanceur `py`.
- Un navigateur récent.
- Une connexion Internet pour installer les dépendances et utiliser Gemini.

Cloner le dépôt, puis ouvrir PowerShell dans le dossier du projet.

```powershell
git clone https://github.com/OWNER/REPOSITORY.git
cd REPOSITORY
.\start-lab.cmd
```

Remplacer `OWNER` et `REPOSITORY` par le propriétaire et le nom du dépôt. Au premier lancement, le script crée l’environnement virtuel, installe les dépendances, demande un nom et un mot de passe administrateur de 12 caractères minimum, puis initialise les questions. Il crée le fichier local `.env` avec un secret JWT et le hachage du mot de passe.

Laisser le terminal ouvert pendant l’utilisation. Pour arrêter le serveur, utiliser Ctrl+C dans ce terminal.

## Configuration de Gemini

La génération IA est facultative pour les cours et les QCM. Pour l’activer, créer une clé dans [Google AI Studio](https://aistudio.google.com/apikey), puis ajouter sa valeur au fichier local `.env`.

```dotenv
GEMINI_API_KEY=VOTRE_CLE
GEMINI_MODEL=gemini-3.5-flash-lite
```

Le modèle doit être disponible pour votre compte Google. Après modification de `.env`, redémarrer le serveur. Ne jamais envoyer la clé dans le code, les captures ou le dépôt.

## Utilisation

Une fois le serveur démarré

| Page | Adresse |
| --- | --- |
| Accueil et formations | http://127.0.0.1:8000/ui/ |
| Connexion et inscription participant | http://127.0.0.1:8000/ui/participant-login.html |
| Connexion administrateur | http://127.0.0.1:8000/ui/login.html |
| Documentation de l’API | http://127.0.0.1:8000/docs |
| État du service | http://127.0.0.1:8000/health |

Le participant crée un compte, accepte l’enregistrement de ses résultats et passe le QCM. L’administrateur se connecte pour consulter les statistiques et les scénarios. Utiliser les pages sous `/ui/` pour que l’interface et l’API partagent la même adresse.

## Démarrage manuel

Depuis la racine du projet

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe setup_lab.py
.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```

Si `.env` existe déjà, `setup_lab.py` conserve sa configuration. Le fichier doit contenir un secret JWT valide, un nom administrateur et un hachage Argon2 valide. `.env.example` fournit les noms des variables à titre indicatif.

## Vérification rapide

1. Ouvrir l’accueil et lire une leçon.
2. Créer un compte participant et terminer un QCM.
3. Vérifier les corrections et se connecter à la console administrateur.
4. Vérifier les statistiques. Si Gemini est configuré, générer un scénario et consulter l’historique.

## Confidentialité et périmètre

Ce projet est destiné à une démonstration locale avec des scénarios fictifs et des participants consentants. Ne pas publier `.env`, les bases SQLite, les sauvegardes ou les mots de passe. Les fichiers locaux sont exclus par `.gitignore`. Pour une exposition sur Internet, prévoir une revue de sécurité, HTTPS et des protections contre les abus.
