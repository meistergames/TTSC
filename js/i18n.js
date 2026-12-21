// UI texts in four languages (tr, de, en, fr). Feedback tags and absence reasons are keys, so every
// reader sees them in their own language: a coach writing in Turkish is read in German.
export const LANGS = { tr: 'Türkçe', de: 'Deutsch', en: 'English', fr: 'Français' };

export const T = {
  tr: {
    appName: 'TTSC Takım', tagline: 'Kulübün kaydı, oyuncunun gelişimi',
    tab_home: 'Ana sayfa', tab_cal: 'Takvim', tab_team: 'Kadro', tab_stats: 'İstatistik', tab_me: 'Ben',
    games_usage: 'Kim ne oynadı', plays_n: '{n} kez · {p} kişi', last_played: 'son', no_plays: 'Henüz kimse oynamadı.', my_games: 'Eklediğim oyunlar', my_games_hint: 'Yeni bir şey geliştirince linkini buraya ekle. "Sadece ben" seçersen önce sadece sen görürsün; hazır olunca "Herkese aç".', aud_admin: 'Sadece ben (test)', aud_all: 'Herkes', publish_game: 'Herkese aç', hide_game: 'Gizle', add_game: 'Oyun ekle', usage_results_hint: 'Skorlar ve isabet, oyuncunun sayfasındaki futbol zekası kartında.', game_name: 'Adı', game_link: 'Link', game_desc: 'Kısa açıklama', game_audience: 'Kim görsün', game_invalid: 'Ad ve https:// ile başlayan bir link gerekli', game_added: 'Oyun eklendi', test_badge: 'Test', motm: 'Maçın oyuncusu', raters_n: '{n} kişi puanladı', rate_players: 'Oyuncuları puanla', rate_edit: 'Puanlarımı değiştir', rate_info: '{n} kişi puanladı · oylama {until} kapanıyor', my_rating: 'Senin ortalaman:', ratings_table: 'Puan tablosu', only_coach_admin: 'sadece antrenör ve admin görür', rate_hint: 'Oynayan herkese 1–10 arası puan ver (kendin dahil). Puanların gizli kalır; en yüksek ortalama maçın oyuncusu olur, eşitlikte gol, asist, süre ve kartlar belirler.', rate_none: 'En az bir oyuncuya puan ver', rate_saved: 'Puanların kaydedildi', rate_closed: 'Oylama şu an açık değil', motm_season: 'Maçın oyuncusu · sezon', mod_tasks: 'Görevler', task_new: 'Yeni görev', task_all: 'Tüm oyuncular', task_some: '{n} oyuncu', task_pick: 'Seçtiğim oyuncular', task_target: 'Hedef', task_due: 'Son gün', task_none: 'Şu an görevin yok.', task_none_staff: 'Henüz görev yok. Oyunculara her zaman görev verebilirsin: koşu, video, ev çalışması…', task_done: 'Tamam', task_late: 'Süresi geçti', task_enter: 'Yaptığımı gir', task_change: 'Değiştir', task_mark: 'Yaptım', task_undo: 'Geri al', task_done_list: 'Tamamlananlar', task_open: 'açık', task_delete: 'Görevi sil', task_sure: 'Emin misin? Tekrar dokun', task_title: 'Görev', task_title_ph: 'Örn. 15 km koşu', task_body: 'Açıklama', task_target_f: 'Hedef (isteğe bağlı)', task_unit: 'Birim', task_due_f: 'Son gün (isteğe bağlı)', task_for: 'Kimin için', task_need_title: 'Görevin adını yaz', task_need_player: 'En az bir oyuncu seç', task_sent: 'Görev gönderildi', task_amount: 'Ne kadar yaptın? (hedef {target} {unit})', task_note: 'Not (isteğe bağlı)', task_need_amount: 'Bir sayı gir', task_saved: 'Kaydedildi', iq_league: 'Futbol zekası ligi · bu hafta', iq_games_n: '{n}/4 oyun', iq_league_empty: 'Bu hafta henüz kimse oynamadı. İlk sen ol!', iq_league_hint: 'Her oyunda haftanın en iyi sonucun sayılır: isabet × seviye (orta 1,25, zor 1,5). Dört oyunu da oyna, en fazla 600 puan. Lig her pazartesi yenilenir.', iq_last_winner: 'Geçen haftanın birincisi: {name} ({points}).', mod_tips: 'Skor Tahmini', tip_matches: 'Maçlar', tip_table: 'Tablo', tip_bonus: 'Bonus', tip_rules: 'Tam skor 4, gol farkı 3, kazanan 2 puan. Joker puanı ikiye katlar · {n} joker kaldı. Tahminler başlama saatine kadar gizli.', tip_none_open: 'Şu an tahmin edilecek maç yok. Rückrunde başlayınca maçlar burada.', tip_played: 'Oynanan maçlar', tip_joker: 'Joker ×2', tip_change: 'Değiştir', tip_save: 'Tahmin et', tip_yours: 'Tahminin: {tip}', tip_running: 'Maç başladı', tip_no_tip: 'Tahmin yapmadın', tip_dist: '{n} tahmin · en çok: {top}', tip_exact_n: '{n} tam skor · {t} maç', tip_season: 'Sezon', tip_week: 'Son hafta', tip_table_empty: 'Henüz puan yok. İlk maçtan sonra tablo dolar.', tip_pts: 'puan', tip_need: 'Önce bir değer seç', tip_saved: 'Kaydedildi', tip_closed: 'Süre doldu, artık değiştirilemez', tip_home: 'Skor tahminini yap', bonus_hint: 'Sezon soruları: kapanış tarihine kadar cevapla, doğru cevap sezon tablosuna puan getirir.', bonus_empty: 'Henüz soru yok.', bonus_new: 'Soru ekle', bonus_q: 'Soru', bonus_q_ph: 'Örn. Sezonu kaçıncı bitiririz?', bonus_choices: 'Seçenekler (virgülle; boş = serbest cevap)', bonus_closes: 'Son gün', bonus_need_q: 'Soruyu yaz', bonus_until: 'Son gün: {d}', bonus_yours: 'Cevabın: {a}', bonus_none: 'Cevap vermedin', bonus_answer: 'Doğru: {a}', bonus_set: 'Doğru cevabı gir', live_now: 'CANLI', live_ht: 'Devre arası', live_end: 'Maç bitti', live_src: 'Kaynak: fussball.de canlı anlatımı', badges: 'Rozetler', badge_new: 'Yeni rozet kazandın!', bd_train10: 'Antrenman Kurdu', bd_train10_d: '10 antrenmana katıldın', bd_iron: 'Demir Adam', bd_iron_d: 'Antrenmanların %90’ına katıldın', bd_goal1: 'İlk Gol', bd_goal1_d: 'İlk golünü attın', bd_hattrick: 'Hat-trick', bd_hattrick_d: 'Bir maçta 3 gol', bd_goals10: 'Golcü', bd_goals10_d: '10 gol', bd_assist5: 'Pasör', bd_assist5_d: '5 asist', bd_motm1: 'Maçın Oyuncusu', bd_motm1_d: 'Bir kez maçın oyuncusu seçildin', bd_motm3: 'Yıldız', bd_motm3_d: '3 kez maçın oyuncusu', bd_tasks5: 'Görev Adamı', bd_tasks5_d: 'Antrenörün 5 görevini tamamladın', bd_exact1: 'Kâhin', bd_exact1_d: 'Bir maçın skorunu tam bildin', bd_exact3: 'Usta Tahminci', bd_exact3_d: '3 kez tam skor', bd_jury5: 'Jüri', bd_jury5_d: '5 maçta oyunculara puan verdin', bd_iqweek: 'Haftanın Beyni', bd_iqweek_d: 'Futbol zekâsı liginde haftanın birincisi', bd_iq300: 'Taktik Dehası', bd_iq300_d: 'Bir haftada 300+ zekâ puanı', awards: 'Ödüller', aw_title_race: 'Sezon {s} · kim önde?', aw_title_done: 'Sezon {s} ödülleri', aw_race_hint: 'Sezon bitince ödüller açıklanır. Şimdilik sıralama canlı.', aw_announced: '{d} tarihinde açıklandı', aw_none: 'Henüz kimse yok', aw_announce: 'Ödülleri açıkla', aw_sure: 'Emin misin? Herkese bildirim gider', aw_sent: 'Açıklandı, bildirim gitti', aw_home: 'Sezon ödülleri açıklandı!', aw_home_sub: 'Kazananlara bak', aw_u_goals: 'gol', aw_u_assists: 'asist', aw_u_trainings: 'antrenman', aw_u_pts: 'puan', aw_boot: 'Gol Kralı', aw_boot_d: 'En çok gol (eşitlikte daha az dakika)', aw_assists: 'Asist Kralı', aw_assists_d: 'En çok asist', aw_motm: 'Sezonun Oyuncusu', aw_motm_d: 'En çok "maçın oyuncusu" seçilen', aw_engine: 'Takımın Motoru', aw_engine_d: 'En çok oynanan dakika', aw_trainer: 'Antrenman Şampiyonu', aw_trainer_d: 'En çok antrenmana katılan', aw_fair: 'Fair Play', aw_fair_d: 'En az 5 maç, hiç kart yok, en çok dakika', aw_tips: 'Tahmin Şampiyonu', aw_tips_d: 'Skor tahmini sezon tablosunun birincisi', mod_share: 'Görsel Stüdyo', gfx_intro: 'Instagram, WhatsApp ya da başka bir yer için görsel hazırla. Fotoğraf eklersen sadece telefonunda kalır.', gfx_club: 'Kulüp görselleri', gfx_mine: 'Benim görsellerim', gfx_nothing: 'Şu an bunun için veri yok', gfx_nophoto: 'Fotoğrafı kaldır', gfx_t_pre: 'Maç öncesi (MATCHDAY)', gfx_d_pre: 'Sıradaki maçın duyurusu', gfx_t_end: 'Maç sonu (ENDSTAND)', gfx_d_end: 'Skor ve golcüler', gfx_t_motm: 'Maçın oyuncusu', gfx_d_motm: 'Kulübün oylamasıyla seçilen oyuncu', gfx_t_table: 'Puan durumu', gfx_d_table: 'fussball.de’den güncel tablo', gfx_t_scorers: 'Gol krallığı', gfx_d_scorers: 'Sezonun golcüleri', gfx_t_award: 'Sezon ödülü', gfx_d_award: 'Gol kralı, sezonun oyuncusu ve diğerleri', gfx_t_badge: 'Rozetim', gfx_d_badge: 'Kazandığın bir rozeti paylaş', gfx_t_mystats: 'Sezonum', gfx_d_mystats: 'Maç, gol, asist, dakika, antrenman', gfx_t_mytip: 'Tahminim', gfx_d_mytip: 'Maç tahminin ya da sezon sıran', gfx_t_tiprank: 'Tahmin oyunundaki sıram', gfx_t_iq: 'Futbol zekâm', gfx_d_iq: 'Haftalık lig puanın ve sıran', iq_this_week: 'Bu hafta', iq_last_week: 'Geçen hafta', gfx_for: 'Kimin için', story_add: 'Story ekle', story_mine: 'Sen', story_new: 'Yeni story', story_min: '{n} dk', story_h: '{n} sa', story_pick: 'Fotoğraf seç ya da çek', story_style_club: 'Kulüp çerçevesi', story_style_plain: 'Sade', story_cap_ph: 'Bir şey yaz…', story_post: 'Story olarak paylaş (24 saat)', story_rules: "Story'yi sadece kulüp üyeleri görür, 24 saat sonra silinir. Başkalarının fotoğrafını onların izni olmadan paylaşma.", story_posted: 'Story paylaşıldı', story_fail: 'Olmadı, tekrar dene', story_from_gfx: 'Story olarak paylaş', story_viewers: 'gördü', story_noviews: 'Henüz kimse görmedi', story_reported: 'Bildirildi', story_report_sure: 'Uygunsuz diye bildir?', story_deleted: 'Story silindi', gfx_t_photo: 'Fotoğrafım', gfx_d_photo: 'Kendi fotoğrafın kulüp çerçevesinde', se_hint: 'Parmağınla sürükle, iki parmakla büyüt', se_photo: 'Fotoğraf', se_filter: 'Filtre', se_text: 'Yazı', se_sticker: 'Etiket', se_change: 'Fotoğrafı değiştir', se_caption: 'Alt yazı', se_zoom: 'Yakınlaştır', se_bright: 'Parlaklık', se_contrast: 'Kontrast', se_text_ph: 'Yazını yaz…', se_add: 'Ekle', se_bg: 'Kırmızı zeminli', se_crest: 'Arma', se_score: 'Son maç skoru', se_size: 'Boyut', se_del: 'Kaldır', filt_none: 'Normal', filt_club: 'Kulüp kırmızısı', filt_bw: 'Siyah-beyaz', filt_warm: 'Sıcak', filt_cool: 'Soğuk', filt_vivid: 'Canlı', filt_fade: 'Soluk', jump_share: 'Paylaş', home_next: 'Sıradaki', home_modules: 'Modüller', sl_next: 'Sıradaki maç', sl_last: 'Son maç', sl_table: 'Puan durumu', sl_scorers: 'Golcülerimiz', sl_tips: 'Skor tahmini · sezon', sl_today: 'bugün', sl_tomorrow: 'yarın', sl_in_days: '{n} gün sonra', sl_points: '{n} puan', sl_your_rank: 'Sen {n}. sıradasın', sl_cta_tip: 'Tahminini yap', sl_cta_rate: 'Oyuncuları puanla', sl_cta_play: 'Oyna', sl_cta_make: 'Görsel yap', sl_cta_shop: 'Fanshop’a git', sl_cta_site: 'Siteye git', sl_cta_more: 'Devamı', sl_studio_t: 'Kendi story ve görselini yap', sl_shop_t: 'TTSC formaları ve taraftar ürünleri', sl_shop_s: 'Resmi kulüp fanshop’u', sl_site_t: 'Kulübün internet sitesi', sl_site_s: 'Takım, yönetim, iletişim', slides_manage: 'Ana ekran slaytları', slides_hint: 'Ana ekranda kayan bölüme kendi slaytlarını ekle: fanshop ürünü, basında çıkan haber, duyuru. Uygulamanın kendi slaytları (maçlar, tablo, oyunlar) otomatik gelir.', slide_new: 'Yeni slayt', slide_img: 'Resim seç (isteğe bağlı)', slide_title: 'Başlık', slide_sub: 'Alt satır', slide_link: 'Link', slide_link_hint: 'https:// ile başlayan bir adres (ya da uygulama içi #/…)', slide_until: 'Son gün', slide_need: 'Başlık yaz', slides_empty: 'Henüz kendi slaytın yok', nav_home: 'Ana sayfa', nav_menu: 'Menü', nav_admin: 'Yönetim', av_add: 'Profil fotoğrafı ekle', av_change: 'Fotoğrafı değiştir', av_remove: 'Fotoğrafı kaldır', av_saved: 'Profil fotoğrafı kaydedildi', hero_next: 'Sonraki maça {n} gün', hero_msgs: '{n} yeni mesaj', cd_dh: '{d} gün · {h} saat', cd_hm: '{h} saat · {m} dk', mc_home: 'İç saha', mc_away: 'Deplasman', mc_win: '{c} galibiyeti', mc_tips: '{n} tahmine göre', nx_title: 'Sıradaki etkinlikler', nx_all: 'Tümünü gör', nx_last: 'Son maç sonucu', res_w: 'Galibiyet', res_d: 'Beraberlik', res_l: 'Mağlubiyet', totw_title: "Haftanın 11'i", totw_hint: 'Maç sonrası kulübün verdiği puanlara göre, mevkiye göre en iyiler. Puanlar gizli kalır.', totw_none: 'Bu maç için yeterli puan yok', mc_pct: '%{w}', mod_album: 'Kulüp albümü', mod_deck: 'Sunum', album_hint: "Kulübün kalıcı fotoğrafları. Kulüp olarak paylaşılan story'ler de buraya kaydedilir. Sadece kulüp üyeleri görür.", album_upload: 'Fotoğraf ekle', album_day: 'Tarih', album_empty: 'Albüm henüz boş', album_uploading: '{n} fotoğraf yükleniyor…', album_added: '{n} fotoğraf eklendi', album_delete: 'Fotoğrafı sil', club_posters: 'Kulüp hesabı', club_posters_hint: 'Bu kişiler "{c}" adıyla story paylaşabilir, albüme fotoğraf ekleyebilir ve sunum hazırlayabilir.', story_as_club: '{c} olarak paylaş (albüme de kaydedilir)', deck_hint: 'Tarih aralığını seç; slaytlar uygulamadaki verilerden ve albümdeki fotoğraflardan kendiliğinden hazırlanır. Projeksiyonda tam ekran göster, PDF ya da PowerPoint olarak indir.', deck_title: 'Başlık', deck_from: 'Başlangıç', deck_to: 'Bitiş', deck_closing: 'Kapanış yazısı', deck_slides: 'Slaytlar ({n})', deck_play: 'Sunumu başlat', dk_cover: 'Kapak', dk_bilanz: 'Bilanço', dk_results: 'Maçlar', dk_goals: 'Golcüler', dk_assists: 'Asistler', dk_motm: 'Maçın oyuncusu', dk_training: 'Antrenman', dk_tips: 'Tahmin oyunu', dk_photos: 'Fotoğraflar', dk_closing: 'Kapanış', role_member: 'Üye', role_player: 'Oyuncu', role_coach: 'Antrenör', role_board: 'Yönetim',
    login_title: 'Kim olarak giriş yapıyorsun?', login_hint: 'Prototip: herhangi bir kişiyi seçerek o rolün ekranlarını görebilirsin.',
    hello: 'Merhaba', switchUser: 'Kişi değiştir',
    training: 'Antrenman', match: 'Maç', home: 'İç saha', away: 'Deplasman', vs: 'karşı',
    next_event: 'Sıradaki etkinlik', no_events: 'Planlı etkinlik yok',
    rsvp_yes: 'Geliyorum', rsvp_no: 'Gelemiyorum', rsvp_open: 'Cevap yok', your_answer: 'Cevabın',
    pick_reason: 'Neden gelemiyorsun?', note_optional: 'Not (isteğe bağlı)', save: 'Kaydet', cancel: 'Vazgeç', close: 'Kapat', send: 'Gönder', delete: 'Sil',
    reason_work: 'İş', reason_school: 'Okul', reason_sick: 'Hasta', reason_injured: 'Sakat', reason_family: 'Aile', reason_travel: 'Seyahat', reason_other: 'Diğer',
    avail_title: 'Durumun', avail_fit: 'Oynayabilir', avail_limited: 'Kısıtlı', avail_injured: 'Sakat',
    coming: 'gelecek', not_coming: 'gelemeyecek', open: 'cevapsız',
    alert_low_squad: '{n} oyuncu onay verdi. Maç için en az {min} gerekli.', alert_open: '{n} oyuncu henüz cevap vermedi.',
    alert_missed: '{name} son {n} antrenmanı kaçırdı.', alert_injured: 'Sakat: {names}',
    coach_alerts: 'Antrenör uyarıları', all_good: 'Her şey yolunda görünüyor.',
    new_notes: 'Yeni notların', new_feedback: 'Oyunculardan gelen geri bildirim',
    to_assess: 'Kendini değerlendir', assess_prompt: '{event} nasıl geçti?',
    upcoming: 'Yaklaşan', past: 'Geçmiş', new_event: 'Yeni etkinlik', type: 'Tür', date: 'Tarih', time: 'Saat', place: 'Yer', opponent: 'Rakip', note: 'Not',
    repeat_weekly: 'Her hafta tekrarla (4 hafta)',
    responses: 'Cevaplar', attendance: 'Katılım', confirm_attendance: 'Katılımı onayla', attendance_saved: 'Katılım kaydedildi',
    attended: 'Geldi', missed: 'Gelmedi', match_report: 'Maç kaydı', score: 'Skor', us: 'Biz', them: 'Onlar',
    minutes: 'Dk', goals: 'Gol', assists: 'Asist', yellow: 'Sarı', red: 'Kırmızı', played: 'Oynadı',
    enter_score: 'Skoru gir', score_saved: 'Skor kaydedildi', score_hint: 'Maçtan sonra skoru gir, maç sonu görseli hemen hazır olsun. fussball.de skoru da her akşam kendiliğinden gelir.', report_saved: 'Maç kaydedildi', report_hint: 'Oynayanları işaretle, sonra sadece değişeni düzelt. 30 saniyelik iş.',
    write_note: 'Not yaz', note_to: '{name} için not', private_hint: 'Bu notu sadece oyuncu ve antrenörler görür.',
    went_well: 'İyi gitti', to_improve: 'Geliştirmeli', rating: 'Kendi puanın', feedback_coach: 'Antrenöre geri bildirim',
    feedback_hint: 'Antrenmanlar, takım, sen nasılsın? Sadece antrenörler görür.',
    note_sent: 'Gönderildi', self_saved: 'Değerlendirmen kaydedildi',
    attendance_rate: 'Katılım', matches: 'Maç', season: 'Sezon 2026/27', last_events: 'Son etkinlikler',
    notes_thread: 'Notlar', no_notes: 'Henüz not yok.', self_history: 'Öz değerlendirmeler', private_area: 'Bu bölüm gizli: sadece oyuncunun kendisi ve antrenörler görür.',
    record: 'Bilanço', wins: 'G', draws: 'B', losses: 'M', goals_for: 'Atılan', goals_against: 'Yenen', form: 'Form', top_scorers: 'Gol krallığı',
    table_players: 'Oyuncu istatistikleri', export_csv: 'CSV indir', sort_by: 'Sırala',
    language: 'Dil', games: 'Oyun köşesi', games_hint: 'Antrenman aralarında kulübün kendi oyunları.',
    play: 'Oyna', reset_demo: 'Demo verisini sıfırla', reset_confirm: 'Tüm demo verisi baştan yüklensin mi?',
    about: 'Prototip hakkında', about_text: 'Bu ilk sürüm. Veriler şu an sadece bu cihazda saklanıyor. Geri bildirimlerden sonra herkesin aynı verileri gördüğü ortak sunucuya geçeceğiz.',
    from: 'Kimden', coach_note: 'Antrenör notu', to_coaches: 'Antrenörlere', you: 'Sen',
    add_player: 'Oyuncu ekle', name: 'Ad Soyad', number: 'Numara', position: 'Pozisyon',
    pos_TW: 'Kaleci', pos_AB: 'Defans', pos_MF: 'Orta saha', pos_ST: 'Forvet',
    today: 'Bugün', tomorrow: 'Yarın', days_left: '{n} gün sonra',
    no_access: 'Bu bölümü görme yetkin yok.', unread: 'yeni', view_profile: 'Profili aç', all_players: 'Tüm oyuncular',
    multi_hint: 'Etiketler herkese kendi dilinde görünür.', pick_tags: 'Etiket seç',
    tag_pass: 'Pas', tag_touch: 'İlk kontrol', tag_position: 'Pozisyon alma', tag_press: 'Pres', tag_duel: 'İkili mücadele', tag_header: 'Kafa topu',
    tag_finish: 'Bitiricilik', tag_stamina: 'Kondisyon', tag_talk: 'İletişim', tag_discipline: 'Disiplin', tag_attitude: 'Tavır', tag_speed: 'Hız',
    tag_dribble: 'Top sürme', tag_defend: 'Savunma', tag_setpiece: 'Duran top', tag_lead: 'Liderlik',
    fb_training: 'Antrenman içeriği', fb_team: 'Takım havası', fb_tired: 'Yorgunum', fb_role: 'Rolüm', fb_time: 'Antrenman saati', fb_motivation: 'Motivasyon',
  },
  de: {
    appName: 'TTSC Team', tagline: 'Vereinsdaten und Spielerentwicklung',
    tab_home: 'Start', tab_cal: 'Kalender', tab_team: 'Kader', tab_stats: 'Statistik', tab_me: 'Ich',
    games_usage: 'Wer spielt was', plays_n: '{n}× · {p} Personen', last_played: 'zuletzt', no_plays: 'Noch niemand hat gespielt.', my_games: 'Meine Spiele', my_games_hint: 'Wenn du etwas Neues baust, füge hier den Link ein. Mit „Nur ich“ siehst nur du es zum Testen; wenn es fertig ist: „Für alle freigeben“.', aud_admin: 'Nur ich (Test)', aud_all: 'Alle', publish_game: 'Für alle freigeben', hide_game: 'Ausblenden', add_game: 'Spiel hinzufügen', usage_results_hint: 'Punkte und Trefferquote stehen auf der Spielerseite in der Karte Fußball-IQ.', game_name: 'Name', game_link: 'Link', game_desc: 'Kurze Beschreibung', game_audience: 'Wer sieht es', game_invalid: 'Name und ein Link mit https:// nötig', game_added: 'Spiel hinzugefügt', test_badge: 'Test', motm: 'Spieler des Spiels', raters_n: '{n} haben bewertet', rate_players: 'Spieler bewerten', rate_edit: 'Meine Bewertung ändern', rate_info: '{n} haben bewertet · Abstimmung endet am {until}', my_rating: 'Dein Schnitt:', ratings_table: 'Bewertungen', only_coach_admin: 'nur Trainer und Admin sehen das', rate_hint: 'Gib allen, die gespielt haben, 1–10 Punkte (dich eingeschlossen). Deine Punkte bleiben geheim; der beste Schnitt ist Spieler des Spiels, bei Gleichstand entscheiden Tore, Vorlagen, Spielzeit und Karten.', rate_none: 'Bewerte mindestens einen Spieler', rate_saved: 'Bewertung gespeichert', rate_closed: 'Die Abstimmung ist gerade nicht offen', motm_season: 'Spieler des Spiels · Saison', mod_tasks: 'Aufgaben', task_new: 'Neue Aufgabe', task_all: 'Alle Spieler', task_some: '{n} Spieler', task_pick: 'Ausgewählte Spieler', task_target: 'Ziel', task_due: 'Bis', task_none: 'Du hast gerade keine Aufgaben.', task_none_staff: 'Noch keine Aufgaben. Du kannst den Spielern jederzeit Aufgaben geben: Laufen, Video, Hausaufgaben…', task_done: 'Erledigt', task_late: 'Abgelaufen', task_enter: 'Meinen Stand eintragen', task_change: 'Ändern', task_mark: 'Erledigt', task_undo: 'Zurücknehmen', task_done_list: 'Erledigt', task_open: 'offen', task_delete: 'Aufgabe löschen', task_sure: 'Sicher? Nochmal tippen', task_title: 'Aufgabe', task_title_ph: 'z. B. 15 km laufen', task_body: 'Beschreibung', task_target_f: 'Ziel (optional)', task_unit: 'Einheit', task_due_f: 'Bis (optional)', task_for: 'Für wen', task_need_title: 'Gib der Aufgabe einen Namen', task_need_player: 'Wähle mindestens einen Spieler', task_sent: 'Aufgabe verschickt', task_amount: 'Wie viel hast du geschafft? (Ziel {target} {unit})', task_note: 'Notiz (optional)', task_need_amount: 'Gib eine Zahl ein', task_saved: 'Gespeichert', iq_league: 'Fußball-IQ-Liga · diese Woche', iq_games_n: '{n}/4 Spiele', iq_league_empty: 'Diese Woche hat noch niemand gespielt. Sei der Erste!', iq_league_hint: 'Pro Spiel zählt dein bestes Ergebnis der Woche: Trefferquote × Stufe (mittel 1,25, schwer 1,5). Spiel alle vier, höchstens 600 Punkte. Neue Woche ab Montag.', iq_last_winner: 'Sieger letzte Woche: {name} ({points}).', mod_tips: 'Tippspiel', tip_matches: 'Spiele', tip_table: 'Tabelle', tip_bonus: 'Bonus', tip_rules: 'Exaktes Ergebnis 4, Tordifferenz 3, Tendenz 2 Punkte. Joker verdoppelt · noch {n} Joker. Tipps bleiben bis zum Anpfiff verdeckt.', tip_none_open: 'Gerade kein Spiel zum Tippen. Zur Rückrunde erscheinen die Spiele hier.', tip_played: 'Gespielte Spiele', tip_joker: 'Joker ×2', tip_change: 'Ändern', tip_save: 'Tippen', tip_yours: 'Dein Tipp: {tip}', tip_running: 'Läuft', tip_no_tip: 'Kein Tipp abgegeben', tip_dist: '{n} Tipps · am häufigsten: {top}', tip_exact_n: '{n} exakt · {t} Spiele', tip_season: 'Saison', tip_week: 'Letzte Woche', tip_table_empty: 'Noch keine Punkte. Nach dem ersten Spiel füllt sich die Tabelle.', tip_pts: 'Punkte', tip_need: 'Bitte zuerst einen Wert wählen', tip_saved: 'Gespeichert', tip_closed: 'Zu spät, nicht mehr änderbar', tip_home: 'Gib deinen Tipp ab', bonus_hint: 'Saisonfragen: bis zum Stichtag antworten, richtige Antworten zählen in der Saisontabelle.', bonus_empty: 'Noch keine Fragen.', bonus_new: 'Frage hinzufügen', bonus_q: 'Frage', bonus_q_ph: 'z. B. Auf welchem Platz enden wir?', bonus_choices: 'Auswahl (mit Komma; leer = freie Antwort)', bonus_closes: 'Stichtag', bonus_need_q: 'Bitte Frage eingeben', bonus_until: 'Bis {d}', bonus_yours: 'Deine Antwort: {a}', bonus_none: 'Keine Antwort', bonus_answer: 'Richtig: {a}', bonus_set: 'Richtige Antwort eintragen', live_now: 'LIVE', live_ht: 'Halbzeit', live_end: 'Abpfiff', live_src: 'Quelle: Liveticker auf fussball.de', badges: 'Abzeichen', badge_new: 'Neues Abzeichen!', bd_train10: 'Trainingsfleißig', bd_train10_d: '10 Trainings besucht', bd_iron: 'Eiserner', bd_iron_d: '90 % der Trainings dabei', bd_goal1: 'Erstes Tor', bd_goal1_d: 'Erstes Tor erzielt', bd_hattrick: 'Hattrick', bd_hattrick_d: '3 Tore in einem Spiel', bd_goals10: 'Torjäger', bd_goals10_d: '10 Tore', bd_assist5: 'Vorbereiter', bd_assist5_d: '5 Vorlagen', bd_motm1: 'Spieler des Spiels', bd_motm1_d: 'Einmal Spieler des Spiels', bd_motm3: 'Star', bd_motm3_d: '3× Spieler des Spiels', bd_tasks5: 'Pflichtbewusst', bd_tasks5_d: '5 Aufgaben vom Trainer erledigt', bd_exact1: 'Hellseher', bd_exact1_d: 'Ein Ergebnis exakt getippt', bd_exact3: 'Tippkönig', bd_exact3_d: '3× exakt getippt', bd_jury5: 'Jury', bd_jury5_d: 'In 5 Spielen Spieler bewertet', bd_iqweek: 'Kopf der Woche', bd_iqweek_d: 'Wochensieger der Fußball-IQ-Liga', bd_iq300: 'Taktikfuchs', bd_iq300_d: '300+ IQ-Punkte in einer Woche', awards: 'Awards', aw_title_race: 'Saison {s} · wer liegt vorn?', aw_title_done: 'Saison-Awards {s}', aw_race_hint: 'Am Saisonende werden die Awards vergeben. Bis dahin live.', aw_announced: 'Vergeben am {d}', aw_none: 'Noch niemand', aw_announce: 'Awards vergeben', aw_sure: 'Sicher? Alle bekommen eine Nachricht', aw_sent: 'Vergeben, Nachricht verschickt', aw_home: 'Die Saison-Awards sind da!', aw_home_sub: 'Schau dir die Sieger an', aw_u_goals: 'Tore', aw_u_assists: 'Vorlagen', aw_u_trainings: 'Trainings', aw_u_pts: 'Punkte', aw_boot: 'Torschützenkönig', aw_boot_d: 'Meiste Tore (bei Gleichstand weniger Minuten)', aw_assists: 'Vorlagenkönig', aw_assists_d: 'Meiste Vorlagen', aw_motm: 'Spieler der Saison', aw_motm_d: 'Am häufigsten Spieler des Spiels', aw_engine: 'Dauerbrenner', aw_engine_d: 'Meiste Spielminuten', aw_trainer: 'Trainingsweltmeister', aw_trainer_d: 'Meiste Trainings besucht', aw_fair: 'Fair Play', aw_fair_d: 'Mind. 5 Spiele, keine Karte, meiste Minuten', aw_tips: 'Tippkönig der Saison', aw_tips_d: 'Erster der Saison-Tipptabelle', mod_share: 'Grafik-Studio', gfx_intro: 'Erstelle Bilder für Instagram, WhatsApp und mehr. Ein Foto bleibt nur auf deinem Handy.', gfx_club: 'Vereinsgrafiken', gfx_mine: 'Meine Grafiken', gfx_nothing: 'Gerade nichts dafür da', gfx_nophoto: 'Foto entfernen', gfx_t_pre: 'Vor dem Spiel (MATCHDAY)', gfx_d_pre: 'Ankündigung des nächsten Spiels', gfx_t_end: 'Nach dem Spiel (ENDSTAND)', gfx_d_end: 'Ergebnis und Torschützen', gfx_t_motm: 'Spieler des Spiels', gfx_d_motm: 'Von den Mitgliedern gewählt', gfx_t_table: 'Tabelle', gfx_d_table: 'Aktuelle Tabelle von fussball.de', gfx_t_scorers: 'Torjägerliste', gfx_d_scorers: 'Die Torschützen der Saison', gfx_t_award: 'Saison-Award', gfx_d_award: 'Torschützenkönig, Spieler der Saison und mehr', gfx_t_badge: 'Mein Abzeichen', gfx_d_badge: 'Teile ein Abzeichen', gfx_t_mystats: 'Meine Saison', gfx_d_mystats: 'Spiele, Tore, Vorlagen, Minuten, Training', gfx_t_mytip: 'Mein Tipp', gfx_d_mytip: 'Dein Tipp oder dein Platz in der Saison', gfx_t_tiprank: 'Mein Platz im Tippspiel', gfx_t_iq: 'Mein Fußball-IQ', gfx_d_iq: 'Wochenpunkte und Platz', iq_this_week: 'Diese Woche', iq_last_week: 'Letzte Woche', gfx_for: 'Für wen', story_add: 'Story +', story_mine: 'Du', story_new: 'Neue Story', story_min: 'vor {n} Min.', story_h: 'vor {n} Std.', story_pick: 'Foto wählen oder aufnehmen', story_style_club: 'Vereinsrahmen', story_style_plain: 'Schlicht', story_cap_ph: 'Schreib etwas…', story_post: 'Als Story teilen (24 Std.)', story_rules: 'Nur Vereinsmitglieder sehen die Story, nach 24 Stunden wird sie gelöscht. Fotos von anderen nur mit deren Einverständnis.', story_posted: 'Story geteilt', story_fail: 'Hat nicht geklappt, nochmal versuchen', story_from_gfx: 'Als Story teilen', story_viewers: 'gesehen', story_noviews: 'Noch niemand', story_reported: 'Gemeldet', story_report_sure: 'Als unpassend melden?', story_deleted: 'Story gelöscht', gfx_t_photo: 'Mein Foto', gfx_d_photo: 'Dein Foto im Vereinsrahmen', se_hint: 'Mit dem Finger verschieben, mit zwei Fingern vergrößern', se_photo: 'Foto', se_filter: 'Filter', se_text: 'Text', se_sticker: 'Sticker', se_change: 'Foto ändern', se_caption: 'Untertitel', se_zoom: 'Zoom', se_bright: 'Helligkeit', se_contrast: 'Kontrast', se_text_ph: 'Dein Text…', se_add: 'Hinzufügen', se_bg: 'Mit rotem Hintergrund', se_crest: 'Wappen', se_score: 'Letztes Ergebnis', se_size: 'Größe', se_del: 'Entfernen', filt_none: 'Original', filt_club: 'Vereinsrot', filt_bw: 'Schwarz-Weiß', filt_warm: 'Warm', filt_cool: 'Kühl', filt_vivid: 'Kräftig', filt_fade: 'Verblasst', jump_share: 'Teilen', home_next: 'Als Nächstes', home_modules: 'Bereiche', sl_next: 'Nächstes Spiel', sl_last: 'Letztes Spiel', sl_table: 'Tabelle', sl_scorers: 'Unsere Torjäger', sl_tips: 'Tippspiel · Saison', sl_today: 'heute', sl_tomorrow: 'morgen', sl_in_days: 'in {n} Tagen', sl_points: '{n} Punkte', sl_your_rank: 'Du bist auf Platz {n}', sl_cta_tip: 'Jetzt tippen', sl_cta_rate: 'Spieler bewerten', sl_cta_play: 'Jetzt spielen', sl_cta_make: 'Grafik erstellen', sl_cta_shop: 'Zum Fanshop', sl_cta_site: 'Zur Website', sl_cta_more: 'Mehr', sl_studio_t: 'Mach deine eigene Story und Grafik', sl_shop_t: 'Trikots und Fanartikel', sl_shop_s: 'Der offizielle Vereins-Fanshop', sl_site_t: 'Die Vereins-Website', sl_site_s: 'Team, Vorstand, Kontakt', slides_manage: 'Startseiten-Slides', slides_hint: 'Eigene Slides für die Startseite: Fanshop-Artikel, Pressebericht, Ankündigung. Die Slides der App (Spiele, Tabelle, Spiele) kommen von selbst.', slide_new: 'Neuer Slide', slide_img: 'Bild wählen (optional)', slide_title: 'Titel', slide_sub: 'Untertitel', slide_link: 'Link', slide_link_hint: 'Adresse mit https:// (oder in der App #/…)', slide_until: 'Bis', slide_need: 'Bitte Titel eingeben', slides_empty: 'Noch keine eigenen Slides', nav_home: 'Start', nav_menu: 'Menü', nav_admin: 'Verwaltung', av_add: 'Profilfoto hinzufügen', av_change: 'Foto ändern', av_remove: 'Foto entfernen', av_saved: 'Profilfoto gespeichert', hero_next: 'Noch {n} Tage bis zum Spiel', hero_msgs: '{n} neue Nachrichten', cd_dh: '{d} Tage · {h} Std.', cd_hm: '{h} Std. · {m} Min.', mc_home: 'Heimspiel', mc_away: 'Auswärts', mc_win: '{c}-Sieg', mc_tips: 'aus {n} Tipps', nx_title: 'Als Nächstes', nx_all: 'Alle', nx_last: 'Letztes Ergebnis', res_w: 'Sieg', res_d: 'Unentschieden', res_l: 'Niederlage', totw_title: 'Elf der Woche', totw_hint: 'Die Besten je Position nach den Bewertungen des Vereins. Die Noten bleiben geheim.', totw_none: 'Zu wenige Bewertungen für dieses Spiel', mc_pct: '{w} %', mod_album: 'Vereinsalbum', mod_deck: 'Präsentation', album_hint: 'Die bleibenden Fotos des Vereins. Storys, die als Verein geteilt werden, landen auch hier. Nur Vereinsmitglieder sehen sie.', album_upload: 'Fotos hinzufügen', album_day: 'Datum', album_empty: 'Das Album ist noch leer', album_uploading: '{n} Fotos werden hochgeladen…', album_added: '{n} Fotos hinzugefügt', album_delete: 'Foto löschen', club_posters: 'Vereinskonto', club_posters_hint: 'Diese Personen dürfen als „{c}" Storys teilen, Fotos ins Album stellen und Präsentationen machen.', story_as_club: 'Als {c} teilen (kommt auch ins Album)', deck_hint: 'Zeitraum wählen; die Folien entstehen aus den Daten der App und den Fotos im Album. Am Beamer im Vollbild zeigen, als PDF oder PowerPoint speichern.', deck_title: 'Titel', deck_from: 'Von', deck_to: 'Bis', deck_closing: 'Schlusstext', deck_slides: 'Folien ({n})', deck_play: 'Präsentation starten', dk_cover: 'Titel', dk_bilanz: 'Bilanz', dk_results: 'Spiele', dk_goals: 'Torjäger', dk_assists: 'Vorlagen', dk_motm: 'Spieler des Spiels', dk_training: 'Training', dk_tips: 'Tippspiel', dk_photos: 'Fotos', dk_closing: 'Schluss', role_member: 'Mitglied', role_player: 'Spieler', role_coach: 'Trainer', role_board: 'Vorstand',
    login_title: 'Wer bist du?', login_hint: 'Prototyp: Wähle eine Person, um die Ansicht dieser Rolle zu sehen.',
    hello: 'Hallo', switchUser: 'Person wechseln',
    training: 'Training', match: 'Spiel', home: 'Heim', away: 'Auswärts', vs: 'gegen',
    next_event: 'Nächster Termin', no_events: 'Keine Termine geplant',
    rsvp_yes: 'Ich komme', rsvp_no: 'Ich kann nicht', rsvp_open: 'Keine Antwort', your_answer: 'Deine Antwort',
    pick_reason: 'Warum kannst du nicht?', note_optional: 'Notiz (optional)', save: 'Speichern', cancel: 'Abbrechen', close: 'Schließen', send: 'Senden', delete: 'Löschen',
    reason_work: 'Arbeit', reason_school: 'Schule', reason_sick: 'Krank', reason_injured: 'Verletzt', reason_family: 'Familie', reason_travel: 'Reise', reason_other: 'Sonstiges',
    avail_title: 'Dein Status', avail_fit: 'Einsatzbereit', avail_limited: 'Eingeschränkt', avail_injured: 'Verletzt',
    coming: 'kommen', not_coming: 'abgesagt', open: 'offen',
    alert_low_squad: '{n} Zusagen. Für das Spiel braucht ihr mindestens {min}.', alert_open: '{n} Spieler haben noch nicht geantwortet.',
    alert_missed: '{name} hat die letzten {n} Trainings verpasst.', alert_injured: 'Verletzt: {names}',
    coach_alerts: 'Hinweise für Trainer', all_good: 'Alles sieht gut aus.',
    new_notes: 'Neue Notizen für dich', new_feedback: 'Feedback von Spielern',
    to_assess: 'Selbsteinschätzung', assess_prompt: 'Wie lief {event}?',
    upcoming: 'Anstehend', past: 'Vergangen', new_event: 'Neuer Termin', type: 'Art', date: 'Datum', time: 'Uhrzeit', place: 'Ort', opponent: 'Gegner', note: 'Notiz',
    repeat_weekly: 'Wöchentlich wiederholen (4 Wochen)',
    responses: 'Antworten', attendance: 'Anwesenheit', confirm_attendance: 'Anwesenheit bestätigen', attendance_saved: 'Anwesenheit gespeichert',
    attended: 'Da', missed: 'Gefehlt', match_report: 'Spielbericht', score: 'Ergebnis', us: 'Wir', them: 'Gegner',
    minutes: 'Min', goals: 'Tore', assists: 'Vorl.', yellow: 'Gelb', red: 'Rot', played: 'Gespielt',
    enter_score: 'Ergebnis eintragen', score_saved: 'Ergebnis gespeichert', score_hint: 'Nach dem Spiel das Ergebnis eintragen, dann ist die Endstand-Grafik sofort fertig. Das Ergebnis von fussball.de kommt abends auch von selbst.', report_saved: 'Spielbericht gespeichert', report_hint: 'Spieler abhaken, dann nur Abweichungen ändern. 30 Sekunden.',
    write_note: 'Notiz schreiben', note_to: 'Notiz für {name}', private_hint: 'Nur der Spieler und die Trainer sehen diese Notiz.',
    went_well: 'Lief gut', to_improve: 'Verbessern', rating: 'Deine Note', feedback_coach: 'Feedback an Trainer',
    feedback_hint: 'Training, Team, wie geht es dir? Nur die Trainer sehen das.',
    note_sent: 'Gesendet', self_saved: 'Einschätzung gespeichert',
    attendance_rate: 'Anwesenheit', matches: 'Spiele', season: 'Saison 2026/27', last_events: 'Letzte Termine',
    notes_thread: 'Notizen', no_notes: 'Noch keine Notizen.', self_history: 'Selbsteinschätzungen', private_area: 'Privater Bereich: nur der Spieler selbst und die Trainer sehen ihn.',
    record: 'Bilanz', wins: 'S', draws: 'U', losses: 'N', goals_for: 'Tore', goals_against: 'Gegentore', form: 'Form', top_scorers: 'Torjäger',
    table_players: 'Spielerstatistik', export_csv: 'CSV herunterladen', sort_by: 'Sortieren',
    language: 'Sprache', games: 'Spielecke', games_hint: 'Die eigenen Spiele des Vereins für zwischendurch.',
    play: 'Spielen', reset_demo: 'Demodaten zurücksetzen', reset_confirm: 'Alle Demodaten neu laden?',
    about: 'Über den Prototyp', about_text: 'Das ist die erste Version. Die Daten liegen im Moment nur auf diesem Gerät. Nach dem Feedback kommt ein gemeinsamer Server, auf dem alle dieselben Daten sehen.',
    from: 'Von', coach_note: 'Trainernotiz', to_coaches: 'An die Trainer', you: 'Du',
    add_player: 'Spieler hinzufügen', name: 'Name', number: 'Nummer', position: 'Position',
    pos_TW: 'Torwart', pos_AB: 'Abwehr', pos_MF: 'Mittelfeld', pos_ST: 'Sturm',
    today: 'Heute', tomorrow: 'Morgen', days_left: 'in {n} Tagen',
    no_access: 'Du hast keinen Zugriff auf diesen Bereich.', unread: 'neu', view_profile: 'Profil öffnen', all_players: 'Alle Spieler',
    multi_hint: 'Schlagwörter erscheinen jedem in seiner Sprache.', pick_tags: 'Schlagwörter wählen',
    tag_pass: 'Passspiel', tag_touch: 'Ballannahme', tag_position: 'Stellungsspiel', tag_press: 'Pressing', tag_duel: 'Zweikampf', tag_header: 'Kopfball',
    tag_finish: 'Abschluss', tag_stamina: 'Ausdauer', tag_talk: 'Kommunikation', tag_discipline: 'Disziplin', tag_attitude: 'Einstellung', tag_speed: 'Tempo',
    tag_dribble: 'Dribbling', tag_defend: 'Defensive', tag_setpiece: 'Standards', tag_lead: 'Führung',
    fb_training: 'Trainingsinhalt', fb_team: 'Teamklima', fb_tired: 'Ich bin müde', fb_role: 'Meine Rolle', fb_time: 'Trainingszeit', fb_motivation: 'Motivation',
  },
  en: {
    appName: 'TTSC Team', tagline: 'Club records and player development',
    tab_home: 'Home', tab_cal: 'Calendar', tab_team: 'Squad', tab_stats: 'Stats', tab_me: 'Me',
    games_usage: 'Who plays what', plays_n: '{n}× · {p} people', last_played: 'last', no_plays: 'Nobody has played yet.', my_games: 'My games', my_games_hint: 'When you build something new, add its link here. With "Only me" only you see it, to test first; when it is ready: "Open to everyone".', aud_admin: 'Only me (test)', aud_all: 'Everyone', publish_game: 'Open to everyone', hide_game: 'Hide', add_game: 'Add game', usage_results_hint: 'Scores and accuracy are on the player page, in the football IQ card.', game_name: 'Name', game_link: 'Link', game_desc: 'Short description', game_audience: 'Who sees it', game_invalid: 'Needs a name and a link starting with https://', game_added: 'Game added', test_badge: 'Test', motm: 'Player of the match', raters_n: '{n} rated', rate_players: 'Rate the players', rate_edit: 'Change my ratings', rate_info: '{n} rated · voting closes {until}', my_rating: 'Your average:', ratings_table: 'Ratings', only_coach_admin: 'only coaches and the admin see this', rate_hint: 'Give everyone who played 1–10 (yourself included). Your ratings stay secret; the best average is player of the match, ties go to goals, assists, minutes and cards.', rate_none: 'Rate at least one player', rate_saved: 'Ratings saved', rate_closed: 'Voting is not open right now', motm_season: 'Player of the match · season', mod_tasks: 'Tasks', task_new: 'New task', task_all: 'All players', task_some: '{n} players', task_pick: 'Chosen players', task_target: 'Target', task_due: 'Due', task_none: 'You have no tasks right now.', task_none_staff: 'No tasks yet. You can give players tasks at any time: running, video, homework…', task_done: 'Done', task_late: 'Overdue', task_enter: 'Enter my progress', task_change: 'Change', task_mark: 'Done', task_undo: 'Undo', task_done_list: 'Done', task_open: 'open', task_delete: 'Delete task', task_sure: 'Sure? Tap again', task_title: 'Task', task_title_ph: 'e.g. run 15 km', task_body: 'Description', task_target_f: 'Target (optional)', task_unit: 'Unit', task_due_f: 'Due (optional)', task_for: 'For whom', task_need_title: 'Give the task a name', task_need_player: 'Choose at least one player', task_sent: 'Task sent', task_amount: 'How much did you do? (target {target} {unit})', task_note: 'Note (optional)', task_need_amount: 'Enter a number', task_saved: 'Saved', iq_league: 'Football IQ league · this week', iq_games_n: '{n}/4 games', iq_league_empty: 'Nobody has played this week yet. Be the first!', iq_league_hint: 'Per game your best result of the week counts: accuracy × level (medium 1.25, hard 1.5). Play all four, 600 points at most. A new week starts every Monday.', iq_last_winner: "Last week's winner: {name} ({points}).", mod_tips: 'Predictions', tip_matches: 'Matches', tip_table: 'Table', tip_bonus: 'Bonus', tip_rules: 'Exact score 4, goal difference 3, result 2 points. A joker doubles · {n} jokers left. Tips stay hidden until kick-off.', tip_none_open: 'No match to tip right now. Matches appear here when the season resumes.', tip_played: 'Played matches', tip_joker: 'Joker ×2', tip_change: 'Change', tip_save: 'Tip', tip_yours: 'Your tip: {tip}', tip_running: 'In play', tip_no_tip: 'No tip', tip_dist: '{n} tips · most common: {top}', tip_exact_n: '{n} exact · {t} matches', tip_season: 'Season', tip_week: 'Last week', tip_table_empty: 'No points yet. The table fills after the first match.', tip_pts: 'points', tip_need: 'Pick a value first', tip_saved: 'Saved', tip_closed: 'Too late, it’s closed', tip_home: 'Make your prediction', bonus_hint: 'Season questions: answer before the deadline, right answers count in the season table.', bonus_empty: 'No questions yet.', bonus_new: 'Add question', bonus_q: 'Question', bonus_q_ph: 'e.g. Where do we finish?', bonus_choices: 'Choices (comma-separated; empty = free answer)', bonus_closes: 'Deadline', bonus_need_q: 'Write the question', bonus_until: 'Until {d}', bonus_yours: 'Your answer: {a}', bonus_none: 'No answer', bonus_answer: 'Correct: {a}', bonus_set: 'Set the right answer', live_now: 'LIVE', live_ht: 'Half-time', live_end: 'Full time', live_src: 'Source: fussball.de live ticker', badges: 'Badges', badge_new: 'New badge!', bd_train10: 'Training Regular', bd_train10_d: '10 trainings attended', bd_iron: 'Iron Man', bd_iron_d: '90% of trainings attended', bd_goal1: 'First Goal', bd_goal1_d: 'Scored your first goal', bd_hattrick: 'Hat-trick', bd_hattrick_d: '3 goals in one match', bd_goals10: 'Goal Machine', bd_goals10_d: '10 goals', bd_assist5: 'Playmaker', bd_assist5_d: '5 assists', bd_motm1: 'Player of the Match', bd_motm1_d: 'Player of the match once', bd_motm3: 'Star', bd_motm3_d: '3× player of the match', bd_tasks5: 'Task Master', bd_tasks5_d: '5 coach tasks done', bd_exact1: 'Oracle', bd_exact1_d: 'Tipped an exact score', bd_exact3: 'Prediction Pro', bd_exact3_d: '3 exact scores', bd_jury5: 'Jury', bd_jury5_d: 'Rated players in 5 matches', bd_iqweek: 'Brain of the Week', bd_iqweek_d: 'Won a week of the football-IQ league', bd_iq300: 'Tactical Mind', bd_iq300_d: '300+ IQ points in a week', awards: 'Awards', aw_title_race: 'Season {s} · who leads?', aw_title_done: 'Season awards {s}', aw_race_hint: 'Awarded at the end of the season. Live until then.', aw_announced: 'Announced on {d}', aw_none: 'Nobody yet', aw_announce: 'Announce the awards', aw_sure: 'Sure? Everyone gets a notification', aw_sent: 'Announced, notification sent', aw_home: 'The season awards are out!', aw_home_sub: 'See the winners', aw_u_goals: 'goals', aw_u_assists: 'assists', aw_u_trainings: 'trainings', aw_u_pts: 'points', aw_boot: 'Top Scorer', aw_boot_d: 'Most goals (tie: fewer minutes)', aw_assists: 'Assist King', aw_assists_d: 'Most assists', aw_motm: 'Player of the Season', aw_motm_d: 'Most times player of the match', aw_engine: 'The Engine', aw_engine_d: 'Most minutes played', aw_trainer: 'Training Champion', aw_trainer_d: 'Most trainings attended', aw_fair: 'Fair Play', aw_fair_d: 'At least 5 matches, no card, most minutes', aw_tips: 'Prediction Champion', aw_tips_d: 'Top of the season prediction table', mod_share: 'Graphics Studio', gfx_intro: 'Make images for Instagram, WhatsApp and more. A photo you add stays on your phone.', gfx_club: 'Club graphics', gfx_mine: 'My graphics', gfx_nothing: 'Nothing for this yet', gfx_nophoto: 'Remove photo', gfx_t_pre: 'Before the match (MATCHDAY)', gfx_d_pre: 'Announce the next match', gfx_t_end: 'After the match (ENDSTAND)', gfx_d_end: 'Score and scorers', gfx_t_motm: 'Player of the match', gfx_d_motm: 'Voted by the club', gfx_t_table: 'League table', gfx_d_table: 'Current table from fussball.de', gfx_t_scorers: 'Top scorers', gfx_d_scorers: 'The season’s scorers', gfx_t_award: 'Season award', gfx_d_award: 'Top scorer, player of the season and more', gfx_t_badge: 'My badge', gfx_d_badge: 'Share a badge you earned', gfx_t_mystats: 'My season', gfx_d_mystats: 'Matches, goals, assists, minutes, training', gfx_t_mytip: 'My prediction', gfx_d_mytip: 'Your tip or your season rank', gfx_t_tiprank: 'My rank in the prediction game', gfx_t_iq: 'My football IQ', gfx_d_iq: 'Weekly points and rank', iq_this_week: 'This week', iq_last_week: 'Last week', gfx_for: 'For whom', story_add: 'Add story', story_mine: 'You', story_new: 'New story', story_min: '{n} min', story_h: '{n} h', story_pick: 'Pick or take a photo', story_style_club: 'Club frame', story_style_plain: 'Plain', story_cap_ph: 'Write something…', story_post: 'Share as story (24 h)', story_rules: 'Only club members see the story; it is deleted after 24 hours. Photos of others only with their consent.', story_posted: 'Story shared', story_fail: 'That did not work, try again', story_from_gfx: 'Share as story', story_viewers: 'viewed', story_noviews: 'Nobody yet', story_reported: 'Reported', story_report_sure: 'Report as inappropriate?', story_deleted: 'Story deleted', gfx_t_photo: 'My photo', gfx_d_photo: 'Your photo in the club frame', se_hint: 'Drag with a finger, pinch to resize', se_photo: 'Photo', se_filter: 'Filter', se_text: 'Text', se_sticker: 'Sticker', se_change: 'Change photo', se_caption: 'Caption', se_zoom: 'Zoom', se_bright: 'Brightness', se_contrast: 'Contrast', se_text_ph: 'Your text…', se_add: 'Add', se_bg: 'Red background', se_crest: 'Crest', se_score: 'Last score', se_size: 'Size', se_del: 'Remove', filt_none: 'Original', filt_club: 'Club red', filt_bw: 'Black & white', filt_warm: 'Warm', filt_cool: 'Cool', filt_vivid: 'Vivid', filt_fade: 'Faded', jump_share: 'Share', home_next: 'Up next', home_modules: 'Sections', sl_next: 'Next match', sl_last: 'Last match', sl_table: 'Table', sl_scorers: 'Our scorers', sl_tips: 'Predictions · season', sl_today: 'today', sl_tomorrow: 'tomorrow', sl_in_days: 'in {n} days', sl_points: '{n} points', sl_your_rank: 'You are {n}.', sl_cta_tip: 'Make your tip', sl_cta_rate: 'Rate the players', sl_cta_play: 'Play', sl_cta_make: 'Make a graphic', sl_cta_shop: 'Go to the shop', sl_cta_site: 'Open the website', sl_cta_more: 'More', sl_studio_t: 'Make your own story and graphic', sl_shop_t: 'Kits and fan gear', sl_shop_s: 'The official club shop', sl_site_t: 'The club website', sl_site_s: 'Team, board, contact', slides_manage: 'Home slides', slides_hint: 'Add your own slides to the home screen: a shop item, a press article, an announcement. The app’s own slides come by themselves.', slide_new: 'New slide', slide_img: 'Pick a picture (optional)', slide_title: 'Title', slide_sub: 'Line below', slide_link: 'Link', slide_link_hint: 'An address starting with https:// (or #/… in the app)', slide_until: 'Until', slide_need: 'Write a title', slides_empty: 'No own slides yet', nav_home: 'Home', nav_menu: 'Menu', nav_admin: 'Admin', av_add: 'Add profile photo', av_change: 'Change photo', av_remove: 'Remove photo', av_saved: 'Profile photo saved', hero_next: '{n} days to the next match', hero_msgs: '{n} new messages', cd_dh: '{d} days · {h} h', cd_hm: '{h} h · {m} min', mc_home: 'Home', mc_away: 'Away', mc_win: '{c} win', mc_tips: 'from {n} tips', nx_title: 'Coming up', nx_all: 'See all', nx_last: 'Last result', res_w: 'Win', res_d: 'Draw', res_l: 'Loss', totw_title: 'Team of the week', totw_hint: "The best per position from the club's ratings. The marks stay private.", totw_none: 'Not enough ratings for this match', mc_pct: '{w}%', mod_album: 'Club album', mod_deck: 'Presentation', album_hint: "The club's lasting photos. Stories shared as the club are kept here too. Only club members see them.", album_upload: 'Add photos', album_day: 'Date', album_empty: 'The album is still empty', album_uploading: 'Uploading {n} photos…', album_added: '{n} photos added', album_delete: 'Delete photo', club_posters: 'Club account', club_posters_hint: 'These people may post stories as "{c}", add album photos and make presentations.', story_as_club: 'Share as {c} (also kept in the album)', deck_hint: "Pick a date range; the slides are made from the app's data and the album photos. Show full screen on a projector, or save as PDF or PowerPoint.", deck_title: 'Title', deck_from: 'From', deck_to: 'To', deck_closing: 'Closing line', deck_slides: 'Slides ({n})', deck_play: 'Start presentation', dk_cover: 'Cover', dk_bilanz: 'Record', dk_results: 'Matches', dk_goals: 'Scorers', dk_assists: 'Assists', dk_motm: 'Player of the match', dk_training: 'Training', dk_tips: 'Predictions', dk_photos: 'Photos', dk_closing: 'Closing', role_member: 'Member', role_player: 'Player', role_coach: 'Coach', role_board: 'Board',
    login_title: 'Who are you?', login_hint: 'Prototype: pick anyone to see that role\'s screens.',
    hello: 'Hi', switchUser: 'Switch person',
    training: 'Training', match: 'Match', home: 'Home', away: 'Away', vs: 'vs',
    next_event: 'Next up', no_events: 'Nothing planned',
    rsvp_yes: 'I\'m in', rsvp_no: 'Can\'t make it', rsvp_open: 'No answer', your_answer: 'Your answer',
    pick_reason: 'Why can\'t you come?', note_optional: 'Note (optional)', save: 'Save', cancel: 'Cancel', close: 'Close', send: 'Send', delete: 'Delete',
    reason_work: 'Work', reason_school: 'School', reason_sick: 'Sick', reason_injured: 'Injured', reason_family: 'Family', reason_travel: 'Travel', reason_other: 'Other',
    avail_title: 'Your status', avail_fit: 'Available', avail_limited: 'Limited', avail_injured: 'Injured',
    coming: 'in', not_coming: 'out', open: 'open',
    alert_low_squad: '{n} players confirmed. You need at least {min} for the match.', alert_open: '{n} players haven\'t answered yet.',
    alert_missed: '{name} missed the last {n} trainings.', alert_injured: 'Injured: {names}',
    coach_alerts: 'Coach alerts', all_good: 'Everything looks fine.',
    new_notes: 'New notes for you', new_feedback: 'Feedback from players',
    to_assess: 'Rate yourself', assess_prompt: 'How did {event} go?',
    upcoming: 'Upcoming', past: 'Past', new_event: 'New event', type: 'Type', date: 'Date', time: 'Time', place: 'Place', opponent: 'Opponent', note: 'Note',
    repeat_weekly: 'Repeat weekly (4 weeks)',
    responses: 'Responses', attendance: 'Attendance', confirm_attendance: 'Confirm attendance', attendance_saved: 'Attendance saved',
    attended: 'Came', missed: 'Missed', match_report: 'Match report', score: 'Score', us: 'Us', them: 'Them',
    minutes: 'Min', goals: 'Goals', assists: 'Ast', yellow: 'Yel', red: 'Red', played: 'Played',
    enter_score: 'Enter score', score_saved: 'Score saved', score_hint: 'Enter the score after the match so the full-time graphic is ready at once. The fussball.de score also arrives by itself in the evening.', report_saved: 'Match report saved', report_hint: 'Tick who played, then only fix what differs. 30 seconds.',
    write_note: 'Write a note', note_to: 'Note for {name}', private_hint: 'Only the player and the coaches see this note.',
    went_well: 'Went well', to_improve: 'To improve', rating: 'Your rating', feedback_coach: 'Feedback to coach',
    feedback_hint: 'Training, team, how are you doing? Only coaches see this.',
    note_sent: 'Sent', self_saved: 'Your rating is saved',
    attendance_rate: 'Attendance', matches: 'Matches', season: 'Season 2026/27', last_events: 'Recent events',
    notes_thread: 'Notes', no_notes: 'No notes yet.', self_history: 'Self ratings', private_area: 'Private: only the player and the coaches see this.',
    record: 'Record', wins: 'W', draws: 'D', losses: 'L', goals_for: 'Scored', goals_against: 'Conceded', form: 'Form', top_scorers: 'Top scorers',
    table_players: 'Player stats', export_csv: 'Download CSV', sort_by: 'Sort',
    language: 'Language', games: 'Game corner', games_hint: 'The club\'s own games for in between.',
    play: 'Play', reset_demo: 'Reset demo data', reset_confirm: 'Reload all demo data?',
    about: 'About this prototype', about_text: 'This is the first version. Data is stored on this device only for now. After your feedback we move to a shared server where everyone sees the same data.',
    from: 'From', coach_note: 'Coach note', to_coaches: 'To the coaches', you: 'You',
    add_player: 'Add player', name: 'Name', number: 'Number', position: 'Position',
    pos_TW: 'Goalkeeper', pos_AB: 'Defence', pos_MF: 'Midfield', pos_ST: 'Attack',
    today: 'Today', tomorrow: 'Tomorrow', days_left: 'in {n} days',
    no_access: 'You don\'t have access to this.', unread: 'new', view_profile: 'Open profile', all_players: 'All players',
    multi_hint: 'Tags appear to everyone in their own language.', pick_tags: 'Pick tags',
    tag_pass: 'Passing', tag_touch: 'First touch', tag_position: 'Positioning', tag_press: 'Pressing', tag_duel: 'Duels', tag_header: 'Headers',
    tag_finish: 'Finishing', tag_stamina: 'Stamina', tag_talk: 'Communication', tag_discipline: 'Discipline', tag_attitude: 'Attitude', tag_speed: 'Pace',
    tag_dribble: 'Dribbling', tag_defend: 'Defending', tag_setpiece: 'Set pieces', tag_lead: 'Leadership',
    fb_training: 'Training content', fb_team: 'Team spirit', fb_tired: 'I\'m tired', fb_role: 'My role', fb_time: 'Training time', fb_motivation: 'Motivation',
  },
  fr: {
    appName: "TTSC Équipe", tagline: "Le suivi du club, la progression du joueur",
    tab_home: "Accueil", tab_cal: "Calendrier", tab_team: "Effectif", tab_stats: "Stats", tab_me: "Moi",
    games_usage: 'Qui joue à quoi', plays_n: '{n}× · {p} personnes', last_played: 'dernière fois', no_plays: "Personne n'a encore joué.", my_games: 'Mes jeux', my_games_hint: "Quand tu crées quelque chose de nouveau, ajoute son lien ici. Avec « Moi seul », toi seul le vois pour tester ; quand c'est prêt : « Ouvrir à tous ».", aud_admin: 'Moi seul (test)', aud_all: 'Tout le monde', publish_game: 'Ouvrir à tous', hide_game: 'Masquer', add_game: 'Ajouter un jeu', usage_results_hint: 'Les scores et la précision sont sur la page du joueur, dans la carte QI football.', game_name: 'Nom', game_link: 'Lien', game_desc: 'Courte description', game_audience: 'Qui le voit', game_invalid: 'Il faut un nom et un lien commençant par https://', game_added: 'Jeu ajouté', test_badge: 'Test', motm: 'Joueur du match', raters_n: '{n} ont noté', rate_players: 'Noter les joueurs', rate_edit: 'Modifier mes notes', rate_info: '{n} ont noté · vote jusqu’au {until}', my_rating: 'Ta moyenne :', ratings_table: 'Notes', only_coach_admin: 'visible seulement par les entraîneurs et l’admin', rate_hint: 'Donne 1 à 10 à chaque joueur qui a joué (toi compris). Tes notes restent secrètes ; la meilleure moyenne est joueur du match, en cas d’égalité : buts, passes, minutes et cartons.', rate_none: 'Note au moins un joueur', rate_saved: 'Notes enregistrées', rate_closed: 'Le vote n’est pas ouvert en ce moment', motm_season: 'Joueur du match · saison', mod_tasks: 'Tâches', task_new: 'Nouvelle tâche', task_all: 'Tous les joueurs', task_some: '{n} joueurs', task_pick: 'Joueurs choisis', task_target: 'Objectif', task_due: 'Avant le', task_none: "Tu n'as pas de tâche en ce moment.", task_none_staff: 'Pas encore de tâche. Tu peux donner des tâches aux joueurs à tout moment : course, vidéo, devoirs…', task_done: 'Fait', task_late: 'En retard', task_enter: 'Saisir mon avancée', task_change: 'Modifier', task_mark: 'Fait', task_undo: 'Annuler', task_done_list: 'Terminées', task_open: 'ouvert', task_delete: 'Supprimer la tâche', task_sure: 'Sûr ? Touche encore', task_title: 'Tâche', task_title_ph: 'p. ex. courir 15 km', task_body: 'Description', task_target_f: 'Objectif (facultatif)', task_unit: 'Unité', task_due_f: 'Avant le (facultatif)', task_for: 'Pour qui', task_need_title: 'Donne un nom à la tâche', task_need_player: 'Choisis au moins un joueur', task_sent: 'Tâche envoyée', task_amount: 'Combien as-tu fait ? (objectif {target} {unit})', task_note: 'Note (facultatif)', task_need_amount: 'Entre un nombre', task_saved: 'Enregistré', iq_league: 'Ligue QI football · cette semaine', iq_games_n: '{n}/4 jeux', iq_league_empty: "Personne n'a encore joué cette semaine. Sois le premier !", iq_league_hint: 'Pour chaque jeu, ton meilleur résultat de la semaine compte : précision × niveau (moyen 1,25, difficile 1,5). Joue aux quatre, 600 points au maximum. Nouvelle semaine chaque lundi.', iq_last_winner: 'Vainqueur de la semaine dernière : {name} ({points}).', mod_tips: 'Pronostics', tip_matches: 'Matchs', tip_table: 'Classement', tip_bonus: 'Bonus', tip_rules: 'Score exact 4, écart 3, vainqueur 2 points. Le joker double · {n} jokers restants. Pronostics cachés jusqu’au coup d’envoi.', tip_none_open: 'Aucun match à pronostiquer pour l’instant. Les matchs apparaîtront à la reprise.', tip_played: 'Matchs joués', tip_joker: 'Joker ×2', tip_change: 'Modifier', tip_save: 'Pronostiquer', tip_yours: 'Ton pronostic : {tip}', tip_running: 'En cours', tip_no_tip: 'Pas de pronostic', tip_dist: '{n} pronostics · le plus fréquent : {top}', tip_exact_n: '{n} exacts · {t} matchs', tip_season: 'Saison', tip_week: 'Dernière semaine', tip_table_empty: 'Pas encore de points. Le classement se remplit après le premier match.', tip_pts: 'points', tip_need: 'Choisis d’abord une valeur', tip_saved: 'Enregistré', tip_closed: 'Trop tard, c’est fermé', tip_home: 'Fais ton pronostic', bonus_hint: 'Questions de saison : réponds avant la date limite, les bonnes réponses comptent au classement.', bonus_empty: 'Pas encore de questions.', bonus_new: 'Ajouter une question', bonus_q: 'Question', bonus_q_ph: 'ex. À quelle place finissons-nous ?', bonus_choices: 'Choix (séparés par virgule ; vide = réponse libre)', bonus_closes: 'Date limite', bonus_need_q: 'Écris la question', bonus_until: 'Jusqu’au {d}', bonus_yours: 'Ta réponse : {a}', bonus_none: 'Pas de réponse', bonus_answer: 'Bonne réponse : {a}', bonus_set: 'Saisir la bonne réponse', live_now: 'EN DIRECT', live_ht: 'Mi-temps', live_end: 'Terminé', live_src: 'Source : direct fussball.de', badges: 'Badges', badge_new: 'Nouveau badge !', bd_train10: 'Assidu', bd_train10_d: '10 entraînements suivis', bd_iron: 'Homme de fer', bd_iron_d: '90 % des entraînements', bd_goal1: 'Premier but', bd_goal1_d: 'Premier but marqué', bd_hattrick: 'Coup du chapeau', bd_hattrick_d: '3 buts dans un match', bd_goals10: 'Buteur', bd_goals10_d: '10 buts', bd_assist5: 'Passeur', bd_assist5_d: '5 passes décisives', bd_motm1: 'Homme du match', bd_motm1_d: 'Une fois homme du match', bd_motm3: 'Star', bd_motm3_d: '3× homme du match', bd_tasks5: 'Bosseur', bd_tasks5_d: '5 tâches du coach faites', bd_exact1: 'Devin', bd_exact1_d: 'Un score exact pronostiqué', bd_exact3: 'Roi du prono', bd_exact3_d: '3 scores exacts', bd_jury5: 'Jury', bd_jury5_d: 'Noté les joueurs sur 5 matchs', bd_iqweek: 'Cerveau de la semaine', bd_iqweek_d: 'Vainqueur d’une semaine de la ligue QI foot', bd_iq300: 'Génie tactique', bd_iq300_d: '300+ points QI en une semaine', awards: 'Trophées', aw_title_race: 'Saison {s} · qui mène ?', aw_title_done: 'Trophées de la saison {s}', aw_race_hint: 'Remis en fin de saison. En direct jusque-là.', aw_announced: 'Annoncés le {d}', aw_none: 'Personne encore', aw_announce: 'Annoncer les trophées', aw_sure: 'Sûr ? Tout le monde sera notifié', aw_sent: 'Annoncés, notification envoyée', aw_home: 'Les trophées sont là !', aw_home_sub: 'Découvre les gagnants', aw_u_goals: 'buts', aw_u_assists: 'passes', aw_u_trainings: 'entraînements', aw_u_pts: 'points', aw_boot: 'Meilleur buteur', aw_boot_d: 'Le plus de buts (égalité : moins de minutes)', aw_assists: 'Roi des passes', aw_assists_d: 'Le plus de passes décisives', aw_motm: 'Homme de la saison', aw_motm_d: 'Le plus souvent homme du match', aw_engine: 'Le moteur', aw_engine_d: 'Le plus de minutes jouées', aw_trainer: 'Champion de l’entraînement', aw_trainer_d: 'Le plus d’entraînements suivis', aw_fair: 'Fair-play', aw_fair_d: '5 matchs min., aucun carton, le plus de minutes', aw_tips: 'Roi du prono', aw_tips_d: 'Premier du classement des pronos', mod_share: 'Studio visuels', gfx_intro: 'Crée des images pour Instagram, WhatsApp, etc. Ta photo reste sur ton téléphone.', gfx_club: 'Visuels du club', gfx_mine: 'Mes visuels', gfx_nothing: 'Rien pour l’instant', gfx_nophoto: 'Retirer la photo', gfx_t_pre: 'Avant-match (MATCHDAY)', gfx_d_pre: 'Annonce du prochain match', gfx_t_end: 'Après-match (ENDSTAND)', gfx_d_end: 'Score et buteurs', gfx_t_motm: 'Homme du match', gfx_d_motm: 'Élu par le club', gfx_t_table: 'Classement', gfx_d_table: 'Classement actuel (fussball.de)', gfx_t_scorers: 'Buteurs', gfx_d_scorers: 'Les buteurs de la saison', gfx_t_award: 'Trophée de la saison', gfx_d_award: 'Meilleur buteur, homme de la saison…', gfx_t_badge: 'Mon badge', gfx_d_badge: 'Partage un badge gagné', gfx_t_mystats: 'Ma saison', gfx_d_mystats: 'Matchs, buts, passes, minutes, entraînement', gfx_t_mytip: 'Mon prono', gfx_d_mytip: 'Ton prono ou ton rang', gfx_t_tiprank: 'Mon rang au prono', gfx_t_iq: 'Mon QI foot', gfx_d_iq: 'Points et rang de la semaine', iq_this_week: 'Cette semaine', iq_last_week: 'Semaine dernière', gfx_for: 'Pour qui', story_add: 'Ajouter', story_mine: 'Toi', story_new: 'Nouvelle story', story_min: '{n} min', story_h: '{n} h', story_pick: 'Choisir ou prendre une photo', story_style_club: 'Cadre du club', story_style_plain: 'Simple', story_cap_ph: 'Écris quelque chose…', story_post: 'Partager en story (24 h)', story_rules: 'Seuls les membres du club la voient ; supprimée après 24 h. Photos d’autres personnes seulement avec leur accord.', story_posted: 'Story partagée', story_fail: 'Échec, réessaie', story_from_gfx: 'Partager en story', story_viewers: 'vues', story_noviews: 'Personne encore', story_reported: 'Signalée', story_report_sure: 'Signaler ?', story_deleted: 'Story supprimée', gfx_t_photo: 'Ma photo', gfx_d_photo: 'Ta photo dans le cadre du club', se_hint: 'Glisse avec un doigt, pince pour agrandir', se_photo: 'Photo', se_filter: 'Filtre', se_text: 'Texte', se_sticker: 'Sticker', se_change: 'Changer la photo', se_caption: 'Légende', se_zoom: 'Zoom', se_bright: 'Luminosité', se_contrast: 'Contraste', se_text_ph: 'Ton texte…', se_add: 'Ajouter', se_bg: 'Fond rouge', se_crest: 'Blason', se_score: 'Dernier score', se_size: 'Taille', se_del: 'Retirer', filt_none: 'Original', filt_club: 'Rouge club', filt_bw: 'Noir et blanc', filt_warm: 'Chaud', filt_cool: 'Froid', filt_vivid: 'Vif', filt_fade: 'Fané', jump_share: 'Partager', home_next: 'Prochainement', home_modules: 'Rubriques', sl_next: 'Prochain match', sl_last: 'Dernier match', sl_table: 'Classement', sl_scorers: 'Nos buteurs', sl_tips: 'Pronos · saison', sl_today: 'aujourd’hui', sl_tomorrow: 'demain', sl_in_days: 'dans {n} jours', sl_points: '{n} points', sl_your_rank: 'Tu es {n}e', sl_cta_tip: 'Pronostiquer', sl_cta_rate: 'Noter les joueurs', sl_cta_play: 'Jouer', sl_cta_make: 'Créer', sl_cta_shop: 'Vers la boutique', sl_cta_site: 'Ouvrir le site', sl_cta_more: 'Plus', sl_studio_t: 'Crée ta story et ton visuel', sl_shop_t: 'Maillots et articles', sl_shop_s: 'La boutique officielle', sl_site_t: 'Le site du club', sl_site_s: 'Équipe, comité, contact', slides_manage: 'Diapos d’accueil', slides_hint: 'Ajoute tes diapos : article de boutique, presse, annonce. Celles de l’app viennent toutes seules.', slide_new: 'Nouvelle diapo', slide_img: 'Choisir une image (option)', slide_title: 'Titre', slide_sub: 'Sous-titre', slide_link: 'Lien', slide_link_hint: 'Adresse en https:// (ou #/… dans l’app)', slide_until: 'Jusqu’au', slide_need: 'Écris un titre', slides_empty: 'Pas encore de diapos', nav_home: 'Accueil', nav_menu: 'Menu', nav_admin: 'Gestion', av_add: 'Ajouter une photo', av_change: 'Changer la photo', av_remove: 'Retirer la photo', av_saved: 'Photo enregistrée', hero_next: 'Prochain match dans {n} j', hero_msgs: '{n} nouveaux messages', cd_dh: '{d} j · {h} h', cd_hm: '{h} h · {m} min', mc_home: 'Domicile', mc_away: 'Extérieur', mc_win: 'victoire {c}', mc_tips: 'sur {n} pronos', nx_title: 'À venir', nx_all: 'Tout voir', nx_last: 'Dernier résultat', res_w: 'Victoire', res_d: 'Nul', res_l: 'Défaite', totw_title: 'Équipe de la semaine', totw_hint: 'Les meilleurs par poste selon les notes du club. Les notes restent privées.', totw_none: 'Pas assez de notes', mc_pct: '{w} %', mod_album: 'Album du club', mod_deck: 'Présentation', album_hint: 'Les photos durables du club. Les stories du club y sont aussi gardées. Seuls les membres les voient.', album_upload: 'Ajouter des photos', album_day: 'Date', album_empty: 'L’album est encore vide', album_uploading: 'Envoi de {n} photos…', album_added: '{n} photos ajoutées', album_delete: 'Supprimer', club_posters: 'Compte du club', club_posters_hint: 'Ces personnes peuvent publier au nom de « {c} », ajouter des photos et créer des présentations.', story_as_club: 'Publier au nom de {c} (gardé dans l’album)', deck_hint: 'Choisis une période ; les diapos viennent des données et de l’album. Plein écran, PDF ou PowerPoint.', deck_title: 'Titre', deck_from: 'Du', deck_to: 'Au', deck_closing: 'Texte de fin', deck_slides: 'Diapos ({n})', deck_play: 'Lancer', dk_cover: 'Couverture', dk_bilanz: 'Bilan', dk_results: 'Matchs', dk_goals: 'Buteurs', dk_assists: 'Passes', dk_motm: 'Homme du match', dk_training: 'Entraînement', dk_tips: 'Pronos', dk_photos: 'Photos', dk_closing: 'Fin', role_member: 'Membre', role_player: "Joueur", role_coach: "Entraîneur", role_board: "Comité",
    login_title: "Qui es-tu ?", login_hint: "Prototype : choisis n'importe qui pour voir les écrans de ce rôle.",
    hello: "Salut", switchUser: "Changer de personne",
    training: "Entraînement", match: "Match", home: "Domicile", away: "Extérieur", vs: "contre",
    next_event: "Prochain événement", no_events: "Rien de prévu",
    rsvp_yes: "Je viens", rsvp_no: "Je ne peux pas", rsvp_open: "Sans réponse", your_answer: "Ta réponse",
    pick_reason: "Pourquoi tu ne peux pas venir ?", note_optional: "Remarque (facultatif)", save: "Enregistrer", cancel: "Annuler", close: "Fermer", send: "Envoyer", delete: "Supprimer",
    reason_work: "Travail", reason_school: "École", reason_sick: "Malade", reason_injured: "Blessé", reason_family: "Famille", reason_travel: "Voyage", reason_other: "Autre",
    avail_title: "Ton état", avail_fit: "Apte", avail_limited: "Limité", avail_injured: "Blessé",
    coming: "présents", not_coming: "absents", open: "sans réponse",
    alert_low_squad: "{n} joueurs ont confirmé. Il en faut au moins {min} pour le match.", alert_open: "{n} joueurs n'ont pas encore répondu.",
    alert_missed: "{name} a manqué les {n} derniers entraînements.", alert_injured: "Blessés : {names}",
    coach_alerts: "Alertes entraîneur", all_good: "Tout a l'air en ordre.",
    new_notes: "Nouvelles notes pour toi", new_feedback: "Retours des joueurs",
    to_assess: "Auto-évaluation", assess_prompt: "Comment s'est passé {event} ?",
    upcoming: "À venir", past: "Passés", new_event: "Nouvel événement", type: "Type", date: "Date", time: "Heure", place: "Lieu", opponent: "Adversaire", note: "Remarque",
    repeat_weekly: "Répéter chaque semaine (4 semaines)",
    responses: "Réponses", attendance: "Présence", confirm_attendance: "Confirmer la présence", attendance_saved: "Présence enregistrée",
    attended: "Présent", missed: "Absent", match_report: "Feuille de match", score: "Score", us: "Nous", them: "Eux",
    minutes: "Min", goals: "Buts", assists: "Pd", yellow: "Jaune", red: "Rouge", played: "A joué",
    enter_score: 'Saisir le score', score_saved: 'Score enregistré', score_hint: "Saisis le score après le match pour avoir tout de suite le visuel de fin de match. Le score de fussball.de arrive aussi tout seul le soir.", report_saved: "Match enregistré", report_hint: "Coche ceux qui ont joué, puis corrige seulement ce qui diffère. 30 secondes.",
    write_note: "Écrire une note", note_to: "Note pour {name}", private_hint: "Seuls le joueur et les entraîneurs voient cette note.",
    went_well: "Bien passé", to_improve: "À améliorer", rating: "Ta note", feedback_coach: "Retour à l'entraîneur",
    feedback_hint: "Entraînements, équipe, comment ça va ? Seuls les entraîneurs le voient.",
    note_sent: "Envoyé", self_saved: "Ton évaluation est enregistrée",
    attendance_rate: "Présence", matches: "Matchs", season: "Saison 2026/27", last_events: "Derniers événements",
    notes_thread: "Notes", no_notes: "Pas encore de notes.", self_history: "Auto-évaluations", private_area: "Privé : seuls le joueur et les entraîneurs voient ceci.",
    record: "Bilan", wins: "V", draws: "N", losses: "D", goals_for: "Marqués", goals_against: "Encaissés", form: "Forme", top_scorers: "Meilleurs buteurs",
    table_players: "Stats des joueurs", export_csv: "Télécharger le CSV", sort_by: "Trier",
    language: "Langue", games: "Coin jeux", games_hint: "Les jeux du club pour les pauses.",
    play: "Jouer", reset_demo: "Réinitialiser les données de démo", reset_confirm: "Recharger toutes les données de démo ?",
    about: "À propos de ce prototype", about_text: "C'est la première version. Pour l'instant, les données sont enregistrées uniquement sur cet appareil. Après vos retours, nous passerons à un serveur commun où tout le monde voit les mêmes données.",
    from: "De", coach_note: "Note de l'entraîneur", to_coaches: "Aux entraîneurs", you: "Toi",
    add_player: "Ajouter un joueur", name: "Nom", number: "Numéro", position: "Poste",
    pos_TW: "Gardien", pos_AB: "Défense", pos_MF: "Milieu", pos_ST: "Attaque",
    today: "Aujourd'hui", tomorrow: "Demain", days_left: "dans {n} jours",
    no_access: "Tu n'as pas accès à cette section.", unread: "nouveau", view_profile: "Ouvrir le profil", all_players: "Tous les joueurs",
    multi_hint: "Les étiquettes s'affichent pour chacun dans sa langue.", pick_tags: "Choisir des étiquettes",
    tag_pass: "Passes", tag_touch: "Première touche", tag_position: "Placement", tag_press: "Pressing", tag_duel: "Duels", tag_header: "Jeu de tête",
    tag_finish: "Finition", tag_stamina: "Endurance", tag_talk: "Communication", tag_discipline: "Discipline", tag_attitude: "Attitude", tag_speed: "Vitesse",
    tag_dribble: "Dribble", tag_defend: "Défense", tag_setpiece: "Coups de pied arrêtés", tag_lead: "Leadership",
    fb_training: "Contenu des entraînements", fb_team: "Esprit d'équipe", fb_tired: "Je suis fatigué", fb_role: "Mon rôle", fb_time: "Horaire d'entraînement", fb_motivation: "Motivation",
  },
};


// Texts added for the module layout (login, tiles, chat, admin modules).
const EXTRA = {
  tr: {
    role_admin: 'Admin', event: 'Etkinlik', all: 'Hepsi', back: 'Geri',
    login_email: 'E-posta adresin', login_send: 'Giriş kodu gönder', login_soon: 'Sunucuya geçince e-postana tek kullanımlık kod gelecek. Bir kez giriş yaptıktan sonra telefonda açık kalır.',
    login_demo: 'Prototip: kişi seçerek gir', logout: 'Çıkış yap',
    mod_cal: 'Takvim', mod_msg: 'Mesajlar', mod_stats: 'İstatistik', mod_games: 'Oyunlar', mod_players: 'Oyuncu takibi', mod_members: 'Üye takibi', mod_building: 'Kulüp evi', mod_me: 'Profil',
    modules: 'Modüller', for_board: 'Yönetim',
    ch_team: 'Takım sohbeti', ch_board: 'Yönetim sohbeti', ch_notes: 'Notlar', type_message: 'Mesaj yaz…',
    notes_in: 'Gelen', notes_out: 'Giden', pick_player: 'Oyuncu seç', write_to_coach: 'Antrenöre yaz',
    my_stats: 'Benim istatistiğim', team_stats: 'Takım', player_stats_tab: 'Oyuncular',
    event_title: 'Başlık', club_event: 'Kulüp etkinliği',
    members_total: 'Üye', fees_paid: 'Ödedi', fees_open: 'Ödemedi', fees_sum: 'Toplanan', fee_year: 'Aidat {y}',
    m_active: 'Aktif', m_passive: 'Pasif', m_support: 'Destekçi', member_since: 'Üyelik: {y}', add_member: 'Üye ekle', member_type: 'Üyelik türü',
    mark_paid: 'Ödendi', mark_open: 'Açık', only_open: 'Sadece ödemeyenler', app_user: 'Uygulamada', roles_title: 'Roller', role: 'Rol',
    bookings: 'Etkinlikler', repairs: 'Arızalar', add_booking: 'Etkinlik ekle', add_repair: 'Arıza bildir', organizer: 'Düzenleyen', description: 'Açıklama',
    st_open: 'Açık', st_doing: 'Yapılıyor', st_done: 'Tamamlandı', reported_by: 'Bildiren', no_items: 'Kayıt yok.',
    squad_overview: 'Kadro durumu', available_n: '{n} oynayabilir', injured_n: '{n} sakat', limited_n: '{n} kısıtlı',
    games_soon: 'Yeni oyunlar zamanla eklenecek.',
    iq_title: 'Futbol zekası', iq_hint: 'Dört kısa antrenman oyunu: tarama, öngörü, topsuz oyun ve doğru karar. Sonuçların profiline kaydedilir; onları sadece sen ve antrenörler görür.',
    iq_mine: 'Benim futbol zekam', other_games: 'Diğer oyunlar',
    g_omuz: 'Topu almadan önce omzunun üstünden bak', g_sonkare: 'Pas atılmadan önce kime gideceğini oku', g_kornokta: 'Savunmanın kör noktasında pası iste', g_taktik_karar: 'Pozisyon dersleri ve "Sen karar ver"',
    sk_scan: 'Tarama', sk_antic: 'Öngörü', sk_offball: 'Topsuz oyun', sk_decide: 'Karar',
    iq_empty: 'Henüz oynamadın. Bir oyunu bitirince sonucun burada görünür.', iq_none: 'Henüz oyun sonucu yok.',
    iq_played: '{n} oyun', iq_best: 'rekor {n}', iq_saved: 'Sonuç kaydedildi', iq_note: 'Yüzde: son 5 oyunun ortalama isabeti.',
  },
  de: {
    role_admin: 'Admin', event: 'Veranstaltung', all: 'Alle', back: 'Zurück',
    login_email: 'Deine E-Mail-Adresse', login_send: 'Anmeldecode senden', login_soon: 'Mit dem Server bekommst du einen Einmalcode per E-Mail. Nach der ersten Anmeldung bleibst du auf dem Handy angemeldet.',
    login_demo: 'Prototyp: Person wählen', logout: 'Abmelden',
    mod_cal: 'Kalender', mod_msg: 'Nachrichten', mod_stats: 'Statistik', mod_games: 'Spiele', mod_players: 'Spielerübersicht', mod_members: 'Mitglieder', mod_building: 'Vereinsheim', mod_me: 'Profil',
    modules: 'Module', for_board: 'Vorstand',
    ch_team: 'Team-Chat', ch_board: 'Vorstands-Chat', ch_notes: 'Notizen', type_message: 'Nachricht schreiben…',
    notes_in: 'Eingang', notes_out: 'Gesendet', pick_player: 'Spieler wählen', write_to_coach: 'An Trainer schreiben',
    my_stats: 'Meine Statistik', team_stats: 'Team', player_stats_tab: 'Spieler',
    event_title: 'Titel', club_event: 'Vereinsveranstaltung',
    members_total: 'Mitglieder', fees_paid: 'Bezahlt', fees_open: 'Offen', fees_sum: 'Eingenommen', fee_year: 'Beitrag {y}',
    m_active: 'Aktiv', m_passive: 'Passiv', m_support: 'Förderer', member_since: 'Mitglied seit {y}', add_member: 'Mitglied hinzufügen', member_type: 'Mitgliedsart',
    mark_paid: 'Bezahlt', mark_open: 'Offen', only_open: 'Nur offene', app_user: 'In der App', roles_title: 'Rollen', role: 'Rolle',
    bookings: 'Belegung', repairs: 'Mängel', add_booking: 'Termin eintragen', add_repair: 'Mangel melden', organizer: 'Veranstalter', description: 'Beschreibung',
    st_open: 'Offen', st_doing: 'In Arbeit', st_done: 'Erledigt', reported_by: 'Gemeldet von', no_items: 'Keine Einträge.',
    squad_overview: 'Kaderstatus', available_n: '{n} einsatzbereit', injured_n: '{n} verletzt', limited_n: '{n} eingeschränkt',
    games_soon: 'Neue Spiele kommen nach und nach dazu.',
    iq_title: 'Fußballintelligenz', iq_hint: 'Vier kurze Trainingsspiele: Scanning, Antizipation, Spiel ohne Ball und richtige Entscheidungen. Deine Ergebnisse werden in deinem Profil gespeichert; nur du und die Trainer sehen sie.',
    iq_mine: 'Meine Fußballintelligenz', other_games: 'Weitere Spiele',
    g_omuz: 'Vor der Ballannahme über die Schulter schauen', g_sonkare: 'Vor dem Pass lesen, wohin er geht', g_kornokta: 'Im toten Winkel der Abwehr den Ball fordern', g_taktik_karar: 'Positionslektionen und „Du entscheidest“',
    sk_scan: 'Scanning', sk_antic: 'Antizipation', sk_offball: 'Spiel ohne Ball', sk_decide: 'Entscheidung',
    iq_empty: 'Noch nicht gespielt. Nach dem ersten Spiel siehst du hier dein Ergebnis.', iq_none: 'Noch keine Spielergebnisse.',
    iq_played: '{n} Spiele', iq_best: 'Rekord {n}', iq_saved: 'Ergebnis gespeichert', iq_note: 'Prozent: durchschnittliche Trefferquote der letzten 5 Spiele.',
  },
  en: {
    role_admin: 'Admin', event: 'Event', all: 'All', back: 'Back',
    login_email: 'Your email address', login_send: 'Send login code', login_soon: 'With the server you\'ll get a one-time code by email. After the first login you stay signed in on your phone.',
    login_demo: 'Prototype: pick a person', logout: 'Sign out',
    mod_cal: 'Calendar', mod_msg: 'Messages', mod_stats: 'Stats', mod_games: 'Games', mod_players: 'Player tracking', mod_members: 'Members', mod_building: 'Clubhouse', mod_me: 'Profile',
    modules: 'Modules', for_board: 'Board',
    ch_team: 'Team chat', ch_board: 'Board chat', ch_notes: 'Notes', type_message: 'Write a message…',
    notes_in: 'Inbox', notes_out: 'Sent', pick_player: 'Pick a player', write_to_coach: 'Write to coach',
    my_stats: 'My stats', team_stats: 'Team', player_stats_tab: 'Players',
    event_title: 'Title', club_event: 'Club event',
    members_total: 'Members', fees_paid: 'Paid', fees_open: 'Open', fees_sum: 'Collected', fee_year: 'Fees {y}',
    m_active: 'Active', m_passive: 'Passive', m_support: 'Supporter', member_since: 'Member since {y}', add_member: 'Add member', member_type: 'Membership',
    mark_paid: 'Paid', mark_open: 'Open', only_open: 'Only unpaid', app_user: 'In the app', roles_title: 'Roles', role: 'Role',
    bookings: 'Bookings', repairs: 'Repairs', add_booking: 'Add booking', add_repair: 'Report a fault', organizer: 'Organiser', description: 'Description',
    st_open: 'Open', st_doing: 'In progress', st_done: 'Done', reported_by: 'Reported by', no_items: 'Nothing here.',
    squad_overview: 'Squad status', available_n: '{n} available', injured_n: '{n} injured', limited_n: '{n} limited',
    games_soon: 'More games will be added over time.',
    iq_title: 'Football intelligence', iq_hint: 'Four short training games: scanning, anticipation, off-the-ball play and good decisions. Your results are saved to your profile; only you and the coaches see them.',
    iq_mine: 'My football intelligence', other_games: 'More games',
    g_omuz: 'Check your shoulder before you receive', g_sonkare: 'Read where the pass goes before it is played', g_kornokta: 'Call for the ball in the defence’s blind spot', g_taktik_karar: 'Position lessons and “You decide”',
    sk_scan: 'Scanning', sk_antic: 'Anticipation', sk_offball: 'Off the ball', sk_decide: 'Decisions',
    iq_empty: 'Not played yet. Finish a game and your result shows up here.', iq_none: 'No game results yet.',
    iq_played: '{n} games', iq_best: 'best {n}', iq_saved: 'Result saved', iq_note: 'Percent: average accuracy of the last 5 games.',
  },
  fr: {
    role_admin: 'Admin', event: 'Événement', all: 'Tous', back: 'Retour',
    login_email: 'Ton adresse e-mail', login_send: 'Envoyer le code de connexion', login_soon: 'Avec le serveur, tu recevras un code unique par e-mail. Après la première connexion, tu restes connecté sur ton téléphone.',
    login_demo: 'Prototype : choisir une personne', logout: 'Se déconnecter',
    mod_cal: 'Calendrier', mod_msg: 'Messages', mod_stats: 'Stats', mod_games: 'Jeux', mod_players: 'Suivi des joueurs', mod_members: 'Membres', mod_building: 'Club-house', mod_me: 'Profil',
    modules: 'Modules', for_board: 'Comité',
    ch_team: "Chat d'équipe", ch_board: 'Chat du comité', ch_notes: 'Notes', type_message: 'Écrire un message…',
    notes_in: 'Reçues', notes_out: 'Envoyées', pick_player: 'Choisir un joueur', write_to_coach: "Écrire à l'entraîneur",
    my_stats: 'Mes stats', team_stats: 'Équipe', player_stats_tab: 'Joueurs',
    event_title: 'Titre', club_event: 'Événement du club',
    members_total: 'Membres', fees_paid: 'Payé', fees_open: 'Non payé', fees_sum: 'Encaissé', fee_year: 'Cotisation {y}',
    m_active: 'Actif', m_passive: 'Passif', m_support: 'Soutien', member_since: 'Membre depuis {y}', add_member: 'Ajouter un membre', member_type: "Type d'adhésion",
    mark_paid: 'Payé', mark_open: 'Ouvert', only_open: 'Seulement non payés', app_user: "Dans l'appli", roles_title: 'Rôles', role: 'Rôle',
    bookings: 'Réservations', repairs: 'Pannes', add_booking: 'Ajouter une réservation', add_repair: 'Signaler une panne', organizer: 'Organisateur', description: 'Description',
    st_open: 'Ouvert', st_doing: 'En cours', st_done: 'Terminé', reported_by: 'Signalé par', no_items: 'Aucune entrée.',
    squad_overview: "État de l'effectif", available_n: '{n} aptes', injured_n: '{n} blessés', limited_n: '{n} limités',
    games_soon: "D'autres jeux arriveront au fur et à mesure.",
    iq_title: 'Intelligence de jeu', iq_hint: 'Quatre courts jeux d’entraînement : scanning, anticipation, jeu sans ballon et bonnes décisions. Tes résultats sont enregistrés dans ton profil ; seuls toi et les entraîneurs les voient.',
    iq_mine: 'Mon intelligence de jeu', other_games: 'Autres jeux',
    g_omuz: 'Regarde par-dessus l’épaule avant de recevoir', g_sonkare: 'Lis où va la passe avant qu’elle parte', g_kornokta: 'Demande le ballon dans l’angle mort de la défense', g_taktik_karar: 'Leçons par poste et « À toi de décider »',
    sk_scan: 'Scanning', sk_antic: 'Anticipation', sk_offball: 'Jeu sans ballon', sk_decide: 'Décision',
    iq_empty: 'Pas encore joué. Termine une partie et ton résultat apparaîtra ici.', iq_none: 'Pas encore de résultats.',
    iq_played: '{n} parties', iq_best: 'record {n}', iq_saved: 'Résultat enregistré', iq_note: 'Pourcentage : réussite moyenne des 5 dernières parties.',
  },
};
for (const l in EXTRA) Object.assign(T[l], EXTRA[l]);


// Texts for server login and invitations.
const LOGIN = {
 "tr": {
  "login_once": "E-postana bir giriş kodu ya da linki gelecek. Bir kez girdikten sonra açık kalırsın.",
  "login_code_sent": "{email} adresine e-posta gönderdik. İçinde kod varsa buraya yaz, link varsa linke bas. Spam klasörüne de bak.",
  "login_code": "Giriş kodu",
  "login_verify": "Giriş yap",
  "login_other_email": "Başka e-posta",
  "login_try_demo": "Önce demoyu dene",
  "login_back_real": "Gerçek girişe dön",
  "login_wrong": "Kod yanlış ya da süresi dolmuş.",
  "loading": "Yükleniyor…",
  "retry": "Tekrar dene",
  "pending_title": "Davet bekleniyor",
  "pending_text": "Bu e-posta henüz davet listesinde yok. Kulüp yönetimine e-posta adresini ver, seni ekledikten sonra burada \"Tekrar dene\"ye bas.",
  "demo_banner": "Demo modu: uydurma veriler, sadece bu cihazda.",
  "invites_pending": "Davet edildi, henüz girmedi",
  "invite_person": "Kişi davet et",
  "invite_hint": "Kişi bu e-posta ile ilk kez giriş yaptığında uygulamada görünür. Uygulama linkini ona sen gönder.",
  "invite_sent": "Davet kaydedildi",
  "email": "E-posta",
  "in_app": "Uygulamadakiler",
  "sync_error": "Kaydedilemedi"
 },
 "de": {
  "login_once": "Du bekommst einen Code oder Link per E-Mail. Danach bleibst du angemeldet.",
  "login_code_sent": "Wir haben eine E-Mail an {email} geschickt. Code hier eingeben oder auf den Link tippen. Schau auch im Spam-Ordner.",
  "login_code": "Anmeldecode",
  "login_verify": "Anmelden",
  "login_other_email": "Andere E-Mail",
  "login_try_demo": "Erst die Demo ausprobieren",
  "login_back_real": "Zur echten Anmeldung",
  "login_wrong": "Code falsch oder abgelaufen.",
  "loading": "Lädt…",
  "retry": "Erneut versuchen",
  "pending_title": "Einladung fehlt noch",
  "pending_text": "Diese E-Mail ist noch nicht eingeladen. Gib sie dem Vorstand; wenn du eingetragen bist, tippe hier auf „Erneut versuchen“.",
  "demo_banner": "Demo-Modus: erfundene Daten, nur auf diesem Gerät.",
  "invites_pending": "Eingeladen, noch nicht angemeldet",
  "invite_person": "Person einladen",
  "invite_hint": "Die Person erscheint in der App, sobald sie sich zum ersten Mal mit dieser E-Mail anmeldet. Den App-Link schickst du ihr selbst.",
  "invite_sent": "Einladung gespeichert",
  "email": "E-Mail",
  "in_app": "In der App",
  "sync_error": "Nicht gespeichert"
 },
 "en": {
  "login_once": "You'll get a code or a link by email. After that you stay signed in.",
  "login_code_sent": "We sent an email to {email}. Enter the code here or tap the link. Check your spam folder too.",
  "login_code": "Login code",
  "login_verify": "Sign in",
  "login_other_email": "Different email",
  "login_try_demo": "Try the demo first",
  "login_back_real": "Back to real sign-in",
  "login_wrong": "Wrong or expired code.",
  "loading": "Loading…",
  "retry": "Try again",
  "pending_title": "Waiting for an invitation",
  "pending_text": "This email isn't invited yet. Give it to the club board; once you're added, tap “Try again” here.",
  "demo_banner": "Demo mode: invented data, on this device only.",
  "invites_pending": "Invited, not signed in yet",
  "invite_person": "Invite a person",
  "invite_hint": "They appear in the app as soon as they sign in with this email for the first time. Send them the app link yourself.",
  "invite_sent": "Invitation saved",
  "email": "Email",
  "in_app": "In the app",
  "sync_error": "Not saved"
 },
 "fr": {
  "login_once": "Tu recevras un code ou un lien par e-mail. Ensuite, tu restes connecté.",
  "login_code_sent": "Nous avons envoyé un e-mail à {email}. Saisis le code ici ou appuie sur le lien. Regarde aussi dans les spams.",
  "login_code": "Code de connexion",
  "login_verify": "Se connecter",
  "login_other_email": "Autre e-mail",
  "login_try_demo": "Essayer d'abord la démo",
  "login_back_real": "Retour à la vraie connexion",
  "login_wrong": "Code incorrect ou expiré.",
  "loading": "Chargement…",
  "retry": "Réessayer",
  "pending_title": "En attente d'invitation",
  "pending_text": "Cet e-mail n'est pas encore invité. Donne-le au comité ; une fois ajouté, appuie ici sur « Réessayer ».",
  "demo_banner": "Mode démo : données inventées, uniquement sur cet appareil.",
  "invites_pending": "Invités, pas encore connectés",
  "invite_person": "Inviter une personne",
  "invite_hint": "La personne apparaît dans l'appli dès sa première connexion avec cet e-mail. Envoie-lui toi-même le lien de l'appli.",
  "invite_sent": "Invitation enregistrée",
  "email": "E-mail",
  "in_app": "Dans l'appli",
  "sync_error": "Non enregistré"
 }
};
for (const l in LOGIN) Object.assign(T[l], LOGIN[l]);

// Club links and installing the app.
const APP = {
 "tr": {
  "mod_club": "Kulüp",
  "club_since": "1972'den beri Buchen'in futbol kulübü",
  "club_web": "Web sitesi",
  "club_insta": "Instagram",
  "club_shop": "Fanshop",
  "share_app": "Uygulamayı paylaş",
  "share_text": "TTSC Buchen takım uygulaması",
  "link_copied": "Link kopyalandı",
  "install_title": "Uygulamayı ana ekrana ekle",
  "install_now": "Yükle",
  "install_ios": "Safari'de alttaki Paylaş düğmesine bas, sonra \"Ana Ekrana Ekle\".",
  "install_other": "Tarayıcı menüsünden \"Ana ekrana ekle\" ya da \"Uygulamayı yükle\".",
  "update_ready": "Yeni sürüm hazır, yenilemek için dokun"
 },
 "de": {
  "mod_club": "Verein",
  "club_since": "Fußball in Buchen seit 1972",
  "club_web": "Webseite",
  "club_insta": "Instagram",
  "club_shop": "Fanshop",
  "share_app": "App teilen",
  "share_text": "Die Team-App des TTSC Buchen",
  "link_copied": "Link kopiert",
  "install_title": "App zum Startbildschirm hinzufügen",
  "install_now": "Installieren",
  "install_ios": "In Safari unten auf Teilen tippen, dann „Zum Home-Bildschirm“.",
  "install_other": "Im Browsermenü „Zum Startbildschirm hinzufügen“ oder „App installieren“.",
  "update_ready": "Neue Version bereit, zum Aktualisieren tippen"
 },
 "en": {
  "mod_club": "Club",
  "club_since": "Buchen's football club since 1972",
  "club_web": "Website",
  "club_insta": "Instagram",
  "club_shop": "Fan shop",
  "share_app": "Share the app",
  "share_text": "The TTSC Buchen team app",
  "link_copied": "Link copied",
  "install_title": "Add the app to your home screen",
  "install_now": "Install",
  "install_ios": "In Safari tap Share at the bottom, then “Add to Home Screen”.",
  "install_other": "In the browser menu: “Add to home screen” or “Install app”.",
  "update_ready": "New version ready, tap to reload"
 },
 "fr": {
  "mod_club": "Club",
  "club_since": "Le club de foot de Buchen depuis 1972",
  "club_web": "Site web",
  "club_insta": "Instagram",
  "club_shop": "Boutique",
  "share_app": "Partager l'appli",
  "share_text": "L'appli d'équipe du TTSC Buchen",
  "link_copied": "Lien copié",
  "install_title": "Ajouter l'appli à l'écran d'accueil",
  "install_now": "Installer",
  "install_ios": "Dans Safari, touche Partager en bas, puis « Sur l'écran d'accueil ».",
  "install_other": "Dans le menu du navigateur : « Ajouter à l'écran d'accueil » ou « Installer l'appli ».",
  "update_ready": "Nouvelle version prête, touche pour recharger"
 }
};
for (const l in APP) Object.assign(T[l], APP[l]);

// League table texts.
const LEAGUE_T = {"tr": {"lt_title": "Lig tablosu", "lt_played": "O", "lt_goals": "Gol", "lt_pts": "P", "lt_source": "Kaynak: fussball.de · {date}", "club_fussball": "Maçlar ve tablo"}, "de": {"lt_title": "Tabelle", "lt_played": "Sp", "lt_goals": "Tore", "lt_pts": "Pkt", "lt_source": "Quelle: fussball.de · {date}", "club_fussball": "Spiele und Tabelle"}, "en": {"lt_title": "League table", "lt_played": "P", "lt_goals": "Goals", "lt_pts": "Pts", "lt_source": "Source: fussball.de · {date}", "club_fussball": "Fixtures and table"}, "fr": {"lt_title": "Classement", "lt_played": "J", "lt_goals": "Buts", "lt_pts": "Pts", "lt_source": "Source : fussball.de · {date}", "club_fussball": "Matchs et classement"}};
for (const l in LEAGUE_T) Object.assign(T[l], LEAGUE_T[l]);

// Privacy link.
const PRIV = {"tr": {"privacy": "Veri koruma (Datenschutz)"}, "de": {"privacy": "Datenschutz"}, "en": {"privacy": "Privacy"}, "fr": {"privacy": "Confidentialité"}};
for (const l in PRIV) Object.assign(T[l], PRIV[l]);

// Season stats from fussball.de.
const SEASON = {"tr": {"ss_title": "Sezon istatistiği (fussball.de)", "ss_apps": "Maç"}, "de": {"ss_title": "Saisonstatistik (fussball.de)", "ss_apps": "Einsätze"}, "en": {"ss_title": "Season stats (fussball.de)", "ss_apps": "Apps"}, "fr": {"ss_title": "Stats de la saison (fussball.de)", "ss_apps": "Matchs"}};
for (const l in SEASON) Object.assign(T[l], SEASON[l]);

// Player-coach.
const PC = {"tr": {"also_plays": "Oyuncu da"}, "de": {"also_plays": "Spielt auch"}, "en": {"also_plays": "Also plays"}, "fr": {"also_plays": "Joue aussi"}};
for (const l in PC) Object.assign(T[l], PC[l]);

// Import link.
const IMP = {"tr": {"import_bad": "Bu link bozuk ya da eksik.", "import_demo": "İçe aktarma sadece gerçek girişte çalışır.", "import_what": "{n} oyuncu, toplam {g} gol. Uygulamaya yüklensin mi? Daha önce yüklenenler güncellenir.", "import_go": "Yükle", "import_done": "{n} oyuncu yüklendi"}, "de": {"import_bad": "Dieser Link ist ungültig oder unvollständig.", "import_demo": "Import funktioniert nur mit echter Anmeldung.", "import_what": "{n} Spieler, zusammen {g} Tore. In die App übernehmen? Vorhandene Einträge werden aktualisiert.", "import_go": "Übernehmen", "import_done": "{n} Spieler übernommen"}, "en": {"import_bad": "This link is broken or incomplete.", "import_demo": "Import only works with a real sign-in.", "import_what": "{n} players, {g} goals in total. Load them into the app? Existing entries are updated.", "import_go": "Load", "import_done": "{n} players loaded"}, "fr": {"import_bad": "Ce lien est invalide ou incomplet.", "import_demo": "L'import ne fonctionne qu'avec une vraie connexion.", "import_what": "{n} joueurs, {g} buts au total. Les charger dans l'appli ? Les entrées existantes sont mises à jour.", "import_go": "Charger", "import_done": "{n} joueurs chargés"}};
for (const l in IMP) Object.assign(T[l], IMP[l]);

const EMPTY_P = {"tr": {"no_app_players": "Uygulamada henüz oyuncu yok. Oyuncular davet edilip giriş yaptıkça bu tablo dolar."}, "de": {"no_app_players": "Noch keine Spieler in der App. Die Tabelle füllt sich, sobald eingeladene Spieler sich anmelden."}, "en": {"no_app_players": "No players in the app yet. This table fills up as invited players sign in."}, "fr": {"no_app_players": "Pas encore de joueurs dans l'appli. Ce tableau se remplit quand les joueurs invités se connectent."}};
for (const l in EMPTY_P) Object.assign(T[l], EMPTY_P[l]);

// Joining by QR code and approval.
const JOIN = {"tr": {"intro_title": "Hoş geldin!", "intro_text": "Yönetimin seni tanıyıp onaylayabilmesi için adını yaz.", "wait_title": "Onay bekleniyor", "wait_text": "Teşekkürler {name}. Yönetim onaylayınca uygulama kendiliğinden açılacak.", "wait_edit": "Adımı düzelt", "pending_n": "{n} kişi onay bekliyor", "pending_list": "Onay bekleyenler", "approve": "Onayla", "approved": "{name} onaylandı", "fb_name": "fussball.de kadrosundaki isim", "fb_none": "— listede yok —", "join_qr": "Katılma QR kodu", "join_qr_hint": "Antrenmanda göster: okutan herkes kendi e-postasıyla girer, sen burada onaylarsın.", "join_poster": "Afişi yazdır"}, "de": {"intro_title": "Willkommen!", "intro_text": "Schreib deinen Namen, damit der Vorstand dich erkennt und freischaltet.", "wait_title": "Freischaltung ausstehend", "wait_text": "Danke, {name}. Sobald der Vorstand dich freischaltet, öffnet sich die App von selbst.", "wait_edit": "Namen korrigieren", "pending_n": "{n} Person(en) warten auf Freischaltung", "pending_list": "Warten auf Freischaltung", "approve": "Freischalten", "approved": "{name} freigeschaltet", "fb_name": "Name im fussball.de-Kader", "fb_none": "— nicht in der Liste —", "join_qr": "QR-Code zum Beitreten", "join_qr_hint": "Im Training zeigen: wer ihn scannt, meldet sich mit seiner E-Mail an, du schaltest hier frei.", "join_poster": "Aushang drucken"}, "en": {"intro_title": "Welcome!", "intro_text": "Enter your name so the board can recognise and approve you.", "wait_title": "Waiting for approval", "wait_text": "Thanks, {name}. As soon as the board approves you, the app opens by itself.", "wait_edit": "Fix my name", "pending_n": "{n} waiting for approval", "pending_list": "Waiting for approval", "approve": "Approve", "approved": "{name} approved", "fb_name": "Name in the fussball.de squad", "fb_none": "— not in the list —", "join_qr": "Join QR code", "join_qr_hint": "Show it at training: whoever scans it signs in with their email, you approve them here.", "join_poster": "Print the poster"}, "fr": {"intro_title": "Bienvenue !", "intro_text": "Écris ton nom pour que le comité te reconnaisse et te valide.", "wait_title": "En attente de validation", "wait_text": "Merci {name}. Dès que le comité te valide, l'appli s'ouvre toute seule.", "wait_edit": "Corriger mon nom", "pending_n": "{n} en attente de validation", "pending_list": "En attente de validation", "approve": "Valider", "approved": "{name} validé", "fb_name": "Nom dans l'effectif fussball.de", "fb_none": "— pas dans la liste —", "join_qr": "QR code pour rejoindre", "join_qr_hint": "À montrer à l'entraînement : qui le scanne se connecte avec son e-mail, tu valides ici.", "join_poster": "Imprimer l'affiche"}};
for (const l in JOIN) Object.assign(T[l], JOIN[l]);

// Push notifications.
const PUSH = {"tr": {"push_title": "Bildirimler", "push_why": "Yeni maç, hatırlatma ve mesajlarda telefonun titresin.", "push_turn_on": "Aç", "push_turn_off": "Kapat", "push_on": "Bildirimler açık", "push_ios": "iPhone'da bildirimler için önce uygulamayı ana ekrana ekle, sonra oradan aç.", "push_denied": "Bildirimler engellenmiş. Telefonun Ayarlar → Bildirimler bölümünden izin ver.", "push_no": "Bu tarayıcı bildirimleri desteklemiyor."}, "de": {"push_title": "Benachrichtigungen", "push_why": "Bei neuen Spielen, Erinnerungen und Nachrichten meldet sich dein Handy.", "push_turn_on": "Einschalten", "push_turn_off": "Ausschalten", "push_on": "Benachrichtigungen an", "push_ios": "Auf dem iPhone die App zuerst zum Home-Bildschirm hinzufügen und von dort öffnen.", "push_denied": "Benachrichtigungen sind blockiert. In den Einstellungen des Handys erlauben.", "push_no": "Dieser Browser unterstützt keine Benachrichtigungen."}, "en": {"push_title": "Notifications", "push_why": "Your phone buzzes for new matches, reminders and messages.", "push_turn_on": "Turn on", "push_turn_off": "Turn off", "push_on": "Notifications on", "push_ios": "On iPhone, add the app to the home screen first and open it from there.", "push_denied": "Notifications are blocked. Allow them in your phone settings.", "push_no": "This browser does not support notifications."}, "fr": {"push_title": "Notifications", "push_why": "Ton téléphone te prévient des nouveaux matchs, rappels et messages.", "push_turn_on": "Activer", "push_turn_off": "Désactiver", "push_on": "Notifications activées", "push_ios": "Sur iPhone, ajoute d'abord l'appli à l'écran d'accueil et ouvre-la depuis là.", "push_denied": "Les notifications sont bloquées. Autorise-les dans les réglages du téléphone.", "push_no": "Ce navigateur ne gère pas les notifications."}};
for (const l in PUSH) Object.assign(T[l], PUSH[l]);

// Match graphics.
const GFX = {"tr": {"graphic": "Paylaşım görseli", "gfx_pre": "Maç öncesi", "gfx_end": "Maç sonu", "gfx_photo": "Fotoğraf seç", "gfx_hint": "Fotoğraf sadece bu telefonda kalır, hiçbir yere yüklenmez.", "gfx_save": "Kaydet", "gfx_share": "Paylaş"}, "de": {"graphic": "Grafik zum Teilen", "gfx_pre": "Vor dem Spiel", "gfx_end": "Nach dem Spiel", "gfx_photo": "Foto wählen", "gfx_hint": "Das Foto bleibt auf diesem Handy und wird nirgends hochgeladen.", "gfx_save": "Speichern", "gfx_share": "Teilen"}, "en": {"graphic": "Share graphic", "gfx_pre": "Before the match", "gfx_end": "After the match", "gfx_photo": "Choose a photo", "gfx_hint": "The photo stays on this phone and is not uploaded anywhere.", "gfx_save": "Save", "gfx_share": "Share"}, "fr": {"graphic": "Visuel à partager", "gfx_pre": "Avant le match", "gfx_end": "Après le match", "gfx_photo": "Choisir une photo", "gfx_hint": "La photo reste sur ce téléphone et n'est envoyée nulle part.", "gfx_save": "Enregistrer", "gfx_share": "Partager"}};
for (const l in GFX) Object.assign(T[l], GFX[l]);

const GFX2 = {"tr": {"gfx_save_hint": "Açılan menüde \"Görüntüyü Kaydet\"e bas, Fotoğraflar'a kaydedilir."}, "de": {"gfx_save_hint": "Im Menü „Bild sichern“ wählen, dann landet es in den Fotos."}, "en": {"gfx_save_hint": "Choose “Save Image” in the menu to put it in your Photos."}, "fr": {"gfx_save_hint": "Choisis « Enregistrer l’image » dans le menu pour l’ajouter à tes Photos."}};
for (const l in GFX2) Object.assign(T[l], GFX2[l]);
export const TAGS = ['pass', 'touch', 'position', 'press', 'duel', 'header', 'finish', 'stamina', 'talk', 'discipline', 'attitude', 'speed', 'dribble', 'defend', 'setpiece', 'lead'];
export const FB_TAGS = ['training', 'team', 'tired', 'role', 'time', 'motivation'];
export const REASONS = ['work', 'school', 'sick', 'injured', 'family', 'travel', 'other'];

let lang = 'tr';
export const setLang = l => { lang = T[l] ? l : 'tr'; document.documentElement.lang = lang; };
export const getLang = () => lang;
export function t(key, vars) {
  let s = (T[lang] && T[lang][key]) ?? T.de[key] ?? key;
  if (vars) for (const k in vars) s = s.replaceAll('{' + k + '}', vars[k]);
  return s;
}
export const locale = () => ({ tr: 'tr-TR', de: 'de-DE', en: 'en-GB', fr: 'fr-FR' }[lang]);
