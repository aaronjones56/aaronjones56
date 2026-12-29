# Festi'Coat – application mobile (iOS + Android) avec notifications push

Contenu repris du site https://www.festival-festicoat-bzh.com/ (édition 4-5 juin 2027, Le Faouët).

| Dossier | Rôle |
|---|---|
| `festicoat-app/` | Application Expo / React Native (TypeScript) : Accueil + compte à rebours, Programmation, Actus (push), Cashless, Infos/FAQ/billetterie |
| `festicoat-server/` | Petit serveur Node (sans dépendance) : enregistre les téléphones, envoie les push, historique des actus, page d'admin `/admin` |

## Comment marchent les notifications
1. À l'ouverture de l'onglet **Actus**, l'utilisateur active les notifications → le téléphone obtient un jeton Expo Push et l'envoie à `POST /api/devices`.
2. Depuis `https://TON-SERVEUR/admin` (mot de passe `ADMIN_PASSWORD`) tu écris un titre + message → le serveur l'envoie à tous les téléphones via le service Expo Push (qui relaie vers Apple APNs et Google FCM) et l'ajoute à l'historique de l'onglet Actus.
3. Les jetons invalides (appli désinstallée) sont supprimés automatiquement.

## Mise en route
### 1. Serveur
```bash
cd festicoat-server
ADMIN_PASSWORD='choisis-un-vrai-mot-de-passe' node server.js   # npm test pour les tests
```
Déploie-le sur un hébergeur Node avec disque persistant (Render, Railway, Fly.io, VPS…) en HTTPS. Garde `data/db.json` sur un volume persistant (c'est la liste des téléphones).

### 2. Application
```bash
cd festicoat-app
npm install
npm install -g eas-cli && eas login
eas init                         # crée le projet EAS → copie son projectId
```
Dans `app.json` → `extra` : remplace `apiUrl` (URL HTTPS du serveur) et `eas.projectId`.
Modifie aussi `ios.bundleIdentifier` / `android.package` (`com.festicoat.app`) si besoin : ils sont définitifs une fois publiés.

Test sur téléphone : `eas build --profile preview --platform all` (les push ne marchent pas dans Expo Go ni sur simulateur).

### 3. Notifications : identifiants Apple / Google
- **Android** : crée un projet Firebase, ajoute l'app Android (`com.festicoat.app`), télécharge `google-services.json` à la racine de `festicoat-app/`, ajoute `"googleServicesFile": "./google-services.json"` dans `android` de `app.json`, puis envoie la clé de compte de service FCM V1 à EAS (`eas credentials`).
- **iOS** : `eas build` crée tout seul la clé APNs si tu es connecté à ton compte Apple Developer.

### 4. Publication
- Comptes requis : **Apple Developer Program (99 $/an)** et **Google Play Console (25 $ une fois)**.
- `eas build --profile production --platform all` puis `eas submit --platform ios` / `--platform android`.
- Fiches des stores à préparer : icône 1024×1024, captures d'écran, description, **URL de politique de confidentialité** (obligatoire : l'appli collecte un jeton de notification, aucune autre donnée), réponses « Data safety » (Google) et « App Privacy » (Apple).
- Apple refuse les applis qui ne sont que le site dans une coquille : l'onglet Actus/push, le compte à rebours et le contenu natif répondent à ce critère ; à enrichir (plan du site, programme horaire) avant la soumission.

## À faire / personnaliser
- Les icônes et l'écran de démarrage dans `festicoat-app/assets/` sont ceux **par défaut d'Expo** : remplace-les par le logo officiel (`icon.png` 1024×1024, `splash-icon.png`, icônes adaptatives Android).
- Les couleurs (rouge/bleu/jaune « féria ») sont une proposition, à ajuster dans `src/theme.ts` selon la charte officielle.
- Les horaires des concerts, le plan et les partenaires ne sont pas encore publiés sur le site : à ajouter dans `src/data.ts` quand ils le seront.
