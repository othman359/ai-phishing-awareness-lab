
from backend.app.database import SessionLocal
from backend.app.models.question import Question


questions = [

    # ==================================================
    # 1. ANALYSE RESEAU
    # ==================================================

    {
        "title": "Analyse DNS avec Wireshark",
        "message_example": (
            "[CAS PRATIQUE] Une capture Wireshark montre une requête "
            "DNS classique envoyée par un poste vers un serveur DNS. "
            "Vous devez identifier le domaine demandé."
        ),
        "options": {
            "A": "Le champ Transaction ID",
            "B": "Le champ DNS Query Name",
            "C": "Le champ Ethernet Destination",
            "D": "Le champ TCP Window Size"
        },
        "correct_option": "B",
        "explanation": (
            "Le champ DNS Query Name contient le nom de domaine demandé. "
            "Il permet d'identifier la résolution DNS recherchée dans "
            "une requête DNS."
        ),
        "category": "Analyse réseau",
        "difficulty": "intermediate",
        "language": "fr"
    },

    {
        "title": "Identification d'une anomalie TCP",
        "message_example": (
            "[CAS PRATIQUE] Un analyste observe dans Wireshark "
            "plusieurs paquets TCP SYN envoyés vers différents ports "
            "d'un même serveur, sans établissement complet des connexions."
        ),
        "options": {
            "A": "Une résolution DNS inversée",
            "B": "Une synchronisation NTP",
            "C": "Une activité de reconnaissance par scan de ports",
            "D": "Une négociation TLS réussie"
        },
        "correct_option": "C",
        "explanation": (
            "Une succession de paquets SYN vers plusieurs ports peut "
            "indiquer une activité de scan TCP. Il faut examiner les "
            "adresses source et destination, les ports et les réponses "
            "SYN-ACK ou RST pour confirmer cette hypothèse."
        ),
        "category": "Analyse réseau",
        "difficulty": "advanced",
        "language": "fr"
    },

    {
        "title": "Analyse d'une connexion TCP anormale",
        "message_example": (
            "[CAS PRATIQUE] Une capture réseau montre une connexion "
            "TCP avec de nombreuses retransmissions, des ACK dupliqués "
            "et une augmentation du délai de réponse. Quelle analyse "
            "est la plus pertinente ?"
        ),
        "options": {
            "A": "Conclure immédiatement à une attaque DDoS",
            "B": "Vérifier les pertes de paquets, la congestion et "
                 "les conditions du réseau",
            "C": "Conclure à une compromission DNS",
            "D": "Désactiver systématiquement le pare-feu"
        },
        "correct_option": "B",
        "explanation": (
            "Les retransmissions TCP et les ACK dupliqués peuvent "
            "indiquer une perte de paquets ou une congestion. "
            "Ces observations ne suffisent pas à prouver une attaque. "
            "Une analyse complémentaire du réseau est nécessaire."
        ),
        "category": "Analyse réseau",
        "difficulty": "expert",
        "language": "fr"
    },

    # ==================================================
    # 2. ANALYSE DE FICHIERS
    # ==================================================

    {
        "title": "Vérification d'intégrité SHA-256",
        "message_example": (
            "[CAS PRATIQUE] Un analyste reçoit deux fichiers portant "
            "le même nom. Il calcule leur empreinte SHA-256 et obtient "
            "deux valeurs différentes."
        ),
        "options": {
            "A": "Les deux fichiers sont nécessairement identiques",
            "B": "Les deux fichiers ont nécessairement la même taille",
            "C": "Les contenus binaires sont différents",
            "D": "Le second fichier est forcément malveillant"
        },
        "correct_option": "C",
        "explanation": (
            "Des empreintes SHA-256 différentes indiquent que les "
            "contenus binaires diffèrent. Une empreinte seule ne "
            "permet pas de déterminer si un fichier est malveillant."
        ),
        "category": "Analyse de fichiers",
        "difficulty": "intermediate",
        "language": "fr"
    },

    {
        "title": "Identification réelle du type de fichier",
        "message_example": (
            "[CAS PRATIQUE] Un fichier nommé facture.pdf est reçu. "
            "Cependant, son analyse avec la commande file indique "
            "qu'il s'agit d'un exécutable PE Windows."
        ),
        "options": {
            "A": "Faire confiance à l'extension .pdf",
            "B": "Vérifier uniquement la taille du fichier",
            "C": "Renommer le fichier en .exe et l'exécuter",
            "D": "Considérer le type réel détecté et analyser le fichier "
                 "dans un environnement isolé"
        },
        "correct_option": "D",
        "explanation": (
            "L'extension d'un fichier ne garantit pas son format réel. "
            "La signature du fichier, sa structure et son type MIME "
            "doivent être examinés. Un fichier suspect doit être "
            "analysé dans un environnement isolé."
        ),
        "category": "Analyse de fichiers",
        "difficulty": "advanced",
        "language": "fr"
    },

    {
        "title": "Analyse comportementale en sandbox",
        "message_example": (
            "[CAS PRATIQUE] Dans une sandbox, un fichier suspect "
            "crée un processus enfant, modifie une clé de registre "
            "de démarrage automatique et établit une connexion réseau "
            "vers une adresse IP externe."
        ),
        "options": {
            "A": "Ces événements peuvent indiquer une persistance "
                 "et une communication externe suspectes",
            "B": "Ces événements prouvent que le fichier est inoffensif",
            "C": "La création d'un processus enfant est toujours normale",
            "D": "La connexion réseau suffit à identifier avec certitude "
                 "la famille du malware"
        },
        "correct_option": "A",
        "explanation": (
            "La création de processus, les modifications de mécanismes "
            "de démarrage et les communications réseau sont des "
            "comportements à investiguer. Leur corrélation peut révéler "
            "une activité malveillante, sans identifier à elle seule "
            "une famille précise."
        ),
        "category": "Analyse de fichiers",
        "difficulty": "expert",
        "language": "fr"
    },

    # ==================================================
    # 3. AUTHENTIFICATION ET IDENTITE
    # ==================================================

    {
        "title": "Authentification multifacteur MFA",
        "message_example": (
            "[CAS PRATIQUE] Une entreprise utilise une authentification "
            "par mot de passe et code OTP. Un utilisateur reçoit une "
            "demande de validation MFA qu'il n'a pas initiée."
        ),
        "options": {
            "A": "Valider la demande pour éviter le blocage du compte",
            "B": "Ignorer la notification",
            "C": "Refuser la demande et signaler l'événement",
            "D": "Partager le code OTP avec le support informatique"
        },
        "correct_option": "C",
        "explanation": (
            "Une demande MFA non initiée par l'utilisateur peut "
            "indiquer une tentative de connexion frauduleuse ou une "
            "attaque par fatigue MFA. Il faut refuser la demande "
            "et signaler l'incident."
        ),
        "category": "Authentification et identité",
        "difficulty": "intermediate",
        "language": "fr"
    },

    {
        "title": "Validation d'un token JWT",
        "message_example": (
            "[CAS PRATIQUE] Une application reçoit un JWT contenant "
            "les champs sub, iat et exp. Quelle vérification est "
            "indispensable avant d'autoriser l'accès à une ressource "
            "protégée ?"
        ),
        "options": {
            "A": "Vérifier uniquement la présence du champ sub",
            "B": "Décoder le payload sans vérifier la signature",
            "C": "Vérifier uniquement la longueur du token",
            "D": "Vérifier la signature, l'algorithme autorisé "
                 "et les claims temporels"
        },
        "correct_option": "D",
        "explanation": (
            "Un JWT doit être vérifié cryptographiquement avec "
            "l'algorithme attendu. L'application doit également "
            "contrôler les claims pertinents, notamment exp, et "
            "éventuellement issuer et audience selon son architecture. "
            "Le simple décodage du payload n'est pas une validation."
        ),
        "category": "Authentification et identité",
        "difficulty": "advanced",
        "language": "fr"
    },

    {
        "title": "Protection contre une attaque AiTM",
        "message_example": (
            "[CAS PRATIQUE] Un utilisateur se connecte à un service "
            "via une page intermédiaire frauduleuse. Il valide son "
            "authentification MFA, mais l'attaquant récupère ensuite "
            "un cookie de session valide."
        ),
        "options": {
            "A": "Une attaque par force brute uniquement",
            "B": "Une attaque Adversary-in-the-Middle pouvant "
                 "permettre le vol de session",
            "C": "Une attaque de fragmentation IP",
            "D": "Une simple erreur de résolution DNS"
        },
        "correct_option": "B",
        "explanation": (
            "Une attaque Adversary-in-the-Middle peut relayer "
            "les échanges entre l'utilisateur et le service légitime "
            "et intercepter des éléments de session. Les passkeys "
            "et l'authentification résistante au phishing apportent "
            "une protection renforcée."
        ),
        "category": "Authentification et identité",
        "difficulty": "expert",
        "language": "fr"
    },

    # ==================================================
    # 4. DETECTION ET REPONSE - SIEM
    # ==================================================

    {
        "title": "Détection d'une activité suspecte dans un SIEM",
        "message_example": (
            "[CAS PRATIQUE] Un SIEM reçoit plusieurs événements "
            "d'échec d'authentification provenant d'une même adresse IP, "
            "suivis d'une connexion réussie sur un compte utilisateur."
        ),
        "options": {
            "A": "Une activité qui doit être ignorée",
            "B": "Un renouvellement normal du bail DHCP",
            "C": "Un événement DNS sans importance",
            "D": "Un comportement pouvant indiquer une attaque "
                 "par force brute suivie d'une authentification réussie"
        },
        "correct_option": "D",
        "explanation": (
            "Une succession d'échecs suivie d'une connexion réussie "
            "peut révéler une attaque par force brute ou une "
            "compromission de compte. Il faut corréler les horaires, "
            "les adresses IP, les comptes et les événements associés."
        ),
        "category": "Détection et réponse SIEM",
        "difficulty": "intermediate",
        "language": "fr"
    },

    {
        "title": "Analyse et corrélation des IOC",
        "message_example": (
            "[CAS PRATIQUE] Un analyste SOC identifie dans plusieurs "
            "journaux une adresse IP externe, un hash SHA-256 suspect "
            "et un nom de domaine associé à une activité anormale."
        ),
        "options": {
            "A": "Ce sont des indicateurs de compromission potentiels "
                 "à corréler avec le contexte",
            "B": "Ce sont nécessairement des preuves définitives "
                 "d'une compromission",
            "C": "Seul le hash peut être considéré comme un IOC",
            "D": "Ces informations doivent être supprimées des journaux"
        },
        "correct_option": "A",
        "explanation": (
            "Une adresse IP, un domaine ou une empreinte de fichier "
            "peuvent constituer des IOC. Leur valeur dépend du contexte, "
            "de leur fraîcheur et de leur corrélation avec d'autres "
            "événements. Un IOC isolé ne constitue pas toujours "
            "une preuve de compromission."
        ),
        "category": "Détection et réponse SIEM",
        "difficulty": "advanced",
        "language": "fr"
    },

    {
        "title": "Investigation d'une chaîne d'événements SIEM",
        "message_example": (
            "[CAS PRATIQUE] Un SIEM détecte une connexion inhabituelle, "
            "la création d'un nouveau processus, puis une communication "
            "vers une adresse IP externe. Quelle approche d'investigation "
            "est la plus pertinente ?"
        ),
        "options": {
            "A": "Supprimer immédiatement les journaux",
            "B": "Bloquer tous les postes du réseau sans analyse",
            "C": "Construire une chronologie, corréler les événements "
                 "et préserver les preuves",
            "D": "Conclure automatiquement à une exfiltration de données"
        },
        "correct_option": "C",
        "explanation": (
            "Une investigation doit établir une chronologie des "
            "événements, identifier les systèmes et comptes concernés, "
            "corréler les sources de logs et préserver les éléments "
            "de preuve. Les conclusions doivent être fondées sur "
            "des éléments vérifiables."
        ),
        "category": "Détection et réponse SIEM",
        "difficulty": "expert",
        "language": "fr"
    }
]


def seed_questions():
    db = SessionLocal()

    try:
        # Désactiver les anciennes questions sans les supprimer.
        db.query(Question).update(
            {Question.is_active: False},
            synchronize_session=False
        )

        added = 0
        updated = 0

        for item in questions:
            existing = db.query(Question).filter(
                Question.title == item["title"]
            ).first()

            if existing:
                for key, value in item.items():
                    setattr(existing, key, value)

                existing.is_active = True
                updated += 1

            else:
                db.add(Question(**item, is_active=True))
                added += 1

        db.commit()

        print("Quiz initialization completed.")
        print(f"New questions: {added}")
        print(f"Updated questions: {updated}")
        print(f"Active technical questions: {len(questions)}")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    seed_questions()
