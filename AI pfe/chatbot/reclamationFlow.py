import re
import psycopg2
from extraction import extract_reclamation_entities
import requests


# ── Connexion à la base de données PostgreSQL
def get_connection():
    return psycopg2.connect(
        host="localhost",
        database="gestion_reclamations",
        user="postgres",
        password="omar310k",
        port="5432"
    )


# ── Vérifier si un numéro de contrat existe dans la table clients
def num_concerne_exist(numero):
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM clients WHERE numero_contrat = %s", (numero,))
        row = cursor.fetchone()
        cursor.close()
        conn.close()
        return row is not None
    except Exception as e:
        print(f"Erreur db : {e}")
        return None


# ── Détecter si le message de l'utilisateur est une confirmation (oui, ok, ...)
def est_confirmation(msg):
    mots_oui = ["oui", "yes", "ok", "ouais", "bien sûr", "confirme",
                "correct", "exact", "d'accord", "dacord", "affirmatif"]
    msg = msg.lower().strip()
    for mot in mots_oui:
        if mot in msg:
            return True
    return False


# ── Détecter si le message de l'utilisateur est un refus (non, annuler, ...)
def est_refus(msg):
    mots_non = ["non", "no", "nan", "pas", "annuler", "annule", "faux", "incorrect"]
    msg = msg.lower().strip()
    for mot in mots_non:
        if mot in msg:
            return True
    return False


# ── Initialiser un nouvel état vide pour une réclamation
def new_reclamation_state():
    return {
        "active": True,
        "etape": "init",
        "description": None,
        "numero_concerne": None,
        "numero_contact": None,
    }

# FONCTION PRINCIPALE : Gérer le dialogue de réclamation
def handle_reclamation(message, state):

    # ── INIT : accueillir l'utilisateur et passer à la saisie de la description
    if state["etape"] == "init":
        state["etape"] = "attente_description"
        return {
            "response": "🤖 Bienvenue. Pouvez-vous décrire brievement votre problème ?",
            "state": state,
            "termine": False,
            "data": None
        }

    # ── ATTENTE DESCRIPTION : récupérer et analyser le message de l'utilisateur
    if state["etape"] == "attente_description":

        # Rejeter les messages trop courts
        if len(message.strip()) <= 5:
            return {
                "response": "🤖 Pouvez-vous décrire votre problème plus précisément ?",
                "state": state,
                "termine": False,
                "data": None
            }

        state["description"] = message.strip()

        # Extraire les entités (numéros, description) depuis le message
        result = extract_reclamation_entities(message)

        if result["numero_concerne"]:
            numero = result["numero_concerne"]

            # Vérifier l'existence du numéro en base de données
            existe = num_concerne_exist(numero)

            # Erreur de connexion à la base
            if existe is None:
                state["numero_concerne"] = None
                state["numero_contact"] = None
                state["etape"] = "attente_concerne"
                return {
                    "response": "🤖 Erreur de connexion. Quel est le numéro concerné ? (8 chiffres)",
                    "state": state,
                    "termine": False,
                    "data": None
                }

            # Numéro introuvable dans la base
            if not existe:
                state["numero_concerne"] = None
                state["numero_contact"] = None
                state["etape"] = "attente_concerne"
                return {
                    "response": (
                        f"🤖 Le numéro {numero} n'est pas enregistré chez Tunisie Telecom.\n"
                        f"Veuillez saisir un numéro valide (8 chiffres) :"
                    ),
                    "state": state,
                    "termine": False,
                    "data": None
                }

            state["numero_concerne"] = numero

            # Récupérer le numéro de contact s'il a été fourni dans le message
            if result["numero_contact"]:
                state["numero_contact"] = result["numero_contact"]
            else:
                state["numero_contact"] = None

        else:
            state["numero_concerne"] = None
            state["numero_contact"] = None

        return _etape_suivante(state)

    # ── ATTENTE NUMÉRO CONCERNÉ : demander et valider le numéro du problème
    if state["etape"] == "attente_concerne":

        nums = re.findall(r'\b\d{8}\b', message)

        # Aucun numéro à 8 chiffres détecté dans le message
        if not nums:
            return {
                "response": "🤖 Numéro invalide. Veuillez entrer un numéro à 8 chiffres.",
                "state": state,
                "termine": False,
                "data": None
            }

        numero = nums[0]
        existe = num_concerne_exist(numero)

        # Erreur de connexion à la base
        if existe is None:
            return {
                "response": "🤖 Erreur de connexion. Réessayez.",
                "state": state,
                "termine": False,
                "data": None
            }

        # Numéro introuvable dans la base
        if not existe:
            return {
                "response": (
                    f"🤖 Numéro inconnu. Le numéro {numero} n'est associé à aucun compte client. Veuillez vérifier le numero saisie."
                ),
                "state": state,
                "termine": False,
                "data": None
            }

        state["numero_concerne"] = numero
        return _etape_suivante(state)

    # ── ATTENTE NUMÉRO CONTACT : récupérer le numéro où joindre le client
    if state["etape"] == "attente_contact":

        # Si le champ est vide, utiliser le numéro concerné comme contact par défaut
        if message.strip() == "":
            state["numero_contact"] = state["numero_concerne"]

        else:
            nums = re.findall(r'\b\d{8}\b', message)

            if nums:
                state["numero_contact"] = nums[0]
            else:
                return {
                    "🤖 Oups ! Le numéro saisi est incorrect ⚠️. Veuillez saisir un numéro valide à 8 chiffres."
                    "state": state,
                    "termine": False,
                    "data": None
                }

        return _etape_suivante(state)

    # ── CONFIRMATION : soumettre ou annuler la réclamation selon la réponse
    if state["etape"] == "confirmation":

        if est_confirmation(message):
            print(message)

            data_extraite = {
                "description": state["description"],
                "num_concerne": state["numero_concerne"],
                "num_mobile": state["numero_contact"]
            }
            print(data_extraite)

            state["active"] = False

            # Envoyer la réclamation à l'API Spring Boot
            try:
                response = requests.post(
                    "http://localhost:8082/api/client/reclamate",
                    json=data_extraite,
                )
                print("STATUS SPRING:", response.status_code)
                print("RESPONSE SPRING:", response.text)

                # Réclamation acceptée par le serveur
                if response.status_code in [200, 201, 202]:
                        return {
                            "response": f"""✅ Votre réclamation a été envoyée avec succès !
                        📋 Description : {state['description']}
                        📞 Numéro concerné : {state['numero_concerne']}
                        📱 Contact : {state['numero_contact']}""",
                        "state": state,
                        "termine": True
                        }
                # Réclamation rejetée par le serveur (contenu invalide ou spam)
                else:
                    return {
                        "response": "🤖 Désolé ! Votre réclamation n'a pas pu être validée. Le contenu semble invalide ou contient du spam. ❌",
                        "state": state,
                        "termine": True,
                        "data": None
                    }

            # Serveur inaccessible ou erreur réseau
            except requests.exceptions.RequestException as e:
                print("Erreur envoi Spring:", e)

                return {
                    "response": "⚠️ Serveur indisponible.",
                    "state": state,
                    "termine": False
                }

        # L'utilisateur refuse : réinitialiser l'état et annuler
        elif est_refus(message):

            state["active"] = False
            state["description"] = None
            state["numero_concerne"] = None
            state["numero_contact"] = None
            state["etape"] = "init"

            return {
                "response": "🤖 Réclamation annulée.",
                "state": state,
                "termine": True,
                "data": None
            }

        # Réponse incompréhensible, redemander
        else:
            return {
                "response": "🤖 Répondez juste par oui ou non.",
                "state": state,
                "termine": False,
                "data": None
            }

    # ── FALLBACK : étape inconnue, retourner une erreur générique
    return {
        "response": "🤖 Une erreur est survenue.",
        "state": state,
        "termine": False,
        "data": None
    }

# FONCTION pour déterminer la prochaine étape selon l'état actuel
def _etape_suivante(state):

    # Description manquante : la demander
    if state["description"] is None:
        state["etape"] = "attente_description"
        return {
            "response": "🤖 Décrivez votre problème.",
            "state": state,
            "termine": False,
            "data": None
        }

    # Numéro concerné manquant : le demander
    if state["numero_concerne"] is None:
        state["etape"] = "attente_concerne"
        return {
            "response": "🤖 Quel est le numéro concerné par ce problème ? > (Merci de saisir les 8 chiffres de votre ligne)",
            "state": state,
            "termine": False,
            "data": None
        }

    # Numéro de contact manquant : le demander
    if state["numero_contact"] is None:
        state["etape"] = "attente_contact"
        return {
            "response": f"📱 À quel numéro pouvons-nous vous joindre ? > (Vous pouvez indiquer le même numéro s'il s'agit d'un mobile).",
            "state": state,
            "termine": False,
            "data": None
        }

    # Toutes les informations sont collectées : passer à la confirmation
    state["etape"] = "confirmation"

    return {
        "response": (
            f"🤖 Récapitulatif :\n"
            f"{state['description']}\n"
            f"{state['numero_concerne']}\n"
            f"{state['numero_contact']}\n"
            f"Confirmer ? (oui/non)"
        ),
        "state": state,
        "termine": False,
        "data": None
    }