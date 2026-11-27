import re

# ── Mots-clés pour identifier une clause de contact (numéro à appeler)
keywords_contact = [
    "contact", "appelez", "tél", "tel", "joindre",
    "contacter", "cantacter", "appeler", "rappeler"
]

# ── Mots-clés pour identifier une clause concernant le numéro du problème
keywords_concerne = [
    "fixe", "ligne", "modem", "numéro", "nuemro",
    "concernant", "problème", "probleme"
]

# FONCTION pour extraire les entités d'un message
def extract_reclamation_entities(text):

    # Rechercher tous les numéros à 8 chiffres dans le texte avec leur position
    numbers = []
    for m in re.finditer(r'\b\d{8}\b', text):
        numbers.append((m.group(), m.start()))

    # Si aucun numéro trouvé, retourner uniquement la description brute
    if not numbers:
        return {"description": text.strip() if len(text.strip()) > 5 else None,
                "numero_concerne": None,
                "numero_contact": None}

    # Découper le texte en clauses selon les séparateurs , ; .
    raw_clauses = re.split(r'\s*,\s*|\s*;\s*|\s*\.\s*', text)
    clauses = []
    for clause in raw_clauses:
        if clause.strip() != "":
            clauses.append(clause.strip())

    # Calculer le score contact et le score problème d'une clause
    def score_clause(clause):
        cl = clause.lower()
        c_score = 0
        for mot in keywords_contact:
            if mot in cl:
                c_score += 1
        p_score = 0
        for mot in keywords_concerne:
            if mot in cl:
                p_score += 1
        return c_score, p_score

    # Associer chaque numéro à sa clause et à ses scores
    number_clause_tags = {}
    for num, idx in numbers:
        for clause in clauses:
            if num in clause:
                cs, ps = score_clause(clause)
                number_clause_tags[num] = (cs, ps)
                break

    # Sélectionner le numéro concerné : celui avec le score_problème le plus élevé
    # En cas d'égalité, préférer celui avec le score_contact le plus faible
    meilleur_num = numbers[0][0]
    meilleur_p   = number_clause_tags.get(numbers[0][0], (0, 0))[1]
    meilleur_c   = number_clause_tags.get(numbers[0][0], (0, 0))[0]

    for num, idx in numbers:
        p_score = number_clause_tags.get(num, (0, 0))[1]
        c_score = number_clause_tags.get(num, (0, 0))[0]
        if p_score > meilleur_p:
            meilleur_num = num
            meilleur_p   = p_score
            meilleur_c   = c_score
        elif p_score == meilleur_p and c_score < meilleur_c:
            meilleur_num = num
            meilleur_p   = p_score
            meilleur_c   = c_score

    numero_concerne = meilleur_num

    # Sélectionner le numéro de contact : le premier numéro différent du numéro concerné
    numero_contact = numero_concerne
    for num, idx in numbers:
        if num != numero_concerne:
            numero_contact = num
            break

    # Construire la description en filtrant les clauses non pertinentes
    description_parts = []
    for clause in clauses:
        cs, ps     = score_clause(clause)
        has_number = bool(re.search(r'\b\d{8}\b', clause))

        # Ignorer les clauses qui ne servent qu'à donner un numéro de contact
        if cs > 0 and has_number and ps == 0:
            continue

        # Nettoyer la clause : supprimer les mots-clés parasites et les numéros
        cleaned = re.sub(r'\b(le\s+)?(numéro|numero|nuemro)\b\s*', '', clause, flags=re.IGNORECASE)
        cleaned = re.sub(r'\b(concernant)\b\s*', '', cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r'\b\d{8}\b', '', cleaned)
        cleaned = re.sub(r'\s+', ' ', cleaned).strip().strip(',').strip()

        if cleaned != "":
            description_parts.append(cleaned)

    # Assembler les parties de la description en une seule chaîne
    description = ""
    for i in range(len(description_parts)):
        if i == 0:
            description = description_parts[0]
        else:
            description = description + " " + description_parts[i]

    # Normaliser les espaces et ignorer les descriptions trop courtes
    description = re.sub(r'\s+', ' ', description).strip().strip(',').strip()

    if len(description) <= 5:
        description = None

    return {
        "description"     : description,
        "numero_concerne" : numero_concerne,
        "numero_contact"  : numero_contact
    }