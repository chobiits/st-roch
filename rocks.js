/* ===== Roch n'Roll — catalogue des cailloux (partagé par bonus.html et qr.html) =====
   Chaque caillou = un QR code à cacher / afficher dans un lieu du quartier.
   Le QR contient l'adresse  bonus.html?caillou=<id>  → l'appareil photo du téléphone ET le scanner du site le reconnaissent.
   Pour ajouter un caillou : ajoute une ligne ici (img = fichier dans assets/), puis réimprime qr.html. */
window.RNR = {
  /* true = simples images « placeholder » grises (en attendant les vraies illustrations).
     false = utilise les images de assets/ indiquées dans `img` pour chaque caillou. */
  PLACEHOLDER: false,
  ROCKS: [
    { id: 'qr-rue', name: 'Festival des ruelles', place: 'Une rue piétonne', img: '1.jpeg', pts: 10, pos: '50% 60%',
      blurb: 'Un premier code à repérer en explorant les rues.' },
    { id: 'qr-affiches', name: 'Affiche-moi ça', place: 'Un mur d’affiches', img: '2.jpeg', pts: 15, pos: '50% 50%',
      blurb: 'Plusieurs codes se cachent parmi les affiches.' },
    { id: 'qr-trottoir', name: 'Pas-à-Pas en fête', place: 'Un trottoir', img: '3.jpeg', pts: 20, pos: '50% 55%',
      blurb: 'Un code inattendu à découvrir en levant les yeux… ou en les baissant.' },
    { id: 'qr-poteau', name: 'Poteau Studio', place: 'Un poteau de rue', img: '4.jpeg', pts: 25, pos: '50% 50%',
      blurb: 'Un code bien visible dans le décor urbain.' },
    { id: 'qr-jaune', name: 'Jaune de lune', place: 'Un marquage au sol', img: '5.jpeg', pts: 30, pos: '50% 55%',
      blurb: 'Un dernier code coloré, comme une chasse au trésor.' },
    { id: 'clocher',  name: 'Les Cloches du matin', place: 'Église Saint-Roch',         img: 'eglise.png',      pts: 10, pos: '50% 30%', ibg: '#77B2B9',
      blurb: 'Le grand clocher qui sert de repère à tout le quartier.' },
    { id: 'marche',   name: 'Marché Minuit',     place: '130 boul. Charest Est',        img: 'photo2.jpeg',     pts: 10, pos: '50% 40%',
      blurb: 'Céramique, bijoux, sérigraphies : les créateurs locaux sont là.' },
    { id: 'scene',    name: 'Les Nuits Saint-François', place: '151-A rue Saint-François Est', img: 'photo1.jpeg', pts: 10, pos: '50% 55%',
      blurb: 'Ici, ça joue fort et ça finit tard. Bouchons d\'oreilles recommandés.' },
    { id: 'friperie', name: 'Encore Vintage',    place: '247 rue Saint-Vallier Est',    img: 'photo3.jpeg',     pts: 10, pos: '50% 55%',
      blurb: 'Un manteau, une chemise, une histoire : la friperie garde le meilleur au fond.' },
    { id: 'ruelle',   name: 'Ruelle en fête',    place: 'Une ruelle de Saint-Roch',     img: 'ville1.png',      pts: 25, pos: '50% 50%', ibg: '#ECC45A',
      blurb: 'Les raccourcis, c\'est pour ceux qui connaissent le quartier.' },
    { id: 'toits',    name: 'Horizon Saint-Roch', place: 'Vue sur les toits du quartier', img: 'ville.png',     pts: 25, pos: '50% 60%', ibg: '#F2965F',
      blurb: 'Pour voir Saint-Roch d\'en haut, il faut lever les yeux.' },
    { id: 'logo',     name: 'Roch & Roule',      place: 'Caché près du logo Roch n\'Roll', img: 'logo.png',      pts: 25, pos: '50% 50%',
      blurb: 'Le tout premier caillou. Il a roulé jusqu\'à toi.' },
    { id: 'etoile-jaune',  name: 'Aube en lumière', place: 'Introuvable avant 9 h',     img: 'etoile-jaune.png',  pts: 50, fit: '66%', ibg: '#1a1a1a',
      blurb: 'On dit qu\'elle brille plus fort aux premières heures du marché.' },
    { id: 'etoile-bleu',   name: 'Bleu Terrasse', place: 'Cachée près d\'une terrasse', img: 'etoile-bleu.png',   pts: 50, fit: '66%', ibg: '#1a1a1a',
      blurb: 'Elle n\'apparaît qu\'une fois les lumières allumées.' },
    { id: 'etoile-orange', name: 'Expo Orangeade', place: 'Quelque part dans une expo', img: 'etoile-orange.png', pts: 50, fit: '66%', ibg: '#1a1a1a',
      blurb: 'Elle file vite : si tu la vois, scanne-la!' }
  ],
  /* Récompenses échangeables contre des points.
     ⚠ Partenaires fictifs pour la démo — remplace-les par les vrais commerces de Saint-Roch. */
  REWARDS: [
    { id: 'cafe',   partner: 'Café Le Temps',     title: 'Un café offert',                  desc: 'Filtre ou allongé, au comptoir.',          cost: 30,  kind: 'Café' },
    { id: 'zine',   partner: 'Librairie Zine',    title: '10 % sur un zine',                desc: 'Valide sur un seul zine ou une BD.',       cost: 50,  kind: 'Boutique' },
    { id: 'stella', partner: 'Stella Vintage',    title: '10 $ de rabais dès 40 $',         desc: 'Sur tout achat en boutique.',              cost: 80,  kind: 'Boutique' },
    { id: 'bistro', partner: 'Bistro du Pont',    title: '15 % sur l\'addition',            desc: 'Le midi et le soir, sauf les boissons alcoolisées.', cost: 100, kind: 'Restaurant' },
    { id: 'expo2',  partner: 'Galerie Vitrine',   title: 'Entrée 2 pour 1',                 desc: 'Pour une exposition payante.',             cost: 120, kind: 'Expo payante' },
    { id: 'expo',   partner: 'Expo à Saint-Roch', title: 'Entrée gratuite à une expo',      desc: 'Une expo payante au choix, une personne.', cost: 200, kind: 'Expo payante' }
  ]
};
