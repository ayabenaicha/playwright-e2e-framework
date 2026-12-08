# Playwright E2E Framework

Framework d'automatisation de tests end-to-end et API avec **Playwright** et **TypeScript** : Page Object Model, fixtures, tests pilotés par les données, rapports multiples et intégration continue avec GitHub Actions.

*End-to-end and API test automation framework built with Playwright and TypeScript. English summary below.*

![Rapport HTML Playwright](docs/report.png)

## Ce que montre ce projet

- **Page Object Model** : une classe par écran (`pages/`), des tests lisibles et faciles à maintenir
- **Fixtures personnalisées** (`fixtures/test.ts`) : pages injectées dans les tests et utilisateur déjà connecté (`loggedIn`)
- **Tests pilotés par les données** (`test-data/`) : scénarios de connexion invalides et commandes invalides générés à partir de tableaux
- **Tests UI et API** dans le même framework, avec des projets Playwright séparés
- **Mock réseau** : simulation d'une panne serveur avec `page.route`
- **Tags** : suite `@smoke` rejouée aussi en émulation mobile (Pixel 7)
- **Rapports** : HTML, JUnit (pour les outils CI) et JSON, traces, captures et vidéos en cas d'échec
- **CI GitHub Actions** : vérification de types, exécution à chaque push, régression planifiée en semaine, rapport publié en artefact

## Application testée

`demo-app/` contient **ShopLite**, une petite boutique en ligne (Express + JavaScript) créée pour ce projet : connexion, catalogue, panier, commande et API REST. Elle démarre automatiquement avec les tests grâce à l'option `webServer` de Playwright.

## Structure

```
├── demo-app/            application testée (front + API)
├── pages/               Page Objects : Login, Products, Cart, Checkout
├── fixtures/test.ts     fixtures personnalisées
├── test-data/           jeux de données de test
├── tests/
│   ├── ui/              parcours utilisateur (connexion, panier, commande)
│   └── api/             tests de contrat et de règles métier de l'API
├── playwright.config.ts projets, rapports, retries, traces
└── .github/workflows/   pipeline CI
```

## Lancer les tests

```bash
npm install
npx playwright install chromium
npm test             # toute la suite (24 tests)
npm run test:smoke   # parcours critiques, desktop et mobile
npm run test:api     # tests API uniquement
npm run report       # ouvre le rapport HTML
```

## Couverture

| Domaine | Scénarios |
| --- | --- |
| Connexion | succès, mot de passe incorrect, utilisateur inconnu, compte verrouillé, champs vides, redirection sans session, déconnexion |
| Panier | ajout, compteur, calcul du total, suppression |
| Commande | parcours complet, validation du code postal, erreur serveur simulée |
| API | schéma des produits, 404, authentification, calcul du total, paniers invalides |

## English summary

A Playwright + TypeScript framework covering UI and API tests for a small demo shop shipped in the repo. It uses the Page Object Model, custom fixtures, data-driven tests, network mocking, a smoke suite replayed on mobile emulation, HTML/JUnit/JSON reports, and a GitHub Actions pipeline with a scheduled weekday regression run.

## Licence

MIT
