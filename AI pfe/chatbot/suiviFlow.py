# suiviFlow.py

import re
import psycopg2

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
# Vérification référence
# ─────────────────────────────────────────────
def ref_is_present(msg):

    return bool(
        re.search(r'\bREC-', msg.upper())
    )

# ─────────────────────────────────────────────
# Extraction référence
# ─────────────────────────────────────────────
def extract_reference(msg):

    return re.search(
        r'\bREC-[A-Z0-9]{6}\b',
        msg.upper()
    )

# ─────────────────────────────────────────────
# Recherche réclamation
# ─────────────────────────────────────────────
def get_rec_by_ref(ref):

    try:

        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            SELECT reference,
                   statut,
                   date_creation,
                   numero_mobile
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
# Etat suivi
# ─────────────────────────────────────────────
def new_suivi_state():

    return {
        "active": True,
        "waiting_for_ref": True
    }

# ─────────────────────────────────────────────
# Flow suivi
# ─────────────────────────────────────────────
def handle_suivi(message, state):

    # ════════════════════════════════════════
    # CAS 1 : Référence valide détectée
    # ════════════════════════════════════════
    ref_match = extract_reference(message)

    if ref_match:

        state["waiting_for_ref"] = False

        ref = ref_match.group()

        res = get_rec_by_ref(ref)

        # ── Réclamation inexistante ──
        if res is None:

            return {
                "response":
                    f"Aucune réclamation trouvée pour {ref}.",

                "state": state,

                "termine": True
            }

        # ── Réclamation clôturée ──
        if res["statut"] == "CLOTURE":

            return {

                "response":
                    (
                        f"Votre réclamation "
                        f"{res['reference']} créée le "
                        f"{res['date_creation']} "
                        f"est : '{res['statut']}'. "
                        f"Nous espérons que notre service vous plaît 😊"
                    ),

                "state": state,

                "termine": True
            }

        # ── Réclamation en cours ──
        return {

            "response":
                (
                    f"Votre réclamation "
                    f"{res['reference']} créée le "
                    f"{res['date_creation']} "
                    f"est actuellement : "
                    f"'{res['statut']}'. "
                    f"Vous serez informé sur le numéro "
                    f"{res['numero_mobile']}."
                ),

            "state": state,

            "termine": True
        }

    # ════════════════════════════════════════
    # CAS 2 : Format reference incorrect
    # ════════════════════════════════════════
    if ref_is_present(message):

        return {

            "response":
                (
                    "Format incorrect. "
                    "Exemple valide : REC-7B5F42"
                ),

            "state": state,

            "termine": False
        }

    # ════════════════════════════════════════
    # CAS 3 : Aucune référence
    # ════════════════════════════════════════
    if state["waiting_for_ref"]:

        return {

            "response":
                (
                    "Veuillez saisir votre référence "
                    "de réclamation. "
                    "Exemple : REC-123456"
                ),

            "state": state,

            "termine": False
        }

    # ════════════════════════════════════════
    # CAS FINAL
    # ════════════════════════════════════════
    return {

        "response":
            "Une erreur est survenue.",

        "state": state,

        "termine": True
    }