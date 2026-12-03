# taskboard
Projet Docker/Kubernetes, groupe 3


# TaskBoard — Projet Docker & Kubernetes

## 1. Présentation du projet

TaskBoard est une application web de gestion de tâches développée dans le cadre du projet Docker et Kubernetes.

L'objectif du projet est de concevoir, conteneuriser et déployer une application web capable de résister aux interruptions de service, tout en garantissant la persistance des données et la sécurité de la configuration.

### Fonctionnalités

- Création d'une tâche.
- Consultation de la liste des tâches.
- Modification du statut d'une tâche.
- Suppression d'une tâche.
- Affichage du nombre total de tâches, des tâches terminées et des tâches restantes.
- Affichage du nom de l'instance ayant servi la page.

## 2. Technologies utilisées

| Technologie | Utilisation |
|---|---|
| Node.js | Environnement d'exécution du backend |
| Express | Serveur web et API REST |
| HTML, CSS, JavaScript | Interface utilisateur |
| PostgreSQL | Stockage des tâches |
| pg | Communication entre Node.js et PostgreSQL |
| Docker | Conteneurisation de l'application |
| Docker Compose | Déploiement local des conteneurs |
| Kubernetes / Minikube | Orchestration des conteneurs |
| Trivy | Analyse des vulnérabilités |
| Git / GitHub | Gestion des versions et collaboration |

## 3. Architecture de l'application

L'application repose sur deux composants principaux :

- **web** : application Node.js et Express intégrant le frontend et le backend.
- **db** : base de données PostgreSQL assurant la persistance des tâches.

Le frontend communique avec le backend via une API REST. Le backend communique avec PostgreSQL grâce à la bibliothèque pg.

L'application web est stateless : aucune tâche n'est stockée localement dans le conteneur web. Toutes les données sont enregistrées dans PostgreSQL.

Cette architecture permet de déployer plusieurs instances de l'application web partageant la même base de données.

### Structure des fichiers de l'application

```text
taskboard/
├── app/
│   ├── public/
│   │   ├── index.html
│   │   ├── style.css
│   │   └── app.js
│   ├── server.js
│   ├── db.js
│   ├── package.json
│   ├── package-lock.json
│   ├── Dockerfile
│   └── .dockerignore
├── db/
│   └── init.sql
├── docs/
│   ├── trivy-scan-initial.txt
│   ├── trivy-scan-final.txt
│   └── trivy-scan-v1.1.0.txt
├── compose.yaml
├── .env.example
├── .gitignore
└── README.md
```

Les manifestes Kubernetes sont regroupés dans le dossier `k8s/`.

## 4. Prérequis

Pour le déploiement local, les outils suivants sont nécessaires :

- Git
- Docker Desktop ou Docker Engine
- Docker Compose v2

Node.js et npm sont nécessaires uniquement pour le développement hors conteneur. Ils ne sont pas requis sur la machine hôte pour le lancement avec Docker Compose.

### Versions utilisées lors du développement

| Outil | Version |
|---|---|
| Git | 2.51.0.windows.1 |
| Node.js (environnement local) | 22.19.0 |
| npm | 10.9.3 |
| Docker | 28.4.0 |
| Docker Compose | v2.39.2-desktop.1 |
| Image Docker Node.js | node:24-alpine |
| Image Docker PostgreSQL | postgres:16-alpine |
| Trivy | 0.77.0 |

Les versions installées peuvent être vérifiées avec les commandes suivantes :

```bash
git --version
node --version
npm --version
docker --version
docker compose version
```

## 5. Configuration de l'application

La configuration de l'application est externalisée à l'aide de variables d'environnement.

| Variable | Description |
|---|---|
| APP_PORT | Port de l'application web |
| DB_HOST | Adresse du serveur PostgreSQL |
| DB_PORT | Port de PostgreSQL |
| DB_NAME | Nom de la base de données |
| DB_USER | Utilisateur PostgreSQL |
| DB_PASSWORD | Mot de passe PostgreSQL |

Aucun mot de passe n'est codé en dur dans le code source, le Dockerfile ou le fichier compose.yaml.

Le fichier `.env.example` fournit un modèle de configuration pour le déploiement local.

Le fichier `.env`, contenant les véritables valeurs de configuration, est exclu du dépôt Git grâce au fichier `.gitignore`.

## 6. API REST

L'application dispose d'une API REST permettant de réaliser les opérations CRUD (Create, Read, Update, Delete).

| Méthode HTTP | Route | Description |
|---|---|---|
| GET | /api/tasks | Récupérer toutes les tâches |
| POST | /api/tasks | Créer une tâche |
| PATCH | /api/tasks/:id | Modifier le statut d'une tâche |
| DELETE | /api/tasks/:id | Supprimer une tâche |

### Structure d'une tâche

Chaque tâche possède les attributs suivants :

| Attribut | Type | Description |
|---|---|---|
| id | INTEGER | Identifiant unique |
| titre | VARCHAR(255) | Titre de la tâche |
| terminee | BOOLEAN | Statut de la tâche |
| date_creation | TIMESTAMP | Date de création |

Les données reçues sont validées par le backend.

Les requêtes SQL sont paramétrées afin de prévenir les injections SQL.

### Routes de santé

| Route | Code HTTP | Description |
|---|---|---|
| /healthz | 200 | Le serveur web fonctionne |
| /readyz | 200 | PostgreSQL est accessible |
| /readyz | 503 | PostgreSQL est indisponible |

La route `/healthz` est indépendante de la base de données. Elle permet de vérifier que le serveur web est toujours en fonctionnement.

La route `/readyz` exécute une requête SQL `SELECT 1` afin de vérifier que PostgreSQL répond correctement.

Cette distinction permet d'éviter le redémarrage inutile des conteneurs web lors d'une interruption temporaire de PostgreSQL.

## 7. Conteneurisation Docker

### 7.1. Dockerfile multi-stage

L'application utilise un Dockerfile multi-stage composé de deux étapes :

1. **Build** : installation des dépendances avec la commande `npm ci --omit=dev`.
2. **Runtime** : copie des dépendances et du code nécessaire à l'exécution de l'application.

L'image de base officielle `node:24-alpine` a été choisie pour sa légèreté.

Les mesures de sécurité suivantes sont appliquées :

- Utilisation d'une image de base officielle et versionnée, sans tag `latest`.
- Exécution avec un utilisateur non-root (UID et GID 1000).
- Mise à jour des paquets système Alpine.
- Suppression de npm et Yarn dans l'image finale.
- Exclusion des fichiers sensibles grâce au `.dockerignore`.
- Absence de secrets dans les instructions de construction.
- Installation reproductible des dépendances grâce au fichier `package-lock.json`.

### 7.2. Construction de l'image Docker

Depuis la racine du dépôt :

```bash
docker build -t taskboard-web:1.1.0 ./app
```

Cette commande construit l'image correspondant à la version actuelle du code source.

Pour vérifier les images disponibles :

```bash
docker images taskboard-web
```

### 7.3. Images publiées sur Docker Hub

Les deux versions de l'application sont disponibles sur Docker Hub :

- `askwenda08/taskboard-web:1.0.0`
- `askwenda08/taskboard-web:1.1.0`

Dépôt Docker Hub :

https://hub.docker.com/r/askwenda08/taskboard-web

Téléchargement de la version initiale :

```bash
docker pull askwenda08/taskboard-web:1.0.0
```

Téléchargement de la deuxième version :

```bash
docker pull askwenda08/taskboard-web:1.1.0
```

### 7.4. Versionnement des images

| Version | Description |
|---|---|
| 1.0.0 | Version initiale fonctionnelle et sécurisée |
| 1.1.0 | Modification de l'en-tête et ajout d'un badge de version |

La version 1.1.0 permet de visualiser le Rolling Update lors du test T9 sur Kubernetes.

Les fonctionnalités, les routes de santé et la structure de la base de données restent identiques entre les deux versions.

## 8. Déploiement local avec Docker Compose

### 8.1. Préparation de la configuration

Depuis la racine du dépôt, copier le fichier de configuration :

```bash
cp .env.example .env
```

Le fichier `.env` doit contenir les variables suivantes :

```dotenv
APP_PORT=3000

DB_HOST=db
DB_PORT=5432
DB_NAME=taskboard
DB_USER=taskboard_user
DB_PASSWORD=
```

Renseigner un mot de passe PostgreSQL après `DB_PASSWORD=` avant de démarrer l'application.

Ne jamais publier le fichier `.env` sur GitHub.

### 8.2. Démarrage des services

Vérifier la configuration Docker Compose :

```bash
docker compose config --quiet
```

Construire et démarrer les conteneurs :

```bash
docker compose up --build -d
```

Docker Compose assure automatiquement :

- La construction de l'image web.
- Le démarrage de PostgreSQL.
- La création du réseau de communication.
- La création du volume persistant.
- L'initialisation de la base de données.
- L'attente de la disponibilité de PostgreSQL avant le démarrage initial de l'application web.

La base de données communique avec l'application via le nom de service `db` sur le réseau Docker interne.

Le port PostgreSQL n'est pas exposé sur la machine hôte.

### 8.3. Vérification des conteneurs

```bash
docker compose ps
```

Les deux services doivent être en fonctionnement.

Consultation des logs :

```bash
docker compose logs web
docker compose logs db
```

### 8.4. Accès à l'application

L'interface web est accessible à l'adresse suivante :

http://localhost:3000

Les routes de santé sont accessibles aux adresses suivantes :

- http://localhost:3000/healthz
- http://localhost:3000/readyz

Elles peuvent également être testées depuis un terminal :

```bash
curl -i http://localhost:3000/healthz
curl -i http://localhost:3000/readyz
```

Lorsque les deux services fonctionnent correctement, ces routes renvoient un code HTTP 200.

### 8.5. Initialisation de la base de données

Le fichier `db/init.sql` permet de créer automatiquement la table `tasks` et d'insérer trois tâches d'exemple.

Il est monté dans le répertoire `/docker-entrypoint-initdb.d/` du conteneur PostgreSQL.

Le script est exécuté lors de la première initialisation de la base de données, lorsque le volume est vide.

### 8.6. Test de persistance des données

Les données PostgreSQL sont stockées dans un volume Docker nommé `postgres_data`.

Pour vérifier la persistance :

1. Créer une tâche dans l'application.
2. Arrêter et supprimer les conteneurs.
3. Recréer les conteneurs.
4. Vérifier que la tâche est toujours présente.

```bash
docker compose down
docker compose up -d
```

Les données restent disponibles après la suppression et la recréation des conteneurs grâce au volume persistant.

### 8.7. Simulation d'une panne PostgreSQL

Arrêter uniquement le service PostgreSQL :

```bash
docker compose stop db
```

Vérifier les routes de santé :

```bash
curl -i http://localhost:3000/healthz
curl -i http://localhost:3000/readyz
```

Résultats attendus :

- `/healthz` : HTTP 200 OK.
- `/readyz` : HTTP 503 Service Unavailable.

Redémarrer PostgreSQL :

```bash
docker compose start db
```

Attendre que PostgreSQL soit disponible, puis vérifier de nouveau les routes de santé :

```bash
curl -i http://localhost:3000/healthz
curl -i http://localhost:3000/readyz
```

Résultats attendus :

| État de PostgreSQL | /healthz | /readyz |
|---|---|---|
| Disponible | 200 | 200 |
| Arrêté | 200 | 503 |
| Redémarré et disponible | 200 | 200 |

L'application rétablit automatiquement sa connexion à PostgreSQL sans nécessiter le redémarrage du conteneur web.

### 8.8. Vérification de la sécurité du conteneur

Vérifier que l'application est exécutée avec un utilisateur non-root :

```bash
docker compose exec web id
```

Résultat attendu : UID 1000 et GID 1000.

Vérifier l'historique de construction de l'image :

```bash
docker history --no-trunc taskboard-web:1.1.0
```

Vérifier que le fichier `.env` est ignoré par Git :

```bash
git check-ignore -v .env
git ls-files -- .env
```

La dernière commande ne doit afficher aucun résultat.

### 8.9. Arrêt de l'environnement local

Pour arrêter et supprimer les conteneurs tout en conservant les données :

```bash
docker compose down
```

Pour supprimer également le volume et les données PostgreSQL :

```bash
docker compose down -v
```

**Attention : cette dernière commande entraîne la perte définitive des données locales.**

## 9. Bonus réalisés

### 9.1. Affichage du nom du Pod (APP-6)

Le nom de l'instance est récupéré à partir de la variable d'environnement `HOSTNAME`.

Il est affiché dans le pied de page de l'application.

Cette fonctionnalité permet d'identifier le Pod ayant servi la page et d'observer la répartition des requêtes entre les différentes répliques Kubernetes.

### 9.2. Analyse des vulnérabilités avec Trivy (DOC-7)

Une analyse de sécurité de l'image Docker a été effectuée à l'aide de Trivy, dans sa version 0.77.0.

Commande utilisée sous Windows avec Git Bash :

```bash
MSYS_NO_PATHCONV=1 docker run --rm \
  -v /var/run/docker.sock:/var/run/docker.sock \
  -v trivy-cache:/root/.cache/ \
  aquasec/trivy:0.77.0 image \
  --scanners vuln taskboard-web:1.0.0
```

### Résultats du premier scan

Le premier scan, réalisé le 3 décembre 2026, a identifié 52 vulnérabilités :

- 28 vulnérabilités dans les paquets système Alpine Linux.
- 24 vulnérabilités dans les bibliothèques internes de npm.
- Aucune vulnérabilité détectée dans les dépendances propres à TaskBoard.

### Optimisation de l'image Docker

Afin de réduire la surface d'attaque de l'application, deux modifications ont été apportées au Dockerfile :

- Mise à jour des paquets système Alpine avec `apk upgrade --no-cache`.
- Suppression des gestionnaires de paquets npm et Yarn dans l'image finale, ceux-ci n'étant pas nécessaires à l'exécution de l'application.

L'image a ensuite été reconstruite et analysée une deuxième fois.

### Comparaison des résultats

| Gravité | Avant optimisation | Après optimisation |
|---|---:|---:|
| CRITICAL | 0 | 0 |
| HIGH | 26 | 0 |
| MEDIUM | 16 | 0 |
| LOW | 10 | 0 |
| **Total** | **52** | **0** |

Les modifications apportées ont permis une réduction de 100 % des vulnérabilités initialement détectées.

L'absence de vulnérabilités détectées ne garantit cependant pas l'absence de tout risque de sécurité. Des analyses régulières restent nécessaires afin d'identifier les nouvelles vulnérabilités.

Les rapports d'analyse sont disponibles dans le dossier `docs/` :

- `docs/trivy-scan-initial.txt`
- `docs/trivy-scan-final.txt`
- `docs/trivy-scan-v1.1.0.txt`
