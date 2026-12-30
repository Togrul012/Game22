# Maşın Futbolu

Brauzerdə işləyən 3D maşın futbolu: 14 maşın, 1×1-dən 3×3-ə qədər matç, botlarla və ya dostlarla. Kompüterdə və telefonda oynanır. Quraşdırma və öz serverin lazım deyil.

Yeniliklərin tam siyahısı: [YENILIKLER.md](YENILIKLER.md)

## GitHub-a yükləmək

1. [github.com](https://github.com) saytında **New repository** düyməsini bas, ad ver (məsələn, `masin-futbolu`), **Public** seç və yarat.
2. **uploading an existing file** linkinə bas.
3. `masin-futbolu-github` qovluğunu aç, içindəki bütün faylları (`index.html`, `sw.js` və digərləri) seçib pəncərəyə sürüklə. Orada qovluq yoxdur, bütün oyun `index.html` faylının içindədir. Sonra **Commit changes**.
4. **Settings → Pages** bölməsinə gir. **Branch** üçün `main` və `/ (root)` seç, **Save** bas.
5. Bir-iki dəqiqə sonra oyun bu ünvanda açılır: `https://ISTIFADECI-ADIN.github.io/masin-futbolu/`

Köhnə versiya artıq yüklənibsə, eyni yolla yeni faylları üstünə yüklə.

## Dostlarınla oynamaq

1. **Dostla oyna → Otaq yarat**, qaydaları seç, **Otağı aç**. 6 simvolluq kod çıxır.
2. Kodu və ya linki dostlarına göndər.
3. Dostun kodu yazıb **Qoşul** basır, matç başlayır. Otağın ölçüsünə görə 6 nəfərə qədər qoşula bilər, oyun gedə-gedə də. Boş yerləri botlar tutur.

Otağı açan tab matç bitənə qədər açıq qalmalıdır. Telefonda otaq açmısansa, başqa tətbiqə keçmə: telefon oyunu dayandıra bilər.

## Telefonda idarə

Ekranın sol yarısına toxun, joystik barmağının altında açılır. Toxunanda maşın gedir, yana çəkəndə dönür, aşağı çəkəndə əyləc verir. Sağda Nitro, Tullan və Drift düymələri var.

**Ayarlar → Telefon idarəsi** bölməsində düymələrə və ya telefonu əyməyə keçmək, solaxay rejimini, avtomatik qazı, düymələrin ölçüsünü və həssaslığı dəyişmək olur.

Tətbiq kimi quraşdırmaq: Android-də Chrome menyusu → **Ana ekrana əlavə et**; iPhone-da Safari → Paylaş → **Ana ekrana əlavə et**.

## Kompüterdə idarə

| Düymə | Nə edir |
|---|---|
| W A S D və ya oxlar | sürmək |
| Shift və ya siçanın sol düyməsi | nitro |
| Boşluq | tullanmaq; havada ikinci dəfə: salto |
| E və ya siçanın sağ düyməsi | drift; havada A/D ilə: fırlanma |
| C | top kamerası |
| V | kamera görünüşü |
| B | arxaya baxmaq |
| R | dayananda öz qapına qayıtmaq (nitro sıfırlanır) |
| H | siqnal |
| T, sonra 1–8 | hazır mesaj |
| Tab | statistika |
| M | xəritə |
| F | tam ekran |
| Enter | təkrarı keçmək |
| Esc | menyu |

Gamepad: RT/LT qaz və əyləc, A tullanma, B nitro, X drift, Y kamera.

Shift-i dalbadal 5 dəfə basanda Windows "Sticky Keys" pəncərəsi açırsa, onu söndür və ya nitro üçün siçandan istifadə et.

## Qrafika

"Avto" rejimi cihaza uyğun pilləni özü seçir və kadr düşəndə yüngülləşdirir. Əl ilə **Ayarlar → Qrafika** bölməsində seçilir:

| Pillə | Kimin üçün |
|---|---|
| Ekstrem | ayrıca güclü videokartı olan kompüter |
| Yüksək | orta videokartlı kompüter |
| Orta | adi noutbuk, güclü telefon |
| Aşağı | zəif kompüter, orta telefon |
| Çox zəif cihaz | köhnə telefon və kompüter |

Donma olsa, bir pillə aşağı seç. Kompüterdə brauzerin aparat sürətləndirməsi yandırılmış olmalıdır.

## Əlaqə necə qurulur

Oyun məlumatı brauzerlər arasında birbaşa gedir (WebRTC). Kodla bir-birini tapmaq üçün [PeerJS](https://peerjs.com)-in pulsuz ictimai xidməti istifadə olunur. O xidmət müvəqqəti işləməsə, yeni otaq açmaq olmur.

"Birbaşa əlaqə qurulmadı" yazısı çıxırsa, şəbəkələrdən biri (adətən mobil və ya iş interneti) bunu bloklayır. Başqa internetlə yoxlayın.

## Bu kompüterdə sınamaq

`oyna.bat` faylını iki dəfə kliklə. `index.html` birbaşa açılanda işləmir, çünki brauzer belə açılan modulları bloklayır.

`test.html` fizika və şəbəkə yoxlamalarını göstərir.

Kodda dəyişiklik edəndən sonra `yig.ps1` faylını PowerShell ilə işlət: `masin-futbolu-github` qovluğunu yenidən yığır.

## İstifadə olunan kitabxanalar

three.js 0.170.0 (MIT), PeerJS 1.5.4 (MIT), Barlow Condensed şrifti (OFL). Lisenziyalar `lib` qovluğundadır.
