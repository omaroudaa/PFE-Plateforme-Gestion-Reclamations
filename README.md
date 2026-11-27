# Plateforme Intelligente de Gestion des Réclamations

## Présentation

Ce projet consiste à développer une plateforme web intelligente permettant de centraliser, gérer et automatiser le traitement des réclamations clients.

La solution facilite la communication entre les clients, les agents et les administrateurs, tout en intégrant des fonctionnalités basées sur l'intelligence artificielle afin d'améliorer la rapidité et l'efficacité du traitement des réclamations.

## Fonctionnalités principales

- **Espace Client :** création et suivi des réclamations, consultation de l'historique et assistance via un chatbot intelligent.
- **Espace Agent :** gestion des réclamations affectées, mise à jour des statuts et interaction avec les clients.
- **Espace Administrateur :** gestion des utilisateurs, des agents, des clients et suivi des activités à travers des tableaux de bord.
- **Intelligence Artificielle :** classification automatique des réclamations, détection du spam et chatbot intelligent.
- **Automatisation :** gestion du cycle de vie des réclamations, affectation des agents et envoi automatique de notifications grâce à Camunda BPM.

## Technologies utilisées

| Domaine | Technologies |
|---|---|
| Frontend | Angular, TypeScript, HTML, CSS |
| Backend | Java, Spring Boot |
| Base de données | PostgreSQL |
| Intelligence artificielle | Python, Flask |
| Workflow | Camunda BPM |
| Sécurité | Spring Security, JWT |
| Notifications | Twilio, Gmail SMTP |

## Architecture du projet

Le projet est organisé en trois modules principaux :

```text
PFE/
├── AI pfe/                 # Services d'intelligence artificielle
├── back-end pfe/           # API et logique métier
└── front-end-pfe/          # Interface utilisateur Angular
```

## Installation et lancement

**Prérequis :** Java JDK, Maven, Node.js, Angular CLI, Python et PostgreSQL.

1. Cloner le dépôt :

```bash
git clone https://github.com/omaroudaa/PFE-Plateforme-Gestion-Reclamations.git
```

2. Configurer PostgreSQL et les variables d'environnement nécessaires.

3. Lancer le backend :

```bash
cd "back-end pfe"
mvn spring-boot:run
```

4. Lancer le frontend :

```bash
cd front-end-pfe/gestion-reclamations
npm install
ng serve
```

L'application sera accessible à l'adresse : `http://localhost:4200`.

## Auteur

**Omar Oudaa**

[GitHub – omaroudaa](https://github.com/omaroudaa)

---

*Projet réalisé dans le cadre d'un Projet de Fin d'Études (PFE).* 
