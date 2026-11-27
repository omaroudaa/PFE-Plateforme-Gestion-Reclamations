import json
import random
import re
from sentence_transformers import SentenceTransformer, util
import psycopg2
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# ─────────────────────────────────────────────
# Imports des flows
# ─────────────────────────────────────────────
from reclamationFlow import (
    handle_reclamation,
    new_reclamation_state
)

from suiviFlow import (
    handle_suivi,
    new_suivi_state,
    ref_is_present,
    extract_reference
)

# ─────────────────────────────────────────────
# Chargement intents
# ─────────────────────────────────────────────
with open("intents.json", encoding="utf-8") as file:
    data = json.load(file)

# ─────────────────────────────────────────────
# Nettoyage texte
# ─────────────────────────────────────────────
def clean_text(text):
    text = text.lower()
    text = re.sub(r"[^\w\s]", "", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()

# ─────────────────────────────────────────────
# Chargement modèle SBERT
# ─────────────────────────────────────────────
sbert_model = SentenceTransformer(
    'distiluse-base-multilingual-cased-v2'
)

intent_embeddings = {}

for intent in data['intents']:
    embeddings = sbert_model.encode(
        intent['patterns'],
        convert_to_tensor=True
    )
    intent_embeddings[intent['tag']] = embeddings

# ─────────────────────────────────────────────
# Prédiction d'intention
# ─────────────────────────────────────────────
def predict_intent_sbert(text):

    text_emb = sbert_model.encode(
        text,
        convert_to_tensor=True
    )

    best_score = 0
    best_intent = None

    for intent, embeddings in intent_embeddings.items():

        scores = util.cos_sim(text_emb, embeddings)
        max_score = scores.max().item()

        if max_score > best_score:
            best_score = max_score
            best_intent = intent

    return best_intent, best_score

# ─────────────────────────────────────────────
# Connexion PostgreSQL
# ─────────────────────────────────────────────
def get_connection():
    return psycopg2.connect(
        host="localhost",
        database="gestion_reclamations",
        user="postgres",
        password="omar310k",
        port="5432"
    )

# ─────────────────────────────────────────────
# Recherche réclamation par référence
# ─────────────────────────────────────────────
def get_rec_by_ref(ref):

    try:
        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            SELECT reference, statut, date_creation, numero_mobile
            FROM reclamation
            WHERE reference = %s
        """, (ref,))

        row = cursor.fetchone()

        cursor.close()
        conn.close()

        if row:
            return {
                "reference": row[0],
                "statut": row[1],
                "date_creation": row[2],
                "numero_mobile": row[3]
            }

        return None

    except Exception as e:
        print(f"Erreur db : {e}")
        return None

# ─────────────────────────────────────────────
# Session globale chatbot
# ─────────────────────────────────────────────
session = {

    "waiting_for_ref": False,

    "suivi_active": False,
    "suivi_state": None,

    "reclamation_active": False,
    "reclamation_state": None
}

# ─────────────────────────────────────────────
# Pipeline principal
# ─────────────────────────────────────────────
def chatbot_pipeline(message):

    # ════════════════════════════════════════
    # CAS 1 : Flux réclamation actif
    # ════════════════════════════════════════
    if session["reclamation_active"]:

        result = handle_reclamation(
            message,
            session["reclamation_state"]
        )

        session["reclamation_state"] = result["state"]

        if result["termine"]:
            session["reclamation_active"] = False
            session["reclamation_state"] = None

        return {
            "response": result["response"]
        }

    # ════════════════════════════════════════
    # CAS 2 : Flux suivi actif
    # ════════════════════════════════════════
    if session["suivi_active"]:

        result = handle_suivi(
            message,
            session["suivi_state"]
        )

        session["suivi_state"] = result["state"]

        if result["termine"]:
            session["suivi_active"] = False
            session["suivi_state"] = None

        return {
            "response": result["response"]
        }

    # ════════════════════════════════════════
    # CAS 3 : Détection d'intention
    # ════════════════════════════════════════
    intent_label, confidence = predict_intent_sbert(
        clean_text(message)
    )

    print("Intent détecté :", intent_label)
    print("Confidence :", confidence)

    # ════════════════════════════════════════
    # CAS 4 : Faible confiance
    # ════════════════════════════════════════
    if confidence < 0.6:

        return {
            "response":
            "Je n'ai pas bien compris votre demande. Pouvez-vous reformuler ?"
        }

    # ════════════════════════════════════════
    # CAS 5 : Intent simple
    # ════════════════════════════════════════
    simple_intents = [
        i["tag"]
        for i in data["intents"]
        if i.get("type") == "simple"
    ]

    if intent_label in simple_intents:

        responses = [
            i["responses"]
            for i in data["intents"]
            if i["tag"] == intent_label
        ][0]

        return {
            "response": random.choice(responses)
        }

    # ════════════════════════════════════════
    # CAS 6 : Intent suivi
    # ════════════════════════════════════════
    if intent_label == "suivi":

        session["suivi_active"] = True
        session["suivi_state"] = new_suivi_state()

        result = handle_suivi(
            message,
            session["suivi_state"]
        )

        session["suivi_state"] = result["state"]

        if result["termine"]:
            session["suivi_active"] = False
            session["suivi_state"] = None

        return {
            "response": result["response"]
        }

    # ════════════════════════════════════════
    # CAS 7 : Intent réclamation
    # ════════════════════════════════════════
    if intent_label == "reclamer":

        session["reclamation_active"] = True

        session["reclamation_state"] = (
            new_reclamation_state()
        )

        result = handle_reclamation(
            message,
            session["reclamation_state"]
        )

        session["reclamation_state"] = result["state"]

        if result["termine"]:
            session["reclamation_active"] = False
            session["reclamation_state"] = None

        return {
            "response": result["response"]
        }

    # ════════════════════════════════════════
    # CAS FINAL
    # ════════════════════════════════════════
    return {
        "response":
        "Je n'ai pas pu traiter votre demande."
    }

# ─────────────────────────────────────────────
# Endpoint chatbot
# ─────────────────────────────────────────────
@app.post("/chatbot")
def chatbot_endpoint():

    data = request.json

    if not data or "message" not in data:
        return jsonify({
            "reply": "Aucun message fourni"
        }), 400

    message = data["message"]

    result = chatbot_pipeline(message)

    return jsonify({
        "reply": result["response"]
    })

# ─────────────────────────────────────────────
# Reset session
# ─────────────────────────────────────────────
@app.route('/reset', methods=['POST'])
def reset():

    global session

    session = {

        "waiting_for_ref": False,

        "suivi_active": False,
        "suivi_state": None,

        "reclamation_active": False,
        "reclamation_state": None
    }

    return {
        "status": "reset"
    }

# ─────────────────────────────────────────────
# Lancement Flask
# ─────────────────────────────────────────────
if __name__ == "__main__":
    app.run(
        port=5006,
        debug=True
    )