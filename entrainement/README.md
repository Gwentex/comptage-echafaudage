# Entraîner la détection

1. Dans l'appli, comptez et **corrigez complètement** 20 à 30 photos par élément (chaque pièce marquée, aucun faux repère), puis enregistrez.
2. Comptages enregistrés → « 🧠 Envoyer pour entraîner la détection » : un fichier `entrainement_….json` (photos d'origine + positions).
3. `python3 preparer.py dataset/ entrainement_*.json` puis `python3 entrainer.py dataset/data.yaml 80` (pip install ultralytics).
4. Le modèle `best.onnx` sera intégré à l'appli et tournera sur le téléphone, hors ligne.
