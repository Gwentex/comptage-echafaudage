# Comptage échafaudage

Outil de comptage de matériel d'échafaudage par photo, pour téléphone Android.

- Fonctionne hors ligne une fois ouvert une première fois (ajouter à l'écran d'accueil).
- Les photos restent sur le téléphone : aucun envoi vers un serveur.
- Détection par ressemblance à 1 à 3 exemples touchés à l'écran, correction à la main, enregistrement avec matériel, zone et date.
- Export : photo annotée avec le total, et CSV (séparateur `;`) pour Excel.

`detector.js` est la source du moteur de détection, déjà intégré dans `index.html`.

## Bibliothèque Plettac Metrix

- `src/metrix.js` : familles d'éléments Metrix (montant, moise, moise renforcée, diagonale, plancher, plinthe, vérin), forme vue en bout, références, longueurs et poids (source : Plettac Metrix User Guide).
- `src/seeds.json` : formes de départ extraites de vos photos (8 bouts de montants, 7 têtes de moise).
- Chaque comptage enregistré ajoute à la bibliothèque la forme des pièces touchées en exemple (16 max par élément, stockées sur le téléphone).
- Avec une bibliothèque, il suffit de toucher **une** pièce : la taille est trouvée automatiquement.

## Construire

`python3 build.py` assemble `index.html` à partir de `src/`. Pensez à changer la version du cache dans `sw.js` à chaque mise à jour.
