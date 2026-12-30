// Üç dil. Açar azərbaycanca mətnin özüdür: hər sətir "az|en|ru". {0}, {1} yerinə dəyər qoyulur.
export const LANGS = [['az', 'Azərbaycanca'], ['ru', 'Русский'], ['en', 'English']];
const D = new Map(), RAW = `
Maşın Futbolu|Car Football|Футбол на машинах
MAŞIN FUTBOLU|CAR FOOTBALL|ФУТБОЛ НА МАШИНАХ
QOL!|GOAL!|ГОЛ!
Mavi|Blue|Синие
Narıncı|Orange|Оранжевые
TƏKRAR|REPLAY|ПОВТОР
Keç|Skip|Пропустить
Sola|Left|Влево
Sağa|Right|Вправо
Qaz|Gas|Газ
Əyləc|Brake|Тормоз
Nitro|Nitro|Нитро
Tullan|Jump|Прыжок
Drift|Drift|Дрифт
Top kamerası|Ball camera|Камера на мяч
Arxa kamera|Chase camera|Камера сзади
Kamera görünüşü|Camera view|Вид камеры
Mesaj|Message|Сообщение
Topu gətir|Bring the ball|Вернуть мяч
Menyu|Menu|Меню
Düyməni barmağınla sürüşdür. Ölçüsünü dəyişmək üçün ona toxun, sonra − və ya + bas.|Drag a button with your finger. To resize it, tap it, then press − or +.|Перетащите кнопку пальцем. Чтобы изменить размер, коснитесь её и нажмите − или +.
Kiçilt|Smaller|Меньше
Böyüt|Bigger|Больше
Sıfırla|Reset|Сбросить
Hazır|Done|Готово
Dil|Language|Язык
Tema|Theme|Тема
Ağ|Light|Светлая
Qara|Dark|Тёмная
Telefondakı kimi|Same as device|Как на устройстве
Oyna|Play|Играть
Dostla oyna|Play with friends|С друзьями
Qaraj|Garage|Гараж
Profil|Profile|Профиль
Ayarlar|Settings|Настройки
İdarə|Controls|Управление
Matç|Match|Матч
Stadion|Stadium|Стадион
Geri|Back|Назад
Matça başla|Start match|Начать матч
KOD|CODE|КОД
Otağın kodu|Room code|Код комнаты
Qoşul|Join|Войти
Kodun yoxdursa, otaq aç. 10 nəfərə qədər qoşula bilər, boş yerləri botlar tutur.|No code? Open a room. Up to 10 people can join, bots fill the empty places.|Нет кода? Откройте комнату. Могут войти до 10 человек, пустые места займут боты.
Otaq yarat|Create room|Создать комнату
Rəng|Colour|Цвет
Təsadüfi|Random|Случайно
Hazırdır|Done|Готово
Adın|Your name|Ваше имя
Oyunçu|Player|Игрок
Günün tapşırıqları|Daily tasks|Задания дня
Statistika|Statistics|Статистика
Nailiyyətlər|Achievements|Достижения
Dil və görünüş|Language and look|Язык и вид
Qrafika|Graphics|Графика
Səs|Sound|Звук
Kamera və ekran|Camera and screen|Камера и экран
Telefon idarəsi|Phone controls|Управление на телефоне
Düymələri yerləşdir|Arrange buttons|Расставить кнопки
Düymələr yadda saxlandı|Buttons saved|Кнопки сохранены
Telefon|Phone|Телефон
Maşın özü gedir. Sol barmağını ekranın sol yarısında istənilən yerə qoy və yana çək: maşın dönür. Aşağı çəkəndə əyləc işləyir. Sağda Nitro, Tullan, Drift və Əyləc var. Düymələrin yerini və ölçüsünü Ayarlar bölməsində özün seçə bilərsən.|The car drives by itself. Put your left thumb anywhere on the left half and slide sideways to steer. Pull down to brake. Nitro, Jump, Drift and Brake are on the right. You can move and resize the buttons in Settings.|Машина едет сама. Поставьте левый палец в любое место левой половины и ведите вбок, чтобы поворачивать. Потяните вниз, чтобы тормозить. Справа Нитро, Прыжок, Дрифт и Тормоз. Место и размер кнопок меняются в Настройках.
Klaviatura|Keyboard|Клавиатура
sürmək|drive|ехать
nitro|nitro|нитро
Boşluq|Space|Пробел
tullan, iki dəfə: salto|jump, twice: flip|прыжок, дважды: сальто
drift, havada fırlanma|drift, roll in the air|дрифт, вращение в воздухе
top kamerası|ball camera|камера на мяч
kamera görünüşü|camera view|вид камеры
arxaya bax|look back|смотреть назад
qapına qayıt|return to your goal|вернуться к воротам
siqnal|horn|сигнал
hazır mesaj|quick message|быстрое сообщение
statistika|statistics|статистика
xəritə|map|карта
təkrarı keç|skip replay|пропустить повтор
tam ekran|full screen|полный экран
topu gətir (məşqdə)|bring the ball (training)|вернуть мяч (тренировка)
Məsləhət|Tip|Совет
Nitro balonu boşaldıqca təzyiq düşür, ona görə tam balonla daha güclü sürətlənirsən. Topa tullanıb ikinci dəfə tullanmaqla vursan, zərbə ən güclü olur. Çox sürətlə rəqibə çırpılsan, o partlayır.|Nitro pressure drops as the bottle empties, so a full bottle pushes harder. Jump at the ball and jump again to hit hardest. Ram an opponent at high speed and they explode.|Давление нитро падает по мере расхода, поэтому полный баллон тянет сильнее. Прыгните к мячу и нажмите прыжок ещё раз, это самый сильный удар. На большой скорости таран взрывает соперника.
Otaq hazırlanır…|Preparing the room…|Готовим комнату…
Bir neçə saniyə çəkir.|It takes a few seconds.|Это займёт несколько секунд.
Linki göndər|Send link|Отправить ссылку
Linki kopyala|Copy link|Скопировать ссылку
Link kopyalandı|Link copied|Ссылка скопирована
Gözləyərkən botlarla oyna|Play with bots while waiting|Играть с ботами, пока ждёте
Fasilə|Paused|Пауза
Davam et|Continue|Продолжить
Dəvət linkini göndər|Send invite link|Отправить приглашение
Oyundan çıx|Leave game|Выйти из игры
Yenidən oyna|Play again|Играть снова
Topa sahiblik|Ball possession|Владение мячом
Telefonu yan çevir|Turn your phone sideways|Поверните телефон
Yan vəziyyətdə meydan daha geniş görünür.|You see more of the pitch in landscape.|Так видно больше поля.
Belə davam et|Continue like this|Продолжить так
Stadion qurulur…|Building the stadium…|Строим стадион…
Hava və işıq…|Weather and light…|Погода и свет…
Maşınlar gətirilir…|Bringing the cars…|Привозим машины…
Şeyderlər hazırlanır…|Preparing graphics…|Готовим графику…
Bu brauzerdə 3D qrafika (WebGL 2) işləmir. Brauzeri yenilə və ya aparat sürətləndirməsini yandır.|3D graphics (WebGL 2) do not work in this browser. Update it or turn on hardware acceleration.|В этом браузере не работает 3D-графика (WebGL 2). Обновите его или включите аппаратное ускорение.
Avto|Auto|Авто
Çox zəif cihaz|Very weak device|Очень слабое устройство
Aşağı|Low|Низкое
Orta|Medium|Среднее
Yüksək|High|Высокое
Ekstrem|Extreme|Экстремальное
Hazırda: {0}, ekran {1} Hz. Kadr həddi yoxdur, dəqiqlik özü tənzimlənir.|Now: {0}, {1} Hz screen. No frame limit, sharpness adjusts by itself.|Сейчас: {0}, экран {1} Гц. Лимита кадров нет, чёткость подстраивается сама.
Qızıl qol!|Golden goal!|Золотой гол!
Qızıl|Golden|Золотой
Başla!|Go!|Старт!
km/saat|km/h|км/ч
Qol!|Goal!|Гол!
Qol|Goals|Голы
Qurtarış|Saves|Сейвы
Partlatdı|Destroyed by|Взорвал
Ötürmə|Assists|Передачи
Zərbə|Shots|Удары
Partlatma|Demos|Взрывы
Xal|Points|Очки
Dirək!|Post!|Штанга!
Qol ötürməsi|Assist|Передача
Qurtarış!|Save!|Сейв!
Qapıya zərbə|Shot on goal|Удар по воротам
Partlatma!|Demolition!|Взрыв!
Kubok sənindir!|The cup is yours!|Кубок ваш!
Qalib gəldin!|You won!|Победа!
Uduzdun|You lost|Поражение
+{0} xal, səviyyə {1}|+{0} XP, level {1}|+{0} опыта, уровень {1}
(yeni səviyyə!)|(new level!)|(новый уровень!)
Kubok: {0}/3 mərhələ keçildi|Cup: {0}/3 rounds passed|Кубок: пройдено {0}/3
Yeni kubok|New cup|Новый кубок
Növbəti mərhələ|Next round|Следующий этап
Nailiyyət|Achievement|Достижение
Tapşırıq bitdi|Task done|Задание выполнено
Səviyyə|Level|Уровень
{0} xal qalıb|{0} XP to go|осталось {0}
matç|matches|матчи
qələbə|wins|победы
qol|goals|голы
ötürmə|assists|передачи
qurtarış|saves|сейвы
partlatma|demos|взрывы
ən uzun seriya|best streak|лучшая серия
km/saat rekord|km/h top speed|км/ч рекорд
kubok|cups|кубки
km yol|km driven|км пути
km/saat ən sürətli qol|km/h fastest goal|км/ч самый быстрый гол
dəqiqə oyun|minutes played|минут в игре
əvvəlki|previous|назад
növbəti|next|вперёд
Rejim|Mode|Режим
Kubok|Cup|Кубок
Sərbəst məşq|Free training|Тренировка
Ölçü|Size|Размер
Meydan|Pitch|Поле
Hava|Weather|Погода
Botlar|Bots|Боты
Qayda|Rules|Правила
Vaxt|Time|Время
Qol limiti|Goal limit|Лимит голов
Top|Ball|Мяч
Təkrar|Replay|Повтор
Yox|No|Нет
Var|Yes|Да
Bəli|Yes|Да
Otağı aç|Open room|Открыть комнату
Kuboka başla|Start the cup|Начать кубок
Məşqə başla|Start training|Начать тренировку
Kubok: üç matç, hər dəfə daha güclü botlar və başqa stadion.|Cup: three matches, each with stronger bots and another stadium.|Кубок: три матча, каждый раз боты сильнее и новый стадион.
Rəqib və vaxt yoxdur. Topu istənilən an özünə çağıra bilərsən.|No opponent and no clock. Call the ball to you any time.|Без соперника и времени. Мяч можно вернуть к себе в любой момент.
Avtomatik|Automatic|Авто
Kiçik|Small|Маленькое
Standart|Standard|Обычное
Böyük|Large|Большое
Nəhəng|Giant|Огромное
Üç mərtəbə, dam və alov qüllələr|Three decks, a roof and flame towers|Три яруса, крыша и огненные башни
Dəniz kənarı, palmalar və buruqlar|Seaside, palms and oil rigs|Берег моря, пальмы и вышки
Qayalar arasında səhra meydanı|A desert pitch among the rocks|Поле в пустыне среди скал
Qaranlıq zəmin, parlayan xətlər|Dark floor, glowing lines|Тёмный пол, светящиеся линии
Qarlı zirvələr və şam meşəsi|Snowy peaks and pine forest|Снежные вершины и сосны
Binaların arasında həyət meydançası|A street court between the blocks|Дворовая площадка среди домов
Gecə matçı|Night match|Ночной матч
Gün batımı|Sunset|Закат
Günəşli gün|Sunny day|Солнечный день
Yağışlı gecə|Rainy night|Дождливая ночь
Qarlı axşam|Snowy evening|Снежный вечер
Tufan|Storm|Гроза
Dumanlı səhər|Foggy morning|Туманное утро
Şimal işığı|Northern lights|Северное сияние
Mavi saat|Blue hour|Синий час
Qum küləyi|Sandstorm|Песчаная буря
1 dəqiqə|1 minute|1 минута
2 dəqiqə|2 minutes|2 минуты
3 dəqiqə|3 minutes|3 минуты
5 dəqiqə|5 minutes|5 минут
7 dəqiqə|7 minutes|7 минут
10 dəqiqə|10 minutes|10 минут
Klassik|Classic|Классика
Adi qaydalar|Normal rules|Обычные правила
Nəhəng top|Giant ball|Огромный мяч
Top iki dəfə böyükdür|The ball is much bigger|Мяч намного больше
Ay futbolu|Moon football|Лунный футбол
Cazibə zəifdir, hər şey uzağa uçur|Low gravity, everything flies far|Слабая гравитация, всё летит далеко
Sonsuz nitro|Endless nitro|Бесконечное нитро
Balon heç vaxt boşalmır|The bottle never empties|Баллон не кончается
Nitrosuz|No nitro|Без нитро
Yalnız mühərrik|Engine only|Только мотор
Xokkey|Hockey|Хоккей
Top yerdə sürüşür, meydan buz kimidir|The ball slides, the pitch is icy|Мяч скользит, поле как лёд
Çimərlik topu|Beach ball|Пляжный мяч
Yüngül və yavaş düşən top|Light, slow-falling ball|Лёгкий мяч, медленно падает
Ağır top|Heavy ball|Тяжёлый мяч
Topu yerindən tərpətmək çətindir|The ball is hard to move|Мяч трудно сдвинуть
Turbo top|Turbo ball|Турбомяч
Hər sıçrayışda daha sürətli|Faster with every bounce|Быстрее с каждым отскоком
Kiçik top|Small ball|Маленький мяч
Top kiçik və cəlddir|The ball is small and quick|Мяч маленький и быстрый
Ağır cazibə|Heavy gravity|Сильная гравитация
Tullanış alçaq, top tez düşür|Low jumps, the ball drops fast|Прыжки ниже, мяч падает быстро
Buz meydanı|Ice pitch|Ледяное поле
Təkərlər çətinliklə tutur|Tyres barely grip|Шины почти не держат
Dəmir top|Iron ball|Железный мяч
Çox ağırdır və az sıçrayır|Very heavy, hardly bounces|Очень тяжёлый, почти не скачет
Uçan top|Floating ball|Летающий мяч
Top havada uzun qalır, nitro sonsuzdur|Long flights and endless nitro|Мяч долго летит, нитро бесконечно
Partlayış|Explosive|Взрывной
Zəif zərbə də rəqibi partladır|Even a light hit destroys|Взрывает даже слабый удар
Asan|Easy|Легко
Çətin|Hard|Сложно
Əfsanə|Legend|Легенда
Limitsiz|No limit|Без лимита
1 qol|1 goal|1 гол
3 qol|3 goals|3 гола
5 qol|5 goals|5 голов
7 qol|7 goals|7 голов
10 qol|10 goals|10 голов
Əla qol!|Great goal!|Отличный гол!
Qapıya qayıt!|Back to goal!|Назад к воротам!
Topu mənə ver!|Pass to me!|Пас мне!
Bağışla!|Sorry!|Извини!
Az qala!|So close!|Чуть-чуть!
Əla qurtarış!|Great save!|Отличный сейв!
Vay!|Wow!|Вау!
Yaxşı oyun!|Good game!|Хорошая игра!
Mən hücumdayam!|I'm attacking!|Я в атаке!
Müdafiədəyəm!|I'm defending!|Я в защите!
Nitro lazımdır!|Need nitro!|Нужно нитро!
Hazıram!|Ready!|Готов!
Müasir|Modern|Современный
Final gecəsi|Final night|Ночь финала
Retro dəri|Retro leather|Ретро кожа
Basketbol|Basketball|Баскетбольный
Çimərlik|Beach|Пляжный
Karbon|Carbon|Карбон
Neon|Neon|Неон
Buz|Ice|Лёд
Qarpız|Watermelon|Арбуз
Ay|Moon|Луна
Model|Model|Модель
Boya növü|Finish|Покрытие
Naxış|Decal|Рисунок
Disk|Rims|Диски
Nitro izi|Nitro trail|След нитро
Alt işıq|Underglow|Подсветка
Qol effekti|Goal effect|Эффект гола
Siqnal|Horn|Сигнал
Nömrə|Number|Номер
Superkar|Supercar|Суперкар
Hiperkar|Hypercar|Гиперкар
Biznes sedan|Business sedan|Бизнес-седан
SUV|SUV|Внедорожник
Pikap|Pickup|Пикап
Hetçbek|Hatchback|Хэтчбек
Masl-kar|Muscle car|Маслкар
60-cı illər klassiki|60s classic|Классика 60-х
Ralli|Rally|Ралли
Le Man prototipi|Le Mans prototype|Прототип Ле-Мана
Mikroavtobus|Minibus|Микроавтобус
Monster-trak|Monster truck|Монстр-трак
Formula bolidi|Formula car|Болид формулы
Retro sedan|Retro sedan|Ретро-седан
Yolsuzluq avtomobili|Off-roader|Вездеход
Elektrik superkar|Electric supercar|Электросуперкар
Şəhər minisi|City mini|Городской мини
Qran turizmo|Grand tourer|Гран-туризмо
Zirehli yolsuzluq|Armoured off-roader|Бронированный вездеход
Trek bolidi|Track car|Трековый болид
Komanda rəngi|Team colour|Цвет команды
Gecə qarası|Night black|Чёрная ночь
Sədəf ağı|Pearl white|Белый жемчуг
Qan qırmızısı|Blood red|Кроваво-красный
Alov narıncısı|Flame orange|Огненно-оранжевый
Günəş sarısı|Sun yellow|Солнечно-жёлтый
Turş yaşıl|Acid green|Кислотно-зелёный
Zümrüd|Emerald|Изумруд
Firuzə|Turquoise|Бирюзовый
Xəzər mavisi|Caspian blue|Каспийский синий
Tünd göy|Dark blue|Тёмно-синий
Bənövşəyi|Purple|Фиолетовый
Çəhrayı|Pink|Розовый
Bürünc|Bronze|Бронза
Gümüşü|Silver|Серебро
Qrafit|Graphite|Графит
Nar|Pomegranate|Гранат
Mərcan|Coral|Коралл
Nanə|Mint|Мята
Buz mavisi|Ice blue|Ледяной синий
Lavanda|Lavender|Лаванда
Zeytun|Olive|Олива
Şampan|Champagne|Шампань
Neon yaşıl|Neon green|Неоново-зелёный
Metallik|Metallic|Металлик
Parlaq|Gloss|Глянец
Mat|Matte|Матовый
Sədəfli|Pearl|Перламутр
Xrom|Chrome|Хром
Yoxdur|None|Нет
Qoşa zolaq|Twin stripes|Две полосы
Yan zolaq|Side stripe|Боковая полоса
Alov|Flames|Пламя
Altıbucaqlı|Hexagons|Соты
Damalı|Checkered|Клетка
Üçrəngli|Tricolour|Триколор
Kamuflyaj|Camouflage|Камуфляж
İki tonlu|Two-tone|Два тона
Yarış nömrəsi|Race number|Гоночный номер
Nöqtəli|Dots|Точки
İldırım|Lightning|Молния
Göy qurşağı|Rainbow|Радуга
Qrafik tor|Grid|Сетка
Qoşa beşlik|Twin five|Двойная пятёрка
Klassik beşlik|Classic five|Классика, 5 спиц
Torlu|Mesh|Сетчатые
Turbo disk|Turbo disc|Турбодиск
Üçbucaq|Triangle|Треугольник
Onluq|Ten spoke|Десять спиц
Bıçaq|Blade|Лезвие
Retro qapaq|Retro cap|Ретро-колпак
Altılıq|Six spoke|Шесть спиц
Ulduz|Star|Звезда
Komanda|Team|Команда
Mavi alov|Blue flame|Синее пламя
Narıncı alov|Orange flame|Оранжевое пламя
Yaşıl plazma|Green plasma|Зелёная плазма
Firuzə plazma|Turquoise plasma|Бирюзовая плазма
Qırmızı lazer|Red laser|Красный лазер
Çəhrayı neon|Pink neon|Розовый неон
Ağ alov|White flame|Белое пламя
Sönülü|Off|Выключена
Qırmızı|Red|Красный
Yaşıl|Green|Зелёный
Sarı|Yellow|Жёлтый
Klassik partlayış|Classic explosion|Классический взрыв
Fişəng|Fireworks|Фейерверк
Buz fırtınası|Ice storm|Ледяной шторм
Qızıl yağışı|Golden rain|Золотой дождь
Qara dəlik|Black hole|Чёрная дыра
Vulkan|Volcano|Вулкан
Yük maşını|Truck|Грузовик
Qoşa ton|Two-tone|Двухтональный
Retro|Retro|Ретро
Melodiya|Melody|Мелодия
Sirena|Siren|Сирена
Qatar|Train|Поезд
Lazer|Laser|Лазер
Sürət|Speed|Скорость
Dartı|Power|Тяга
Tutuş|Grip|Сцепление
Çəki|Weight|Вес
Keyfiyyət|Quality|Качество
FPS göstər|Show FPS|Показывать FPS
Parlaqlıq|Brightness|Яркость
Ümumi səs|Master volume|Общая громкость
Tribuna|Crowd|Трибуны
Görünüş|View|Вид
Uzaq|Far|Далеко
Yaxın|Close|Близко
Kapot|Bonnet|Капот
Yuxarıdan|From above|Сверху
Kinematik|Cinematic|Кино
Baxış bucağı|Field of view|Угол обзора
Titrəmə|Camera shake|Тряска
Mini xəritə|Mini map|Мини-карта
Ad lövhələri|Name tags|Имена
Sürət cizgiləri|Speed lines|Линии скорости
Sükan|Steering|Руль
Joystik|Joystick|Джойстик
Sükan çarxı|Steering wheel|Рулевое колесо
Oxlar|Arrows|Стрелки
Telefonu əymək|Tilt the phone|Наклон телефона
Əyilmə sensoruna icazə verilmədi.|Tilt sensor permission was denied.|Нет доступа к датчику наклона.
Avtomatik qaz|Automatic gas|Автогаз
Solaxay|Left-handed|Для левши
Düymə ölçüsü|Button size|Размер кнопок
Görünmə|Visibility|Заметность
Sükan həssaslığı|Steering sensitivity|Чувствительность руля
Titrəyiş|Vibration|Вибрация
Rəqib|Opponent|Соперник
Oyun dayandırılıb.|The game is paused.|Игра остановлена.
Matç davam edir.|The match is still running.|Матч продолжается.
Otağa daxil olursan…|Entering the room…|Входим в комнату…
Otağa qoşulursan…|Joining the room…|Подключаемся к комнате…
{0} çıxdı|{0} left|{0}: выход
{0} çıxdı, yerinə bot oynayır.|{0} left, a bot takes over.|{0}: выход, играет бот.
{0} qoşuldu!|{0} joined!|{0} в игре!
Oyunçu qoşuldu!|A player joined!|Игрок в комнате!
{0} yenidən oynamaq istəyir.|{0} wants a rematch.|{0} хочет реванш.
Otağın qaydaları|Room rules|Правила комнаты
Kodu və ya linki dostlarına göndər. Birincisi qoşulan kimi matç başlayır, qalanları oyun gedə-gedə də girə bilər.|Send the code or link to your friends. The match starts when the first one joins, others can enter later.|Отправьте код или ссылку друзьям. Матч начнётся, когда войдёт первый, остальные могут войти позже.
Dörddəbir final|Quarter-final|Четвертьфинал
Yarımfinal|Semi-final|Полуфинал
Final|Final|Финал
Kod {0} simvoldan ibarətdir.|The code has {0} characters.|В коде {0} символов.
Kod|Code|Код
Gəl oynayaq! Kod: {0}|Let's play! Code: {0}|Давай играть! Код: {0}
Digərləri gözlənilir…|Waiting for the others…|Ждём остальных…
Dəvət kodu yazıldı. "Qoşul" düyməsini bas.|The invite code is filled in. Press "Join".|Код приглашения введён. Нажмите «Войти».
Bu otaq doludur.|This room is full.|Комната заполнена.
Rəqib oyundan çıxdı.|The other player left.|Соперник вышел.
Rəqiblə əlaqə kəsildi.|Connection lost.|Связь потеряна.
Belə otaq tapılmadı. Kodu yoxla və otağın hələ açıq olduğuna bax.|Room not found. Check the code and that the room is still open.|Комната не найдена. Проверьте код и открыта ли она ещё.
Bu brauzer birbaşa əlaqəni dəstəkləmir. Chrome, Edge və ya Safari ilə aç.|This browser does not support direct connections. Use Chrome, Edge or Safari.|Браузер не поддерживает прямое соединение. Откройте в Chrome, Edge или Safari.
Birbaşa əlaqə qurulmadı. Şəbəkə bunu bloklaya bilər: başqa internetlə (məsələn, evdəki Wi-Fi) yoxla.|Could not connect directly. The network may block it: try another one, such as home Wi-Fi.|Не удалось соединиться напрямую. Сеть может это блокировать: попробуйте другую, например домашний Wi-Fi.
Qoşulma xidmətinə çatmaq olmadı. İnterneti yoxla və yenidən cəhd et.|The matchmaking service is unreachable. Check your internet and try again.|Служба подключения недоступна. Проверьте интернет и попробуйте снова.
Sol barmağını yana çək: maşın dönür. Qaz özü işləyir.|Slide your left thumb to steer. The gas works by itself.|Ведите левый палец вбок, чтобы повернуть. Газ работает сам.
Nitro düyməsini basılı saxla: sürət yığ.|Hold Nitro to speed up.|Держите Нитро, чтобы разогнаться.
Tullan düyməsinə iki dəfə bas: salto ilə topa vur.|Tap Jump twice to flip into the ball.|Нажмите Прыжок дважды, чтобы ударить сальто.
Düymələrin yerini Ayarlar bölməsində dəyişə bilərsən.|You can move the buttons in Settings.|Кнопки можно передвинуть в Настройках.
W A S D ilə sür, Shift ilə nitro yandır.|Drive with W A S D, use Shift for nitro.|W A S D: ехать, Shift: нитро.
Boşluq düyməsinə iki dəfə bas: salto ilə topa vur.|Press Space twice to flip into the ball.|Нажмите Пробел дважды, чтобы ударить сальто.
C düyməsi kameranı topa bağlayır.|C locks the camera to the ball.|C наводит камеру на мяч.
Təzəgələn|Newcomer|Новичок
Həvəskar|Amateur|Любитель
Sürücü|Driver|Водитель
Yarışçı|Racer|Гонщик
Forvard|Forward|Форвард
Peşəkar|Professional|Профи
Usta|Master|Мастер
Çempion|Champion|Чемпион
{0} qol vur|Score {0} goals|Забейте голов: {0}
{0} matç qazan|Win {0} match|Выиграйте матчей: {0}
{0} qurtarış et|Make {0} saves|Сделайте сейвов: {0}
{0} ötürmə ver|Give {0} assists|Отдайте передач: {0}
{0} nitro yastığı yığ|Collect {0} nitro pads|Соберите нитро: {0}
Qapıya {0} dəfə vur|Take {0} shots on goal|Ударов по воротам: {0}
{0} rəqib partlat|Destroy {0} opponents|Взорвите соперников: {0}
{0} salto et|Do {0} flips|Сделайте сальто: {0}
{0} matç oyna|Play {0} matches|Сыграйте матчей: {0}
{0} km sür|Drive {0} km|Проедьте км: {0}
İlk qol|First goal|Первый гол
Bir qol vur|Score a goal|Забейте гол
İlk qələbə|First win|Первая победа
Bir matç qazan|Win a match|Выиграйте матч
Het-trik|Hat-trick|Хет-трик
Bir matçda 3 qol vur|Score 3 goals in one match|Забейте 3 гола за матч
Divar|The wall|Стена
Qapını xilas et|Make a save|Сделайте сейв
Komanda oyunçusu|Team player|Командный игрок
Qol ötürməsi ver|Give an assist|Отдайте голевую передачу
Rəqibi partlat|Destroy an opponent|Взорвите соперника
Bombardir|Top scorer|Бомбардир
25 qol vur|Score 25 goals|Забейте 25 голов
Yüzlük|The hundred|Сотня
100 qol vur|Score 100 goals|Забейте 100 голов
10 matç qazan|Win 10 matches|Выиграйте 10 матчей
50 matç qazan|Win 50 matches|Выиграйте 50 матчей
Dayandırmaq olmur|Unstoppable|Не остановить
Dalbadal 5 qələbə|5 wins in a row|5 побед подряд
Raket|Rocket|Ракета
200 km/saat sürət yığ|Reach 200 km/h|Разгонитесь до 200 км/ч
Top mərmisi|Cannonball|Пушечный удар
Topa 45 m/s güclə vur|Hit the ball at 45 m/s|Ударьте по мячу на 45 м/с
Tor yırtıldı|Net breaker|Порвал сетку
180 km/saat sürətli qol vur|Score at 180 km/h|Забейте на 180 км/ч
Qızıl adam|Golden one|Золотой игрок
Qızıl qolla qazan|Win with a golden goal|Победите золотым голом
Əfsanəni yendim|Legend beaten|Победа над легендой
"Əfsanə" botu məğlub et|Beat the "Legend" bot|Обыграйте бота «Легенда»
Quru hesab|Clean sheet|Сухой счёт
Qol buraxmadan qazan|Win without conceding|Победите, не пропустив
Qayıdış|Comeback|Камбэк
2 qol geridən qazan|Win from 2 goals down|Победите, проигрывая 2 гола
Dostlar|Friends|Друзья
Onlayn matç oyna|Play an online match|Сыграйте онлайн
Matçın ulduzu|Star of the match|Звезда матча
5 dəfə MVP ol|Be MVP 5 times|Станьте MVP 5 раз
Qapıçı|Goalkeeper|Вратарь
25 qurtarış et|Make 25 saves|Сделайте 25 сейвов
Dağıdıcı|Destroyer|Разрушитель
20 rəqib partlat|Destroy 20 opponents|Взорвите 20 соперников
Akrobat|Acrobat|Акробат
100 salto et|Do 100 flips|Сделайте 100 сальто
Nitro ovçusu|Nitro hunter|Охотник за нитро
500 nitro yastığı yığ|Collect 500 nitro pads|Соберите 500 нитро
Bir saat|One hour|Один час
Meydanda 60 dəqiqə keçir|Spend 60 minutes on the pitch|Проведите 60 минут на поле
Tir!|Woodwork!|В штангу!
Dirəyə 5 dəfə vur|Hit the post 5 times|Попадите в штангу 5 раз
Kubok sahibi|Cup winner|Обладатель кубка
Bot kubokunu qazan|Win the bot cup|Выиграйте кубок ботов
Kubok kolleksiyası|Cup collection|Коллекция кубков
5 kubok qazan|Win 5 cups|Выиграйте 5 кубков
Böyük meydan|Big pitch|Большое поле
5 × 5 matç oyna|Play a 5 × 5 match|Сыграйте матч 5 × 5
Səyyah|Traveller|Путешественник
Altı stadionun hamısında oyna|Play in all six stadiums|Сыграйте на всех шести стадионах
Tapşırıqçı|Task master|Мастер заданий
10 tapşırıq bitir|Finish 10 tasks|Выполните 10 заданий
Uzaq yol|Long road|Дальняя дорога
100 km sür|Drive 100 km|Проедьте 100 км
Qol maşını|Goal machine|Голевая машина
250 qol vur|Score 250 goals|Забейте 250 голов
Yüz qələbə|Hundred wins|Сто побед
100 matç qazan|Win 100 matches|Выиграйте 100 матчей
Pilot|Pilot|Пилот
Havada 5 dəqiqə keçir|Spend 5 minutes in the air|Проведите 5 минут в воздухе
Nitro həvəskarı|Nitro lover|Любитель нитро
10 dəqiqə nitro yandır|Burn nitro for 10 minutes|Жгите нитро 10 минут
Het-trik ustası|Hat-trick master|Мастер хет-трика
5 dəfə het-trik et|Score 5 hat-tricks|Сделайте 5 хет-триков
Pasör|Playmaker|Плеймейкер
25 ötürmə ver|Give 25 assists|Отдайте 25 передач
Veteran|Veteran|Ветеран
100 matç oyna|Play 100 matches|Сыграйте 100 матчей
Şəbəkə ulduzu|Online star|Звезда сети
10 onlayn matç oyna|Play 10 online matches|Сыграйте 10 матчей онлайн
`;
for (const l of RAW.split('\n')) { const p = l.trim().split('|'); if (p.length === 3) D.set(p[0], [p[1], p[2]]); }
let lang = 'az';
export const missing = new Set();
export function setLang(l) { lang = l === 'en' || l === 'ru' ? l : 'az'; document.documentElement.lang = lang; }
export function t(s, ...a) {
  let r = s; if (lang !== 'az' && typeof s === 'string') { const d = D.get(s); if (d) r = d[lang === 'en' ? 0 : 1]; else if (/\p{L}{2}/u.test(s)) missing.add(s); }
  return a.length ? r.replace(/\{(\d)\}/g, (_, i) => a[i]) : r;
}
// Səhifədəki sabit mətnlər: ilk görünəndə azərbaycanca əsli yadda saxlanır
const texts = new Map(), SKIP = '#hud #n0,#hud #n1,#carName,#langs,#arenas,[data-dyn],script,style';
export function translatePage(root) {
  if (!texts.size) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode, k = n.data.replace(/\s+/g, ' ').trim(); if (D.has(k) && !n.parentElement.closest(SKIP)) texts.set(n, [k, n.data]); }
    for (const e of root.querySelectorAll('[aria-label],[placeholder]')) for (const a of ['aria-label', 'placeholder']) { const v = e.getAttribute(a); if (v && D.has(v)) texts.set(e, [v, a]); }
  }
  for (const [n, [k, o]] of texts) { if (n.nodeType === 3) n.data = lang === 'az' ? o : t(k); else n.setAttribute(o, t(k)); }
  document.getElementById('logo').textContent = t('Maşın Futbolu').replace(' ', '\n');
}
