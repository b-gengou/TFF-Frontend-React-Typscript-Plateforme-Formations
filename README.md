# FormaPro — Frontend React

Interface utilisateur de la plateforme de formation en ligne **FormaPro**, développée avec React 19, TypeScript et Vite.

---

## Aperçu

FormaPro est une plateforme e-learning permettant aux apprenants de suivre des formations structurées en modules, de passer des QCM et d'obtenir des attestations de réussite. Les formateurs et administrateurs disposent d'outils de gestion complets.

---

## Stack technique

| Technologie | Version | Rôle |
|---|---|---|
| React | 19.x | Framework UI |
| TypeScript | 5.9.x | Typage statique |
| Vite | 8.x | Bundler & dev server |
| React Router DOM | 7.x | Routing SPA |
| Axios | 1.x | Client HTTP |

---

## Prérequis

- **Node.js** ≥ 18
- **npm** ≥ 9
- Le backend **PlateformeFormation.API** doit être démarré ([voir README du backend](../PlateformeFormation/README.md))

---

## Installation

```bash
# Cloner le dépôt
git clone https://github.com/votre-utilisateur/TFF-Frontend-React.git
cd TFF-Frontend-React

# Installer les dépendances
npm install
```

---

## Configuration

Créer un fichier `.env` à la racine du projet :

```env
# URL de l'API C# backend
VITE_CONTACT_API_URL=https://localhost:7277/api/contact
```

> Le port `7277` correspond au profil HTTPS du backend. Vérifier dans `PlateformeFormation.API/Properties/launchSettings.json`.

---

## Lancer le projet

```bash
# Mode développement (hot reload)
npm run dev
```

L'application est accessible sur **http://localhost:5173**

```bash
# Build de production
npm run build

# Prévisualiser le build
npm run preview

# Lint
npm run lint
```

---

## Structure du projet

```
src/
├── api/
│   ├── client.ts          # Instance Axios + intercepteurs JWT
│   └── services.ts        # Tous les appels API (authService, formationService, qcmService...)
├── components/
│   ├── common/            # Composants réutilisables (Button, Alert, Badge, Spinner, Modal...)
│   ├── formations/        # FormationCard, FormationFiltersPanel
│   └── layout/            # Header (responsive), Footer, Layout, ProtectedRoute
├── context/
│   └── AuthContext.tsx    # Contexte d'authentification JWT global
├── pages/
│   ├── admin/             # AdminDashboardPage, AdminUtilisateursPage, AdminRolesPage
│   ├── auth/              # LoginPage, RegisterPage
│   ├── contact/           # ContactPage (formulaire sécurisé via API backend)
│   ├── formateur/         # FormateurDashboardPage
│   ├── formations/        # CataloguePage, FormationDetailPage, GestionModulesPage...
│   ├── profile/           # ProfilPage
│   ├── qcm/               # QcmPage (apprenant), GestionQcmPage (formateur/admin)
│   └── HomePage.tsx
├── types/
│   └── index.ts           # Tous les types TypeScript
└── utils/
    └── index.ts           # Fonctions utilitaires (formatDuree, formatDate...)
```

---

## Fonctionnalités

### Apprenant
- Catalogue des formations (filtres par niveau, langue, mot-clé)
- Inscription aux formations
- Suivi de progression par module
- QCM par module avec historique des tentatives
- Téléchargement des attestations de réussite
- Accès aux supports de cours (vidéo, PDF, lien web)

### Formateur
- Création et gestion des formations
- Gestion des modules (titre, description, durée, supports)
- Création des QCM (questions + réponses avec bonne réponse visible)
- Tableau de bord avec statistiques

### Administrateur
- Gestion des utilisateurs (création, modification, suppression)
- Gestion des rôles
- Tableau de bord global
- Accès complet à toutes les formations

---

## Authentification

L'authentification est basée sur **JWT**. Le token est stocké en mémoire via le `AuthContext` et envoyé automatiquement dans le header `Authorization: Bearer {token}` à chaque requête via l'intercepteur Axios.

Les routes sont protégées par le composant `ProtectedRoute` qui vérifie le rôle de l'utilisateur :

```tsx
// Exemple dans App.tsx
<Route element={<ProtectedRoute roles={[ROLE_ADMIN]} />}>
  <Route path="/admin" element={<AdminDashboardPage />} />
</Route>
```

---

## Responsive design

L'interface est entièrement responsive :

- **Mobile** (< 768px) : menu hamburger avec drawer latéral
- **Tablette** (768–1024px) : navigation compacte
- **Desktop** (> 1024px) : navigation complète

Le CSS responsive est centralisé dans `Header.tsx` via un bloc `<style>` global.

---

## Color‑blind‑friendly design
- ** WCAG 2.1 : menus en bleu, fond des pages en blanc, erreurs en orange 


## Formulaire de contact

Le formulaire `/contact` envoie les données via `POST /api/contact` au backend C#. L'adresse destinataire (`fake@gmail.com`) n'est **jamais exposée** côté frontend — elle est stockée dans les variables d'environnement du serveur.

---

## Accessibilité

- Palette de couleurs accessible aux daltoniens (pas de rouge/vert seuls)
- Focus visible sur tous les éléments interactifs
- Attributs `aria-*` sur les composants de formulaire
- Images avec attribut `alt`

---

## Comptes de test

| Rôle | Email | Mot de passe |
|---|---|---|
| Admin | admin@formapro.be | `fake formapro2026` |
| Formateur | sophie.martin@formapro.be | `fake formapro2026` |
| Apprenant | lucas.petit@student.formapro.be | `fake formapro2026` |

> Ces comptes sont créés par le script `CreateDatabase.sql` du backend.

---

## Licence

Projet éducatif — tous droits réservés.
