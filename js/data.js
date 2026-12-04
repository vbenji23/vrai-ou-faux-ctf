// Données du CTF « Vrai ou Faux ». Les drapeaux sont vérifiés par empreinte SHA-256 :
// aucune réponse n'est stockée en clair dans ce dépôt.
window.VOF_DOSSIERS = [
  {
    id: "d1",
    numero: "Dossier n°1",
    titre: "L'incendie du port",
    chapo: "Une photo d'un incendie gigantesque au port de Vallorbe tourne depuis cette nuit. Signée « Le Corbeau », elle a été partagée 48 000 fois. Problème : les pompiers n'ont reçu aucun appel.",
    piece: { fichier: "pieces/incendie.jpg", nom: "incendie.jpg", type: "Photo JPEG" },
    apercu: "pieces/incendie.jpg",
    epreuves: [
      { id: "e1", titre: "Ce que l'appareil a noté", points: 50,
        enonce: "Un fichier photo transporte souvent bien plus que des pixels. Lis ce que le fichier dit de lui-même.",
        indice: "Les métadonnées EXIF se lisent avec exiftool ou n'importe quel visualiseur EXIF en ligne. Regarde la description de l'image.",
        hash: "7b3f317ebff4becdb642d1ed8d0e2e82379ce151fcef1979615166dcc9568531" },
      { id: "e2", titre: "Le vrai lieu", points: 100,
        enonce: "La légende parle de Vallorbe. L'appareil, lui, savait où il se trouvait. Dans quelle ville la photo a-t-elle vraiment été prise ? Format : VOF{ville} — nom de la ville en français, en minuscules, sans accent.",
        indice: "Cherche les balises GPS, convertis les degrés-minutes-secondes en coordonnées décimales et place-les sur une carte.",
        hash: "63c3ca35f5efeb190f3746d9ad83c7acd5f970665385a65f6da73fcd41366c56" },
      { id: "e3", titre: "Cette nuit, vraiment ?", points: 50,
        enonce: "Le Corbeau affirme que la photo date de cette nuit. En quelle année le cliché a-t-il réellement été pris ? Format : VOF{année}.",
        indice: "Il existe plusieurs dates dans les EXIF : celle de la dernière modification n'est pas celle de la prise de vue.",
        hash: "69036c1785a64795327a4883d96af9ab1bc1db0dd3d0ba79afdaebde379e9461" },
      { id: "e4", titre: "La mémoire de la miniature", points: 150,
        enonce: "Le faussaire a retouché la photo dans un logiciel, mais il a oublié un petit détail que le logiciel n'a pas mis à jour.",
        indice: "Les EXIF peuvent contenir une miniature (thumbnail) intégrée. exiftool sait l'extraire avec l'option -b.",
        hash: "274b10f8bba86591dc51c0d997b9f30fcccd3e358b4674fcd50021b668faf622" }
    ]
  },
  {
    id: "d2",
    numero: "Dossier n°2",
    titre: "La poignée de main",
    chapo: "Deux images accusent la mairie de complicité avec Ardent Chimie : une poignée de main secrète entre le maire et le PDG, et une photo de manifestation devant l'usine. Toutes deux trop belles pour être vraies ?",
    piece: { fichier: "pieces/poignee.jpg", nom: "poignee.jpg", type: "Photo JPEG" },
    piece2: { fichier: "pieces/manifestation.png", nom: "manifestation.png", type: "Image PNG" },
    apercu: "pieces/poignee.jpg",
    epreuves: [
      { id: "e5", titre: "Un invité de trop", points: 200,
        enonce: "L'un des deux hommes n'a jamais été dans cette pièce. Prouve le collage : la zone ajoutée n'a pas le même historique de compression que le reste de l'image.",
        indice: "L'analyse du niveau d'erreur (ELA) recompresse l'image et amplifie les différences. Essaie le Labo de la rédaction, ou Forensically / FotoForensics.",
        hash: "90483c6bb9babe7b31d37d3ad7c7fc89e452d0f26fc45caf39ab79f5df138382" },
      { id: "e6", titre: "Photographe : personne", points: 100,
        enonce: "La photo de manifestation n'a jamais été prise par un appareil. Les générateurs d'images laissent souvent une signature dans le fichier.",
        indice: "Les PNG stockent du texte dans des blocs tEXt. Regarde les paramètres de génération et le commentaire.",
        hash: "b4218a17d5e42058931177b802476d263cf1c8ab0094d5ffec6ffbefef7ccae8" }
    ]
  },
  {
    id: "d3",
    numero: "Dossier n°3",
    titre: "Le maire avoue",
    chapo: "Un enregistrement téléphonique où le maire reconnaîtrait avoir « couvert » Ardent Chimie circule sur les messageries. Le maire dément formellement. À l'oreille, rien n'est clair. Et si on écoutait avec les yeux ?",
    piece: { fichier: "pieces/aveu.wav", nom: "aveu.wav", type: "Audio WAV" },
    apercu: null,
    epreuves: [
      { id: "e7", titre: "Écouter avec les yeux", points: 150,
        enonce: "Quelque chose est caché dans des fréquences que l'oreille remarque à peine.",
        indice: "Affiche le spectrogramme : Labo de la rédaction, Audacity (vue spectrogramme) ou Sonic Visualiser. Regarde les hautes fréquences.",
        hash: "d0d00d801e710d91a518b45caab95438e2f51a992164d690742994c134192cc7" },
      { id: "e8", titre: "La voix de qui ?", points: 100,
        enonce: "Un fichier WAV, ce n'est pas que du son. Quel logiciel a vraiment « prononcé » ces mots ?",
        indice: "Les WAV peuvent contenir un bloc LIST/INFO avec des métadonnées (logiciel, artiste, commentaire). exiftool, ffprobe ou un éditeur hexadécimal suffisent.",
        hash: "739c55646f02a69197bb935617798c98c2017c0ac0ecd451a5f847bff0e6e3b7" }
    ]
  },
  {
    id: "d4",
    numero: "Dossier n°4",
    titre: "Le communiqué officiel",
    chapo: "Le coup de grâce : un communiqué de la Préfecture qui confirme la pollution et accuse le maire. Le document a l'air officiel, logo compris. La source a été caviardée « pour protéger un lanceur d'alerte ».",
    piece: { fichier: "pieces/communique.pdf", nom: "communique.pdf", type: "Document PDF" },
    apercu: null,
    epreuves: [
      { id: "e9", titre: "Caviardage de façade", points: 100,
        enonce: "Un rectangle noir dessiné par-dessus un texte cache-t-il vraiment le texte ?",
        indice: "Essaie de sélectionner et copier le texte sous le bandeau, ou utilise pdftotext.",
        hash: "b42b5945b7696e4397fe90cd96ea859b6060633a42ae927367d28255a7b2fde7" },
      { id: "e10", titre: "Le PDF se souvient", points: 200,
        enonce: "Ce PDF a été modifié après sa création, sans être réécrit entièrement. Sa première version raconte une tout autre histoire.",
        indice: "Les mises à jour incrémentales ajoutent des objets à la fin du fichier. Compte les marqueurs %%EOF et coupe le fichier après le premier.",
        hash: "9a28a964570665b1d1c2ae221c3a0c620496db40673554b7ef7e5204e0eae35a" }
    ]
  },
  {
    id: "d5",
    numero: "Verdict",
    titre: "Qui est le Corbeau ?",
    chapo: "Quatre fausses preuves, une seule campagne. Les traces laissées dans les fichiers pointent toutes vers la même personne. Il est temps de publier le nom.",
    piece: null,
    apercu: null,
    epreuves: [
      { id: "e11", titre: "Le nom du faussaire", points: 250,
        enonce: "Croise les auteurs, artistes et commentaires trouvés dans les quatre dossiers. Un seul fichier donne le nom complet. Format : VOF{prenom_nom}, en minuscules, sans accent.",
        indice: "Initiales dans les photos, nom abrégé dans l'audio… la version brouillon du communiqué est plus bavarde.",
        hash: "4d2dd218c0c568abc322b2dc1617c4333711f9c998aa22f090fb512a68e2d2aa" }
    ]
  }
];
