# Nitro Fırtınası

Brauzerdə işləyən 3D maşın futbolu və yarışlar: 42 maşın, 20 stadion, 32 böyük açıq xəritə (canlı axın və avtobuslarla), 250 missiya, 81 mini oyun, onlayn yarış, pulsuz mühərrik redaktoru, 1×1-dən 5×5-ə qədər matç, botlarla və ya dostlarla. Kompüterdə və telefonda oynanır. Azərbaycan, rus və ingilis dilində, qara və ağ temada. Quraşdırma və öz serverin lazım deyil.

Yeniliklərin tam siyahısı: [YENILIKLER.md](YENILIKLER.md)

## GitHub-a yükləmək

1. [github.com](https://github.com) saytında **New repository** düyməsini bas, ad ver (məsələn, `masin-futbolu`), **Public** seç və yarat.
2. **uploading an existing file** linkinə bas.
3. `masin-futbolu-github` qovluğunu aç, içindəki bütün faylları (`index.html`, `sw.js` və digərləri) seçib pəncərəyə sürüklə. Orada qovluq yoxdur, bütün oyun `index.html` faylının içindədir. Sonra **Commit changes**.
4. **Settings → Pages** bölməsinə gir. **Branch** üçün `main` və `/ (root)` seç, **Save** bas.
5. Bir-iki dəqiqə sonra oyun bu ünvanda açılır: `https://ISTIFADECI-ADIN.github.io/masin-futbolu/`

Köhnə versiya artıq yüklənibsə, eyni yolla yeni faylları üstünə yüklə.

## Dostlarınla oynamaq

1. **Dostla oyna** bas, serveri seç (məsələn, Azərbaycan və Qafqaz), sonra **Otaq yarat**. Otaq dərhal açılır, kod yoxdur.
2. Dostun da **Dostla oyna** basıb eyni serveri seçir və siyahıda sənin adına toxunur.
3. Oyunu və ya xəritəni dəyişmək üçün fasilədə **Oyunu və xəritəni dəyiş** bas: futbol, yarış, birgə sürüş, missiya, mini oyun. Hamı birlikdə keçir. Missiya keçiləndə mükafatı hər oyunçu alır. Otaqda "Botlar" seçimi var: açıq olanda futbolda boş yerləri, yarışda qalan maşınları botlar sürür. Dostlar həmişə bir komandadadır, istəsən otağın ayarında dəyişirsən. Otağın sahibi çıxsa, oyun qalan oyunçuda davam edir. Finişi birinci keçən dostunu gözləyir, sonra yerlər elan olunur: 1-ci yer 1 300, 2-ci yer 900 qəpik.
4. Otaqda 10 nəfərə qədər oynaya bilər, oyun gedə-gedə də qoşulmaq olur. Otağın siyahıda görünməsini istəmirsənsə, **Oyunçular** bölməsində onu gizlət və dostuna dəvət linkini göndər.

Server seçimi otağın hansı siyahıda görünəcəyini müəyyən edir. Oyunun özü cihazlar arasında birbaşa gedir, ona görə gecikmə oyunçular arasındakı məsafədən və internetdən asılıdır.

**Bir əllə oynamaq:** ana ekranda əl düyməsinə bas, sağ və ya sol əli seç. Telefonu dik tut: qaz avtomatikdir, barmağı yana çək dön, yuxarı çək nitro, aşağı çək əyləc, toxun tullan.

Hamıda oyunun eyni versiyası olmalıdır. Otağı açan tab matç bitənə qədər açıq qalmalıdır. Telefonda otaq açmısansa, başqa tətbiqə keçmə: telefon oyunu dayandıra bilər. 5×5 otağını güclü cihazda açmaq yaxşıdır, çünki hesablamanı otağı açan edir.

## Profil, qəpiklər və tuning

Missiyanı, mini oyunu və ya botlarla matçı fasilə menyusundakı **Yenidən başla** düyməsi ilə təzədən başlamaq olur.

İlk açılışda ad yazıb profil yaradırsan. Üç yaddaş yeri var, **Profil → Profili dəyiş** bölməsindən keçirsən. Profil həmin brauzerdə saxlanır: brauzerin məlumatını silsən, o da silinir. Başqa cihaza keçirmək və ya ehtiyat saxlamaq üçün aşağıdakı "Yaddaş" bölməsinə bax.

Başlanğıcda 6000 qəpik verilir. Matç, missiya, mini oyun və sərbəst sürüş qəpik qazandırır. Uçuş, fırlanma, salto və drift ayrıca fənd pulu verir, finişdə hamısı toplanıb ödənilir. Qarajda qəpiklə maşın və bəzək alırsan, hər maşının 12 hissəsini üç mərhələ gücləndirirsən. Bəzəyi almadan maşının üstündə sınamaq olur. Artıq lazım olmayan maşını yarı qiymətinə satmaq, almaq istədiyini isə öz maşınınla müqayisə etmək mümkündür. Hər maşının ötürücüsü (FWD, RWD və ya AWD) və sürətlər qutusu xarakteristikasında yazılıb və sürüşünü dəyişir.

Tuninq mərhələsini almazdan əvvəl zolaqda yaşıl nə qazandığını, qırmızı nə itirdiyini göstərir. **Ayar** bölməsində maşının hündürlüyü, amortizatoru, sərtliyi və ağırlıq mərkəzi, **Kuzov** bölməsində bufer, krılo, yan yubka, güzgü, barmaqlıq, kapot, fara, arxa fənər, egzoz ucluğu və spoyler seçilir.

### Brilyantlar və pulsuz qəpik

Brilyant yeni səviyyəyə, missiyaya, günlük tapşırığa və nailiyyətə görə verilir, bəzən futbol meydanında da çıxır. Nadir maşın və bəzəklər yalnız brilyantla alınır.

Yuxarıdakı qəpik düyməsinə basıb maşın təklifinə axıra qədər baxsan, 30 qəpik verilir. Dalbadal 10 dəfə olur, sonra 5 dəqiqə gözləmək lazımdır.

### Təkərlər və sürətlər qutusu

Qarajın **Tuning** bölməsində altı təkər növü var. Qar və buz üçün qış və ya sünbüllü, yağış üçün yağış, torpaq və qum üçün ralli təkəri tax. Uyğun olmayan təkərlə belə xəritəyə girəndə oyun seçim təklif edir.

**Ayarlar → İdarə → Sürətlər qutusu** sətrində avtomat və ya mexanika seçilir. Mexanikada ötürücünü özün keçirirsən, vaxtı çatanda ekranda yazı çıxır.

Speedometrin yanında dörd təkərin hər birinin istiliyi və təzyiqi görünür. Ən yaxşısı 60–115 dərəcədir. 130 dərəcədə xəbərdarlıq gəlir, 140 dərəcədə yalnız qızan təkər partlayır. Partlamış təkərlə maşın disk üstündə ağır və yavaş gedir. Güclü zərbədə təkər tamam qopa bilər: onda maşın yana dartır. Dayanıb 3 saniyə (qopubsa, 5 saniyə) gözləsən, ehtiyat təkər taxılır. Təzyiqin vahidini ayarlarda seçmək olur.

Onların altında əyləc disklərinin (ön / arxa) və mühərrikin istiliyi yazılır. Disk 520 dərəcədən sonra zəif tutur, 620 dərəcədə tüstüləyir. Mühərrik 118 dərəcədə güc itirir: qazı bir az burax, soyuyur.

Yerində buksavat: dayananda qazla əyləci (və ya əl əyləcini) birlikdə bas. Əyləci buraxıb qazı saxlasan, maşın təkər fırladaraq qopur.

### Zədə

Güclü zərbə maşını əzir, hissələr qopa bilər. Can speedometrdə göstərilir. 40%-dən aşağı düşəndə mühərrik zəifləyir, yerinə qayıtmaq maşını qismən təmir edir.

Can 0 olanda maşın işə düşmür. **Təmir et** düyməsini (kompüterdə R) bas: təmir 10 qəpikdir, maşın olduğu yerdə düzəlir. Qəpiyin çatmırsa, təmir pulsuzdur.

### Hakim

Topdan uzaqda rəqibə sərt çırpılmaq pozuntudur: sarı kart, təkrarında və ya çox güclü zərbədə qırmızı kart (14 saniyə meydandan kənar), rəqibə cərimə zərbəsi və ya penalti. Matç qaydalarında **Hakim** sətri ilə söndürmək olur.

### 2× qazanc

Oyunun sonunda **Təklifə bax: 2×** düyməsi 6 saniyəlik maşın təklifi göstərir və qazancı ikiqat edir. Bu, oyunun öz təklifidir, real reklam yoxdur. Göstərilən maşın qarajda 20% ucuz olur.

### Launch control

Yarışdan əvvəl 3-2-1 sayılanda qazı düzgün anda bassan, maşın güclü başlayır. Çox tez bassan, təkərlər boşa fırlanır.

## Yaddaş: başqa cihaza keçirmək

**Ayarlar → Yaddaş** bölməsində üç yol var:

- **Kod:** bir cihazda kod al, o birində yaz. Köçürmə bitənə qədər oyun hər iki cihazda açıq qalmalıdır.
- **Fayl:** profili fayla saxla, sonra istədiyin cihazda həmin faylı seç.
- **Google:** profil sənin Google Drive hesabında saxlanır və özü yenilənir. Əvvəlcə aşağıdakı addımlar bir dəfə edilməlidir.

### Google ilə saxlamanı açmaq

Google bunun üçün sayt sahibinin öz hesabında yaradılan nömrə (Client ID) istəyir. O gizli deyil, saytda açıq qala bilər.

1. [console.cloud.google.com](https://console.cloud.google.com) saytında yeni layihə yarat.
2. **APIs & Services → Library** bölməsində **Google Drive API** tap və **Enable** bas.
3. **OAuth consent screen** bölməsində **External** seç, oyunun adını və e-poçtunu yaz. İcazələrə (scopes) `https://www.googleapis.com/auth/drive.appdata` əlavə et. Bu icazə yalnız oyunun öz gizli faylına aiddir, digər faylları oyun görmür.
4. Oyunu başqaları da işlədəcəksə, həmin bölmədə **Publish app** bas. Basmasan, yalnız test istifadəçiləri kimi əlavə etdiyin hesablar girə bilər.
5. **Credentials → Create credentials → OAuth client ID** seç, növü **Web application**. **Authorized JavaScript origins** sahəsinə saytın ünvanını yaz, məsələn `https://ISTIFADECI-ADIN.github.io` (sonunda `/` və oyunun qovluğu olmadan).
6. Verilən nömrəni `index.html` faylında `window.MF_GOOGLE = ''` sətrində dırnaqların arasına yaz.
## Telefonda idarə

Oyun açılan kimi səhifə yan vəziyyətə çevrilir. **Başlamaq üçün ekrana toxun** yazısına toxunanda tam ekran və səs açılır (brauzerlər tam ekrana yalnız toxunuşdan sonra icazə verir). iPhone-da brauzer tam ekran vermir, orada oyunu ana ekrana əlavə edib oradan açmaq lazımdır.

Çıxmaq üçün ana ekranda **Çıxış** düyməsini və ya telefonun "geri" düyməsini bas: oyun **Bəli / Xeyr** soruşur.

| Düymə | Nə edir |
|---|---|
| Sağdakı uzun pedal | qaz; barmağını yuxarı sürüşdürəndə nitro |
| Enli pedal | əyləc və geri |
| Sol oxlar | sükan |
| 360° | tullanmaq; havada ikinci dəfə: salto |
| P | əl əyləci (drift) |
| Qum saatı | vaxtı yavaşladır, yalnız botlarla oyunda |
| Yuxarıdakı ikonlar | fasilə, kamera görünüşü, top kamerası, əlavə düymələr |

Dairəvi xəritə maşınla birlikdə fırlanır. Ətrafındakı narıncı halqa səviyyəni göstərir: topa vuranda, qol vuranda dolur. Kompüterdə də belədir.


**Ayarlar → Telefon idarəsi** bölməsində:

- sükanı seçmək: oxlar, joystik, sükan çarxı və ya telefonu əymək;
- avtomatik qazı yandırmaq, solaxay rejimini yandırmaq;
- düymələrin ölçüsünü, görünməsini və sükanın həssaslığını dəyişmək;
- hər düyməni barmaqla istədiyin yerə sürüşdürmək və ölçüsünü ayrıca dəyişmək.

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
| G | sərbəst məşqdə topu çağırmaq |
| T, sonra 1–9 | hazır mesaj |
| X | vaxtı yavaşlatmaq (botlarla oyunda) |
| Tab | statistika |
| M | xəritə |
| F | tam ekran |
| Enter | təkrarı keçmək |
| K / J | mexanikada ötürücünü qaldırmaq / endirmək |
| N | avtomat və ya mexanika |
| Esc | menyu |

Bunlar ilkin düymələrdir. **Ayarlar → İdarə** bölməsində hamısını istədiyin kimi dəyişmək olur.

Gamepad: RT/LT qaz və əyləc, A tullanma, B nitro, X drift, Y kamera, RB/LB ötürücü.

Shift-i dalbadal 5 dəfə basanda Windows "Sticky Keys" pəncərəsi açırsa, onu söndür və ya nitro üçün siçandan istifadə et.

## Qrafika

Kadr həddi yoxdur: oyun ekranın öz tezliyinə çatmağa çalışır. "Avto" rejimi yükləmə zamanı cihazın gücünü ölçüb uyğun pilləni seçir, kadr gecikəndə isə dəqiqliyi özü azaldıb qaytarır. Pilləni **Ayarlar → Qrafika** bölməsində əl ilə də seçmək olur.

| Pillə | Kimin üçün |
|---|---|
| Ekstrem | ayrıca güclü videokartı olan kompüter; meydanda əks olunma, günəş şüaları, sıx ot |
| Yüksək | orta videokartlı kompüter |
| Orta | adi noutbuk, güclü telefon |
| Aşağı | zəif kompüter, orta telefon |
| Ən aşağı | zəif telefon |
| Köhnə telefon | ən köhnə və ən zəif telefonlar |

Telefon enerjiyə qənaət rejimindədirsə, bir çox cihaz brauzeri özü yavaşladır. Donma olsa, əvvəlcə o rejimi söndür, sonra bir pillə aşağı seç. Kompüterdə brauzerin aparat sürətləndirməsi yandırılmış olmalıdır.

**Ayarlar → Qrafika → Cihazı sına** düyməsi 4 saniyəyə FPS-i ölçüb uyğun pilləni deyir. Problem olsa, **Xəta kodu** düyməsi cihazın və son xətaların kodunu kopyalayır: onu mesajda göndərmək olar. Kod özü heç yerə göndərilmir.

3D ekran ağ və ya boş görünürsə, oyun bunu özü tutub sadə qrafikaya keçir. Keçməsə, **Ayarlar → Qrafika → Ehtiyat qrafika** sətrində **Sadə**, sonra **Ən sadə** seç. Həmin sətrin altında videokartın adı yazılıb.

## Əlaqə necə qurulur

Oyun məlumatı brauzerlər arasında birbaşa gedir (WebRTC). Otaqların bir-birini tapması üçün [PeerJS](https://peerjs.com)-in pulsuz ictimai xidməti istifadə olunur. O xidmət müvəqqəti işləməsə, yeni otaq açmaq olmur.

"Birbaşa əlaqə qurulmadı" yazısı çıxırsa, şəbəkələrdən biri (adətən mobil və ya iş interneti) bunu bloklayır. Başqa internetlə yoxlayın.

## Bu kompüterdə sınamaq

`oyna.bat` faylını iki dəfə kliklə. `index.html` birbaşa açılanda işləmir, çünki brauzer belə açılan modulları bloklayır.

`test.html` fizika və şəbəkə yoxlamalarını göstərir.

Kodda dəyişiklik edəndən sonra `yig.ps1` faylını PowerShell ilə işlət: `masin-futbolu-github` qovluğunu yenidən yığır.

## İstifadə olunan kitabxanalar

three.js 0.170.0 (MIT), PeerJS 1.5.4 (MIT), Barlow Condensed və Sofia Sans Extra Condensed şriftləri (OFL). Lisenziyalar `lib` qovluğundadır.
