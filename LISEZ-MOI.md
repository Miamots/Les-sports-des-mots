# Sport des mots – mettre l'app en ligne

L'app vit à côté de Miamots, sur le même compte GitHub :
**https://miamots.github.io/sport/**

## Première mise en ligne (une seule fois)

1. Dans **GitHub Desktop** : *File › New repository…*
   - Name : `sport` (en minuscules : c'est ce qui donne l'adresse /sport/)
   - Local path : où tu veux sur ton ordinateur
   - Clique sur *Create repository*.
2. Copie **tout le contenu** de ce dossier (fichiers ET dossiers) dans le dossier du dépôt `sport`.
3. Dans GitHub Desktop : écris un résumé (ex. « Première version »), *Commit to main*, puis **Publish repository**.
   - **Décoche** « Keep this code private » (GitHub Pages gratuit demande un dépôt public, comme Miamots).
4. Sur github.com, ouvre le dépôt `sport` › **Settings › Pages** :
   - Source : *Deploy from a branch* · Branch : `main` · dossier `/ (root)` › *Save*.
5. Après 1 à 2 minutes, l'app est à **https://miamots.github.io/sport/**.

## Mises à jour (ensuite)

Copie le contenu du nouveau zip dans le dossier `sport` (remplacer les fichiers), puis *Commit* et *Push origin*, comme pour Miamots.

## Installer sur la tablette

Ouvre l'adresse dans Chrome (Android) ou Safari (iPad), puis *Ajouter à l'écran d'accueil*. L'app fonctionne ensuite sans Internet.

## Bon à savoir

- **Reprise de Miamots** : au tout premier lancement sur un appareil où Miamots est déjà utilisé, l'app propose (à l'adulte) de reprendre la progression de Miamots. Les données sont **copiées** : Miamots n'est jamais modifié. L'album, les autocollants et les photos de Miam ne suivent pas.
- **Les deux apps sont indépendantes** : progression, portrait et réglages séparés. Elles partagent seulement la mémoire du navigateur du site miamots.github.io.
- **La voix de Thierry** : le dossier `voix/` est vide pour l'instant. Quand les fichiers seront prêts, il suffira de remplacer ce dossier. Les phrases sans fichier (mots de la semaine, mots ajoutés) sont lues par Azure en direct si une clé est entrée dans le Coin des parents (ou celle de Super Maths sur le même site), sinon par la voix de l'appareil.
- **Statistiques GoatCounter** : coupées dans cette app (elles restent dans Miamots).

## Synchronisation (code de famille)

Sport des mots utilise le **même projet Firebase et le même code de famille que Super Maths**.
Dans le Coin des parents › *Synchronisation*, entre le code une fois par appareil (si Super Maths est déjà branché sur le même site, le code est repris tout seul).

- Les données sont rangées à côté de celles de Super Maths : `supermaths/{code}/donnees/sport` et `supermaths/{code}/donnees/sport-journal`.
- Si l'app affiche « Ce code n'a pas accès », c'est que les règles Firestore n'autorisent que les documents de Super Maths. Dans la console Firebase › Firestore › Règles, la règle doit couvrir tous les documents du dossier `donnees`, par exemple :
  `match /supermaths/{code}/donnees/{doc} { allow read, write: if request.auth != null; }`
- Au premier branchement d'un appareil, l'app garde le côté qui a le plus joué ; le journal des essais des deux côtés est toujours réuni.
- Restent sur chaque appareil : le mode essai, la voix, les enregistrements de sons, l'enfant choisi.

## Contenu

| Fichier / dossier | Rôle |
|---|---|
| `index.html` | La page de l'app |
| `app.js`, `donnees.js`, `reglages.js`, `style.css` | La mécanique, les données et les seuils de Miamots (inchangés côté pédagogie) |
| `sport.js`, `sport.css` | L'habillage sport : accueil, missions, récompenses, Coin des parents, mode essai |
| `voix.js`, `voixcore.js`, `voix/` | La voix enregistrée (Thierry) |
| `sync.js` | La synchronisation avec le code de famille (Firebase) |
| `reprise.js` | La reprise de la progression de Miamots (une seule fois) |
| `sw.js`, `manifest.webmanifest`, `icons/` | Fonctionnement hors ligne et installation |
| `img/`, `audio/`, `fonts/` | Images aquarelle, sons enregistrés, police Andika et police des titres |
| `xlsx.full.min.js`, `vendor/` | Export Excel du compte rendu, outils |
