// Bibliothèque Plettac Metrix (Altrad) : familles d'éléments, forme vue en bout, références catalogue.
// Source : Plettac Metrix User Guide (TRAD UK). Poids en kg, longueurs en m (entraxe pour moises et diagonales).
const METRIX = {
  montant: {
    nom: 'Montant', vue: 'Bout de tube rond Ø 48,3 mm (ép. 3,2 mm), rosaces tous les 50 cm',
    seuil: 0.62, // sensibilité par défaut, réglée sur vos photos
    refs: [
      ['285001', 4.00, 18.84], ['285005', 3.00, 14.37], ['285010', 2.50, 12.13], ['285015', 2.00, 9.90],
      ['285020', 1.50, 7.66], ['285025', 1.00, 5.43], ['285030', 0.50, 3.19],
    ],
  },
  moise: {
    nom: 'Moise', vue: 'Tête à clavette (forme en dôme, trou carré, clavette dessous), couleur selon la longueur',
    seuil: 0.6,
    refs: [
      ['285101', 3.00, 10.11], ['285103', 2.50, 8.53], ['285106', 2.00, 6.96], ['285109', 1.50, 5.38],
      ['285112', 1.00, 4.03], ['285115', 0.70, 3.09], ['285118', 0.50, 2.23], ['285121', 0.40, 2.03],
      ['285124', 0.30, 1.67], ['285127', 0.18, 1.24],
    ],
  },
  moiseRenf: {
    nom: 'Moise renforcée', vue: 'Tête à clavette, profil renforcé sous le tube',
    seuil: 0.6,
    refs: [['285130', 3.00, 18.99], ['285133', 2.50, 15.82], ['285136', 2.00, 12.65], ['285139', 1.50, 9.48]],
  },
  diagonale: {
    nom: 'Diagonale', vue: 'Tête à clavette pivotante',
    seuil: 0.6,
    refs: [
      ['285201', 3.00, 12.44], ['285205', 2.50, 11.23], ['285210', 2.00, 10.12], ['285215', 1.50, 9.16],
      ['285220', 1.00, 8.43], ['285225', 0.70, 8.12],
    ],
  },
  plancher: {
    nom: 'Plancher acier', vue: 'Profil en U vu en bout (largeur 300 ou 200 mm)',
    seuil: 0.6,
    refs: [['285301', 3.00, 22.71], ['285310', 0.70, 6.07], ['285312', 3.00, 18.20], ['285322', 0.70, 5.17]],
  },
  plinthe: {
    nom: 'Plinthe', vue: 'Plat de 150 mm vu en bout',
    seuil: 0.6,
    refs: [['285401', 3.00, 8.12], ['285440', 0.30, 1.09], ['285445', 3.00, 6.35], ['285470', 0.70, 1.69]],
  },
  verin: {
    nom: 'Vérin / embase', vue: 'Tige filetée et platine',
    seuil: 0.6,
    refs: [['285080', 0.61, 3.58], ['285075', 0.80, 4.29], ['285085', 0.40, 2.87], ['285070', 0.33, 2.09]],
  },
  autre: { nom: 'Autre', vue: 'Élément libre : montrez des exemples', seuil: 0.55, refs: [] },
};
