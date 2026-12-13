# taskboard
Projet Docker/Kubernetes, groupe 3


# TaskBoard — Projet Docker & Kubernetes

## 1. Présentation du projet

TaskBoard est une application web de gestion de tâches développée dans le cadre du module Docker & Kubernetes.

L'objectif du projet est de concevoir, conteneuriser et orchestrer une application web et sa base de données de manière reproductible, configurable, sécurisée et résiliente.

L'application doit rester accessible malgré le remplacement de ses Pods, garantir la persistance des données et ne contenir aucun mot de passe codé en dur.

### Fonctionnalités

- Création d'une tâche.
- Consultation de la liste des tâches.
- Modification du statut d'une tâche.
- Suppression d'une tâche.
- Affichage du nombre total de tâches, des tâches terminées et restantes.
- Affichage du nom de l'instance ayant servi la page.

## 2. Technologies utilisées

| Technologie | Utilisation |
|---|---|
| Node.js | Environnement d'exécution du backend |
| Express | Serveur web et API REST |
| HTML, CSS, JavaScript | Interface utilisateur |
| PostgreSQL | Stockage des tâches |
| pg | Communication entre Node.js et PostgreSQL |
| Docker | Conteneurisation |
| Docker Compose | Déploiement local |
| Kubernetes | Orchestration des conteneurs |
| Minikube | Cluster Kubernetes local |
| Trivy | Analyse des vulnérabilités |
| Git / GitHub | Gestion des versions et collaboration |

## 3. Architecture du projet

### 3.1. Architecture applicative

L'application repose sur deux composants principaux :

- **web** : application Node.js et Express intégrant le frontend et le backend.
- **db** : base de données PostgreSQL assurant la persistance des tâches.

Le frontend communique avec le backend via une API REST. Le backend communique avec PostgreSQL grâce à la bibliothèque pg.

L'application web est stateless : aucune tâche n'est stockée localement dans le conteneur web. Toutes les données sont enregistrées dans PostgreSQL.

Cette architecture permet à plusieurs instances de l'application de partager les mêmes données et d'être remplacées indépendamment.

### 3.2. Architecture cible Kubernetes

L'architecture cible respecte les conventions de nommage définies dans le sujet du projet.

| Ressource | Nom | Configuration |
|---|---|---|
| Namespace | taskboard | Espace dédié au projet |
| Deployment | web | Minimum 2 réplicas |
| Service web | web | NodePort 30080 ou LoadBalancer |
| StatefulSet | db | 1 réplica |
| Service PostgreSQL | db | ClusterIP, port 5432 |
| ConfigMap | web-config | Configuration non sensible |
| Secret | db-credentials | Mot de passe PostgreSQL |
| ConfigMap SQL | db-init | Initialisation de la base |
| Stockage persistant | db-data | PVC d'au moins 1 Gi |
| Ingress (bonus) | web | taskboard.local |

Le nom effectif du PVC peut être généré automatiquement par le StatefulSet à partir de son volumeClaimTemplate.

### 3.3. Labels Kubernetes

Les ressources Kubernetes utilisent des labels cohérents afin de permettre leur identification et leur sélection.

Pour les Pods web :

```yaml
labels:
  app: taskboard
  tier: web
```

Pour les Pods PostgreSQL :

```yaml
labels:
  app: taskboard
  tier: db
```

Les selectors des Services, des contrôleurs et de la NetworkPolicy doivent correspondre aux labels des Pods concernés.

### 3.4. Schéma de l'architecture cible

```mermaid
flowchart TD
    U["Navigateur"]
    IN["Ingress web - taskboard.local (bonus)"]
    S["Service web - NodePort 30080"]
    W["Deployment web - 2 réplicas"]
    H["HPA web - 2 à 5 Pods (bonus)"]
    P1["Pod web 1"]
    P2["Pod web 2"]
    DB["Service db - ClusterIP 5432"]
    ST["StatefulSet db - 1 réplica"]
    P["Pod db-0"]
    V["PVC db-data - minimum 1 Gi"]
    C["ConfigMap web-config"]
    K["Secret db-credentials"]
    I["ConfigMap db-init"]

    U --> S
    U --> IN
    IN --> S
    H -.-> W
    W -.-> P1
    W -.-> P2
    S --> P1
    S --> P2
    P1 --> DB
    P2 --> DB
    DB --> P
    ST -.-> P
    P --- V
    C -.-> P1
    C -.-> P2
    C -.-> P
    K -.-> P1
    K -.-> P2
    K -.-> P
    I -.-> P
```

### 3.5. Arborescence cible du dépôt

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
├── k8s/
│   ├── 00-namespace.yaml
│   ├── 10-configmap.yaml
│   ├── 11-secret.example.yaml
│   ├── 12-db-init-configmap.yaml
│   ├── 20-db-statefulset.yaml
│   ├── 21-db-service.yaml
│   ├── 22-db-networkpolicy.yaml
│   ├── 30-web-deployment.yaml
│   ├── 31-web-service.yaml
│   ├── 32-web-hpa.yaml
│   ├── 40-ingress.yaml
│   └── kustomization.yaml
├── docs/
│   ├── architecture.png
│   ├── trivy-scan-initial.txt
│   ├── trivy-scan-final.txt
│   ├── trivy-scan-v1.1.0.txt
│   └── rapport.pdf
├── compose.yaml
├── .env.example
├── .gitignore
└── README.md
```

Le dossier k8s/ et les livrables collectifs seront complétés lors de l'intégration des différentes contributions.

Le fichier 40-ingress.yaml correspond à une fonctionnalité bonus.

Le véritable fichier Secret ainsi que le fichier .env ne doivent pas être versionnés.

## 4. Prérequis et versions

### 4.1. Prérequis pour le déploiement local

- Git
- Docker Desktop ou Docker Engine
- Docker Compose v2

Node.js et npm sont uniquement nécessaires pour le développement hors conteneur.

Ils ne sont pas nécessaires sur la machine hôte pour exécuter l'application avec Docker Compose.

### 4.2. Versions utilisées pour le développement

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
| Minikube | v1.39.0 (driver docker) |
| kubectl | v1.36.1 |
| Kubernetes | v1.37.0 |

Les versions installées peuvent être vérifiées avec :

```bash
git --version
node --version
npm --version
docker --version
docker compose version
```

Pour l'environnement Kubernetes :

```bash
minikube version
kubectl version
docker version
```

La version mineure de kubectl doit être compatible avec celle du cluster Kubernetes, conformément aux consignes du sujet.


### 4.3. Démarrage rapide sur Kubernetes

Sur un cluster vierge, depuis la racine du dépôt (Docker Desktop lancé) :

```bash
minikube start --cni=calico
minikube addons enable ingress
minikube addons enable metrics-server
kubectl apply -f k8s/00-namespace.yaml
kubectl create secret generic db-credentials -n taskboard --from-literal=DB_PASSWORD=VotreMotDePasseSecurise
kubectl apply -k k8s/
kubectl get pods -n taskboard -w
minikube service web -n taskboard
```

Le détail de chaque étape est donné dans la section 10.



## 5. Configuration de l'application (APP-3)

Toute la configuration de l'application est externalisée à l'aide des six variables d'environnement imposées dans le cahier des charges.

| Variable | Description | Valeur de référence |
|---|---|---|
| APP_PORT | Port de l'application web | 3000 |
| DB_HOST | Adresse du serveur PostgreSQL | db |
| DB_PORT | Port PostgreSQL | 5432 |
| DB_NAME | Nom de la base | taskboard |
| DB_USER | Utilisateur PostgreSQL | taskboard_user |
| DB_PASSWORD | Mot de passe PostgreSQL | À définir |

Aucune de ces valeurs de configuration n'est codée en dur dans le code applicatif.

Le fichier .env.example fournit un modèle de configuration pour le développement local.

Le fichier .env contenant les véritables paramètres est exclu du dépôt Git grâce au fichier .gitignore.

Sur Kubernetes :

- Les variables non sensibles proviennent de la ConfigMap web-config.
- Le mot de passe provient du Secret db-credentials.
- DB_HOST correspond au nom du Service PostgreSQL : db.

Le conteneur PostgreSQL utilise les variables suivantes :

| Variable applicative | Variable PostgreSQL |
|---|---|
| DB_NAME | POSTGRES_DB |
| DB_USER | POSTGRES_USER |
| DB_PASSWORD | POSTGRES_PASSWORD |

Les deux composants doivent utiliser les mêmes valeurs afin de garantir la connexion entre le backend et PostgreSQL.

## 6. Application web et API REST

### 6.1. Structure d'une tâche (APP-1)

La table tasks possède les attributs suivants :

| Attribut | Type | Description |
|---|---|---|
| id | SERIAL PRIMARY KEY | Identifiant unique |
| titre | VARCHAR(255) NOT NULL | Titre de la tâche |
| terminee | BOOLEAN NOT NULL | Statut, FALSE par défaut |
| date_creation | TIMESTAMP NOT NULL | Date de création automatique |

Le schéma SQL utilisé est :

```sql
CREATE TABLE IF NOT EXISTS tasks (
    id SERIAL PRIMARY KEY,
    titre VARCHAR(255) NOT NULL,
    terminee BOOLEAN NOT NULL DEFAULT FALSE,
    date_creation TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### 6.2. Opérations CRUD (APP-2)

L'application possède une API REST permettant de réaliser les opérations Create, Read, Update et Delete.

| Méthode HTTP | Route | Description |
|---|---|---|
| GET | / | Interface web |
| GET | /api/tasks | Récupérer les tâches |
| POST | /api/tasks | Créer une tâche |
| PATCH | /api/tasks/:id | Modifier le statut |
| DELETE | /api/tasks/:id | Supprimer une tâche |

Les données reçues sont validées côté serveur.

Les requêtes SQL sont paramétrées afin de réduire le risque d'injection SQL.

### 6.3. Exemples d'utilisation de l'API

Afficher les tâches :

```bash
curl -i http://localhost:3000/api/tasks
```

Créer une tâche :

```bash
curl -i -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"titre":"Tester TaskBoard"}'
```

Marquer une tâche comme terminée :

```bash
curl -i -X PATCH http://localhost:3000/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"terminee":true}'
```

Supprimer une tâche :

```bash
curl -i -X DELETE http://localhost:3000/api/tasks/1
```

Remplacer l'identifiant 1 par celui de la tâche réellement créée.

### 6.4. Routes de santé (APP-4 et APP-5)

| Route | Code HTTP | Description |
|---|---|---|
| /healthz | 200 | Le serveur web fonctionne |
| /readyz | 200 | PostgreSQL est accessible |
| /readyz | 503 | PostgreSQL est indisponible |

La route /healthz vérifie le fonctionnement du processus web sans interroger la base de données.

La route /readyz exécute une requête SQL SELECT 1 afin de vérifier que PostgreSQL répond correctement.

Sur Kubernetes :

- /healthz est utilisée par la livenessProbe.
- /readyz est utilisée par la readinessProbe.

Cette distinction permet d'éviter les redémarrages inutiles des Pods web lorsque PostgreSQL devient temporairement indisponible.

## 7. Conteneurisation Docker (DOC-1 à DOC-6)

### 7.1. Dockerfile multi-stage

Le Dockerfile repose sur l'image officielle légère et versionnée node:24-alpine.

La construction comporte deux étapes :

1. **Build** : installation reproductible des dépendances de production avec npm ci --omit=dev.
2. **Runtime** : copie du code source et des dépendances nécessaires à l'exécution.

Les mesures de sécurité suivantes sont appliquées :

- Utilisation d'une image officielle versionnée, sans tag latest.
- Construction multi-stage.
- Exécution avec un utilisateur non-root (UID et GID 1000).
- Mise à jour des paquets système Alpine.
- Suppression de npm et Yarn de l'environnement final d'exécution.
- Exclusion des fichiers sensibles et inutiles grâce au .dockerignore.
- Absence de secrets dans les instructions de construction.
- Utilisation du package-lock.json pour garantir les versions des dépendances.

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

Pour reconstruire l'image en récupérant les mises à jour disponibles de l'image de base :

```bash
docker build --pull --no-cache -t taskboard-web:1.1.0 ./app
```

### 7.3. Images Docker Hub (DOC-5)

Les deux versions prévues pour le déploiement sont :

- askwenda08/taskboard-web:1.0.0
- askwenda08/taskboard-web:1.1.0

Dépôt Docker Hub :

https://hub.docker.com/r/askwenda08/taskboard-web/tags

Télécharger la version initiale :

```bash
docker pull askwenda08/taskboard-web:1.0.0
```

Télécharger la deuxième version :

```bash
docker pull askwenda08/taskboard-web:1.1.0
```

### 7.4. Versionnement des images

| Version | Description |
|---|---|
| 1.0.0 | Version initiale fonctionnelle et optimisée |
| 1.1.0 | Nouvel en-tête et badge de version |

La version 1.1.0 permet de visualiser le Rolling Update demandé lors du test T9.

Les fonctionnalités, les routes de santé et la structure de la base restent identiques entre les deux versions.

Le déploiement Kubernetes initial utilise la version 1.0.0.

La version 1.1.0 est utilisée pour démontrer la mise à jour progressive.

Les tags publiés doivent être conservés distincts et ne doivent pas être écrasés par une autre version du code.

## 8. Déploiement local avec Docker Compose (DOC-6)

### 8.1. Récupération du projet

Cloner le dépôt GitHub puis se placer à la racine du projet taskboard.

### 8.2. Préparation de la configuration

Lors de la première installation, copier le modèle de configuration :

```bash
cp .env.example .env
```

Le fichier .env doit contenir :

```dotenv
APP_PORT=3000

DB_HOST=db
DB_PORT=5432
DB_NAME=taskboard
DB_USER=taskboard_user
DB_PASSWORD=
```

Renseigner un mot de passe PostgreSQL après DB_PASSWORD= avant de lancer l'application.

Ne jamais publier le fichier .env sur GitHub.

Si un volume PostgreSQL a déjà été initialisé, conserver les identifiants correspondant à cette base. Modifier le fichier .env ne modifie pas automatiquement le mot de passe d'un utilisateur PostgreSQL existant.

### 8.3. Démarrage des services

Vérifier la configuration :

```bash
docker compose config --quiet
```

Construire et démarrer les services :

```bash
docker compose up --build -d
```

Docker Compose assure automatiquement :

- La construction de l'image web.
- Le démarrage du conteneur PostgreSQL.
- La création du réseau de communication.
- La création du volume persistant.
- L'initialisation de la base de données.
- L'attente de la disponibilité de PostgreSQL avant le démarrage initial du web.

Le fichier compose.yaml utilise le tag local taskboard-web:1.1.0, correspondant au code source actuel.

Seul le port de l'application web est publié sur la machine hôte. PostgreSQL est accessible via le réseau interne de Docker Compose.

### 8.4. Vérification des conteneurs

```bash
docker compose ps
```

Les deux services doivent être en fonctionnement.

Consultation des logs :

```bash
docker compose logs web
docker compose logs db
```

### 8.5. Accès à l'application

L'application est accessible depuis le navigateur :

http://localhost:3000

Vérification des routes de santé :

```bash
curl -i http://localhost:3000/healthz
curl -i http://localhost:3000/readyz
```

Lorsque les deux services fonctionnent correctement, les deux routes renvoient HTTP 200.

### 8.6. Initialisation PostgreSQL

Le fichier db/init.sql permet de créer automatiquement la table tasks et d'insérer trois tâches d'exemple.

Ce fichier est monté en lecture seule dans le répertoire /docker-entrypoint-initdb.d/ du conteneur PostgreSQL.

Le script est exécuté lors de la première initialisation de la base de données, lorsque le volume est vide.

Lors du déploiement Kubernetes, le même schéma SQL doit être fourni via la ConfigMap db-init conformément à DB-5.

### 8.7. Test local de persistance

Les données PostgreSQL sont stockées dans un volume Docker nommé postgres_data.

Procédure :

1. Créer une nouvelle tâche dans l'application.
2. Arrêter et supprimer les conteneurs.
3. Recréer les conteneurs.
4. Vérifier que la tâche est toujours présente.

```bash
docker compose down
docker compose up -d
```

Le volume PostgreSQL est conservé, ce qui doit permettre de retrouver les données après la recréation des conteneurs.

Ce test local prépare le scénario T4 sur Kubernetes.

### 8.8. Simulation locale d'une panne PostgreSQL

Arrêter uniquement PostgreSQL :

```bash
docker compose stop db
```

Vérifier les routes de santé :

```bash
curl -i http://localhost:3000/healthz
curl -i http://localhost:3000/readyz
```

Résultats attendus :

- /healthz : HTTP 200 OK.
- /readyz : HTTP 503 Service Unavailable.

Redémarrer PostgreSQL :

```bash
docker compose start db
```

Lorsque PostgreSQL est de nouveau disponible :

```bash
curl -i http://localhost:3000/healthz
curl -i http://localhost:3000/readyz
```

| État de PostgreSQL | /healthz | /readyz |
|---|---:|---:|
| Disponible | 200 | 200 |
| Arrêté | 200 | 503 |
| Redémarré et disponible | 200 | 200 |

L'application doit retrouver sa connexion à PostgreSQL sans nécessiter le redémarrage du conteneur web.

Ce test local prépare le scénario T6 sur Kubernetes.

### 8.9. Vérification de la sécurité

Vérifier que le conteneur web s'exécute avec un utilisateur non-root :

```bash
docker compose exec web id
```

Résultat attendu : UID 1000 et GID 1000.

Vérifier l'historique des images :

```bash
docker history --no-trunc taskboard-web:1.0.0
docker history --no-trunc taskboard-web:1.1.0
```

Aucun véritable mot de passe ne doit apparaître dans ces historiques.

Vérifier que le fichier .env est ignoré par Git :

```bash
git check-ignore -v .env
git ls-files -- .env
git log --all -- .env
```

Les deux dernières commandes ne doivent afficher aucun résultat si le fichier .env n'a jamais été versionné.

Une vérification du contenu et de l'historique complet du dépôt reste également nécessaire pour le scénario T8.

### 8.10. Arrêt de l'environnement local

Arrêter et supprimer les conteneurs tout en conservant les données :

```bash
docker compose down
```

Supprimer également les volumes et les données PostgreSQL :

```bash
docker compose down -v
```

**Attention : cette dernière commande entraîne la suppression définitive des données PostgreSQL locales. Elle ne doit pas être utilisée pendant les tests de persistance.**

## 9. Bonus réalisés

### 9.1. Affichage du nom du Pod (APP-6)

Le nom de l'instance est récupéré à partir de la variable d'environnement HOSTNAME.

Il est affiché dans le pied de page de l'application.

Cette fonctionnalité permet d'identifier le Pod ayant servi la page d'accueil et d'observer la répartition des requêtes entre les différentes répliques Kubernetes.

Le nom du Pod peut être explicitement injecté dans le Deployment web via la Downward API :

```yaml
env:
  - name: HOSTNAME
    valueFrom:
      fieldRef:
        fieldPath: metadata.name
```

La fonctionnalité est implémentée dans l'application et a été validée sur Kubernetes : le nom du Pod (ex. web-766cd5c895-nc5rj) s'affiche en bas de la page.

### 9.2. Analyse des vulnérabilités avec Trivy (DOC-7)

Une analyse de vulnérabilités de l'image Docker a été réalisée avec Trivy 0.77.0.

Commande utilisée sous Windows avec Git Bash :

```bash
MSYS_NO_PATHCONV=1 docker run --rm \
  -v /var/run/docker.sock:/var/run/docker.sock \
  -v trivy-cache:/root/.cache/ \
  aquasec/trivy:0.77.0 image \
  --scanners vuln taskboard-web:1.0.0
```

#### Résultats du premier scan

Le premier scan, réalisé le 3 décembre 2026, a identifié 52 vulnérabilités :

- 28 vulnérabilités dans les paquets système Alpine Linux.
- 24 vulnérabilités dans les bibliothèques internes de npm.
- Aucune vulnérabilité détectée dans les dépendances propres à TaskBoard.

#### Optimisation de l'image

Deux modifications ont été apportées au Dockerfile afin de réduire la surface d'attaque :

- Mise à jour des paquets système Alpine avec apk upgrade --no-cache.
- Suppression des gestionnaires de paquets npm et Yarn de l'environnement final, car ils ne sont pas nécessaires à l'exécution de l'application.

L'image a ensuite été reconstruite et analysée une deuxième fois.

#### Comparaison des résultats

| Gravité | Avant optimisation | Après optimisation |
|---|---:|---:|
| CRITICAL | 0 | 0 |
| HIGH | 26 | 0 |
| MEDIUM | 16 | 0 |
| LOW | 10 | 0 |
| **Total** | **52** | **0** |

Les modifications apportées ont permis une réduction de 100 % du nombre de vulnérabilités détectées lors de ces analyses.

L'absence de vulnérabilités détectées à un instant donné ne garantit cependant pas l'absence de tout risque de sécurité.

Des analyses régulières restent nécessaires afin d'identifier les nouvelles vulnérabilités.

Les rapports d'analyse sont conservés dans le dossier docs/ :

- trivy-scan-initial.txt
- trivy-scan-final.txt
- trivy-scan-v1.1.0.txt

### 9.3. Sondes de santé sur PostgreSQL (DB-7)

Le StatefulSet `db` intègre une `readinessProbe` et une `livenessProbe` exécutant :

```bash
pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"
```

Kubernetes vérifie ainsi que le moteur PostgreSQL accepte effectivement les connexions avant de marquer le Pod `db-0` comme prêt.

### 9.4. Isolation réseau par NetworkPolicy (SEC-3)

Le manifeste `k8s/22-db-networkpolicy.yaml` applique une `NetworkPolicy` sur les Pods portant les labels `app: taskboard` et `tier: db`.

Règle appliquée :
- Autorise uniquement les flux TCP entrants sur le port `5432` provenant des Pods portant les labels `app: taskboard` et `tier: web`.
- Bloque par défaut tout autre trafic entrant vers la base de données.

L'application effective de cette règle nécessite le démarrage du cluster Minikube avec le plugin réseau Calico :

```bash
minikube start --cni=calico
```
## 10. Intégration Kubernetes


### 10.1. Configuration PostgreSQL attendue

- Image : postgres:16-alpine.
- StatefulSet : db.
- Nombre de réplicas : 1.
- Service : db, de type ClusterIP.
- Port : 5432.
- PVC : minimum 1 Gi.
- Répertoire de données : /var/lib/postgresql/data.
- ConfigMap d'initialisation : db-init.
- ConfigMap de configuration : web-config.
- Secret : db-credentials.

PostgreSQL ne doit jamais être exposé à l'extérieur du cluster.

Détails d'implémentation de la couche base de données :
- Le StatefulSet `db` génère automatiquement le PVC `db-data-db-0` (`1 Gi`, `ReadWriteOnce`) via `volumeClaimTemplates`.
- La variable `PGDATA` est fixée à `/var/lib/postgresql/data/pgdata` afin d'éviter tout conflit d'initialisation avec le répertoire système `lost+found`.
- La ConfigMap `db-init` est montée en lecture seule dans `/docker-entrypoint-initdb.d` pour exécuter le script SQL d'initialisation au premier démarrage.
- Des quotas de ressources sont définis (`requests` : 100m CPU, 128 Mi mémoire ; `limits` : 500m CPU, 512 Mi mémoire).

Vérifier les ressources PostgreSQL déployées :

```bash
kubectl get statefulset,pod,pvc,svc,networkpolicy -n taskboard
```

Vérifier l'initialisation de la table `tasks` et des trois tâches d'exemple :

```bash
kubectl exec -it db-0 -n taskboard -- psql -U taskboard_user -d taskboard -c "SELECT * FROM tasks;"
```

### 10.2. Configuration web attendue

- Deployment : web.
- Nom du conteneur : web.
- Nombre de réplicas : minimum 2.
- Image initiale : askwenda08/taskboard-web:1.0.0.
- Port du conteneur : 3000.
- Service : web.
- NodePort conseillé : 30080.
- Liveness probe : /healthz.
- Readiness probe : /readyz.
- UID et GID de l'utilisateur : 1000.

Les requests et limits de CPU et de mémoire doivent être définies pour chaque conteneur, y compris PostgreSQL.

### 10.3. Sécurité Kubernetes (SEC-1 et SEC-2)

Le véritable Secret ne doit pas être versionné.

Un modèle sans véritable mot de passe doit être fourni dans :

```text
k8s/11-secret.example.yaml
```


Créer le namespace et le Secret `db-credentials` avant le déploiement des manifestes :

```bash
kubectl apply -f k8s/00-namespace.yaml
kubectl create secret generic db-credentials \
  --namespace=taskboard \
  --from-literal=DB_PASSWORD='VotreMotDePasseSecurise'
```

Remplacer `VotreMotDePasseSecurise` par le mot de passe choisi pour l'environnement.

Le modèle de Secret ne doit pas écraser le véritable Secret lors du déploiement.

Le conteneur web doit posséder un securityContext comprenant au minimum :

```yaml
securityContext:
  runAsNonRoot: true
  runAsUser: 1000
  runAsGroup: 1000
  allowPrivilegeEscalation: false
```

### 10.4. Déploiement collectif

Après la création du namespace et du Secret (10.3), tout le projet se déploie en une seule commande :

```bash
kubectl apply -k k8s/
```

Le fichier `k8s/kustomization.yaml` liste les manifestes à appliquer. Le modèle `11-secret.example.yaml` n'y figure pas, donc il n'écrase jamais le vrai Secret.

Vérifier que tous les Pods sont Running et Ready :

```bash
kubectl get pods -n taskboard -w
```

### 10.5. Test T9 : Rolling Update et rollback

Sous réserve que le conteneur du Deployment soit nommé web comme prévu, la mise à jour est réalisée avec :

```bash
kubectl set image deployment/web \
  web=askwenda08/taskboard-web:1.1.0 \
  -n taskboard
```

Suivre la progression de la mise à jour :

```bash
kubectl rollout status deployment/web -n taskboard
```

Observer les Pods :

```bash
kubectl get pods -n taskboard -w
```

Revenir à la version précédente :

```bash
kubectl rollout undo deployment/web -n taskboard
```

Le résultat attendu est une mise à jour progressive sans interruption du service, sans perte des tâches et avec possibilité de retour arrière.


### 10.6. Accès à l'application

```bash
minikube service web -n taskboard
```

Sous Windows (driver docker), le port 30080 n'est pas joignable directement. Cette commande ouvre un tunnel vers `127.0.0.1:<port>` et lance le navigateur. Il faut laisser le terminal ouvert.

### 10.7. Bonus Ingress (K8S-8)

Activer l'addon avant le déploiement :

```bash
minikube addons enable ingress
```

Ajouter cette ligne au fichier `C:\Windows\System32\drivers\etc\hosts` (ouvert en administrateur) :

```text
127.0.0.1 taskboard.local
```

Dans un autre terminal, laisser tourner :

```bash
minikube tunnel
```

L'application est alors accessible sur http://taskboard.local.

Sans modifier le fichier hosts : `curl.exe -H "Host: taskboard.local" http://127.0.0.1`

### 10.8. Bonus HPA (K8S-9)

Activer l'addon avant le déploiement :

```bash
minikube addons enable metrics-server
```

Le HPA garde entre 2 et 5 Pods web, avec une cible de 50 % de CPU.

Générer de la charge :

```bash
kubectl run charge -n taskboard --rm -it --image=busybox:1.36 --restart=Never -- /bin/sh -c "while true; do wget -q -O- http://web/ > /dev/null; done"
```

Dans un autre terminal, suivre le HPA :

```bash
kubectl get hpa -n taskboard -w
```

Faire Ctrl+C pour arrêter la charge.



## 11. Scénarios de validation du projet

Les neuf scénarios imposés par le cahier des charges ont été réalisés et validés sur Minikube.

### 11.1. Commandes des tests

**T1 – Déploiement complet** (cluster vierge) :

```bash
kubectl apply -f k8s/00-namespace.yaml
kubectl create secret generic db-credentials -n taskboard --from-literal=DB_PASSWORD='VotreMotDePasseSecurise'
kubectl apply -k k8s/
kubectl get pods -n taskboard -w
```

**T2 – Accès externe** : `minikube service web -n taskboard` (voir 10.6).

**T3 – Écriture et lecture** : ajouter 3 tâches, puis recharger la page (Ctrl+R).

**T4 – Persistance** :

```bash
kubectl delete pod db-0 -n taskboard
kubectl get pods -n taskboard -w
```

Recharger la page : les tâches sont toujours là.

**T5 – Auto-réparation** :

```bash
kubectl get pods -n taskboard -l tier=web
kubectl delete pod <nom-d-un-pod-web> -n taskboard
kubectl get pods -n taskboard -w
```

**T6 – Readiness** :

```bash
kubectl scale statefulset db --replicas=0 -n taskboard
kubectl get pods -n taskboard -w
kubectl scale statefulset db --replicas=1 -n taskboard
```

Les Pods web passent à 0/1 sans redémarrer (RESTARTS reste à 0), puis reviennent à 1/1.

**T7 – Isolation** : `kubectl get svc -n taskboard` montre que `db` est en ClusterIP, sans NodePort.

**T8 – Secrets** (PowerShell) :

```bash
git grep -i password
git log --all -S "VotreMotDePasseSecurise"
docker history --no-trunc askwenda08/taskboard-web:1.0.0 | Select-String PASSWORD
```

**T9 – Rolling Update** : voir 10.5.

### 11.2. Nettoyage

```bash
kubectl delete namespace taskboard
minikube stop
```

Pour supprimer complètement le cluster : `minikube delete`.


## 12. Répartition du travail

| Membre | Responsabilités |
|---|---|
| Personne 1 | Application web, API REST, Dockerfile, Docker Compose, versionnement des images, bonus APP-6 et DOC-7 |
| Personne 2 | PostgreSQL, StatefulSet, PVC, ConfigMap, Secret, initialisation SQL, bonus DB-7 et SEC-3 |
| Personne 3 | Deployment web, Services, sondes, ressources, déploiement Kubernetes, tests T1 à T9, bonus K8S-8 et K8S-9 |
| Équipe | Intégration, documentation, rapport PDF et soutenance |

## 13. Documentation officielle

- Docker : https://docs.docker.com/
- Docker multi-stage builds : https://docs.docker.com/build/building/multi-stage/
- PostgreSQL Docker : https://hub.docker.com/_/postgres
- Node.js : https://nodejs.org/
- Express : https://expressjs.com/
- Kubernetes : https://kubernetes.io/docs/
- Minikube : https://minikube.sigs.k8s.io/docs/
- Trivy : https://trivy.dev/
