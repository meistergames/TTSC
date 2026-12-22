// "What's new" slides on the home screen. Every new feature gets one entry here (newest first).
// who(u, S): who the news is for (null = everyone in the club). A slide shows for 21 days, until the person taps it.
// Texts in all four languages; keep the title short (one line on a phone).
export const NEWS = [
  { id: 'ilk-adimlar', date: '2026-12-22', icon: '🚀', c: '#C8102E', link: '#/',
    title: { tr: 'İlk adımlar ve öneri kutusu', de: 'Erste Schritte und Ideenbox', en: 'First steps and idea box', fr: 'Premiers pas et boîte à idées' },
    sub: { tr: 'Ana sayfada ilk adımların ve yeni bir rozet. Menüden öneri veya hata gönderebilirsin. Oyunlar → Lig’de Düello kulüp sıralaması.', de: 'Erste Schritte auf der Startseite mit neuem Abzeichen. Ideen und Fehler schickst du über das Menü. Unter Spiele → Liga: das Düello-Vereinsranking.', en: 'First steps on home with a new badge. Send ideas and bugs from the menu. Games → League: the Düello club ranking.', fr: 'Premiers pas sur l’accueil avec un nouveau badge. Idées et bugs depuis le menu. Jeux → Ligue : le classement Düello du club.' } },
  { id: 'iq-yeni', date: '2026-12-22', icon: '🧠', c: '#0E6E86', link: '#/games',
    title: { tr: 'Zekâ oyunları yenilendi', de: 'Fußballintelligenz neu', en: 'Football-IQ games renewed', fr: 'Jeux d’intelligence renouvelés' },
    sub: { tr: 'Yeni görünüm, sesler ve XP: her oyun seviyeni yükseltir. Oyunlar ekranı da artık üç sekmede.', de: 'Neuer Look, Sounds und XP: jedes Spiel bringt dein Level voran. Der Spiele-Bildschirm hat jetzt drei Tabs.', en: 'New look, sounds and XP: every game raises your level. The games screen now has three tabs.', fr: 'Nouveau look, sons et XP : chaque partie fait monter ton niveau. L’écran des jeux a maintenant trois onglets.' } },
  { id: 'duello-kariyer', date: '2026-12-21', icon: '🏆', c: '#B8861B', link: '#/games',
    title: { tr: 'Düello: Kariyer ve dolap', de: 'Düello: Karriere und Spind', en: 'Düello: Career and locker', fr: 'Düello : carrière et vestiaire' },
    sub: { tr: 'Kreisklasse’den Bundesliga’ya yüksel, seviye atla, yeni ayakkabılar aç. Piyasa değerin ne kadar?', de: 'Von der Kreisklasse in die Bundesliga, Level aufsteigen, neue Schuhe freischalten. Wie hoch ist dein Marktwert?', en: 'Climb from the Kreisklasse to the Bundesliga, level up, unlock new boots. What’s your market value?', fr: 'De la Kreisklasse à la Bundesliga, monte de niveau, débloque des chaussures. Quelle est ta valeur ?' } },
  { id: 'duello-kaos', date: '2026-12-21', icon: '🌪️', c: '#6B2BD9', link: '#/games',
    title: { tr: 'Düello: Kaos modu', de: 'Düello: Chaos-Modus', en: 'Düello: Chaos mode', fr: 'Düello : mode Chaos' },
    sub: { tr: 'Tribün sahaya bomba, buz topu, motor yağı atıyor! Konfeti, düdük ve yuhalama da var.', de: 'Die Tribüne wirft Bomben, Eisbälle und Motoröl! Dazu Konfetti, Tröte und Buhrufe.', en: 'The stands throw bombs, ice balls and engine oil! Plus confetti, horns and boos.', fr: 'Les tribunes lancent bombes, boules de glace et huile ! Plus confettis, trompettes et huées.' } },
  { id: 'duello', date: '2026-12-21', icon: '⚽', c: '#1F6FEB', link: '#/games',
    title: { tr: 'Yeni oyun: DÜELLO', de: 'Neues Spiel: DÜELLO', en: 'New game: DÜELLO', fr: 'Nouveau jeu : DÜELLO' },
    sub: { tr: 'Kafa kafaya 1’e 1 maç. Bilgisayarı yenebilir misin?', de: 'Kopf an Kopf, 1 gegen 1. Schlägst du den Computer?', en: 'Head to head, 1 on 1. Can you beat the computer?', fr: 'Tête contre tête, 1 contre 1. Battras-tu l’ordinateur ?' } },
  { id: 'quiz', date: '2026-12-21', icon: '🧠', c: '#7E0718', link: '#/games',
    title: { tr: 'Kulüp quizi', de: 'Vereinsquiz', en: 'Club quiz', fr: 'Quiz du club' },
    sub: { tr: 'Biri TV’de açar, herkes telefondan katılır. Kampta ve partide oynayın!', de: 'Einer startet am Fernseher, alle spielen am Handy mit. Fürs Trainingslager und die Feier!', en: 'One starts it on the TV, everyone joins on their phone. Perfect for camps and parties!', fr: 'Un le lance sur la télé, tous jouent sur leur téléphone. Idéal en stage et en soirée !' } },
  { id: 'album', date: '2026-12-21', icon: '📸', c: '#B8861B', link: '#/album',
    title: { tr: 'Kulüp albümü', de: 'Vereinsalbum', en: 'Club album', fr: 'Album du club' },
    sub: { tr: 'Kulübün kalıcı fotoğrafları artık uygulamada.', de: 'Die bleibenden Fotos des Vereins jetzt in der App.', en: 'The club’s photos, kept for good, now in the app.', fr: 'Les photos du club, gardées pour toujours, dans l’appli.' } },
  { id: 'deck', date: '2026-12-21', icon: '🎬', c: '#C8102E', link: '#/deck', who: (u, S) => S.canClub(u),
    title: { tr: 'Sunum hazırla', de: 'Präsentation erstellen', en: 'Make a presentation', fr: 'Créer une présentation' },
    sub: { tr: 'Tarih aralığını seç, slaytlar kendiliğinden hazırlanır. PowerPoint olarak da indir.', de: 'Zeitraum wählen, die Folien entstehen von selbst. Auch als PowerPoint.', en: 'Pick a date range and the slides build themselves. PowerPoint too.', fr: 'Choisis une période, les diapos se font seules. Aussi en PowerPoint.' } },
];
