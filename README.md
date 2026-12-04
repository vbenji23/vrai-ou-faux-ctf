JOUER EN LIGNE  https://vbenji23.github.io/vrai-ou-faux-ctf/

# 📰 Vrai ou Faux — CTF de forensic multimédia

> *« On ne publie rien tant qu'on ne sait pas d'où ça vient. »*

Une campagne de fausses preuves secoue la ville (fictive) de Vallorbe : une photo d'incendie, une poignée de main compromettante, l'enregistrement d'un maire qui « avoue » et un communiqué officiel de la Préfecture. Tu rejoins la cellule de vérification du quotidien **L'Écho de Vallorbe**. Ta mission : prouver ce qui est faux, et trouver qui a fabriqué ces faux.

## 🎯 Contenu

| Dossier | Pièce | Thèmes |
|---|---|---|
| 1. L'incendie du port | `incendie.jpg` | Métadonnées EXIF, géolocalisation, dates, miniature intégrée |
| 2. La poignée de main | `poignee.jpg`, `manifestation.png` | Analyse du niveau d'erreur (ELA), images générées par IA |
| 3. Le maire avoue | `aveu.wav` | Spectrogramme, métadonnées audio, voix clonée |
| 4. Le communiqué officiel | `communique.pdf` | Caviardage raté, mises à jour incrémentales de PDF |
| Verdict | — | Croisement des indices pour identifier le faussaire |

**11 drapeaux, 1 450 points.** Format : `VOF{...}`

## 🚀 Jouer

- **En ligne** : activer GitHub Pages sur la branche `main` (Settings → Pages), puis ouvrir `https://vbenji23.github.io/vrai-ou-faux-ctf/`
- **En local** :
  ```bash
  git clone https://github.com/vbenji23/vrai-ou-faux-ctf.git
  cd vrai-ou-faux-ctf
  python3 -m http.server 8000
  # puis ouvrir http://localhost:8000
  ```

Tout tourne dans le navigateur, sans serveur ni compte. La progression est enregistrée localement.

## 🧰 Le Labo de la rédaction

Le site intègre deux outils écrits en JavaScript pur :
- un **analyseur ELA** (recompression JPEG + amplification des écarts) ;
- un **spectrogramme** (FFT maison sur le signal décodé par la Web Audio API).

Outils externes conseillés : `exiftool`, Forensically, Audacity ou Sonic Visualiser, `pdftotext`, `qpdf`, un éditeur hexadécimal, CyberChef.

## 🔒 Validation des drapeaux

Les réponses ne sont pas stockées en clair : chaque drapeau est comparé à son empreinte **SHA-256** (Web Crypto API, avec une implémentation de secours en JavaScript). Lire le code source ne donne donc pas les réponses.

## 🗂️ Structure

```
index.html        page unique (Une, Dossiers, Labo, Tableau de bord)
css/style.css     mise en page « quotidien papier »
js/data.js        dossiers, épreuves, indices, empreintes des drapeaux
js/app.js         navigation, validation, progression
js/labo.js        outils ELA et spectrogramme
pieces/           pièces à conviction à analyser
```

## ⚠️ Avertissement

Personnes, entreprises, ville et documents sont **entièrement fictifs**. Ce projet est un exercice pédagogique de vérification et de forensic numérique.

Pas de write-up ni de solution dans ce dépôt : à toi de jouer.

---
Projet réalisé par [vbenji23](https://github.com/vbenji23) — étudiant en cybersécurité à Guardia Cyber School.
