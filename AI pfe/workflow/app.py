from flask import Flask, request, jsonify
import requests
from datetime import datetime
app = Flask(__name__)
OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL = "qwen2.5:7b-instruct"

NATURES =["FIXE" , "MOBILE"]
CATEGORIES = [ "SOLDE", "DEBIT", "EQUIPEMENT", "INSTALLATION", "RESEAU_MOBILE" ,"COPURE_INTERNET", "FORFAIT", "FACTURATION","ACTIVATION_SERVICE","DESACTIVATION_SERVICE","LIGNE_FIXE"]
SERVICES = ["ULS","UGS"]
PRIORITIES = [ "HAUTE","NORMALE"]

def build_prompt(description: str) -> str:
    date = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    return f"""
Tu es un classificateur. Ta réponse doit être STRICTEMENT un JSON valide, sans texte, sans markdown, sans backticks.

Description brute du client (peut contenir des fautes) :
{description}

Listes fermées :
- natures autorisées: {NATURES}
- catégories autorisées: {CATEGORIES}
- services autorisés: {SERVICES}
- priorités autorisées: {PRIORITIES}

Règles pour choisir la NATURE :
- FIXE : si la description concerne un équipement physique ou une connexion filaire/domicile.
  → indices : modem, routeur, box, câble, fibre, ADSL, ligne fixe, téléphone fixe,
               internet à domicile, copure internet fixe, installation, prise,
               débit lent à la maison, wifi domestique.

- MOBILE : si la description concerne un abonnement ou réseau mobile.
  → indices : mobile, téléphone portable, 4G, 5G, réseau mobile, forfait, sos, recharge,
               solde, carte SIM, appels mobiles, SMS, données mobiles, signal mobile.

Il est interdit de choisir une autre NATURE juste FIXE ou MOBILE 
NOTER BIEN QUE 'COPURE_INTERNET' EST TOUJOURS UNE CATEGORIE PAS une NATURE 

Règles pour choisir le SERVICE :

- ULS (technique terrain) :
  si la réclamation nécessite une intervention physique ou concerne un équipement ou une infrastructure
  → categorie ∈ ["EQUIPEMENT", "INSTALLATION", "COPURE_INTERNET", "LIGNE_FIXE"]

- UGS (gestion/service) :
  si la réclamation concerne un service, un abonnement, ou un problème mobile
  → categorie ∈ ["SOLDE", "FORFAIT", "FACTURATION", "ACTIVATION_SERVICE", "DESACTIVATION_SERVICE", "DEBIT", "RESEAU_MOBILE"]
  OU nature == "MOBILE"

IMPORTANT :
- Le service "ROC" ne doit JAMAIS être retourné.

Règles pour choisir la PRIORITÉ (tres critique) :
- HAUTE : uniquement si le DEMANDEUR LUI-MÊME est une entité professionnelle ou institutionnelle
  (agence ,société, banque, hôpital, école, administration, cabinet médical, etc.)
  Le demandeur doit s'identifier comme appartenant à cette entité (nous, notre, on représente...).
- NORMALE : dans tous les autres cas — particulier, ou entité mentionnée comme simple repère géographique.
- En cas de doute : NORMALE.

RÈGLE OBLIGATOIRE :
- Le champ "statut" DOIT toujours être exactement "ASSIGNE".
- Tu ne dois jamais omettre ce champ.
- Tu ne dois jamais utiliser une autre valeur.
- Tu dois toujours prendre en consideration les régles de priorité.
- Le champ "description" doit contenir la description corrigée orthographiquement.
  Corriger uniquement les fautes de frappe et d'orthographe, sans reformuler ni changer le sens.

Format de sortie (respecter exactement les clés) :

{{
  "nature": "...",
  "categorie": "...",
  "service": "...",
  "priorite": "...",
  "statut": "ASSIGNE",
  "dateCreation": "{date}",
  "description": "...",
  "confidence": 0.0
}}

IMPORTANT :
- Retourne UNIQUEMENT ce JSON.
- Toutes les clés doivent être présentes.
"""
def build_spam_prompt(description: str) -> str:
    return f"""
Tu es un détecteur de spam. Ta réponse doit être STRICTEMENT un JSON valide, sans texte, sans markdown, sans backticks.

Description:
{description}

Règles :
- is_spam = true si la description est :
  * incompréhensible ou vide de sens (ex: "aaaaaa", "test", "123", "blabla")
  * insultante ou agressive
  * totalement hors sujet (pas liée à un problème télécom, internet, mobile, facturation)
  * trop courte pour avoir un sens (moins de 3 mots significatifs)

- is_spam = false si la description décrit un vrai problème télécom même avec des fautes d'orthographe.

Format de sortie :
{{"is_spam": true}}
ou
{{"is_spam": false}}

IMPORTANT : Retourne UNIQUEMENT ce JSON, rien d'autre.
"""

@app.post("/check-spam")
def check_spam():
    body = request.get_json(force=True)
    description = (body.get("description") or "").strip()
    print (description)
    if not description:
        return jsonify({"is_spam": True})  # description vide = spam

    prompt = build_spam_prompt(description)
    # 🔍 DEBUG INPUT
    print("========== CHECK SPAM DEBUG ==========")
    print("Body reçu:", body)
    print("Description:", description)
    print("======================================")

    payload = {
        "model": MODEL,
        "prompt": prompt,
        "stream": False,
        "options": {
            "temperature": 0.1,
            "num_predict": 20 
        }
    }

    try:
        import json
        r = requests.post(OLLAMA_URL, json=payload, timeout=60)
        r.raise_for_status()
        raw = r.json()["response"]

        data = json.loads(raw)
        return jsonify({"is_spam": data.get("is_spam", False)})

    except Exception as e:
        # en cas d'erreur : on laisse passer pour ne pas bloquer le client
        return jsonify({"is_spam": False})

def call_ollama(prompt:str) -> str:
    payload={
        "model" :MODEL,
        "prompt": prompt,
        "stream" : False,
        "options":{
            "temperature":0.1,
            "num_predict": 180
        }
    }
    r = requests.post(OLLAMA_URL, json=payload, timeout=60)
    r.raise_for_status()
    return r.json()["response"]

@app.post("/predict")
def predict():
    body = request.get_json(force=True) 
    description = (body.get("description") or "").strip()
    if not description:
        return jsonify({"error": "description is required"}), 400

    prompt = build_prompt(description)
    raw = call_ollama(prompt)

    try:
        import json
        data = json.loads(raw)
        if not data.get("description", "").strip():
            data["description"] = description

        return jsonify(data)
    except Exception as e:
        return jsonify({
            "error": "Model did not return valid JSON",
            "raw": raw
        }), 500

if __name__ == "__main__":
    app.run(port=5005, debug=True)