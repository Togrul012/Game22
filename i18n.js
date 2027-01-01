// Üç dil. Açar azərbaycanca mətnin özüdür: hər sətir "az|en|ru". {0}, {1} yerinə dəyər qoyulur.
export const LANGS = [['az', 'Azərbaycanca'], ['ru', 'Русский'], ['en', 'English']];
const D = new Map(), RAW = `
Nitro Fırtınası|Nitro Storm|Нитро Шторм
NİTRO FIRTINASI|NITRO STORM|НИТРО ШТОРМ
Çıxış|Exit|Выход
Bəli|Yes|Да
Xeyr|No|Нет
Oyundan çıxmaq istəyirsən?|Do you want to quit the game?|Выйти из игры?
Nəticələrin yadda saxlanılıb.|Your progress is saved.|Ваш прогресс сохранён.
Matçdan çıxmaq istəyirsən?|Leave the match?|Выйти из матча?
Bu matçın nəticəsi yazılmayacaq.|This match will not be counted.|Этот матч не будет засчитан.
Yerinə bot oynayacaq.|A bot will take your place.|Вас заменит бот.
Otaq hamı üçün bağlanacaq.|The room will close for everyone.|Комната закроется для всех.
Görüşənədək!|See you!|До встречи!
Oyundan çıxdın. Bu səhifəni bağlaya bilərsən.|You left the game. You can close this page.|Вы вышли из игры. Страницу можно закрыть.
Oyuna qayıt|Back to the game|Вернуться в игру
Başlamaq üçün ekrana toxun|Tap to start|Нажмите, чтобы начать
Ana ekrana qayıt|Back to main screen|На главный экран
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
Qrafika hazırlanır…|Preparing graphics…|Готовим графику…
Bu brauzerdə 3D qrafika (WebGL 2) işləmir. Brauzeri yenilə və ya aparat sürətləndirməsini yandır.|3D graphics (WebGL 2) do not work in this browser. Update it or turn on hardware acceleration.|В этом браузере не работает 3D-графика (WebGL 2). Обновите его или включите аппаратное ускорение.
Avto|Auto|Авто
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
Dörd mərtəbə, dam və alov qüllələr|Four decks, a roof and flame towers|Четыре яруса, крыша и огненные башни
Meqa|Mega|Мега
Əyləc sınağı|Braking test|Тест торможения
Xəttə 100 km/saatdan sürətli gir və tam dayan. Üç cəhd, ən qısa məsafə sayılır|Cross the line above 100 km/h and stop completely. Three attempts, the shortest distance counts|Пересеките линию быстрее 100 км/ч и полностью остановитесь. Три попытки, считается самая короткая
Sürət azdır: 100-dən çox lazımdır|Too slow: you need more than 100|Слишком медленно: нужно больше 100
Dayana bilmədin|You could not stop|Не удалось остановиться
Cəhd|Attempt|Попытка
Ən uzun tullanış|Longest jump|Самый длинный прыжок
75 saniyədə tramplindən ən uzağa uç. Yalnız ən uzun tullanış sayılır|Fly as far as you can off a ramp in 75 seconds. Only the longest jump counts|За 75 секунд улетите с трамплина как можно дальше. Считается только самый длинный прыжок
Səviyyə adı|Level name|По уровню
Titul|Title|Титул
Qol maşını|Goal machine|Голевая машина
50 qol vur|Score 50 goals|Забейте 50 голов
Yol şahini|Road falcon|Сокол дорог
200 km yol get|Drive 200 km|Проедьте 200 км
Qızıl əl|Golden hand|Золотая рука
10 qızıl medal al|Win 10 gold medals|Получите 10 золотых медалей
Kubok ovçusu|Cup hunter|Охотник за кубками
3 kubok qazan|Win 3 cups|Выиграйте 3 кубка
Missiya adamı|Mission man|Человек миссий
50 missiya keç|Complete 50 missions|Пройдите 50 миссий
Nitro kralı|Nitro king|Король нитро
140 missiya keç|Complete 140 missions|Пройдите 140 миссий
Kolleksioner|Collector|Коллекционер
10 maşın al|Own 10 cars|Купите 10 машин
Partlayıcı|Exploder|Взрывной
50 rəqib partlat|Blow up 50 rivals|Взорвите 50 соперников
Səma adamı|Man of the sky|Небесный человек
300 salto et|Do 300 flips|Сделайте 300 сальто
mini oyun|mini games|мини-игр
qızıl medal|gold medals|золотых медалей
missiya|missions|миссий
qazanılan qəpik|coins earned|монет заработано
salto|flips|сальто
saniyə havada|seconds in the air|секунд в воздухе
saniyə nitro|seconds of nitro|секунд нитро
km/saat orta sürət|km/h average speed|км/ч средняя скорость
Ən yaxşı qolların|Your best goals|Ваши лучшие голы
Hələ qol yoxdur. Matçda qol vur, ən sürətliləri burada qalacaq.|No goals yet. Score in a match and the fastest will stay here.|Голов пока нет. Забейте в матче, и самые быстрые останутся здесь.
{0} ilə müqayisədə|Compared with {0}|В сравнении с {0}
Maşını sat: +{0} qəpik|Sell the car: +{0} coins|Продать машину: +{0} монет
{0} satılsın?|Sell {0}?|Продать {0}?
{0} qəpik alacaqsan. Bu maşının tuninqi də gedir.|You will get {0} coins. The tuning of this car goes too.|Вы получите {0} монет. Тюнинг этой машины тоже уйдёт.
Satıldı: +{0} qəpik|Sold: +{0} coins|Продано: +{0} монет
Batareya qənaəti|Battery saver|Экономия батареи
Nəticəni şəkil kimi paylaş|Share the result as a picture|Поделиться результатом картинкой
ABS (əyləcdə təkər bağlanmır)|ABS (wheels do not lock)|ABS (колёса не блокируются)
Təkər nəzarəti (boşa fırlanmır)|Traction control (no wheelspin)|Антипробуксовка
Rəqibin arxasında getsən, külək az olur və daha tez sürətlənirsən|Drive behind a rival: there is less wind and you speed up faster|Держитесь за соперником: ветра меньше и разгон быстрее
Sürüşməyə başlayanda qazı bir az burax: təkər yenidən tutur|When you start to slide, ease off the gas and the tyres will grip again|Если машину понесло, немного отпустите газ: шины снова зацепятся
Qar və buz üçün qış təkəri al: fərq çox böyükdür|Buy winter tyres for snow and ice: the difference is huge|Для снега и льда купите зимние шины: разница огромная
Döngədən əvvəl əylə, döngədən çıxanda qaz ver|Brake before the corner, accelerate out of it|Тормозите до поворота, газуйте на выходе
Təkər 130 dərəcəyə çatanda sürüşməyi azalt, yoxsa partlayar|When a tyre reaches 130 degrees, slide less or it will burst|Когда шина нагреется до 130 градусов, скользите меньше, иначе она лопнет
Qaz və əyləci birlikdə bassan, maşın yerində təkər fırladır|Press gas and brake together to spin the wheels on the spot|Нажмите газ и тормоз вместе, чтобы шлифовать на месте
Yarışda rəqibin lap yanından keçsən, nitro qazanırsan|Pass a rival very closely in a race to earn nitro|Проезжайте вплотную к сопернику в гонке и получайте нитро
Nitronu düz yolda işlət, döngədə o maşını çölə aparır|Use nitro on the straight; in a corner it pushes you wide|Включайте нитро на прямой: в повороте оно выносит наружу
Futbolda topa yan yox, düz mərkəzindən vur|In football hit the ball dead centre, not with your side|В футболе бейте по мячу по центру, а не боком
Hər gün gir: gündəlik hədiyyə yeddinci gündə ən böyükdür|Come back every day: the daily gift is biggest on day seven|Заходите каждый день: самый большой подарок на седьмой день
Fasilə menyusundakı Foto düyməsi ilə maşının şəklini çək|Take a picture of your car with the Photo button in the pause menu|Сфотографируйте машину кнопкой «Фото» в меню паузы
Qarajdakı Ayar bölməsində maşını yola görə alçalt və ya qaldır|Lower or raise your car for the road in the Setup tab of the garage|Опустите или поднимите машину под дорогу во вкладке настройки в гараже
Hədiyyə|Gift|Подарок
Gündəlik hədiyyə|Daily gift|Ежедневный подарок
Hər gün gir: hədiyyə böyüyür. Bir gün buraxsan, birinci gündən başlayır.|Come back every day and the gift grows. Miss a day and it starts again from day one.|Заходите каждый день, и подарок растёт. Пропустите день, и всё начнётся сначала.
Gün {0}|Day {0}|День {0}
Götür|Take it|Забрать
Hədiyyə: +{0} qəpik|Gift: +{0} coins|Подарок: +{0} монет
Kölgə maşın|Ghost car|Машина-призрак
Tez oyun|Quick play|Быстрая игра
Cihazı sına|Test device|Проверить устройство
Xəta kodu|Error code|Код ошибки
Kod kopyalandı. Onu mesajda göndər|Code copied. Send it in a message|Код скопирован. Отправьте его в сообщении
Yoxlanılır…|Testing…|Проверка…
Orta {0} FPS, ən yavaş kadrlar {1} FPS. Bu cihaz üçün tövsiyə: {2}|Average {0} FPS, slowest frames {1} FPS. Recommended for this device: {2}|В среднем {0} FPS, самые медленные кадры {1} FPS. Рекомендация для устройства: {2}
Foto|Photo|Фото
Şəkil çək|Take photo|Снять
Barmaqla fırlat, iki barmaqla yaxınlaşdır|Drag to rotate, pinch to zoom|Вращайте пальцем, двумя приближайте
Şəkil yükləmələrdə saxlanıldı|Picture saved to downloads|Снимок сохранён в загрузках
Qıl payı! +8 nitro|Close call! +8 nitro|Впритирку! +8 нитро
Eyni maşınlar|Same cars|Одинаковые машины
Hamı sənin maşınındadır, güc də bərabərdir. Yalnız sürücü həll edir|Everyone drives your car with equal power. Only the driver decides|Все на вашей машине с равной мощностью. Решает только водитель
Dözümlülük|Endurance|Гонка на выносливость
On dövrə. Təkəri, əyləci və maşını axıra qədər qoru|Ten laps. Save your tyres, brakes and car to the end|Десять кругов. Берегите шины, тормоза и машину до конца
maşının ən azı {0}% sağlam qalsın|keep your car at least {0}% intact|сохрани машину целой минимум на {0}%
ən azı {0} km/saat sürətə çat|reach at least {0} km/h|разгонись минимум до {0} км/ч
Kapotu aç|Open the bonnet|Открыть капот
Kapotu bağla|Close the bonnet|Закрыть капот
V8 masl-kar|Muscle car V8|V8 масл-кара
Nm|Nm|Н·м
litr|litres|л
kq|kg|кг
yük|load|нагрузка
Maşına qoy|Fit to car|Поставить на машину
Mühərriklər|Engines|Двигатели
Quruluş|Layout|Компоновка
Ölçülər|Dimensions|Размеры
Möhkəmlik|Strength|Прочность
Xarakter|Character|Характер
Hava və nitro|Air and nitro|Воздух и нитро
ECU|ECU|ЭБУ
Transmissiya|Transmission|Трансмиссия
Stend|Dyno|Стенд
İşə sal|Start|Завести
Söndür|Stop|Заглушить
Mufta|Clutch|Сцепление
Aşağı ötürücü|Gear down|Передача вниз
Yuxarı ötürücü|Gear up|Передача вверх
Qazı saxla|Hold throttle|Держать газ
Ağır çəkiliş|Slow motion|Замедление
Sök|Take apart|Разобрать
Şəffaflıq|Transparency|Прозрачность
Təmir et|Repair|Починить
Yanında|Next to it|Рядом
Salon|Cabin|Салон
Tunel|Tunnel|Тоннель
Yanından keçir|Drive-by|Проезд мимо
Mühərrikin adı|Engine name|Название двигателя
Buradakı hər şey pulsuzdur. Hazır mühərriki seç, dəyiş, ad ver, saxla və istədiyin maşına qoy.|Everything here is free. Pick a ready engine, change it, name it, save it and fit it to any car.|Здесь всё бесплатно. Выбери готовый двигатель, измени, назови, сохрани и поставь на любую машину.
Zavod mühərrikini qaytar|Put the factory engine back|Вернуть заводской двигатель
Mənim mühərriklərim|My engines|Мои двигатели
Mənim mühərrikim|My engine|Мой двигатель
Hazır mühərriklər|Ready engines|Готовые двигатели
Yarış V10|Racing V10|Гоночный V10
5 silindrli turbo|Five-cylinder turbo|Пятицилиндровый турбо
Atmosfer dördlük|Naturally aspirated four|Атмосферная четвёрка
Turbo dördlük|Turbo four|Турбочетвёрка
V6, 60 dərəcə|V6, 60 degrees|V6, 60 градусов
Qeyri-bərabər V6, 90 dərəcə|Odd-fire V6, 90 degrees|V6 с неровными вспышками, 90 градусов
Kompressorlu V8|Supercharged V8|V8 с компрессором
V-tvin, 45 dərəcə|V-twin, 45 degrees|V-твин, 45 градусов
İkisilindrli, 270 dərəcə|Parallel twin, 270 degrees|Рядная двойка, 270 градусов
Oppozit altılıq|Flat six|Оппозитная шестёрка
Oppozit dördlük|Flat four|Оппозитная четвёрка
İkitaktlı, 1 silindr|Two-stroke, 1 cylinder|Двухтактный, 1 цилиндр
İkitaktlı, 2 silindr|Two-stroke, 2 cylinders|Двухтактный, 2 цилиндра
Dizel altılıq|Diesel six|Дизельная шестёрка
İki rotorlu Vankel|Two-rotor Wankel|Двухроторный Ванкель
Big Bang dördlük|Big Bang four|Четвёрка Big Bang
Atmosfer V12|Naturally aspirated V12|Атмосферный V12
W16, dörd turbin|W16, four turbos|W16, четыре турбины
Turbo üçlük|Turbo three|Турботройка
Sıralı|Inline|Рядный
V-şəkilli|V-shaped|V-образный
Oppozit|Boxer|Оппозитный
Rotorlu|Rotary|Роторный
W-şəkilli|W-shaped|W-образный
Silindr sayı|Cylinders|Число цилиндров
Rotor sayı|Rotors|Число роторов
Sıraların bucağı|Bank angle|Угол развала
4 taktlı|4-stroke|4-тактный
2 taktlı|2-stroke|2-тактный
Benzin|Petrol|Бензин
Dizel|Diesel|Дизель
Yanacaq növü|Fuel type|Вид топлива
Bir silindrdə klapan|Valves per cylinder|Клапанов на цилиндр
Zəncir|Chain|Цепь
Kəmər|Belt|Ремень
Klapan intiqalı|Camshaft drive|Привод ГРМ
Faza dəyişdirici|Cam phaser|Фазовращатель
İki profil|Two cam profiles|Два профиля
Fazaların dəyişməsi|Variable valve timing|Изменение фаз
Yumruqların keçid dövrü|Cam switch rpm|Обороты переключения кулачков
Bu dövrdən aşağıda sakit, yuxarıda yarış profili işləyir.|Below this rpm the calm profile works, above it the racing one.|Ниже этих оборотов работает спокойный профиль, выше гоночный.
Bərabər|Even|Равномерно
Cüt-cüt|In pairs|Парами
Hamısı birdən|All at once|Все сразу
Qeyri-bərabər|Uneven|Неравномерно
Partlayışların aralığı|Firing interval|Интервал вспышек
Birinci aralıq|First interval|Первый интервал
Silindrlərin sırası|Firing order|Порядок работы цилиндров
Yerini dəyişmək üçün iki silindrə ardıcıl toxun.|Tap two cylinders one after another to swap them.|Нажми на два цилиндра по очереди, чтобы поменять их местами.
Silindr {0}|Cylinder {0}|Цилиндр {0}
Təsadüfi sıra|Random order|Случайный порядок
Zavod sırası|Factory order|Заводской порядок
Partlayışlar və dirsəkli val|Firing and crankshaft|Вспышки и коленвал
Dövrə {0}°. Aralıqlar: {1}|Cycle {0}°. Intervals: {1}|Цикл {0}°. Интервалы: {1}
Bir silindrin həcmi|Volume of one cylinder|Объём одного цилиндра
Bir rotorun həcmi|Volume of one rotor|Объём одного ротора
sm³|cm³|см³
sm|cm|см
mm|mm|мм
Diametrin gedişə nisbəti|Bore to stroke ratio|Отношение диаметра к ходу
qısa gediş|short stroke|короткоходный
uzun gediş|long stroke|длинноходный
kvadrat|square|квадратный
Uzun gediş aşağıda çox dartır, qısa gediş yuxarı dövrə rahat çıxır.|A long stroke pulls hard at low rpm, a short stroke revs higher.|Длинный ход лучше тянет снизу, короткий легче крутится до высоких оборотов.
Şatunun uzunluğu|Connecting rod length|Длина шатуна
gediş|stroke|ход
Sıxma dərəcəsi|Compression ratio|Степень сжатия
Mühərrikin kütləsi|Engine mass|Масса двигателя
Ümumi həcm: {0} litr|Total volume: {0} litres|Общий объём: {0} л
Porşen {0} mm, gediş {1} mm, şatun {2} mm|Bore {0} mm, stroke {1} mm, rod {2} mm|Поршень {0} мм, ход {1} мм, шатун {2} мм
Başlıq araqatı|Head gasket|Прокладка ГБЦ
Soyutma|Cooling|Охлаждение
Şatunlar|Connecting rods|Шатуны
Porşenlər|Pistons|Поршни
Klapanlar|Valves|Клапаны
Dirsəkli val|Crankshaft|Коленвал
Korpus sıxlığı|Housing seal|Уплотнение корпуса
Apeks lövhələri|Apex seals|Апексы
Gözlənilən resurs: {0} km|Expected life: {0} km|Ожидаемый ресурс: {0} км
Tam qazda partlayacaq: yüklənmə 120%-dən çoxdur|It will blow at full throttle: the load is over 120%|Взорвётся на полном газу: нагрузка больше 120%
Resurs testi|Endurance test|Тест на ресурс
Testi dayandır|Stop the test|Остановить тест
Test: {0} km|Test: {0} km|Тест: {0} км
Test bitdi: {0} dözmədi|Test over: {0} failed|Тест окончен. Не выдержало: {0}
Test bitdi: {0} km. Birinci köhnələn: {1}, {2}%|Test finished: {0} km. First to wear out: {1}, {2}%|Тест пройден: {0} км. Первым износится: {1}, {2}%
Mühərrik partladı! Dözmədi: {0}, {1}%|The engine blew up! Failed part: {0}, {1}%|Двигатель взорвался! Не выдержало: {0}, {1}%
Gücləndirilmiş|Reinforced|Усиленный
Döymə|Forged|Кованый
Titan|Titanium|Титан
Mühərrikin altı|Bottom end|Низ двигателя
Dirsəkli val, şatun və porşenlər.|Crankshaft, rods and pistons.|Коленвал, шатуны и поршни.
Sport yaylar|Sport springs|Спортивные пружины
Pnevmatik|Pneumatic|Пневматика
Desmo|Desmo|Десмо
Klapan mexanizmi|Valve train|Клапанный механизм
Sport|Sport|Спорт
Ekstrim|Extreme|Экстрим
AI-95|95 octane|АИ-95
AI-98|98 octane|АИ-98
Sport yanacağı|Race fuel|Гоночное топливо
Yanacaq|Fuel|Топливо
Yüksək oktan detonasiyanın qabağını alır: daha çox təzyiq və bucaq vermək olur.|High octane prevents knock, so you can run more boost and timing.|Высокое октановое число защищает от детонации: можно дать больше давления и угла.
Kəsmə dövrü|Rev limit|Обороты отсечки
Kəsmənin növü|Limiter type|Тип отсечки
Yanacaqla|By fuel|По топливу
Alışdırma ilə|By ignition|По зажиганию
Kəsmə üsulu|Cut method|Способ отсечки
Yanacaqla kəsəndə səs təmizdir, alışdırma ilə kəsəndə egzozda partlayış olur.|A fuel cut sounds clean, an ignition cut bangs in the exhaust.|По топливу звук чистый, по зажиганию в выхлопе хлопки.
Söndürülüb|Off|Выключено
Yandırılıb|On|Включено
Start dövrü|Launch rpm|Обороты старта
Əyləci və qazı birlikdə bas: dövr bu həddə dayanır.|Press brake and throttle together: the revs hold at this limit.|Нажми тормоз и газ вместе: обороты встанут на этой отметке.
Boş dövr|Idle rpm|Холостые обороты
Nazim çarxın ətaləti|Flywheel inertia|Инерция маховика
Yüngül çarx tez dövr yığır, ağır çarx hamar işləyir.|A light flywheel revs quickly, a heavy one runs smoothly.|Лёгкий маховик быстро набирает обороты, тяжёлый работает ровнее.
Qarışıq|Mixture|Смесь
Silindrin dolması|Cylinder filling|Наполнение цилиндра
Atmosfer|Naturally aspirated|Атмосферный
Kompressor|Supercharger|Компрессор
Tvin: turbo və kompressor|Twin: turbo and supercharger|Твин: турбо и компрессор
Zavod proqramı|Factory map|Заводская прошивка
Öz proqramım|My own map|Своя прошивка
Öz proqramını seçəndə bucaq və cədvəllər açılır.|Choose your own map to unlock timing and tables.|Со своей прошивкой открываются угол и таблицы.
Forsunkaların gücü|Injector size|Производительность форсунок
Çatmayanda yuxarı dövrdə qarışıq kasıblaşır və mühərrik qızır.|If too small, the mixture goes lean at high rpm and the engine overheats.|Если не хватает, на верхах смесь беднеет и двигатель греется.
Popkorn|Popcorn|Попкорн
Güclü partlayış|Loud bangs|Громкие выстрелы
Qaz buraxılanda|On throttle lift|При сбросе газа
Çırtıltının uzunluğu|Crackle duration|Длительность отстрелов
Bərabər uzunluqda|Equal length|Равной длины
Fərqli uzunluqda|Unequal length|Разной длины
Kollektor|Headers|Коллектор
Bərabər borular hamar və iti səslənir, fərqli borular xırıltılı.|Equal pipes sound smooth and sharp, unequal ones burble.|Равные трубы звучат ровно и звонко, разные бурлят.
Ayrı borular|Separate pipes|Раздельные трубы
X-boru|X-pipe|X-образная
H-boru|H-pipe|H-образная
Boruların birləşməsi|Pipe crossover|Соединение труб
X-boru səsi hamarlayır, H-boru dərinləşdirir, ayrı borular sərt gurlayır.|An X-pipe smooths the sound, an H-pipe deepens it, separate pipes rumble hard.|X сглаживает звук, H делает его глубже, раздельные трубы рычат жёстко.
Egzozun uzunluğu|Exhaust length|Длина выхлопа
Qısa boru yuxarıda, uzun boru aşağıda güc verir.|A short pipe helps high rpm, a long one low rpm.|Короткая труба даёт мощность наверху, длинная внизу.
Səsboğucu|Silencer|Глушитель
Açıqlığı|Opening|Открытие
Uzunluğu|Length|Длина
Silindrin diametri|Body diameter|Диаметр корпуса
Sormanın səsi|Intake sound|Звук впуска
Gurultu|Growl|Рычание
Atışların gücü|Pop strength|Сила выстрелов
Ötürücü sayı|Number of gears|Число передач
Çəpdişli|Helical|Косозубые
Düzdişli|Straight-cut|Прямозубые
Yumruqlu|Dog box|Кулачковые
Dişlilər|Gears|Шестерни
Çəpdişli səssizdir. Düzdişli vıyıldayır, amma güclüdür. Yumruqlu və sekvental ən cəld keçir.|Helical gears are quiet. Straight-cut ones whine but are strong. Dog and sequential boxes shift fastest.|Косозубые тихие. Прямозубые воют, зато прочные. Кулачковая и секвентальная переключаются быстрее всех.
Ötürmə ədədləri|Gear ratios|Передаточные числа
{0}-ci ötürücü|Gear {0}|Передача {0}
Baş ötürmə|Final drive|Главная пара
Maşının kütləsi|Car mass|Масса машины
Şinlərin təzyiqi|Tyre pressure|Давление в шинах
2.0–3.0 bar normaldır. Az olanda təkər yumşalıb qızır, çox olanda yola az toxunur.|2.0–3.0 bar is normal. Too low: the tyre is soft and overheats. Too high: less contact with the road.|2.0–3.0 бар нормально. Мало: шина мягкая и греется. Много: меньше пятно контакта.
Silindrlər bloku|Cylinder block|Блок цилиндров
Silindr başlığı|Cylinder head|Головка блока
Klapan qapaqları|Valve covers|Клапанные крышки
Sorma kollektoru|Intake manifold|Впускной коллектор
Egzoz kollektoru|Exhaust manifold|Выпускной коллектор
Yağ qabı|Oil pan|Поддон
Kəmər və qasnaqlar|Belt and pulleys|Ремень и шкивы
Hissə|Part|Деталь
Alüminium|Aluminium|Алюминий
Çuqun|Cast iron|Чугун
Yanmış titan|Burnt titanium|Обожжённый титан
Karbon hissə daha yüngüldür. Mühərrik indi {0} kq-dır.|Carbon parts are lighter. The engine now weighs {0} kg.|Карбоновые детали легче. Сейчас двигатель весит {0} кг.
Hamısı karbon|All carbon|Всё из карбона
Zavod rəngləri|Factory colours|Заводские цвета
Stenddə ölç|Measure on the dyno|Замерить на стенде
Ölçülür…|Measuring…|Идёт замер…
{0} dövrdə|at {0} rpm|при {0} об/мин
a.g. bir litrdən|hp per litre|л.с. с литра
kVt|kW|кВт
güc|power|мощность
Ucuz kopya|Cheap copy|Дешёвая копия
Üfürmənin keyfiyyəti|Boost hardware quality|Качество наддува
Turbin sayı|Number of turbos|Число турбин
Turbinin ölçüsü|Turbo size|Размер турбины
tez açılır|quick spool|быстро раскручивается
gec açılır, çox üfürür|slow spool, big flow|раскручивается поздно, дует сильно
Ən böyük təzyiq|Peak boost|Максимальное давление
Antilaq|Anti-lag|Антилаг
Qaz buraxılanda da turbini fırladır: partlayışlar olur, egzoz qızır.|Keeps the turbo spinning off throttle: it bangs and heats the exhaust.|Крутит турбину и без газа: хлопки, выхлоп греется.
Pşşş|Pshh|Пшшш
Titrəyiş|Flutter|Флаттер
Hər ikisi|Both|Оба
Artıq təzyiqin səsi|Blow-off sound|Звук сброса давления
Turbinin fiti|Turbo whistle|Свист турбины
Klapanın səsi|Valve loudness|Громкость клапана
Turbo və kompressor|Turbo and supercharger|Турбо и компрессор
dövr ×1000|rpm ×1000|об/мин ×1000
Güc|Power|Мощность
Lambda|Lambda|Лямбда
Detonasiya|Knock|Детонация
yox|none|нет
Alışma bucağı|Ignition timing|Угол зажигания
Təzyiq|Boost|Давление
Mexaniki nasos|Mechanical pump|Механический насос
Nasos-forsunka|Unit injector|Насос-форсунка
Common Rail|Common rail|Common Rail
Dizel püskürtməsi|Diesel injection|Впрыск дизеля
Mexaniki nasos bərk tıqqıldayır, Common Rail daha səssiz və güclüdür. Dizeldə qığılcım yoxdur: yanacaq təzyiqdən özü alışır.|A mechanical pump clatters loudly, common rail is quieter and stronger. A diesel has no spark: the fuel ignites from compression.|Механический насос громко стучит, Common Rail тише и мощнее. У дизеля нет искры: топливо воспламеняется от сжатия.
Alışma bucağına düzəliş|Timing correction|Поправка угла зажигания
Ekspert cədvəlləri|Expert tables|Таблицы для эксперта
Dəyişdirilib|Changed|Изменено
Ötürücülər üzrə təzyiq|Boost by gear|Давление по передачам
Sorma fazası|Intake cam|Фаза впуска
Egzoz fazası|Exhaust cam|Фаза выпуска
Qaz pedalı|Throttle pedal|Педаль газа
Üst nöqtəyə neçə dərəcə qalmış qığılcım verilir. Yaşıl: normal. Göy: çox gec, dartı az, egzoz qızır. Narıncı: detonasiyaya yaxın. Qırmızı: detonasiya.|How many degrees before top dead centre the spark fires. Green: normal. Blue: too late, weak and a hot exhaust. Orange: close to knock. Red: knock.|За сколько градусов до верхней точки подаётся искра. Зелёный: норма. Синий: слишком поздно, тяга слабая, выхлоп греется. Оранжевый: близко к детонации. Красный: детонация.
yük %|load %|нагрузка %
Hamısını seç|Select all|Выбрать все
Bütün sətir|Whole row|Вся строка
Addım {0}|Step {0}|Шаг {0}
Azalt|Decrease|Уменьшить
Artır|Increase|Увеличить
Qiymət|Value|Значение
Təyin et|Set|Задать
Hamısı|All|Все
Qradiyent|Gradient|Градиент
Hamarla|Smooth|Сгладить
Ləğv et|Cancel|Отменить
Əvvəlcə xanaları seç|Select cells first|Сначала выбери ячейки
Hədəf lambda. 1.00 ideal qarışıqdır. Aşağı: zəngin, sərin və təhlükəsiz. Yuxarı: kasıb, qızır. Tam qazda benzin üçün 0.85–0.90, turbo üçün daha zəngin.|Target lambda. 1.00 is the ideal mixture. Lower: rich, cool and safe. Higher: lean and hot. At full throttle use 0.85–0.90 for petrol, richer for turbo.|Целевая лямбда. 1.00 идеальная смесь. Ниже: богатая, холоднее и безопаснее. Выше: бедная, греется. На полном газу для бензина 0.85–0.90, для турбо ещё богаче.
Hər dövr üçün hədəf təzyiq. Qırmızı: qurğu bu dövrdə o qədər verə bilmir, hələ fırlanıb açılmayıb.|Target boost for each rpm. Red: the hardware cannot give that much here because it has not spooled up yet.|Целевое давление на каждых оборотах. Красный: наддув столько здесь не даёт, он ещё не раскрутился.
Cədvəldəki təzyiqin neçə faizi verilsin. Birinci və ikincidə az təzyiq təkərin boşa fırlanmasını azaldır, yuxarıda tam vermək olar.|What percentage of the table boost to give. Less in first and second gear means less wheelspin, higher gears can take it all.|Сколько процентов давления из таблицы давать. Меньше на первой и второй уменьшает пробуксовку, на высших можно дать всё.
Sorma valının qabaqlaması. Aşağı dövrdə çox, yuxarıda az olsa yaxşıdır. Boş dövrdə çox versən, klapanlar birgə açıq qalır və mühərrik çapır.|Intake cam advance. More is good at low rpm, less at high rpm. Too much at idle keeps both valves open together and the engine lopes.|Опережение впускного вала. На низах лучше больше, на верхах меньше. Если много на холостых, клапаны открыты вместе и двигатель троит.
Egzoz valının gecikməsi. Orta dövrdə bir az çox olanda silindr daha yaxşı təmizlənir.|Exhaust cam retard. A little more at mid rpm clears the cylinder better.|Запаздывание выпускного вала. Чуть больше на средних оборотах лучше продувает цилиндр.
Pedalın hər vəziyyətində drossel nə qədər açılır. Narıncı: kəskin pedal. Göy: yumşaq pedal, yaş yolda qazı ölçmək asandır.|How far the throttle opens at each pedal position. Orange: sharp pedal. Blue: soft pedal, easier to dose on a wet road.|Насколько открывается дроссель при каждом положении педали. Оранжевый: резкая педаль. Синий: мягкая, на мокрой дороге легче дозировать газ.
Mühərrik saxlandı: {0}|Engine saved: {0}|Двигатель сохранён: {0}
{0}: yeni mühərrik quraşdırıldı, {1} a.g.|{0}: new engine fitted, {1} hp|{0}: новый двигатель установлен, {1} л.с.
Sil|Delete|Удалить
Siyahı doludur: ən çox 24 mühərrik saxlanır|The list is full: 24 engines at most|Список полон: можно хранить не больше 24 двигателей
Bu mühərrik silinsin?|Delete this engine?|Удалить этот двигатель?
Siyahıdan silinəcək. Maşına qoyulmuş nüsxə qalır.|It will be removed from the list. A copy fitted to a car stays.|Он исчезнет из списка. Копия, стоящая на машине, останется.
Detonasiya var: bucağı {0}° azalt, qarışığı zənginləşdir və ya daha yaxşı yanacaq seç.|There is knock: reduce timing by {0}°, enrich the mixture or use better fuel.|Есть детонация: уменьши угол на {0}°, обогати смесь или выбери топливо лучше.
Elektrik mühərriki|Electric motor|Электромотор
Mühərrik redaktoru|Engine editor|Редактор двигателя
Yüklənmə|Load|Нагрузка
Yenidən başlamaq istəyirsən?|Do you want to restart?|Начать заново?
Verilən vaxt {0}, sən {1} san tez gəldin: +{2} qəpik|Time limit {0}, you finished {1} s early: +{2} coins|Дано {0}, ты приехал на {1} с раньше: +{2} монет
Mühərrik partladı: yüklənmə 120%-dən çoxdur. Redaktorda möhkəmliyi artır.|The engine blew up: the load is over 120%. Make it stronger in the editor.|Двигатель взорвался: нагрузка больше 120%. Усиль его в редакторе.
Əlavə qəpik gəlmədi: təklifə axıra qədər baxmadın. Yenidən baxa bilərsən.|No extra coins: you did not watch the offer to the end. You can watch it again.|Дополнительные монеты не пришли: предложение не досмотрено. Можно посмотреть ещё раз.
+{0} qəpik hesabına gəldi: {1} idi, {2} oldu|+{0} coins added: it was {1}, now it is {2}|+{0} монет зачислено: было {1}, стало {2}
Vulkan Ətəyi|Volcano Foot|Подножие вулкана
Qara qayalar, közərən kraterlər və lava axan dağ|Black rocks, glowing craters and a mountain with lava|Чёрные скалы, раскалённые кратеры и гора с лавой
Sürət Dairəsi|Speed Oval|Скоростной овал
Nəhəng oval: qazı buraxmadan sürət yarışı|A huge oval: flat-out racing|Огромный овал: гонка без сброса газа
Dəniz Bulvarı|Sea Boulevard|Морской бульвар
Palmalar, sahil küçələri və neon işıqlar|Palms, seafront streets and neon lights|Пальмы, набережная и неоновые огни
Üzüm Bağları|Vineyards|Виноградники
Yaşıl təpələr, üzüm sıraları və hamar kənd yolu|Green hills, rows of vines and a smooth country road|Зелёные холмы, ряды лоз и гладкая сельская дорога
Daş Karxanası|Stone Quarry|Каменный карьер
Pilləli qayalar, ağır texnika və uzun tramplinlər|Stepped rock, heavy machines and long jumps|Уступы скал, тяжёлая техника и длинные трамплины
Gecə Magistralı|Night Motorway|Ночная магистраль
Geniş yol, sıx axın və şəhər işıqları|A wide road, dense traffic and city lights|Широкая дорога, плотный поток и огни города
Podiumdasan!|You are on the podium!|Ты на пьедестале!
İndiki oyun əvvəldən başlayacaq, bu gedişin nəticəsi yazılmayacaq.|The current game will start over and this run will not be saved.|Игра начнётся сначала, результат этого заезда не запишется.
Nəticən artıq yazılıb. Oyun əvvəldən başlayacaq.|Your result is already saved. The game will start over.|Результат уже записан. Игра начнётся сначала.
Havanın verilməsi|Air supply|Подача воздуха
a.g.|hp|л.с.
👍|👍|👍
😂|😂|😂
😮|😮|😮
😡|😡|😡
👏|👏|👏
🔥|🔥|🔥
Sınaq bitdi. Bəyəndin?|Test drive is over. Did you like it?|Тест-драйв окончен. Понравилось?
Matçın ən yaxşısı: {0}|Player of the match: {0}|Лучший игрок матча: {0}
Matç bitdi|Match over|Матч окончен
Həftənin treki: ən yaxşı vaxtın {0} san|Track of the week: your best time is {0} s|Трасса недели: твоё лучшее время {0} с
Həftənin qızılı: +{0} qəpik|Gold of the week: +{0} coins|Золото недели: +{0} монет
Sığorta təmiri ödədi. Qalan: {0}|Insurance paid for the repair. Left: {0}|Страховка оплатила ремонт. Осталось: {0}
Oyun növü|Game type|Тип игры
Dostlarla yarış: boş yerlərdə botlar sürür, finişdən sonra yeni yarış özü başlayır.|Race with friends: bots drive in the empty places, and a new race starts by itself after the finish.|Гонка с друзьями: на свободных местах едут боты, после финиша новая гонка начинается сама.
Dostlarla birgə gəz: rəqib və vaxt yoxdur.|Cruise together with friends: no rivals, no clock.|Катайся вместе с друзьями: ни соперников, ни времени.
Öz işin|Your design|Свой рисунок
Qapıları bağla|Close the doors|Закрыть двери
Qapıları aç|Open the doors|Открыть двери
Maşını yu ({0}% kir): {1} qəpik|Wash the car ({0}% dirt): {1} coins|Помыть машину ({0}% грязи): {1} монет
Sığorta: 6 təmir, {0} qəpik|Insurance: 6 repairs, {0} coins|Страховка: 6 ремонтов, {0} монет
Nömrə nişanı|Number plate|Номерной знак
Yaz: {0}|Write: {0}|Написать: {0}
Naxışı sax: {0} qəpik|Keep the design: {0} coins|Сохранить рисунок: {0} монет
Təmizlə|Clear|Очистить
Maşın parıldayır!|The car is shining!|Машина сияет!
Sığorta alındı: növbəti {0} təmir pulsuzdur|Insurance bought: the next {0} repairs are free|Страховка куплена: следующие {0} ремонтов бесплатны
Sınaq sürüşü: 60 saniyə|Test drive: 60 seconds|Тест-драйв: 60 секунд
Radio|Radio|Радио
Radionun səsi|Radio volume|Громкость радио
Şərhçi (yazı)|Commentator (text)|Комментатор (текст)
Şərhçini cihaz səsləndirsin|Device reads the commentator aloud|Устройство озвучивает комментатора
İri mətn|Large text|Крупный текст
Rəng seçməkdə çətinlik rejimi|Colour-blind mode|Режим для дальтоников
Gecə-gündüz dəyişməsi|Day and night change|Смена дня и ночи
Şüşədə yağış damcıları|Raindrops on the glass|Капли дождя на стекле
Matç səhnələri|Match scenes|Сцены матча
Hazır düzülüş|Ready layout|Готовая раскладка
Yığcam|Compact|Компактная
Rahat|Relaxed|Удобная
Bir əllə|One hand|Одной рукой
Bir əllə idarə|One-hand control|Управление одной рукой
Sağ əl|Right hand|Правая рука
Sol əl|Left hand|Левая рука
Onlayn oyunda interneti az işlət|Use less data online|Экономить трафик в сети
Finiş! Yer: {0}|Finish! Place: {0}|Финиш! Место: {0}
Yarışın mükafatı|Race reward|Награда за гонку
Tamaşaçı rejimi: {0}|Spectating: {0}|Режим зрителя: {0}
Başqa maşına baxmaq üçün top kamerası düyməsinə toxun.|Tap the ball camera button to watch another car.|Нажми кнопку камеры мяча, чтобы смотреть другую машину.
Başqa maşına baxmaq üçün {0} bas.|Press {0} to watch another car.|Нажми {0}, чтобы смотреть другую машину.
Yenidən qoşulur…|Reconnecting…|Переподключение…
Əlaqə kəsildi. Yenidən qoşulur: {0}|Connection lost. Reconnecting: {0}|Связь прервалась. Переподключение: {0}
{0} oyuna baxır.|{0} is watching the game.|{0} смотрит игру.
Dərs|Lesson|Урок
Dərsi bitir|End the lesson|Закончить урок
Dərs bitdi!|Lesson complete!|Урок окончен!
Mükafat|Reward|Награда
İndi sərbəst sür.|Now drive freely.|Теперь катайся свободно.
Tamaşaçı kimi qoşuldun|You joined as a spectator|Ты подключился как зритель
Matç başlayan kimi açılacaq.|It will open as soon as the match starts.|Откроется, как только начнётся матч.
Kod kopyalandı|Code copied|Код скопирован
Boslar|Bosses|Боссы
Daş|Stone|Костяшка
Yenidən|Again|Ещё раз
Kluba qayıt|Back to the club|Вернуться в клуб
Onlayn yarış|Online race|Онлайн-гонка
Dairə|Lap|Круг
Yeni dünyalar|New worlds|Новые миры
Bos: Boz Canavar|Boss: Grey Wolf|Босс: Серый Волк
Bos: Sürüşkən|Boss: Slider|Босс: Скользкий
Bos: Buz Baltası|Boss: Ice Axe|Босс: Ледяной Топор
Bos: Səhra İlanı|Boss: Desert Snake|Босс: Змея Пустыни
Bos: Dəmir Yumruq|Boss: Iron Fist|Босс: Железный Кулак
Bos: Gecə Qartalı|Boss: Night Eagle|Босс: Ночной Орёл
Bos: Qala Mühafizi|Boss: Castle Guard|Босс: Страж Замка
Bos: Göy Gurultusu|Boss: Thunder|Босс: Гром
Bos: Ay Kölgəsi|Boss: Moon Shadow|Босс: Лунная Тень
Bos: Qara Tufan|Boss: Black Storm|Босс: Чёрная Буря
Boz Canavar|Grey Wolf|Серый Волк
Sürüşkən|Slider|Скользкий
Buz Baltası|Ice Axe|Ледяной Топор
Səhra İlanı|Desert Snake|Змея Пустыни
Dəmir Yumruq|Iron Fist|Железный Кулак
Gecə Qartalı|Night Eagle|Ночной Орёл
Qala Mühafizi|Castle Guard|Страж Замка
Ay Kölgəsi|Moon Shadow|Лунная Тень
Qara Tufan|Black Storm|Чёрная Буря
Neon küçələr|Neon streets|Неоновые улицы
Yoxuşdan aşağı|Down the hill|Вниз по склону
Estafet günü|Relay day|День эстафеты
Yanğın növbəsi|Fire shift|Пожарная смена
Ağır yük|Heavy load|Тяжёлый груз
Labirint qaçışı|Maze run|Бег по лабиринту
Rəngli meydan|Colour field|Цветное поле
Tərs trek|Backwards track|Обратная трасса
Yeni dünyaların kralı|King of the new worlds|Король новых миров
Hava Limanı|Air Terminal|Аэровокзал
Terminal, laynerlər və geniş perron|A terminal, airliners and a wide apron|Терминал, лайнеры и широкий перрон
Dumanlı Dağ Kəndi|Misty Mountain Village|Туманная горная деревня
Duman, şam ağacları, daş hasarlar və dolanbac yol|Fog, pine trees, stone walls and a winding road|Туман, сосны, каменные ограды и извилистая дорога
Əyləncə Parkı|Amusement Park|Парк аттракционов
Nəhəng çarx, qatar yolu, çadırlar və işıqlar|A giant wheel, a coaster, tents and lights|Колесо обозрения, горки, шатры и огни
Zəif cazibə, kraterlər və uzaqdan görünən Yer|Low gravity, craters and the Earth far away|Слабая гравитация, кратеры и далёкая Земля
Qədim Qala|Ancient Castle|Древний замок
Qala divarları, bürclər və dar daş küçələr|Castle walls, towers and narrow stone streets|Крепостные стены, башни и узкие каменные улицы
Novruz Çəmənliyi|Novruz Meadow|Новрузовский луг
Tonqallar, bayraqlar, çiçəkli ağaclar və yaz havası|Bonfires, flags, blossoming trees and spring air|Костры, флаги, цветущие деревья и весенний воздух
Dəmir Yolu|Railway|Железная дорога
Yolun üstündən keçən qatar, tunel, körpü və stansiya|A train above the road, a tunnel, a bridge and a station|Поезд над дорогой, туннель, мост и станция
Hesab|Score|Счёт
Rəqib +|Rival +|Соперник +
Rəqib qol vurdu|The rival scored|Соперник забил
qol fərqi|goal difference|разница голов
Yumruq|Punch|Удар
Maqnit|Magnet|Магнит
Gecə küçə yarışı|Night street race|Ночная уличная гонка
Gecə şəhərində açıq küçələrdə yarış. Yolda adi maşınlar da var|A race on open streets of the night city. There is traffic on the road|Гонка по открытым улицам ночного города. На дороге есть обычные машины
Yoxuşaşağı|Downhill|Спуск
Dağdan enişdə maşın özü sürətlənir. Əyləci vaxtında bas|The car speeds up by itself on the way down. Brake in time|На спуске машина разгоняется сама. Тормози вовремя
Tərsinə trek|Reverse track|Трасса наоборот
Eyni yol, amma əks istiqamətdə. Bütün qapılardan keç|The same road, but the other way round. Pass all the gates|Та же дорога, но в обратную сторону. Проедь все ворота
Estafet|Relay|Эстафета
Üç sürücü, bir komanda. Yaşıl zonada növbəti maşına ötür|Three drivers, one team. Hand over to the next car in the green zone|Три водителя, одна команда. Передай эстафету в зелёной зоне
Növbə ötürüldü!|Handed over!|Эстафета передана!
Pit-stop yarışı|Pit stop race|Гонка с пит-стопом
Yanacaq və təkər yarışın sonuna çatmır. Pit zonasında bir dəfə dayan|Fuel and tyres will not last to the end. Stop once in the pit zone|Топлива и шин не хватит до конца. Остановись один раз в пит-зоне
Yanacaq azalır: pit-stopa gir|Fuel is low: go to the pit|Топливо кончается: заезжай на пит-стоп
Yanacaq bitdi!|Out of fuel!|Топливо кончилось!
Hazırdır, get!|Ready, go!|Готово, поехали!
Dəyişən hava|Changing weather|Переменная погода
Yarış quruda başlayır, sonra yağış başlayır, axırda duman düşür|The race starts dry, then it rains, and in the end fog comes down|Гонка начинается посуху, потом идёт дождь, а в конце опускается туман
Yağış başladı: yol sürüşkəndir|It is raining: the road is slippery|Начался дождь: дорога скользкая
Yağış dayandı, duman düşdü|The rain stopped, fog came down|Дождь кончился, опустился туман
Qısa yollar|Shortcuts|Короткие пути
Yaşıl oxlarla göstərilən kəsə yollar rəqibi keçməyə kömək edir|Shortcuts marked with green arrows help you pass rivals|Срезки с зелёными стрелками помогают обогнать соперников
Qısa yol!|Shortcut!|Срезка!
Güclü futbol|Power football|Силовой футбол
Meydandakı güc qutularını yığ: buz, yumruq, maqnit, nitro. Qol çox vuran qalibdir|Collect powers on the pitch: ice, punch, magnet, nitro. Most goals wins|Собирай усиления на поле: лёд, удар, магнит, нитро. Победит тот, кто забьёт больше
Buz: maşının donur|Ice: your car is frozen|Лёд: твоя машина замёрзла
İki toplu matç|Two-ball match|Матч с двумя мячами
Meydanda eyni anda iki top var. Hər ikisi ilə qol sayılır|Two balls are in play at once. Goals count with both|На поле сразу два мяча. Гол засчитывается любым
Topu səbətə tərəf vur, qalanını hava yolu düzəldir. Uzaqdan üç xal|Hit the ball towards the hoop, the air will guide it. Three points from afar|Бей мяч в сторону кольца, воздух его направит. Издалека три очка
xal fərqi|point difference|разница очков
Buz hokkeyi|Ice hockey|Хоккей на льду
Topun yerinə şayba, otun yerinə buz. Mühafizəni aldat|A puck instead of a ball, ice instead of grass. Beat the defence|Шайба вместо мяча, лёд вместо травы. Обмани защиту
Penalti seriyası|Penalty shootout|Серия пенальти
Növbə ilə beş zərbə. Rəqibin zərbəsində qapıdasan|Five shots in turns. On the rival's shot you are in goal|Пять ударов по очереди. При ударе соперника ты в воротах
Qurtarıldı|Saved|Отбито
Qurtardın!|You saved it!|Ты отбил!
Labirint|Maze|Лабиринт
Divarların arasından çıxışı tap. Yaşıl işığa gəl|Find the way out between the walls. Come to the green light|Найди выход между стенами. Езжай на зелёный свет
Lava|Lava|Лава
Üstündən keçdiyin kafel əriyir. Axırıncı qalan qalibdir|Tiles melt after you drive over them. The last one left wins|Плитка под тобой плавится. Побеждает последний оставшийся
Qalan|Left|Осталось
Boya döyüşü|Paint battle|Битва красок
Üstündən keçdiyin kafel komandanın rənginə boyanır|Tiles you drive over take your team colour|Плитка под тобой красится в цвет твоей команды
Sahə|Area|Площадь
Bayrağı ələ keçir|Capture the flag|Захват флага
Rəqibin bayrağını götürüb öz bazana gətir. Toxunan rəqib bayrağı aldırır|Take the rival flag to your base. A rival who touches you takes it back|Привези флаг соперника на свою базу. Если соперник коснётся, флаг потерян
bayraq fərqi|flag difference|разница флагов
Bayrağınız oğurlandı!|Your flag was stolen!|Ваш флаг украден!
Bayraq bizdədir!|We have the flag!|Флаг у нас!
Rəqib xal aldı|The rival got a point|Соперник получил очко
Bayrağı itirdin|You lost the flag|Ты потерял флаг
Gizlənpaç|Hide and seek|Прятки
Beş maşın gizlənib. İsti və soyuq işarəsi ilə hamısını tap|Five cars are hiding. Find them all with the hot and cold sign|Спрятались пять машин. Найди всех по подсказке «горячо и холодно»
Tapıldı|Found|Найдено
Soyuq|Cold|Холодно
İlıq|Warm|Тепло
İsti|Hot|Горячо
Yanır!|Burning!|Обжигает!
Maşın bilyardı|Car billiards|Автобильярд
On topu lunkalara sal. Kənardan keçən top qayıdır|Pocket ten balls. A ball that misses comes back|Забей десять шаров в лузы. Промахнувшийся шар вернётся
Toplar|Balls|Шары
Domino|Domino|Домино
Birinci daşı vur, dalğa bitməmiş növbəti zəncirin başına çat|Hit the first stone and reach the next chain before the wave ends|Ударь первую костяшку и успей к следующей цепи, пока идёт волна
daş|stones|костяшек
Dalğa başladı!|The wave has started!|Волна пошла!
Dar körpü|Narrow bridge|Узкий мост
Uçurumun üstündəki dar yoldan çıxma. Yol getdikcə daralır|Stay on the narrow road over the abyss. It keeps getting narrower|Не съезжай с узкой дороги над пропастью. Она всё уже
Uçuruma düşdün: +3 san|You fell into the abyss: +3 s|Ты упал в пропасть: +3 с
Xəstəni götür və xəstəxanaya tez, amma ehtiyatla çatdır|Pick up the patient and get to the hospital quickly but carefully|Забери больного и довези до больницы быстро, но осторожно
xəstə|patients|больных
Xəstə növbəti maşına verildi|The patient was given to the next car|Больного передали другой машине
Xəstəxanaya çatdı: +4 san|Reached the hospital: +4 s|Доставлен в больницу: +4 с
Xəstə maşındadır|The patient is in the car|Больной в машине
Yanğınsöndürən|Firefighter|Пожарный
Yanğına yaxın dayan, su özü vurulur. Altı yanğını söndür|Stop near the fire, the water sprays by itself. Put out six fires|Остановись у огня, вода польётся сама. Потуши шесть пожаров
Söndürüldü|Put out|Потушено
Yanğın söndü!|The fire is out!|Пожар потушен!
Yük daşıma|Haulage|Грузоперевозка
Qoşqulu yük maşını ilə üç yükü anbarlara çatdır|Deliver three loads to the warehouses with a trailer truck|Доставь три груза на склады на тягаче с прицепом
Yük təhvil verildi|Load delivered|Груз доставлен
Kombo ustası|Combo master|Мастер комбо
Drift, tullanma və böyük sürəti dalbadal et. Fasilə versən, xal banka düşür|Chain drifts, jumps and high speed. If you pause, the points go to the bank|Соединяй дрифт, прыжки и скорость. Сделаешь паузу, и очки уйдут в банк
Kombo!|Combo!|Комбо!
Kombo qırıldı|Combo broken|Комбо прервано
Siqnal dueli|Horn duel|Дуэль сигналов
Rəqibin siqnal ritmini dinlə və eyni ritmlə cavab ver|Listen to the rival's horn rhythm and answer with the same rhythm|Послушай ритм сигнала соперника и ответь тем же ритмом
Dinlə|Listen|Слушай
Sən|You|Ты
Növbə səndə!|Your turn!|Твоя очередь!
Gecə sürüşü|Night drive|Ночная поездка
Muğam həvəsi|Mugham mood|Настроение мугама
Rok yolu|Rock road|Рок-дорога
Sakit dalğa|Calm wave|Спокойная волна
Top oyundadır, matç başladı!|The ball is in play, the match is on!|Мяч в игре, матч начался!
Tribunalar doludur, gedirik!|The stands are full, here we go!|Трибуны полны, поехали!
Nə zərbə idi! {0} topu tora göndərdi!|What a shot! {0} put it in the net!|Какой удар! {0} отправляет мяч в сетку!
Qol! Qapıçının heç bir şansı yox idi!|Goal! The keeper had no chance!|Гол! У вратаря не было шансов!
{0} bunu dəfələrlə məşq edib, görünür!|{0} must have practised this many times!|{0} явно много раз это тренировал!
Stadion ayaq üstədir!|The whole stadium is on its feet!|Весь стадион стоя!
Öz qapısına! Bu, ağır anlardır.|An own goal! A hard moment.|В свои ворота! Тяжёлый момент.
Dirək titrəyir! Bir neçə santimetr qaldı!|The post is shaking! Just centimetres away!|Штанга дрожит! Не хватило сантиметров!
Dirək qapını xilas etdi!|The post saved the goal!|Штанга спасла ворота!
Möhtəşəm qurtarış, {0}!|What a save, {0}!|Великолепный сейв, {0}!
{0} topu xəttin üstündən çıxardı!|{0} cleared it off the line!|{0} выбил мяч с линии!
Nə toqquşma! Hissələr havada uçur!|What a crash! Parts are flying!|Какое столкновение! Детали летят!
{0} rəqibi yoldan götürdü!|{0} took the rival out!|{0} убрал соперника с дороги!
Son saniyələr, əsəblər gərgindir!|Final seconds, nerves are tight!|Последние секунды, нервы на пределе!
{0} qabağa keçdi, yarış qızışır!|{0} moves up, the race heats up!|{0} выходит вперёд, гонка накаляется!
{0} yer itirdi, cavab lazımdır!|{0} lost a place and must answer!|{0} теряет место, нужен ответ!
Yol islanıb, indi əyləclə ehtiyatlı ol!|The road is wet, be careful with the brakes!|Дорога мокрая, осторожнее с тормозом!
Oyun ortada gedir, kim risk edəcək?|It is all in midfield, who will take the risk?|Игра в центре поля, кто рискнёт?
İndi bir dəqiq ötürmə hər şeyi dəyişər.|One precise pass can change everything now.|Одна точная передача сейчас всё изменит.
Bütün gizli kristallar tapıldı: +3 brilyant|All hidden crystals found: +3 diamonds|Все тайные кристаллы найдены: +3 алмаза
Gizli kristal: {0}/6, +25 qəpik|Hidden crystal: {0}/6, +25 coins|Тайный кристалл: {0}/6, +25 монет
Bak doldu: nitro 100%|Tank full: nitro 100%|Бак полон: нитро 100%
Maşın sazdır, təmir lazım deyil|The car is fine, no repair needed|Машина в порядке, ремонт не нужен
Tullanma rekordu: {0} m|Jump record: {0} m|Рекорд прыжка: {0} м
Xəzər Dalğası|Caspian Wave|Каспийская Волна
Qala Qartalları|Castle Eagles|Орлы Крепости
Nar Fırtınası|Pomegranate Storm|Гранатовый Шторм
Buz Ayıları|Ice Bears|Ледяные Медведи
Səhra Küləyi|Desert Wind|Ветер Пустыни
Gecə Canavarları|Night Wolves|Ночные Волки
Polad Təkərlər|Steel Wheels|Стальные Колёса
Şimal İşığı|Northern Light|Северное Сияние
Yaşıl Vadi|Green Valley|Зелёная Долина
Qızıl Vulkan|Golden Volcano|Золотой Вулкан
Ulduz Karvanı|Star Caravan|Звёздный Караван
Dəniz Fənəri|Lighthouse|Маяк
Məhəllə liqası|Neighbourhood league|Дворовая лига
Şəhər liqası|City league|Городская лига
Ölkə liqası|National league|Лига страны
Super liqa|Super league|Суперлига
Şimşək|Lightning|Молния
Tülkü|Fox|Лис
Kabus|Nightmare|Кошмар
Buzqıran|Icebreaker|Ледокол
Kölgə|Shadow|Тень
Qum Şahı|Sand King|Король Песков
Vurğun|Sweetheart|Влюблённый
Alov Dili|Flame Tongue|Язык Пламени
Sükut|Silence|Тишина
Qasırğa|Hurricane|Ураган
Boya|Paint|Краска
Yeni il|New Year|Новый год
Novruz bayramı|Novruz holiday|Праздник Новруз
Yay festivalı|Summer festival|Летний фестиваль
Payız kuboku|Autumn cup|Осенний кубок
Liqa|League|Лига
Kubok 8|Cup of 8|Кубок 8
Rəqiblər|Rivals|Соперники
Mövsüm yolu|Season path|Путь сезона
Köhnə maşınlar|Old cars|Старые машины
Kolleksiya|Collection|Коллекция
Trek qurucusu|Track builder|Конструктор трасс
Mənim komandam|My team|Моя команда
Nişan|Badge|Эмблема
Komandan liqada və kubokda bu ad və nişanla oynayır.|Your team plays in the league and cup with this name and badge.|Твоя команда играет в лиге и кубке с этим именем и эмблемой.
Mövsüm bitdi: {0}-ci yer|Season over: place {0}|Сезон окончен: место {0}
Növbəti rəqib: {0}|Next rival: {0}|Следующий соперник: {0}
Yeni mövsüm|New season|Новый сезон
İlk iki yer daha güclü liqaya qalxır. Mükafat: 1-ci {0}, 2-ci {1}, 3-cü {2} qəpik.|The top two move up to a stronger league. Reward: 1st {0}, 2nd {1}, 3rd {2} coins.|Первые два места переходят в более сильную лигу. Награда: 1-е {0}, 2-е {1}, 3-е {2} монет.
Qəpik çatmır|Not enough coins|Не хватает монет
Giriş {0} qəpik. Qalib {1}, finalçı {2} qəpik alır.|Entry {0} coins. The winner gets {1}, the finalist {2} coins.|Вход {0} монет. Победитель получает {1}, финалист {2} монет.
Səkkiz komanda, üç mərhələ, bir kubok. Uduzan gedir.|Eight teams, three rounds, one cup. The loser goes out.|Восемь команд, три этапа, один кубок. Проигравший вылетает.
Kuboka yazıl: {0} qəpik|Enter the cup: {0} coins|Записаться на кубок: {0} монет
Kubokdan çıxdın|You are out of the cup|Ты вылетел из кубка
Yenidən yazıl: {0} qəpik|Enter again: {0} coins|Записаться снова: {0} монет
Hər rəqibi təkbətək yarışda keç. Sonuncusu əfsanədir.|Beat every rival in a one-on-one race. The last one is a legend.|Обгони каждого соперника в гонке один на один. Последний из них легенда.
Hissə: {0}. Hissələr kristallardan, qələbələrdən və mövsüm yolundan düşür.|Parts: {0}. Parts come from crystals, wins and the season path.|Детали: {0}. Детали дают кристаллы, победы и путь сезона.
Dostun rekord kodu|Friend's record code|Код рекорда друга
Əlavə et|Add|Добавить
Kod düzgün deyil|The code is wrong|Неверный код
Öz rekordun|Your record|Твой рекорд
Uzunluq {0} m, nöqtə {1}/16|Length {0} m, points {1}/16|Длина {0} м, точек {1}/16
Yol qısadır: nöqtələri bir az aç|The road is short: move the points apart|Дорога коротка: раздвинь точки
Ən azı dörd nöqtə qoy|Place at least four points|Поставь не меньше четырёх точек
Bu trekdə yarış|Race on this track|Гонка на этой трассе
Trek {0}|Track {0}|Трасса {0}
Boş yerə toxun: nöqtə qoyulur. Nöqtəni sürüşdür, toxunsan silinir.|Tap an empty place to add a point. Drag a point to move it, tap it to delete.|Нажми на пустое место, чтобы поставить точку. Точку можно двигать, а нажатие её удалит.
Kodu kopyala|Copy the code|Скопировать код
Köhnə maşın üçün hissə tapdın|You found a part for an old car|Ты нашёл деталь для старой машины
Mövsüm yolunda yeni mükafat açıldı|A new season path reward is open|Открыта новая награда на пути сезона
Liqa bitdi: {0}-ci yer, +{1} qəpik|League over: place {0}, +{1} coins|Лига окончена: место {0}, +{1} монет
Liqada yerin: {0}|Your league place: {0}|Твоё место в лиге: {0}
{0} məğlub oldu|{0} was beaten|{0}: соперник побеждён
{0} rekordu keçildi: +{1} qəpik|{0}: record beaten, +{1} coins|{0}: рекорд побит, +{1} монет
Neon qaraj|Neon garage|Неоновый гараж
Usta emalatxanası|Mechanic's workshop|Мастерская
Yarış boksu|Racing box|Гоночный бокс
Qızıl zal|Golden hall|Золотой зал
Birgə sürüş|Cruise together|Катание вместе
Qaza bas və 40 km/saat sürət yığ.|Press the gas and reach 40 km/h.|Нажми на газ и разгонись до 40 км/ч.
Sağdakı uzun pedalı basılı saxla və 40 km/saat sürət yığ.|Hold the long pedal on the right and reach 40 km/h.|Удерживай длинную педаль справа и разгонись до 40 км/ч.
Sola və sağa dön.|Turn left and right.|Поверни влево и вправо.
Əyləcə bas və maşını tam dayandır.|Press the brake and stop the car completely.|Нажми на тормоз и полностью останови машину.
Əyləc pedalına bas və maşını tam dayandır.|Press the brake pedal and stop the car completely.|Нажми педаль тормоза и полностью останови машину.
Nitronu işlət: 1 saniyə basılı saxla.|Use nitro: hold it for 1 second.|Включи нитро: удерживай 1 секунду.
Barmağını qaz pedalında yuxarı sürüşdür: nitro 1 saniyə işləsin.|Slide your finger up on the gas pedal: keep nitro on for 1 second.|Проведи пальцем вверх по педали газа: нитро должно работать 1 секунду.
Sürətlə gedəndə əl əyləcini çək və dön: maşın yana sürüşsün.|At speed pull the handbrake and turn: make the car slide.|На скорости дёрни ручник и поверни: машина пойдёт боком.
Sürətlə gedəndə P düyməsini basılı saxla və dön: maşın yana sürüşsün.|At speed hold the P button and turn: make the car slide.|На скорости удерживай кнопку P и поверни: машина пойдёт боком.
Tullan.|Jump.|Прыгни.
360° düyməsinə bas: maşın tullansın.|Press the 360° button to make the car jump.|Нажми кнопку 360°, чтобы машина прыгнула.
100 km/saat sürətə çat.|Reach 100 km/h.|Разгонись до 100 км/ч.
Klub|Club|Клуб
Təlim|Training|Обучение
Yeddi addımda sürməyi öyrən|Learn to drive in seven steps|Научись ездить за семь шагов
Həftənin treki|Track of the week|Трасса недели
Kodla tamaşaçı kimi bax|Watch as a spectator by code|Смотреть как зритель по коду
Təlimi başla|Start the training|Начать обучение
Revanş: təkbətək, 2× qəpik|Rematch: one on one, 2× coins|Реванш: один на один, 2× монет
Bağla|Close|Закрыть
Radio kanalı|Radio station|Радиостанция
Komandanın adı|Team name|Название команды
mövsüm {0}|season {0}|сезон {0}
tur {0}/7|round {0}/7|тур {0}/7
{0} dövrə|{0} laps|кругов: {0}
Çağır|Challenge|Вызвать
hissə|part|дет.
brilyant|diamond|алмаз
bayram yarışında ikiqat qəpik|double coins in the holiday race|двойные монеты в праздничной гонке
Bayram yarışı|Holiday race|Праздничная гонка
Hər oyun xal verir. Yol pulsuzdur və hər ay təzələnir.|Every game gives points. The path is free and restarts every month.|Каждая игра даёт очки. Путь бесплатный и обновляется каждый месяц.
Pillə {0}/{1} · növbətiyə {2} xal|Step {0}/{1} · {2} points to the next|Ступень {0}/{1} · до следующей {2} очк.
Kristal|Crystal|Кристалл
Rəqib nişanı|Rival badge|Знак соперника
Açıq xəritələrdə hər birində altı kristal gizlənib. Sərbəst sürüşdə axtar.|Six crystals are hidden on every open map. Look for them in free ride.|На каждой открытой карте спрятано шесть кристаллов. Ищи их в свободной езде.
Dostun rekordunu keç|Beat a friend's record|Побей рекорд друга
Öz rekordunu göndər|Send your record|Отправь свой рекорд
Əvvəlcə mini oyunda rekord qoy.|Set a record in a mini game first.|Сначала поставь рекорд в мини-игре.
Birlikdə oynadıqların|Played together|С кем ты играл
Hələ heç kim yoxdur. Dostunu otağa çağır, adı burada qalacaq.|Nobody yet. Invite a friend to a room and the name will stay here.|Пока никого. Позови друга в комнату, и имя останется здесь.
Trekin kodu|Track code|Код трассы
Pozan|Eraser|Ластик
Öz naxışın|Your own design|Свой рисунок
Rəng seç və xanaları boya: naxış maşının iki yanında görünür.|Pick a colour and paint the cells: the design shows on both sides of the car.|Выбери цвет и раскрась клетки: рисунок виден с обеих сторон машины.
Qaraj otağı|Garage room|Комната гаража
{0} bərpa olundu və qarajdadır!|{0} is restored and in the garage!|{0}: восстановлена и стоит в гараже!
Hissə çatmır|Not enough parts|Не хватает деталей
Keçildi ✓|Beaten ✓|Пройдено ✓
Qarajdadır|In the garage|В гараже
Qələbən: {0}, məğlubiyyətin: {1}|Your wins: {0}, your losses: {1}|Твои победы: {0}, поражения: {1}
Növbəti mərhələyə keçdin!|You are through to the next round!|Ты прошёл в следующий этап!
Öz trekin|Your own track|Своя трасса
Özün çəkdiyin yolda yarış|A race on the road you drew yourself|Гонка по дороге, которую ты нарисовал сам
Rekordu keç|Beat the record|Побить рекорд
Yol tamamlandı|Path completed|Путь пройден
Revanş|Rematch|Реванш
Xəstə|Patient|Больной
İş dövrəsi|Engine cycle|Рабочий цикл
Saxla|Save|Сохранить
Avropa (Almaniya)|Europe (Germany)|Европа (Германия)
Azərbaycan və Qafqaz|Azerbaijan and Caucasus|Азербайджан и Кавказ
Türkiyə|Turkey|Турция
Rusiya|Russia|Россия
Asiya|Asia|Азия
Amerika|America|Америка
Server|Server|Сервер
Server seç|Choose a server|Выберите сервер
Server seç, otaq yarat, birlikdə keç|Pick a server, create a room, play together|Выберите сервер, создайте комнату, играйте вместе
Dəvət olunduğun otağa gir|Enter the room you were invited to|Войти в комнату по приглашению
Oyunu və xəritəni dəyiş|Change game and map|Сменить игру и карту
Bir əllə oyna|One-hand play|Игра одной рукой
Barmağını ekranın istənilən yerinə qoy və yana sürüşdür: maşın dönür|Put your thumb anywhere and slide sideways: the car turns|Поставьте палец в любое место и ведите вбок: машина поворачивает
Yuxarı sürüşdür: nitro|Slide up: nitro|Ведите вверх: нитро
Aşağı sürüşdür: əyləc, sonra geri|Slide down: brake, then reverse|Ведите вниз: тормоз, затем назад
Bir dəfə toxun: tullan, iki dəfə: salto|Tap once: jump, twice: flip|Коснитесь раз: прыжок, два раза: сальто
Qaz özü basılır. İki əllə oynamağa istənilən vaxt buradan qayıda bilərsən.|Gas is automatic. You can switch back to two hands here at any time.|Газ нажимается сам. Вернуться к управлению двумя руками можно здесь в любой момент.
Bir əllə oynayanda telefon|Phone position with one hand|Телефон при игре одной рукой
Yan|Sideways|Горизонтально
Dik|Upright|Вертикально
Dostun yüklənir…|Your friend is loading…|Друг загружается…
Sən bitirdin! Dostun hələ sürür|You finished! Your friend is still driving|Вы закончили! Друг ещё едет
Otaq açıqdır, oyun davam edir.|The room is open, the game goes on.|Комната открыта, игра продолжается.
Xəritəni və oyunu otağın sahibi seçir.|The room owner picks the map and the game.|Карту и игру выбирает владелец комнаты.
Otağın sahibi seçir…|The room owner is choosing…|Владелец комнаты выбирает…
Missiya|Mission|Миссия
Serverə qoşulmaq olmadı. İnterneti yoxla.|Could not reach the server. Check your internet.|Не удалось подключиться к серверу. Проверьте интернет.
Açıq otaqlar: {0}|Open rooms: {0}|Открытые комнаты: {0}
Otaqlar axtarılır…|Looking for rooms…|Поиск комнат…
Bu serverdə açıq otaq yoxdur. Otaq yarat, dostun da eyni serveri seçsin.|No open rooms on this server. Create one and have your friend pick the same server.|На этом сервере нет открытых комнат. Создайте свою, а друг пусть выберет тот же сервер.
Tamaşaçı kimi bax|Watch as a spectator|Смотреть как зритель
Futbol|Football|Футбол
Oyunçular|Players|Игроки
Tamaşaçı|Spectator|Зритель
Oynayır|Playing|Играет
Otaqdan çıxar|Remove from room|Убрать из комнаты
Otaq siyahıda hamıya görünsün|Show the room in the public list|Показывать комнату всем в списке
Hələ heç kim qoşulmayıb. Dostun eyni serveri seçib otağına toxunsun.|Nobody has joined yet. Your friend should pick the same server and tap your room.|Пока никого нет. Друг должен выбрать тот же сервер и коснуться вашей комнаты.
Otaq açıldı. Dostuna dəvət linkini göndər.|Room created. Send your friend the invite link.|Комната создана. Отправьте другу ссылку-приглашение.
Otaq açıldı. Dostun eyni serverdə otağını görəcək.|Room created. Your friend will see it on the same server.|Комната создана. Друг увидит её на том же сервере.
Gəl birlikdə oynayaq!|Let's play together!|Давай играть вместе!
Dostun|Your friend|Ваш друг
Rəqib komandada|On the other team|В команде соперника
Mənim komandamda|On my team|В моей команде
Bu otaq artıq bağlanıb.|This room is already closed.|Эта комната уже закрыта.
Otağın sahibi səni otaqdan çıxardı.|The room owner removed you.|Владелец комнаты убрал вас.
Bu serverdə boş yer qalmayıb. Başqa server seç.|This server is full. Choose another one.|На этом сервере нет мест. Выберите другой.
Videokart cavab vermir, yenidən yoxlanır…|The graphics chip is not responding, trying again…|Видеочип не отвечает, пробуем ещё раз…
Videokart oyuna yer ayırmadı. Digər tabları və oyunları bağla, sonra düyməyə bas.|The graphics chip has no room for the game. Close other tabs and games, then press the button.|Видеочипу не хватило места для игры. Закрой другие вкладки и игры, затем нажми кнопку.
Qrafika bərpa olunur…|Restoring graphics…|Восстанавливаем графику…
Yenidən yoxla|Try again|Проверить ещё раз
Avtomatik qazın gücü|Auto gas strength|Сила автогаза
Əyləcdən sonra qaz|Gas after braking|Газ после тормоза
Özü qayıdır|Comes back|Возвращается
Sıfırda qalır|Stays at zero|Остаётся на нуле
Joystiki yana çək: maşın dönür. Joystik yerindən tərpənmir|Pull the stick sideways to steer. The stick stays in its place|Тяни джойстик вбок: машина поворачивает. Сам джойстик стоит на месте
Oyna|Play|Играть
Davam et|Continue|Продолжить
Səviyyə seç|Choose level|Выбор уровня
Səviyyə|Level|Уровень
Adi oyun|Normal game|Обычная игра
Matç, sərbəst sürüş, mini oyunlar, kubok|Match, free ride, mini games, cup|Матч, свободная езда, мини-игры, кубок
Birlikdə oyna|Multiplayer|Игра по сети
2-10 oyunçu internetlə|2 to 10 players online|2–10 игроков по интернету
Oyun yarat|Create game|Создать игру
Otağın adı, səviyyə və oyunçu sayı|Lobby name, level and player count|Название лобби, уровень и число игроков
Otağa qoşul|Join a lobby|Войти в лобби
Otaqların siyahısı və axtarış|Lobby list and search|Список лобби и поиск
Bölgəni dəyiş|Change region|Сменить регион
Bölgəni seç|Choose region|Выбор региона
Dostunla eyni bölgəni seçin. Siyahıda yalnız həmin bölgənin otaqları görünür.|Pick the same region as your friend. The list shows only lobbies of that region.|Выберите с другом один регион. В списке видны лобби только этого региона.
Otağın adı|Lobby name|Название лобби
Otağın adını yaz|Type a lobby name|Введи название лобби
Otaqlar|Lobbies|Лобби
Yenilə|Refresh|Обновить
Qoşul|Join|Присоединиться
{0} otağı|{0}'s lobby|Лобби {0}
Otaq doludur.|The lobby is full.|Лобби заполнено.
Bu adda otaq tapılmadı.|No lobby with this name.|Лобби с таким названием нет.
Ən çox oyunçu|Max players|Максимум игроков
Otağın növü|Privacy|Приватность игры
Açıq|Public|Публичная
Özəl|Private|Частная
Səviyyəni kilidlə|Lock level|Заблокировать уровень
Özəl otaq siyahıda görünmür: dostuna dəvət linkini göndər.|A private lobby is not in the list: send your friend the invite link.|Частного лобби нет в списке: отправь другу ссылку-приглашение.
Açıq otağı siyahıda hamı görür və qoşula bilir.|Everyone can see a public lobby in the list and join it.|Публичное лобби видят все в списке и могут войти.
missiya keçilib|missions done|миссий пройдено
Yandan|Side|Сбоку
Sökülmüş|Exploded|В разборе
Şəffaf|Clear|Насквозь
Maşında|In car|В машине
Hissələr|Parts|Детали
Porşenlər|Pistons|Поршни
Şatunlar|Rods|Шатуны
Dirsəkli val|Crankshaft|Коленвал
Klapanlar|Valves|Клапаны
Paylayıcı vallar|Camshafts|Распредвалы
Zəncir və kəmər|Chain and belt|Цепь и ремень
Egzoz kollektoru|Exhaust manifold|Выпускной коллектор
Səsboğucu|Muffler|Глушитель
Turbo və kompressor|Turbo and supercharger|Турбина и компрессор
Araqat soyuducusu|Intercooler|Интеркулер
Yanacaq xətti|Fuel line|Топливная линия
Radiator|Radiator|Радиатор
Mufta|Clutch|Сцепление
Nazim çarx|Flywheel|Маховик
Sürətlər qutusu|Gearbox|Коробка передач
Mühərrik|Engine|Мотор
Tuning|Tuning|Тюнинг
Maşına qoy|Fit to car|В машину
Ağır çəkiliş|Slow motion|Замедление
Qazı saxla|Hold throttle|Держать газ
dövr/dəq|rpm|об/мин
Ötürücü|Gear|Передача
Təzyiq|Boost|Наддув
Yağ|Oil|Масло
Egzoz|Exhaust|Выпуск
İşə sal|Start|Завести
Söndür|Stop|Заглушить
Yanıb|Burnt|Сгорел
Aşağı ötürücü|Gear down|Передача вниз
Yuxarı ötürücü|Gear up|Передача вверх
yuxarı çək|drag up|тяни вверх
aşağı burax|ease down|отпускай вниз
Dinləmə nöqtəsi|Listen from|Откуда слушать
Yanında|Next to it|Рядом
Salon|Cabin|Салон
Tunel|Tunnel|Тоннель
Yanından keçir|Drive-by|Проезд мимо
Saxla|Save|Сохранить
Mühərrikin adı|Engine name|Имя мотора
rotor|rotors|ротора
silindr|cylinders|цилиндров
pillə|gears|передач
Hazır mühərriklər|Ready|Готовые
Maşınlar|Cars|Машины
Mənim|Mine|Мои
Elektrik mühərriki|Electric motor|Электромотор
Zavod mühərrikini qaytar|Put the factory engine back|Вернуть заводской мотор
Hələ saxlanan mühərrik yoxdur. Tuning bölməsində dəyiş və saxla.|No saved engines yet. Change one in Tuning and save it.|Сохранённых моторов пока нет. Измени мотор в разделе «Тюнинг» и сохрани.
Bu mühərrik silinsin?|Delete this engine?|Удалить этот мотор?
Siyahıdan silinəcək. Maşına qoyulmuş nüsxə qalır.|It will leave the list. The copy fitted to a car stays.|Он исчезнет из списка. Копия в машине останется.
Avtomatda ötürücülər dövrə görə özü keçir. + və − düymələri yenə işləyir.|In automatic the gears change by rpm. The + and − buttons still work.|На автомате передачи переключаются по оборотам. Кнопки + и − тоже работают.
Mufta pedalı|Clutch pedal|Педаль сцепления
Mufta sıxılanda mühərrik təkərlərdən ayrılır, yavaş buraxanda maşın yumşaq tərpənir.|Pressing the clutch frees the engine from the wheels. Ease it out for a smooth start.|Сцепление отделяет мотор от колёс. Отпускай плавно, и машина тронется мягко.
Mühərrikin sınması|Engine damage|Поломка мотора
Söndürsən, həddən artıq yüklənən mühərrik stenddə partlamır.|When off, an overloaded engine does not blow up on the stand.|Если выключить, перегруженный мотор на стенде не взорвётся.
Avto telefonun gücünə görə seçir, ilişmə olanda özü azaldır.|Auto picks by your device and lowers itself when it stutters.|«Авто» выбирает по мощности устройства и само снижает при рывках.
Telefonun vəziyyəti|Phone position|Положение телефона
Yan|Sideways|Горизонтально
Oyunun bütün ayarları|All game settings|Все настройки игры
Ölçmə {0}|Run {0}|Замер {0}
Etalon|Reference|Эталон
Hesablama (indiki ayarlar)|Estimate (current settings)|Расчёт (текущие настройки)
Barmağını qrafikdə sürüşdür: istənilən dövrdə qiyməti görərsən.|Slide along the chart to read the value at any rpm.|Веди пальцем по графику: увидишь значение на любых оборотах.
Ölçməyə başla|Start the run|Начать замер
Fırlanma momenti|Torque|Крутящий момент
Həcm|Displacement|Объём
a.g. bir litrdən|hp per litre|л.с. с литра
Saxlanan ölçmələr|Saved runs|Сохранённые замеры
açmaq üçün toxun|tap to open|нажми, чтобы открыть
Bu ayarları qaytar|Restore these settings|Вернуть эти настройки
Ayarlar qaytarıldı|Settings restored|Настройки возвращены
Ölçülür…|Measuring…|Идёт замер…
Detonasiya var: bucağı {0}° azalt, qarışığı zənginləşdir və ya daha yaxşı yanacaq seç.|Knock: reduce timing by {0}°, enrich the mixture or choose better fuel.|Детонация: убавь угол на {0}°, обогати смесь или возьми топливо лучше.
Pillə|Gear|Передача
L|L|л
Hamısı|All four|Все
Ön sol|Front left|Перед слева
Ön sağ|Front right|Перед справа
Arxa sol|Rear left|Сзади слева
Arxa sağ|Rear right|Сзади справа
Neft torpaqları|Oil lands|Нефтяные земли
Şəhərin ürəyi|Heart of the city|Сердце города
Dağ yolları|Mountain roads|Горные дороги
Kartinq günləri|Karting days|Дни картинга
Gizli iş|Undercover work|Тайное дело
Refleks sınağı|Reflex test|Проверка реакции
Hava şıltaqlığı|Weather whims|Капризы погоды
Ustad dərəcəsi|Master class|Уровень мастера
Son zirvə|The last summit|Последняя вершина
Zirvə Ruhu|Summit Spirit|Дух вершины
Şəhər Mərkəzi|City Centre|Центр города
Geniş prospektlər, abidələr, parklar və canlı küçələr|Wide avenues, monuments, parks and lively streets|Широкие проспекты, монументы, парки и живые улицы
Neft Yataqları|Oil Field|Нефтяной промысел
Başını yelləyən nasoslar, buruqlar və çənlər arasında tozlu yol|A dusty road between nodding pumps, derricks and tanks|Пыльная дорога среди качалок, вышек и цистерн
Villa Qəsəbəsi|Villa Suburb|Посёлок вилл
Ağ hasarlar, yaşıl həyətlər və sakit küçələr|White fences, green yards and quiet streets|Белые заборы, зелёные дворы и тихие улицы
Dağ Serpantini|Mountain Serpentine|Горный серпантин
Dalbadal dönən dağ yolu: əyləci döngədən qabaq bas|Hairpin after hairpin: brake before the corner|Поворот за поворотом: тормози заранее
Kartinq Mərkəzi|Karting Centre|Картинг-центр
Dar və burulğanlı trek: təkər divarları, qısa düzlər|A narrow twisty track: tyre walls and short straights|Узкий извилистый трек: стены из шин и короткие прямые
Ötmə ustası|Overtaking master|Мастер обгона
Adi maşınları ötüb keç. Hər ötmə xaldır, dalbadal ötəndə çoxalır, toxunsan seriya sönür|Overtake the traffic. Every pass scores, a series multiplies, a touch ends it|Обгоняй поток. Каждый обгон даёт очки, серия множит, касание её сбивает
Toxundun!|You touched!|Касание!
Siqnalizasiya|Car alarm|Сигнализация
Yol kənarındakı maşınlara dəy: siqnalizasiyası çalan hər maşın bir xaldır|Bump the parked cars: every alarm you set off is a point|Задевай припаркованные машины: каждая сработавшая сигнализация — очко
maşın|cars|машин
Siqnal|Alarms|Сигнал
Sürət dəhlizi|Speed band|Коридор скорости
Deyilən sürət aralığında qal. Aralıq hər on saniyədən bir dəyişir|Stay inside the given speed range. It changes every ten seconds|Держи скорость в заданных пределах. Они меняются каждые десять секунд
Aralıq|Range|Диапазон
Avtobus reysi|Bus route|Автобусный рейс
Altı dayanacaqda sağa yanaş, tam dayan və sərnişinləri götür. Kəskin əyləc onları qorxudur|Pull over at six stops, halt fully and pick everyone up. Hard braking scares them|Подъедь вправо к шести остановкам, полностью остановись и забери людей. Резкое торможение их пугает
Dayanacaq|Stop|Остановка
Kəskin əyləc: +2 san|Hard braking: +2 s|Резкое торможение: +2 с
Sərnişinlər mindi|Passengers on board|Пассажиры сели
Qarşı axın|Oncoming flow|Встречный поток
Hamı üstünə gəlir. Yayına-yayına dövrəni bitir, canların qurtarmasın|Everyone drives at you. Dodge them and finish the lap before your lives run out|Все едут навстречу. Уворачивайся и закончи круг, пока есть жизни
Toqquşma!|Collision!|Столкновение!
Arxaya sürüş|Reverse driving|Езда задом
On altı qapıdan arxa-arxaya keç. Kamera arxaya baxır|Back through sixteen gates. The camera looks backwards|Проедь задом через шестнадцать ворот. Камера смотрит назад
Arxa-arxaya keç: +2 san|Go backwards: +2 s|Едь задом: +2 с
İşığın ardınca|Chase the light|За светом
Yerdəki işıq dairəsinin içində qal. O getdikcə sürətlənir, geridə qalsan enerji azalır|Stay inside the circle of light. It speeds up, and falling behind drains your energy|Держись в круге света. Он ускоряется, а отставание забирает энергию
Enerji|Energy|Энергия
Dəqiq dayanma|Precise stop|Точная остановка
Altı xətdə maşının burnu ilə xəttin lap yanında dayan. Nə qədər yaxın, o qədər çox xal|Stop with your nose right at each of six lines. The closer, the more points|Остановись носом у каждой из шести линий. Чем ближе, тем больше очков
Xətt|Line|Линия
xal|points|очков
Xətti keçdin|You passed the line|Проехал линию
Məxfi izləmə|Secret tail|Тайная слежка
Maşını izlə: çox yaxınlaşsan duyar, çox geridə qalsan itirərsən|Follow the car: too close and it notices, too far and you lose it|Следи за машиной: близко — заметит, далеко — потеряешь
İz|Trail|След
Duyur!|It notices!|Замечает!
İtirirsən!|Losing it!|Теряешь!
Yaxşı məsafə|Good distance|Хорошая дистанция
Səni gördü!|It saw you!|Тебя заметили!
İzi itirdin!|You lost the trail!|След потерян!
Yaddaş meydanı|Memory field|Поле памяти
İşıqların sırasını yadda saxla, sonra dairələrin üstündən eyni sıra ilə keç|Remember the order of the lights, then drive over the circles in the same order|Запомни порядок огней, потом проедь по кругам в том же порядке
Raund|Round|Раунд
raund|rounds|раундов
Raund {0}|Round {0}|Раунд {0}
Yadda saxla|Remember|Запоминай
İndi sən!|Your turn!|Теперь ты!
Səhv dairə!|Wrong circle!|Не тот круг!
Yaşıl işıq|Green light|Зелёный свет
Yalnız yaşılda sür. Qırmızıda tərpənən otuz metr geri qayıdır|Drive only on green. Whoever moves on red goes back thirty metres|Едь только на зелёный. Кто движется на красный, возвращается на тридцать метров
YAŞIL|GREEN|ЗЕЛЁНЫЙ
SARI|YELLOW|ЖЁЛТЫЙ
QIRMIZI|RED|КРАСНЫЙ
YAŞIL!|GREEN!|ЗЕЛЁНЫЙ!
QIRMIZI!|RED!|КРАСНЫЙ!
Tərpəndin: 30 m geri|You moved: 30 m back|Ты двинулся: 30 м назад
Nasosların arası|Among the pumps|Между качалками
Neftin üstünə od|Fire over the oil|Огонь над нефтью
Tozlu yarış|Dusty race|Пыльная гонка
Qum altında radar|Radar in the sand|Радар в песках
Qoşqu ilə mədənə|Trailer to the field|С прицепом на промысел
Qara qızıl|Black gold|Чёрное золото
Neftçi taksisi|Oil worker's taxi|Такси нефтяника
Son bidon|The last can|Последняя канистра
Buruqdan uzağa|Beyond the derrick|Дальше вышки
Mədənin sahibi|Owner of the field|Хозяин промысла
Birinci reys|First bus run|Первый рейс
Zəngli prospekt|Ringing avenue|Звонкий проспект
Tıxacdan qaçış|Escape the jam|Побег из пробки
Meydanda park|Parking on the square|Парковка на площади
Gecə növbəsi|Night shift|Ночная смена
Prospekt yarışı|Avenue race|Гонка по проспекту
Tüstülü səma|Smoky sky|Дымное небо
Mərkəzdə təqib|Downtown chase|Погоня в центре
Abidələr arasında|Between monuments|Среди монументов
Mərkəzin kralı|King of downtown|Король центра
İlk döngələr|First hairpins|Первые серпантины
Dağdan aşağı|Down the mountain|Вниз с горы
Serpantində drift|Serpentine drift|Дрифт на серпантине
Buludların içində|Inside the clouds|В облаках
Üz-üzə dağda|Head-on in the hills|Лоб в лоб в горах
Zirvəyə sprint|Sprint to the summit|Спринт к вершине
Dağı tərsinə keç|The mountain in reverse|Гора наоборот
Dağın havası|Mountain weather|Горная погода
Ay işığında serpantin|Moonlit serpentine|Серпантин под луной
Dağın son sürücüsü|Last driver on the mountain|Последний на горе
Kartinq dərsi|Karting lesson|Урок картинга
Eyni maşın, eyni şans|Same car, same chance|Равные шансы
Trekdə qəpik|Coins on the track|Монеты на треке
Komanda ötürməsi|Team handover|Командная передача
Sürətli pit|Quick pit|Быстрый пит
Kartinq dueli|Karting duel|Картинг-дуэль
Trekdə qarşı-qarşıya|Wrong way on the track|Навстречу по треку
Radarlı trek|Track with radars|Трек с радарами
Sulu trek|Wet track|Мокрый трек
Dörd dövrə dözüm|Four laps of endurance|Четыре круга терпения
Kölgənin izi ilə|Following a shadow|По следу тени
Qala qapısında|At the castle gate|У ворот крепости
Qaçağın marşrutu|The runaway's route|Маршрут беглеца
Kim harada gizlənib|Who hides where|Кто где прячется
Dumanda izləmə|Tailing in the fog|Слежка в тумане
Vacib şahid|Key witness|Важный свидетель
Perronda təqib|Chase on the apron|Погоня на перроне
Villa oğrusu|The villa thief|Вор из посёлка
Neon altında iz|A trail under neon|След под неоном
İşin sonu|Case closed|Дело закрыто
Xəttə qədər|Up to the line|Точно до линии
Yaşıl yandı|It's green|Загорелся зелёный
Otuzluq dəhliz|The thirty band|Коридор в тридцать
Dörd rəng|Four colours|Четыре цвета
Qaçan işıq|The running light|Убегающий свет
Arxaya bax|Look back|Смотри назад
Siqnal dili|The language of horns|Язык сигналов
Yüzdən sıfıra|A hundred to zero|Со ста до нуля
Konus labirinti|Cone maze|Лабиринт из конусов
Domino ustası|Domino master|Мастер домино
Yağışlı qala|The rainy castle|Крепость под дождём
Ayda bir dövrə|One lap on the Moon|Круг по Луне
Çovğunda dəqiqlik|Precision in a blizzard|Точность в метель
Leysan altında taksi|Taxi in the downpour|Такси в ливень
Tozanaqda ralli|Dust storm rally|Ралли в пыльной буре
Qütb işığı altında|Under the aurora|Под полярным сиянием
Küləkli stansiya|Windy station|Ветреная станция
Duman və şam|Fog and pines|Туман и сосны
Bayram səhəri|Holiday morning|Праздничное утро
Tufanda dörd fəsil|Four seasons storm|Буря четырёх сезонов
On dörd maşın geridə|Fourteen cars behind|Четырнадцать машин позади
Məhəllə oyandı|The street woke up|Район проснулся
Santimetr ustası|Master of centimetres|Мастер сантиметров
Fil yaddaşı|Elephant memory|Слоновья память
Arxa güzgü ustası|Mirror master|Мастер зеркал
Uçurum üstündə|Above the abyss|Над пропастью
Bilyard gecəsi|Billiard night|Бильярдная ночь
Dayanmayan kombo|Endless combo|Бесконечное комбо
Soyuqqanlı|Cold-blooded|Хладнокровный
Ustad imtahanı|The master's exam|Экзамен мастера
Lava üstündə son|Last on the lava|Последний на лаве
İki top, bir tac|Two balls, one crown|Два мяча, одна корона
Buzda şayba|Puck on ice|Шайба на льду
Qırmızı bayraq|The red flag|Красный флаг
Ekspress reys|Express run|Экспресс-рейс
Ayın kralı|King of the Moon|Король Луны
Sonsuz magistral|Endless highway|Бесконечная трасса
Böyük final|The grand final|Большой финал
Bos: Zirvə Ruhu|Boss: Summit Spirit|Босс: Дух вершины
Tacların tacı|Crown of crowns|Корона корон
Bütün sezon təkəri|All-season tyres|Всесезонные шины
Hər yolda tutur: asfalt, yağış, torpaq, qar və buz. Qarda sürüşmür, bir dəfə alırsan|Grips on every road: asphalt, rain, dirt, snow and ice. No sliding on snow, you buy it once|Держат на любой дороге: асфальт, дождь, грунт, снег и лёд. На снегу не скользят, покупка один раз
Uçuş|Air time|Полёт
Fırlanma|Spin|Вращение
Fırlanma və salto|Spins and flips|Вращения и сальто
Salto|Flip|Сальто
Oyun|Game|Игра
Fənd pulu|Trick money|Деньги за трюки
Təklifə bax: +{0}|See an offer: +{0}|Предложение: +{0}
finişə çatmadı|did not finish|не финишировал
Finişə çatmadın|You did not finish|Вы не финишировали
Finişi keçdin! Dostun gəlir…|You crossed the finish! Your friend is coming…|Вы финишировали! Друг ещё едет…
Gözləyirsən|Waiting|Ожидание
finişi keçdi|finished|финишировал
{0} finişi keçdi!|{0} crossed the finish!|{0}: финиш!
{0} finişi keçdi! Yer: {1}|{0} finished! Place: {1}|{0}: финиш! Место: {1}
{0} dayandı|{0} is out|{0} не доехал
hələ gəlir|still driving|ещё едет
Yığma|Build|Сборка
3D mühərrikdə hissəyə kliklə: ayarları burada açılır.|Click a part on the 3D engine: its settings open here.|Нажми на деталь 3D-двигателя: её настройки откроются здесь.
Siçanı qrafikdə gəzdir: istənilən dövrdə qiyməti görərsən.|Move the mouse over the graph to see the value at any rpm.|Веди мышью по графику: увидишь значение на любых оборотах.
Videokart dincəlir, oyun özü açılacaq: {0} san|The graphics chip is resting, the game will open by itself: {0} s|Видеочип отдыхает, игра откроется сама: {0} с
Yanacağın üst nöqtəyə neçə dərəcə qalmış püskürdüldüyü. Yaşıl: normal. Göy: çox gec, tüstü və isti egzoz. Narıncı: silindrdə təzyiq yüksəkdir. Qırmızı: təzyiq həddən artıqdır, porşen və araqat dözməz.|How many degrees before top dead centre the fuel is injected. Green: normal. Blue: too late, smoke and hot exhaust. Orange: high cylinder pressure. Red: too much pressure, pistons and gasket will not hold.|За сколько градусов до верхней точки впрыскивается топливо. Зелёный: норма. Синий: слишком поздно, дым и горячий выхлоп. Оранжевый: высокое давление в цилиндре. Красный: давление запредельное, поршни и прокладка не выдержат.
Dizeldə hava həmişə artıq olur: boş işləyəndə lambda 2–3, tam yükdə 1.3–1.6. Qırmızı: 1.2-dən aşağıdır, yanacaq yanıb qurtarmır, qara tüstü çıxır.|A diesel always has spare air: lambda is 2–3 at idle and 1.3–1.6 at full load. Red: below 1.2, the fuel does not burn fully and black smoke comes out.|У дизеля воздух всегда в избытке: на холостых лямбда 2–3, под полной нагрузкой 1,3–1,6. Красный: ниже 1,2, топливо не догорает и идёт чёрный дым.
Ötürücülər üzrə|By gear|По передачам
Dizeldə drossel yoxdur: pedal silindrə verilən yanacağın miqdarını dəyişir. Narıncı: kəskin pedal. Göy: yumşaq pedal.|A diesel has no throttle: the pedal changes the amount of fuel injected. Orange: sharp pedal. Blue: soft pedal.|У дизеля нет дросселя: педаль меняет количество топлива. Оранжевый: острая педаль. Синий: мягкая педаль.
Silindrlərin düzülüşü. Sıralı uzun və hamardır, V qısadır, oppozit alçaqdır, rotorluda porşen yoxdur.|How the cylinders are arranged. Inline is long and smooth, V is short, boxer is low, a rotary has no pistons.|Расположение цилиндров. Рядный длинный и плавный, V короткий, оппозит низкий, в роторном нет поршней.
Motosikl mühərriki yüngüldür, yuxarı dövrü sevir və sürətlər qutusu ilə bir gövdədədir.|A motorcycle engine is light, loves high revs and shares one case with the gearbox.|Мотоциклетный мотор лёгкий, любит высокие обороты и стоит в одном корпусе с коробкой.
Silindr çox olanda səs hamarlaşır və güc artır, amma mühərrik ağırlaşır.|More cylinders mean smoother sound and more power, but a heavier engine.|Больше цилиндров: ровнее звук и больше мощность, но мотор тяжелее.
İkitaktlıda hər dövrdə partlayış olur: yüngül və cəlddir, boş dövrdə qeyri-bərabər işləyir.|A two-stroke fires on every turn: light and lively, uneven at idle.|Двухтактный даёт вспышку на каждом обороте: лёгкий и резвый, на холостых работает неровно.
Benzin qığılcımla alışır və yuxarı dövrə qalxır.|Petrol is lit by a spark and revs high.|Бензин зажигается искрой и хорошо крутится.
Dizeldə qığılcım yoxdur: hava çox sıxılır və yanacaq özü alışır. Sıxma 15–19, dövr 4 500–5 000, aşağıda güclü dartı.|A diesel has no spark: the air is squeezed hard and the fuel lights by itself. Compression 15–19, redline 4 500–5 000, strong pull low down.|У дизеля нет искры: воздух сильно сжимается и топливо загорается само. Сжатие 15–19, обороты 4 500–5 000, сильная тяга на низах.
Mexaniki nasos bərk tıqqıldayır və yuxarı dövrdə zəifləyir. Nasos-forsunka hər silindrin öz nasosudur. Common Rail sakit, dəqiq və ən güclüdür.|A mechanical pump clatters and fades at high revs. Unit injectors give every cylinder its own pump. Common Rail is quiet, precise and the strongest.|Механический ТНВД громко стучит и слабеет на верхах. Насос-форсунки: у каждого цилиндра свой насос. Common Rail тихий, точный и самый мощный.
Klapan çox olanda mühərrik yuxarı dövrdə daha yaxşı nəfəs alır.|With more valves the engine breathes better at high revs.|Чем больше клапанов, тем лучше мотор дышит на верхах.
Zəncir uzun yaşayır, kəmər sakitdir. Avto: dizel və kiçik mühərriklərdə kəmər, qalanlarında zəncir.|A chain lasts long, a belt is quiet. Auto: a belt on diesels and small engines, a chain on the rest.|Цепь живёт долго, ремень тихий. Авто: ремень у дизелей и маленьких моторов, цепь у остальных.
Klapanların açılma vaxtını dövrə görə dəyişir: həm aşağıda, həm yuxarıda dartı olur.|Changes valve timing with revs, so there is pull both low and high.|Меняет фазы по оборотам: тяга есть и внизу, и наверху.
Dizeldə iki profilli val işlənmir, yalnız faza dəyişdirici qoymaq olar.|Diesels do not use two-profile cams, only a cam phaser can be fitted.|На дизелях двухпрофильный вал не ставят, доступны только фазовращатели.
Silindr sıralarının arasındakı bucaq. Mühərrikin eni və səsi dəyişir.|The angle between the cylinder banks. It changes the width and the sound.|Угол между рядами цилиндров. Меняет ширину мотора и звук.
Qonşu partlayışlar bir-birinə yaxınlaşır: səs cüt-cüt vurur, val daha çox yüklənir.|Neighbouring firings move closer: the sound beats in pairs and the crank is loaded more.|Соседние вспышки сближаются: звук бьёт парами, коленвал нагружен сильнее.
İlk iki partlayışın arası. V-tvin və 270 dərəcəli mühərriklərin xarakterik səsi buradan gəlir.|The gap between the first two firings. This gives V-twins and 270-degree engines their character.|Интервал между первыми двумя вспышками. Отсюда характерный звук V-твинов и моторов на 270 градусов.
Silindrlərin partlama ardıcıllığı. Səsi və dirsəkli valın formasını dəyişir.|The order in which the cylinders fire. It changes the sound and the shape of the crankshaft.|Порядок вспышек в цилиндрах. Меняет звук и форму коленвала.
Böyük silindr çox dartır, kiçik silindr tez fırlanır.|A big cylinder pulls hard, a small one spins fast.|Большой цилиндр сильно тянет, маленький быстро крутится.
Bütün silindrlərin həcmi birlikdə. Dəyişəndə hər silindrin həcmi də dəyişir.|The size of all cylinders together. Changing it changes each cylinder too.|Объём всех цилиндров вместе. При изменении меняется и объём каждого цилиндра.
Hissələrin dözdüyü yükdən hesablanır. Ən yüklü hissə mühərrikin ömrünü müəyyən edir. 120%-dən yuxarıda tam qazda partlayır.|Worked out from the load on each part. The most loaded part sets the life of the engine. Above 120% it blows up at full throttle.|Считается по нагрузке на детали. Самая нагруженная деталь определяет срок жизни мотора. Выше 120% он взорвётся на полном газу.
Dirsəkli val, şatun və porşenlər. Döymə və titan daha çox güc və dövrə dözür.|Crankshaft, rods and pistons. Forged and titanium parts hold more power and revs.|Коленвал, шатуны и поршни. Ковка и титан держат больше мощности и оборотов.
Yaylar yüksək dövrdə klapanı bağlaya bilməyəndə klapan porşenə dəyir. Pnevmatik və desmo bunun qarşısını alır.|If the springs cannot close a valve at high revs, it hits the piston. Pneumatic and desmo systems prevent that.|Если пружины не успевают закрыть клапан на высоких оборотах, он встречается с поршнем. Пневматика и десмо это предотвращают.
Radiator və yağ soyuducusu. Güclü mühərrikə böyük soyutma lazımdır.|Radiator and oil cooler. A powerful engine needs more cooling.|Радиатор и маслоохладитель. Мощному мотору нужно больше охлаждения.
Uzun şatun porşeni divara az sıxır və hamar işləyir.|A long rod presses the piston against the wall less and runs smoother.|Длинный шатун меньше прижимает поршень к стенке и работает плавнее.
Yüksək sıxma daha çox güc verir, amma benzində detonasiya yaradır. Turbo ilə 9–10 yaxşıdır.|High compression gives more power but causes knock on petrol. With a turbo 9–10 is good.|Высокая степень сжатия даёт мощность, но на бензине вызывает детонацию. С турбиной хорошо 9–10.
Dizel sıxmadan alışır. 15-dən aşağıda soyuqda çətin işə düşür, 19-dan yuxarıda porşenə yük artır.|A diesel lights from compression. Below 15 it is hard to start cold, above 19 the pistons are loaded more.|Дизель зажигается от сжатия. Ниже 15 плохо заводится на холоде, выше 19 растёт нагрузка на поршни.
Blokun divarlarını nazildib yüngülləşdirmək və ya qalınlaşdırmaq olar.|The block walls can be thinned to save weight or made thicker.|Стенки блока можно утончить ради веса или сделать толще.
Bu dövrdən yuxarı mühərrik özü kəsir. Yüksək dövr gücü artırır, şatun və klapanları yükləyir.|Above this the engine cuts itself. High revs add power and load the rods and valves.|Выше этих оборотов срабатывает отсечка. Высокие обороты добавляют мощность и нагружают шатуны и клапаны.
Dizel yavaş yanır, ona görə 5 000-dən yuxarıda güc artmır. Ən böyük hədd 6 000-dir.|Diesel burns slowly, so power does not grow above 5 000. The highest limit is 6 000.|Дизель горит медленно, поэтому выше 5 000 мощность не растёт. Предел: 6 000.
Yumşaq: güc hamar azalır. Sərt: birdən kəsir. Sıçrayan: dövr aşağı düşüb yenidən qalxır.|Soft: power fades smoothly. Hard: cuts at once. Bouncing: revs drop and climb again.|Мягкая: мощность плавно падает. Жёсткая: режет сразу. Отскок: обороты падают и снова растут.
Əyləci və qazı birlikdə bas: dövr bu həddə dayanır, buraxanda maşın tam güclə tərpənir.|Press brake and gas together: revs hold here, and on release the car launches at full power.|Нажми тормоз и газ вместе: обороты держатся здесь, а после отпускания машина стартует на полной мощности.
Mühərrikin qazsız işlədiyi dövr. Çox aşağı olanda əsir.|The speed the engine runs at with no gas. Too low and it shakes.|Обороты мотора без газа. Слишком низкие: мотор трясёт.
1.00 ideal qarışıqdır. 0.85–0.90 tam güc verir və soyudur, yuxarısı qənaətlidir, amma qızır.|1.00 is the ideal mixture. 0.85–0.90 gives full power and cools, higher saves fuel but runs hot.|1,00: идеальная смесь. 0,85–0,90 даёт полную мощность и охлаждает, выше экономнее, но горячее.
Dizeldə hava həmişə artıqdır. Tam yükdə 1.3–1.5 normaldır. 1.2-dən aşağıda qara tüstü çıxır, yuxarıda güc azalır.|A diesel always has spare air. At full load 1.3–1.5 is normal. Below 1.2 there is black smoke, higher means less power.|У дизеля воздух всегда в избытке. Под полной нагрузкой норма 1,3–1,5. Ниже 1,2 идёт чёрный дым, выше падает мощность.
Silindrin hava ilə dolması. Yarış valı və portlama onu 100%-dən yuxarı qaldırır.|How full of air the cylinder gets. A race cam and porting push it over 100%.|Наполнение цилиндра воздухом. Спортивный вал и портинг поднимают его выше 100%.
Turbonu egzoz fırladır, gec açılır. Kompressoru kəmər fırladır, dərhal üfürür. Tvin hər ikisidir.|A turbo is spun by exhaust gas and wakes up late. A supercharger is driven by a belt and blows at once. Twin is both.|Турбину крутят выхлопные газы, она раскрывается позже. Компрессор крутит ремень, он дует сразу. Твин: оба вместе.
Dizelə turbo çox yaraşır: detonasiya yoxdur, təzyiqi 2–3 bara qədər qaldırmaq olar.|A turbo suits a diesel very well: there is no knock, so boost can go up to 2–3 bar.|Дизелю турбина очень подходит: детонации нет, давление можно поднять до 2–3 бар.
Bir neçə kiçik turbin bir böyükdən tez açılır.|Several small turbos wake up sooner than one big one.|Несколько маленьких турбин раскрываются раньше одной большой.
Kiçik turbin tez açılır, böyük turbin gec açılır, amma yuxarıda çox hava verir.|A small turbo wakes up early, a big one late but gives more air at the top.|Маленькая турбина раскрывается рано, большая поздно, но даёт больше воздуха наверху.
Ucuz turbin az təzyiqə dözür, sport turbin çox təzyiqə dözür.|A cheap turbo holds little pressure, a sport one holds a lot.|Дешёвая турбина держит мало давления, спортивная держит много.
Təzyiq artanda güc artır, hissələrə yük də artır.|More boost means more power and more load on the parts.|Больше давление: больше мощность и больше нагрузка на детали.
Dizeldə gec püskürtmə ilə turbin fırlanmağa davam edir. Partlayış səsi olmur, egzoz qızır.|On a diesel late injection keeps the turbo spinning. There are no bangs, but the exhaust gets hot.|На дизеле турбину раскручивает поздний впрыск. Хлопков нет, но выхлоп греется.
Qaz buraxılanda artıq təzyiq çölə buraxılır. Səsi buradan seçilir.|When you lift off, extra pressure is released. Choose its sound here.|При сбросе газа лишнее давление выпускается. Здесь выбирается его звук.
Dizeldə drossel yoxdur, artıq təzyiq yığılmır. Ona görə klapan qoyulmur, yalnız turbinin titrəyişi eşidilir.|A diesel has no throttle, so extra pressure does not build up. No valve is fitted, only turbo flutter can be heard.|У дизеля нет дросселя, лишнее давление не копится. Поэтому клапан не ставят, слышен только флаттер турбины.
Turbinin və ya kompressorun fit səsi.|The whistle of the turbo or supercharger.|Свист турбины или компрессора.
Təzyiq buraxan klapanın ucalığı.|How loud the blow-off valve is.|Громкость клапана сброса давления.
Oyunda nitronun gücü. 0%: nitro yoxdur.|The power of nitro in the game. 0%: no nitro.|Сила нитро в игре. 0%: нитро нет.
Oyunda nitronun gücü. Dizeldə azot oksidi artıq yanacağın yanmasına kömək edir və tüstünü azaldır.|The power of nitro in the game. On a diesel nitrous helps burn the extra fuel and cuts the smoke.|Сила нитро в игре. На дизеле закись помогает сжечь лишнее топливо и уменьшает дым.
Zavod proqramı hər şeyi özü seçir. Öz proqramında bucaq, qarışıq, təzyiq və cədvəllər açılır.|The stock map chooses everything itself. Your own map opens timing, mixture, boost and the tables.|Заводская прошивка всё выбирает сама. В своей открываются угол, смесь, давление и таблицы.
Mühərrikin bu andakı göstəriciləri.|What the engine is doing right now.|Показания мотора в этот момент.
Yüksək setanlı dizel tez alışır və sakit işləyir. Biodizel bir az zəifdir, yarış dizeli ən güclüdür. Oktan dizelə aid deyil.|High-cetane diesel lights quickly and runs quietly. Biodiesel is a little weaker, race diesel is the strongest. Octane does not apply to diesel.|Дизель с высоким цетановым числом быстро загорается и работает тише. Биодизель чуть слабее, гоночный самый мощный. Октановое число к дизелю не относится.
Çatmayanda yuxarı dövrdə yanacaq az gəlir və güc düşür. Çox hava verən turbo ilə artırmaq lazımdır.|If they are too small, fuel runs short at high revs and power drops. Raise it with a turbo that gives a lot of air.|Если не хватает, наверху мало топлива и мощность падает. С производительной турбиной их нужно увеличить.
Bütün bucaq cədvəlini tez və ya gec tərəfə sürüşdürür. Tez: güclü, amma detonasiyaya yaxın.|Moves the whole timing table earlier or later. Earlier: stronger but closer to knock.|Сдвигает всю таблицу угла раньше или позже. Раньше: мощнее, но ближе к детонации.
Püskürtmənin başlanğıcı. Tez: güclü və səsli, silindrdə təzyiq artır. Gec: sakit, amma tüstülü və isti.|The start of injection. Earlier: strong and loud, cylinder pressure rises. Later: quiet but smoky and hot.|Начало впрыска. Раньше: мощно и громко, растёт давление в цилиндре. Позже: тихо, но дымно и горячо.
Cədvəldəki lambdaya əlavə olunur. Mənfi: zəngin. Müsbət: kasıb.|Added to the lambda in the table. Minus: richer. Plus: leaner.|Прибавляется к лямбде из таблицы. Минус: богаче. Плюс: беднее.
Turbo və ya kompressorun hədəf təzyiqi, zavod təzyiqinə görə.|Target boost of the turbo or supercharger, compared with stock.|Целевое давление турбины или компрессора относительно заводского.
Proqramın öz kəsmə dövrü. 100%: mühərrikin zavod həddi.|The limiter set by the map. 100%: the engine's own limit.|Отсечка самой прошивки. 100%: как у мотора.
Dizeldə yalnız yanacaqla kəsmək olar: alışdırma sistemi yoxdur.|A diesel can only cut fuel: it has no ignition system.|Дизель режет только топливо: системы зажигания у него нет.
Antilaq nə vaxt işləsin.|When anti-lag should work.|Когда работает антилаг.
Qaz buraxılanda egzozda yanacaq yanır və çırtıldayır.|When you lift off, fuel burns in the exhaust and crackles.|При сбросе газа топливо горит в выхлопе и трещит.
Qaz buraxılandan sonra neçə saniyə çırtıldasın.|How many seconds it crackles after you lift off.|Сколько секунд трещит после сброса газа.
Çuqun kollektor ağır və davamlıdır, boru kollektor egzozu rahat buraxır.|A cast-iron manifold is heavy and tough, a tubular one lets the exhaust flow freely.|Чугунный коллектор тяжёлый и прочный, трубчатый легче пропускает выхлоп.
Kollektorun və boruların üzlüyü.|The finish of the manifold and pipes.|Отделка коллектора и труб.
Səsboğucu nə qədər açıqdırsa, səs o qədər ucadır.|The more open the muffler, the louder the sound.|Чем больше открыт глушитель, тем громче звук.
Hissəcik filtri qara tüstünü tutur, səsi boğur və gücün 2%-ni aparır.|The particulate filter catches black smoke, muffles the sound and takes 2% of the power.|Сажевый фильтр ловит чёрный дым, глушит звук и забирает 2% мощности.
Sorma kollektorunun uğultusu.|The roar of the intake.|Гул впуска.
Sport konus daha çox hava buraxır və sormanı bərk eşitdirir.|A sport cone lets in more air and makes the intake louder.|Спортивный конус пропускает больше воздуха и делает впуск громче.
Egzozun xırıltısı.|The growl of the exhaust.|Рычание выхлопа.
Uzun səsboğucu alçaq tonları udur.|A long muffler absorbs the low tones.|Длинный глушитель гасит низкие тона.
Enli səsboğucu səsi daha çox azaldır.|A wide muffler quietens the sound more.|Широкий глушитель сильнее снижает громкость.
Egzozdakı atışların ucalığı.|How loud the exhaust bangs are.|Громкость хлопков в выхлопе.
Mexaniki: özün keçirsən. Sekvental: sıra ilə, çox cəld. Avtomat: hamar, özü keçir. İki muftalı: növbəti ötürücü hazır gözləyir. CVT: pillə yoxdur, dövr sabit qalır.|Manual: you shift. Sequential: in order, very fast. Automatic: smooth, shifts itself. Dual clutch: the next gear waits ready. CVT: no steps, revs stay constant.|Механика: переключаешь сам. Секвентальная: по порядку, очень быстро. Автомат: плавно, сам. Два сцепления: следующая передача уже ждёт. CVT: ступеней нет, обороты постоянны.
Ötürücü çox olanda mühərrik həmişə ən güclü dövrdə qalır.|With more gears the engine always stays at its strongest revs.|Чем больше передач, тем чаще мотор остаётся на самых сильных оборотах.
Böyük: tez yığır, son sürət azalır. Kiçik: son sürət artır.|Higher: quicker pull, lower top speed. Lower: higher top speed.|Больше: быстрее разгон, ниже максималка. Меньше: выше максималка.
Çəpdişli səssizdir. Düzdişli vıyıldayır, amma güclüdür. Yumruqlu və yarış dişliləri ən cəld keçir.|Helical gears are quiet. Straight-cut gears whine but are strong. Dog and race gears shift the fastest.|Косозубые тихие. Прямозубые воют, но крепкие. Кулачковые и гоночные переключаются быстрее всех.
Sport və yarış muftası daha çox momenti sürüşmədən ötürür.|Sport and race clutches pass more torque without slipping.|Спортивное и гоночное сцепление передают больше момента без пробуксовки.
Bütün ötürücülərə birdən təsir edir.|Affects all gears at once.|Действует сразу на все передачи.
Yüngül maşın tez yığır və tez dayanır.|A light car speeds up and stops faster.|Лёгкая машина быстрее разгоняется и тормозит.
İzah|Explanation|Пояснение
Dizel: qığılcım yoxdur, sıxma yüksək, dövr aşağı|Diesel: no spark, high compression, low revs|Дизель: нет искры, высокое сжатие, низкие обороты
Benzin: qığılcım, yüksək dövr|Petrol: spark, high revs|Бензин: искра, высокие обороты
Yerləşmə|Layout|Расположение
Mühərrik haradandır|Engine from|Двигатель от
Benzin və ya dizel|Petrol or diesel|Бензин или дизель
Cüt partlayış|Paired firing|Парные вспышки
Sıraya bax və dəyiş|View and change the order|Посмотреть и изменить порядок
Partlama sırası|Firing order|Порядок работы
Ümumi həcm|Total size|Общий объём
Möhkəm|Tough|Крепкий
Yaxşı|Good|Хороший
Zəif|Weak|Слабый
Təhlükəli|Dangerous|Опасный
Gözlənilən resurs|Expected life|Ожидаемый ресурс
zəif yer|weak spot|слабое звено
24 saat, kəsmə dövrünün 85%-i, tam yük|24 hours at 85% of the limiter, full load|24 часа, 85% от отсечки, полная нагрузка
Hər turbinin ölçüsü|Size of each turbo|Размер каждой турбины
Proqram|Map|Прошивка
Özüm|My own|Своя
Canlı|Live|Вживую
Silindr təzyiqi|Cylinder pressure|Давление в цилиндре
Püskürtmə bucağı|Injection timing|Угол впрыска
kasıb|leaner|беднее
zəngin|richer|богаче
Üfürmənin təzyiqi|Boost pressure|Давление наддува
mühərrik kimi|same as engine|как у мотора
Antilaqın gücü|Anti-lag strength|Сила антилага
Zavod proqramı qaytarıldı|Stock map restored|Заводская прошивка возвращена
Bucaq, təzyiq və cədvəlləri dəyişmək üçün öz proqramını seç.|Choose your own map to change timing, boost and the tables.|Чтобы менять угол, давление и таблицы, выбери свою прошивку.
Mühərriki işə sal və qaz ver: cihazlar proqramın bu dövrdə nə etdiyini göstərəcək.|Start the engine and give it gas: the gauges will show what the map does at these revs.|Заведи мотор и дай газу: приборы покажут, что делает прошивка на этих оборотах.
Bu nöqtədə dartı: zavod proqramından {0}%|Torque at this point: {0}% against the stock map|Момент в этой точке: {0}% к заводской прошивке
Bucaq|Timing|УОЗ
Pedal|Pedal|Педаль
Tvin|Twin|Твин
Kollektorun növü|Manifold type|Тип коллектора
Boruların üzlüyü|Pipe finish|Отделка труб
Səsboğucunun açıqlığı|Muffler opening|Открытие глушителя
Hissəcik filtri|Particulate filter|Сажевый фильтр
Hava filtri|Air filter|Воздушный фильтр
Kollektor boruları|Manifold pipes|Трубы коллектора
Səsboğucunun uzunluğu|Muffler length|Длина глушителя
Səsboğucunun diametri|Muffler diameter|Диаметр глушителя
Qutunun növü|Gearbox type|Тип коробки
Hər ötürücü ayrıca|Each gear separately|Каждая передача отдельно
İndi silindrlərə istədiyin sıra ilə toxun: {0} / {1}|Now tap the cylinders in the order you want: {0} / {1}|Теперь нажимай на цилиндры в нужном порядке: {0} / {1}
Hər silindr partlayanda işıqlanır. Yeni sıra üçün düyməyə bas və silindrlərə bir-bir toxun.|Each cylinder lights up when it fires. For a new order press the button and tap the cylinders one by one.|Каждый цилиндр загорается при вспышке. Для нового порядка нажми кнопку и касайся цилиндров по одному.
Yeni sıra|New order|Новый порядок
Mühərrik, yuxarıdan|Engine from above|Мотор, вид сверху
Rotor valı|Rotor shaft|Вал ротора
Dövrə: {0}°|Cycle: {0}°|Цикл: {0}°
Püskürtmə|Injection|Впрыск
Böyük addım: {0}|Big step: {0}|Крупный шаг: {0}
Kiçik addım: {0}|Small step: {0}|Мелкий шаг: {0}
ECU cədvəlləri|ECU tables|Таблицы ЭБУ
Cədvəllər (ekspert)|Tables (expert)|Таблицы (эксперт)
Xanaların üstündə barmağını sürüşdür və ya kənara (dövr, yük) toxun: bütün sütun və ya sətir seçilir.|Slide your finger over the cells, or tap the edge (revs, load) to take a whole column or row.|Проведи пальцем по ячейкам или нажми на край (обороты, нагрузка), чтобы взять весь столбец или строку.
Adi dizel|Regular diesel|Обычный дизель
Yüksək setanlı|High cetane|Высокий цетан
Biodizel|Biodiesel|Биодизель
Yarış dizeli|Race diesel|Гоночный дизель
Mexaniki|Manual|Механика
İki muftalı|Dual clutch|Два сцепления
CVT|CVT|CVT
Təzyiqlə|On boost|Наддув
Həmişə|Always|Всегда
Startda|At launch|На старте
Əyləclə|With brake|С тормозом
Çuqun, zavod|Cast iron, stock|Чугун, штатный
Boru, qaynaqlı|Tubular, welded|Трубчатый, сварной
Zavod qutusu|Stock box|Заводской
Sport konusu|Sport cone|Спорт. конус
Avtomobil|Car|Машина
Motosikl|Motorcycle|Мотоцикл
Sıçrayan|Bouncing|Отскок
Yarış dişliləri|Race gears|Гоночные
pedal|pedal|педаль
normal|normal|норма
km|km|км
Mühərrik kimi|Same as engine|Как у мотора
ötürücü|gear|передача
yüksək|high|высокое
yoxdur|none|нет
kiçik|small|маленькая
orta|medium|средняя
böyük|big|большая
Bütün xanalar|All|Всё
Geri al|Undo|Отмена
Dostun oyundan çıxdı.|Your friend left the game.|Друг вышел из игры.
Dostunla əlaqə kəsildi.|Connection with your friend was lost.|Связь с другом потеряна.
Dostun çıxdı. Oyun davam edir, otaq indi sənindir.|Your friend left. The game goes on and the room is yours now.|Друг вышел. Игра продолжается, комната теперь твоя.
O biri komandada|On the other team|В другой команде
Dostların oyuna sənsiz davam edəcək.|Your friends will play on without you.|Друзья продолжат игру без тебя.
Tünd qara|Black|Чёрный
Karbon bıçaq|Carbon blade|Карбоновое лезвие
Hava kanallı|Vented|С воздуховодами
Boru pillə|Tube step|Трубчатая подножка
Kameralı|Chambered|Камерный
Şaquli dilimli|Vertical slats|Вертикальные планки
Üfüqi dilimli|Horizontal slats|Горизонтальные планки
Bağlı panel|Closed panel|Глухая панель
Arı şanı|Honeycomb|Соты
Dördlü yumru|Quad round|Четыре круглых
Nazik xətlər|Thin lines|Тонкие линии
Üç bölməli|Three-bar|Три секции
Köndələn relslər|Cross bars|Поперечные дуги
Üzgəc antena|Shark fin antenna|Антенна-плавник
LED işıq çubuğu|LED light bar|LED-балка
Yük qutusu|Cargo box|Грузовой бокс
Kuzov rəngində|Body colour|В цвет кузова
Naxış rəngində|Accent colour|В цвет узора
Ön və arxa|Front and rear|Спереди и сзади
Yarış kəməri|Race strap|Гоночная петля
Sancaqlı|Pins|Замки-штыри
Dəri kəmərli|Leather straps|Кожаные ремни
İri yumru|Big round|Большой круглый
Çəp kəsik|Slash cut|Косой срез
Oval|Oval|Овальный
Dördkünc|Square|Квадратный
Yuxarı baxan|Upward stack|Вверх
Üçlük|Triple|Тройной
Yan yubka|Side skirts|Боковые юбки
Güzgülər|Mirrors|Зеркала
Radiator barmaqlığı|Grille|Решётка радиатора
Arxa fənərlər|Tail lights|Задние фонари
Egzoz ucluğu|Exhaust tip|Насадка глушителя
Dam hissəsi|Roof part|Деталь крыши
Arxa şüşə jalüzü|Rear louvres|Жалюзи заднего стекла
Kapot qıfılı|Bonnet pins|Замки капота
Palçıqlıq|Mud flaps|Брызговики
Yedək qarmağı|Tow hook|Буксирный крюк
Düz axınlı|Straight-through|Прямоточный
Qoşa barabanlı|Twin drum|Двойной барабан
Səsboğucusuz|No silencer|Без глушителя
Ön qapaq|Front cover|Передняя крышка
Səsboğucunun növü|Silencer type|Тип глушителя
Səsboğucunun üzlüyü|Silencer finish|Отделка глушителя
Ucluğun üzlüyü|Tip finish|Отделка насадки
Bu mühərrikə uyğununu qoy|Fit the one that suits this engine|Поставить подходящий этому мотору
Düz axınlı: açıq və idman səsi. Kameralı: dərin gurultu, V8 üçün. Qoşa barabanlı: yumşaq və sakit, altı silindr və dizel üçün. Yarış: yüngül və çox uca. Səsboğucusuz: ən yüngül və ən uca.|Straight-through: open, sporty sound. Chambered: a deep rumble for a V8. Twin drum: smooth and quiet, for sixes and diesels. Race: light and very loud. No silencer: the lightest and the loudest.|Прямоточный: открытый спортивный звук. Камерный: глубокий рокот для V8. Двойной барабан: мягкий и тихий, для шестёрок и дизелей. Гоночный: лёгкий и очень громкий. Без глушителя: самый лёгкий и самый громкий.
Borunun ucundakı nasadka. Forması maşının arxasında da görünür, səsə öz çalarını verir: iri ucluq dərin, çəp və üçlük ucluq iti səslənir.|The tip at the end of the pipe. Its shape also shows on the back of the car and colours the sound: a big tip sounds deeper, slash-cut and triple tips sound sharper.|Насадка на конце трубы. Её форма видна и сзади машины и меняет звук: большая звучит глубже, косая и тройная резче.
Risk et|Take the risk|Рискнуть
Yanıb|Burnt out|Сгорел
Blok çatladı! Qazı burax, yoxsa mühərrik dağılacaq|The block has cracked! Lift off or the engine will come apart|Блок треснул! Отпусти газ, иначе мотор разлетится
Şatun bloku deşdi! Dözmədi: {0}, {1}%. Risk etsən, hamısı yanacaq|A rod went through the block! Failed: {0}, {1}%. Take the risk and it all burns|Шатун пробил блок! Не выдержало: {0}, {1}%. Рискнёшь, и сгорит всё
Yağ alışdı: mühərrik yanır!|The oil caught fire: the engine is burning!|Масло вспыхнуло: мотор горит!
Medal var, amma şərt qaldı: {0}|You got the medal, but one condition is missing: {0}|Медаль есть, но не выполнено условие: {0}
Duel gecələri|Duel nights|Ночи дуэлей
Təmiz sürüş|Clean driving|Чистая езда
Sürət həvəskarı|Speed lover|Любитель скорости
Nitro tacı|The nitro crown|Нитро-корона
İlk duel|First duel|Первая дуэль
Sahildə iki maşın|Two cars on the coast|Две машины на побережье
Gecə sprinti|Night sprint|Ночной спринт
Buz dueli|Ice duel|Ледовая дуэль
Təkbətək final|One-on-one final|Финал один на один
Konteyner dueli|Container duel|Дуэль среди контейнеров
Avtodrom vaxtı|Circuit time|Время на автодроме
Qumda təkbətək|One on one in the sand|Один на один в песках
Kölgə kimi|Like a shadow|Словно тень
Duel ustası|Duel master|Мастер дуэлей
Cızıqsız dövrə|Scratch-free lap|Круг без царапин
Səliqəli sürücü|Careful driver|Аккуратный водитель
Təmiz yarış|Clean race|Чистая гонка
Qar üstündə səssiz|Quiet on the snow|Тихо по снегу
Trafikdə dəqiqlik|Precision in traffic|Точность в потоке
Meşədə ehtiyatla|Careful in the forest|Осторожно в лесу
Limanda şüşə kimi|Like glass in the port|Как стекло в порту
Parlaq boya|Shiny paint|Блестящая краска
Radar və səliqə|Radars and care|Радары и аккуратность
Qüsursuz final|Flawless final|Безупречный финал
Pedal yerə|Pedal to the floor|Педаль в пол
İki yüzün üstü|Over two hundred|Больше двухсот
Qum radarı|Sand radar|Песчаный радар
Bir nəfəsə|One long breath|На одном дыхании
Dörd yüz metrin kralı|King of the quarter mile|Король четырёхсот метров
Tufanda sprint|Storm sprint|Спринт в шторм
Meqapolis gecəsi|Megapolis night|Ночь в мегаполисе
Uzun tullanış|The long jump|Длинный прыжок
Duman içində sürət|Speed in the fog|Скорость в тумане
Şimal işığında rekord|Record under the northern lights|Рекорд под северным сиянием
Taca doğru|Towards the crown|Навстречу короне
Altı maşın, bir yol|Six cars, one road|Шесть машин, одна дорога
Gecə taksisi|Night taxi|Ночное такси
Zavodda drift|Factory drift|Дрифт на заводе
Fırtınalı ralli|Stormy rally|Штормовое ралли
Böyük stadion gecəsi|Big stadium night|Ночь большого стадиона
Son təqib|The last chase|Последняя погоня
Tacın qoruyucusu|Keeper of the crown|Хранитель короны
Dörd dövrəlik sınaq|Four-lap trial|Испытание в четыре круга
Nitro Tacı|The Nitro Crown|Нитро Корона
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
Superkar|Supercar|Суперкар
Hiperkar|Hypercar|Гиперкар
Biznes sedan|Business sedan|Бизнес-седан
SUV|SUV|Кроссовер SUV
Pikap|Pickup|Пикап
Hetçbek|Hatchback|Хэтчбек
Masl kar|Muscle car|Маслкар
60-cı illər klassiki|60s classic|Классика 60-х
Ralli|Rally|Ралли
Le Man prototipi|Le Mans prototype|Прототип Ле-Мана
Mikroavtobus|Minibus|Микроавтобус
Monster-trak|Monster truck|Монстр-трак
Formula bolidi|Formula car|Болид формулы
Retro sedan|Retro sedan|Ретро-седан
Yolsuzluq avtomobili|Off-roader|Внедорожник 4×4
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
Qızıl yağışı|Golden downpour|Золотой ливень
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
Ehtiyat qrafika|Backup graphics|Запасная графика
Sadə|Simple|Простая
Ən sadə|Simplest|Самая простая
Bu telefon 3D şəkli çəkə bilmir. Brauzeri yenilə və ya oyunu başqa brauzerdə aç.|This phone cannot draw the 3D picture. Update the browser or open the game in another one.|Этот телефон не может показать 3D. Обновите браузер или откройте игру в другом.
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
Sağdakı uzun pedal qazdır: basılı saxla, maşın gedir. Barmağını yuxarı sürüşdürəndə nitro işləyir. Yanındakı enli pedal əyləcdir. Solda oxlarla dönürsən. P əl əyləcidir, 360° tullanmadır. Qum saatı botlarla oyunda vaxtı yavaşladır. Sükanı, düymələrin yerini və ölçüsünü Ayarlar bölməsində özün seçə bilərsən.|The tall pedal on the right is the gas: hold it to drive. Slide your finger up on it for nitro. The wide pedal next to it is the brake. Steer with the arrows on the left. P is the handbrake, 360° is jump. The hourglass slows time in matches with bots. You can change the steering and the place and size of the buttons in Settings.|Высокая педаль справа это газ: держите её, и машина едет. Проведите по ней пальцем вверх, и включится нитро. Широкая педаль рядом это тормоз. Слева стрелки для поворота. P это ручной тормоз, 360° это прыжок. Песочные часы замедляют время в игре с ботами. Руль, место и размер кнопок меняются в Настройках.
Sağdakı pedala bas: maşın gedir. Barmağını yuxarı sürüşdür: nitro işləyir.|Hold the pedal on the right to drive. Slide your finger up for nitro.|Держите педаль справа, чтобы ехать. Проведите пальцем вверх, чтобы включить нитро.
Oxlarla dön. P düyməsi əl əyləcidir: maşın yana sürüşür.|Steer with the arrows. P is the handbrake: the car slides.|Поворачивайте стрелками. P это ручной тормоз: машину заносит.
360° düyməsinə iki dəfə bas: salto ilə topa vur.|Tap 360° twice to flip into the ball.|Нажмите 360° дважды, чтобы ударить сальто.
vaxtı yavaşlat (botlarla)|slow time (vs bots)|замедлить время (с ботами)
Yalnız botlarla|Bots only|Только с ботами
Əvvəlcə maşını dayandır|Stop the car first|Сначала остановите машину
Xəritə|Map|Карта
Mesaj|Message|Сообщение
Qapına qayıt|Back to goal|К воротам
Sürət və nitro|Speed and nitro|Скорость и нитро
Qaz, yuxarı sürüşdürəndə nitro|Gas, slide up for nitro|Газ, вверх для нитро
Əl əyləci (drift)|Handbrake (drift)|Ручной тормоз (дрифт)
Vaxtı yavaşlat|Slow time|Замедлить время
Əlavə düymələr|More buttons|Ещё кнопки
Oxlar|Arrows|Стрелки
Telefonu əymək|Tilt the phone|Наклон телефона
Əyilmə sensoruna icazə verilmədi.|Tilt sensor permission was denied.|Нет доступа к датчику наклона.
Avtomatik qaz|Automatic gas|Автогаз
Solaxay|Left-handed|Для левши
Düymə ölçüsü|Button size|Размер кнопок
Görünmə|Visibility|Заметность
Sükan həssaslığı|Steering sensitivity|Чувствительность руля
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
Yeni gələn|Newcomer|Новичок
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
Dayandırılmaz|Unstoppable|Неудержимый
Dalbadal 5 qələbə|5 wins in a row|5 побед подряд
Raket|Rocket|Ракета
250 km/saat sürət yığ|Reach 250 km/h|Разгонитесь до 250 км/ч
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
Bakı Arena|Baku Arena|Баку Арена
Xəzər Sahili|Caspian Shore|Берег Каспия
Qobustan|Gobustan|Гобустан
Neon Arena|Neon Arena|Неон Арена
Şahdağ|Shahdag|Шахдаг
Məhəllə|The Neighbourhood|Двор
İçərişəhər|Old City|Старый город
Vulkan|Volcano|Вулкан
Ay Bazası|Moon Base|Лунная база
Piramidalar|Pyramids|Пирамиды
Yapon Bağı|Japanese Garden|Японский сад
Buz Dünyası|Ice World|Ледяной мир
Liman|Harbour|Порт
Cəngəllik|Jungle|Джунгли
Göygöl|Lake Goygol|Озеро Гёйгёль
Meqapolis|Megacity|Мегаполис
Şirniyyat Diyarı|Candy Land|Страна сладостей
Avtodrom|Race Circuit|Автодром
Lunapark|Funfair|Луна-парк
Göy Adaları|Sky Islands|Небесные острова
Qala divarları və qədim qüllə|City walls and an ancient tower|Крепостные стены и старинная башня
Qara daş, lava gölü və odlu dağ|Black rock, a lava lake and a burning mountain|Чёрный камень, озеро лавы и огненная гора
Kraterlər, günbəzlər və göydə Yer|Craters, domes and Earth in the sky|Кратеры, купола и Земля в небе
Nəhəng ehramlar və qızılı qum|Giant pyramids and golden sand|Огромные пирамиды и золотой песок
Çiçəkli albalılar və paqodalar|Cherry blossom and pagodas|Цветущая сакура и пагоды
Aysberqlər arasında donmuş göl|A frozen lake among icebergs|Замёрзшее озеро среди айсбергов
Konteynerlər, kranlar və gəmilər|Containers, cranes and ships|Контейнеры, краны и корабли
Sıx meşə, palmalar və şəlalə|Dense forest, palms and a waterfall|Густой лес, пальмы и водопад
Dağların arasında mavi göl|A blue lake between the mountains|Синее озеро среди гор
Göydələnlər və gecə işıqları|Skyscrapers and night lights|Небоскрёбы и ночные огни
Konfet ağacları və şəkər təpələri|Candy trees and sugar hills|Конфетные деревья и сахарные холмы
Yarış yolu və hava şarları|A race track and hot-air balloons|Гоночная трасса и воздушные шары
Şeytan çarxı, attraksion və çadırlar|A big wheel, a coaster and tents|Колесо обозрения, горки и шатры
Buludların üstündə uçan adalar|Floating islands above the clouds|Летающие острова над облаками
Oyunçu sayı|Players|Число игроков
1 × 1 (2 oyunçu)|1 × 1 (2 players)|1 × 1 (2 игрока)
2 × 2 (4 oyunçu)|2 × 2 (4 players)|2 × 2 (4 игрока)
3 × 3 (6 oyunçu)|3 × 3 (6 players)|3 × 3 (6 игроков)
4 × 4 (8 oyunçu)|4 × 4 (8 players)|4 × 4 (8 игроков)
5 × 5 (10 oyunçu)|5 × 5 (10 players)|5 × 5 (10 игроков)
Köhnə telefon|Legacy phone|Старый телефон
Ən aşağı|Very low|Очень низкое
Altı fərqli stadionda oyna|Play in six different stadiums|Сыграйте на шести разных стадионах
Dünya turu|World tour|Мировое турне
Bütün stadionlarda oyna|Play in every stadium|Сыграйте на всех стадионах
Pələng zolağı|Tiger stripes|Тигровые полосы
Spoyler|Spoiler|Спойлер
Zavod|Stock|Заводской
Zavod rəngi|Stock colour|Заводской цвет
GT|GT|GT
Alçaq|Low lip|Низкий
Le Man|Le Mans|Ле-Ман
Ördək quyruğu|Ducktail|Утиный хвост
Qoşa|Double|Двойной
Kuzov|Body|Кузов
Şüşə|Glass|Стёкла
Dəbilqə|Helmet|Шлем
Geyim|Suit|Костюм
Gəmi|Ship|Корабль
Robot|Robot|Робот
Fanfar|Fanfare|Фанфары
Ördək|Duck|Утка
Gur bas|Bass drop|Мощный бас
Kosmos|Space|Космос
Drift kupesi|Drift coupe|Дрифт-купе
Kabriolet|Convertible|Кабриолет
Limuzin|Limousine|Лимузин
Şəhər taksisi|City taxi|Городское такси
Polis maşını|Police car|Полицейская машина
Təcili yardım|Ambulance|Скорая помощь
Yanğın maşını|Fire engine|Пожарная машина
Məktəb avtobusu|School bus|Школьный автобус
Səhra baqqisi|Desert buggy|Пустынный багги
Hot-rod|Hot rod|Хот-род
Universal|Estate|Универсал
Drag bolidi|Dragster|Драгстер
Krossover|Crossover|Кроссовер
Ralli əfsanəsi|Rally legend|Легенда ралли
Gələcəyin pikapı|Pickup of the future|Пикап будущего
Kosmik konsept|Space concept|Космический концепт
Ekspedisiya|Expedition|Экспедиция
Klassik kabriolet|Classic convertible|Классический кабриолет
Yük maşını|Truck|Грузовик
Dözümlülük yarışçısı|Endurance racer|Гонка на выносливость
Alov Qanad|Flamewing|Огнекрыл
Gecə Kralı|Night King|Король ночи
Qara İnci|Black Pearl|Чёрная жемчужина
Daş Ürək|Stoneheart|Каменное сердце
Boz Qurd|Grey Wolf|Серый волк
Qırğı|Sparrowhawk|Ястребок
Vəhşi Ayğır|Wild Stallion|Дикий жеребец
Qızıl Dövr|Golden Age|Золотой век
Toz Şeytanı|Dust Devil|Пыльный дьявол
Ulduz Oxu|Star Arrow|Звёздная стрела
Köçəri|Nomad|Кочевник
Polad Titan|Steel Titan|Стальной титан
Göy Gurultusu|Thunderclap|Раскат грома
Nostalji|Nostalgia|Ностальгия
Cəngavər|Paladin|Паладин
Mavi Şimşək|Blue Lightning|Синяя молния
Kolibri|Hummingbird|Колибри
Gümüş Külək|Silver Wind|Серебряный ветер
Sarsılmaz Qala|Citadel|Цитадель
Quyruqlu Ulduz|Comet Tail|Хвост кометы
Tüstü Rəqqası|Smoke Dancer|Дымный танцор
Yay Mehi|Summer Breeze|Летний бриз
Ağ Saray|White Palace|Белый дворец
Günəbaxan|Sunflower|Подсолнух
Gecə Keşikçisi|Night Warden|Ночной страж
Ümid İşığı|Ray of Hope|Луч надежды
Od Söndürən|Fire Tamer|Укротитель огня
Şən Karvan|Merry Caravan|Весёлый караван
Səhra Əqrəbi|Desert Scorpion|Пустынный скорпион
Cəhənnəm Atəşi|Hellfire|Адское пламя
Uzaq Üfüq|Far Horizon|Далёкий горизонт
Səs Baryeri|Sound Barrier|Звуковой барьер
Ay İşığı|Moonlight|Лунный свет
Köhnə Qəhrəman|Old Hero|Старый герой
Krom Kölgə|Chrome Shadow|Хромовая тень
Andromeda|Andromeda|Андромеда
Qar Bəbiri|Snow Leopard|Снежный барс
Serenada|Serenade|Серенада
Dağ Aşıran|Mountain Mover|Покоритель гор
Əbədi Alov|Eternal Flame|Вечное пламя
Rüzgar|Ruzgar|Рузгар
Elçin|Elchin|Эльчин
Nihad|Nihad|Нихад
Aysel|Aysel|Айсель
Tural|Tural|Турал
Günel|Gunel|Гюнель
Samir|Samir|Самир
Ləman|Leman|Ляман
Orxan|Orkhan|Орхан
Nigar|Nigar|Нигяр
{0} qəpik|{0} coins|{0} монет
{0} maşın|Cars: {0}|Машин: {0}
Profili sil|Delete profile|Удалить профиль
Boş yer|Empty slot|Пустой слот
Yeni profil yarat|Create a new profile|Создать новый профиль
Otağın kodu|Room code|Код комнаты
İlk qaz|First Throttle|Первый газ
Qapı yarışı|Gate Race|Гонка по воротам
san|s|с
{0} və ya daha tez|{0} or faster|{0} или быстрее
ən azı {0}|at least {0}|не меньше {0}
İsinmə|Warm-up|Разминка
botlar: {0}|bots: {0}|боты: {0}
Ən azı {0} qol vur|Goals to score: {0} or more|Забейте голов: {0} или больше
Cib xərcliyi|Pocket Money|Карманные деньги
Qəpik ovu|Coin Hunt|Охота за монетами
Həyət davası|Backyard Brawl|Дворовая битва
Matçı qazan|Win the match|Выиграйте матч
Dar küçələr|Narrow Streets|Узкие улицы
Dayanacaq|Parking|Парковка
Dəmir əsəblər|Nerves of Steel|Железные нервы
Penalti|Penalties|Пенальти
Sahil axşamı|Evening on the Coast|Вечер на побережье
Tüstü və rezin|Smoke and Rubber|Дым и резина
Drift ustası|Drift Master|Мастер дрифта
Aeroport yarışı|Airport race|Гонка в аэропорту
Qar fırtınası|Snowstorm|Снежная буря
Sirenalar|Sirens|Сирены
Təqib|Pursuit|Погоня
Dairənin ağası|Lord of the Ring|Хозяин круга
Sumo|Sumo|Сумо
rəqib|knockouts|выбито
Zavod yarışı|Factory race|Заводская гонка
Strayk gecəsi|Strike Night|Ночь страйков
Bovlinq|Bowling|Боулинг
kegli|pins|кеглей
Göyə doğru|Skyward|К небу
Göy halqaları|Sky Rings|Небесные кольца
Neon dueli|Neon Duel|Неоновая дуэль
Alov yağışı|Rain of Fire|Огненный дождь
Meteor yağışı|Meteor Shower|Метеоритный дождь
Saatlı bomba|Time Bomb|Бомба с часами
İsti bomba|Hot Bomb|Горячая бомба
raund|rounds|раунда
Dağıdıcı|Wrecker|Разрушитель
Dərbi|Derby|Дерби
Böyük komanda|Big Team|Большая команда
Saniyələr|Split Seconds|Доли секунды
Vulkanın ağzında|At the Crater|У жерла вулкана
Ən azı {0} qol fərqi ilə qazan|Win with a goal difference of {0} or more|Победите с разницей мячей {0} или больше
Drift əfsanəsi|Drift Legend|Легенда дрифта
Əfsanə ilə üz-üzə|Face to Face with a Legend|Лицом к лицу с легендой
Halqalardan sıra ilə keç, vaxta qarşı yarış|Drive through the rings in order, against the clock|Проезжайте кольца по порядку, на время
Qızıl: {0}|Gold: {0}|Золото: {0}
Slalom|Slalom|Слалом
Konusların arasından keç. Yıxılan konus 2 saniyə cərimədir|Weave between the cones. Each one you knock down costs 2 seconds|Проезжайте между конусами. Сбитый конус: штраф 2 секунды
60 saniyədə mümkün qədər çox qəpik yığ. Yaşıl qəpik beş sayılır|Collect as many coins as you can in 60 seconds. Green ones count as five|Соберите как можно больше монет за 60 секунд. Зелёная считается за пять
Əl əyləci ilə yana sürüş. Uzun drift xalı çoxaldır, divar isə sıfırlayır|Slide sideways with the handbrake. Long drifts multiply the score, walls reset it|Скользите боком на ручнике. Долгий дрифт умножает очки, стена их обнуляет
Səkkiz zərbə, qapıda isə qapıçı var|Eight shots, with a goalkeeper in the way|Восемь ударов, а в воротах вратарь
Hədəf atışı|Target Practice|Стрельба по мишеням
Topla lövhələri vur. 90 saniyən var|Hit the boards with the ball. You have 90 seconds|Попадайте мячом по щитам. У вас 90 секунд
On iki güclü zərbənin qarşısını al|Stop twelve powerful shots|Отразите двенадцать сильных ударов
Topu vurub kegliləri yıx. Dörd atış, ağ xətti keçmə|Hit the ball to knock down the pins. Four throws, do not cross the white line|Сбейте кегли мячом. Четыре броска, белую линию не пересекать
Tullan, nitro ilə uç, havadakı halqalardan keç|Jump, fly on nitro and pass through the rings in the air|Прыгайте, летите на нитро и проходите кольца в воздухе
Rəqibləri dairədən itələ. Dairə getdikcə kiçilir|Push rivals out of the circle. The circle keeps shrinking|Выталкивайте соперников из круга. Круг всё время сужается
Bomba səndədirsə, başqasına toxunub ötür. Vaxt bitəndə partlayır|If you have the bomb, touch someone to pass it on. It explodes when time runs out|Если бомба у вас, коснитесь другого и передайте её. Когда время выйдет, она взорвётся
Polisdən qaç. Zərbə və dayanmaq canını azaldır|Escape the police. Hits and standing still drain your health|Уходите от полиции. Удары и остановки отнимают здоровье
Göydən düşən meteorlardan qaç. Üç canın var|Dodge the falling meteors. You have three lives|Уклоняйтесь от падающих метеоритов. У вас три жизни
Topu saxla|Keep It Up|Не урони мяч
Topu yerə düşməyə qoyma. Hər zərbə bir xaldır|Do not let the ball touch the ground. Each hit is one point|Не давайте мячу упасть. Каждое касание: одно очко
zərbə|hits|касаний
qurtarış|saves|сейвов
Maşını çərçivənin içində düz saxla. Altı yer var|Stop the car straight inside the frame. There are six spots|Остановите машину ровно внутри рамки. Всего шесть мест
75 saniyədə nə qədər çox rəqib partlada bilərsən?|How many rivals can you blow up in 75 seconds?|Сколько соперников вы взорвёте за 75 секунд?
Al: {0} qəpik|Buy: {0} coins|Купить: {0} монет
Mühərrik|Engine|Двигатель
Son sürət|Top speed|Максимальная скорость
Mərhələ {0}|Stage {0}|Стадия {0}
Turbo|Turbo|Турбо
Balon və təkan|Tank and thrust|Баллон и тяга
Şinlər|Tyres|Шины
Əyləncə vaxtı|Fun Time|Время развлечений
Bir mini oyun oyna|Play one mini game|Сыграйте в одну мини-игру
Qızıl yığan|Gold Collector|Собиратель золота
Mini oyunlarda 5 qızıl medal al|Win 5 gold medals in mini games|Получите 5 золотых медалей в мини-играх
Mini oyunlar kralı|King of Mini Games|Король мини-игр
Bütün mini oyunlarda qızıl medal al|Win gold in every mini game|Получите золото во всех мини-играх
Yola çıxan|On the Road|В пути
5 missiya keç|Complete 5 missions|Пройдите 5 миссий
Karyera zirvəsi|Career Peak|Вершина карьеры
Bütün missiyaları keç|Complete all missions|Пройдите все миссии
Kolleksiyaçı|Collector|Коллекционер
3 maşının olsun|Own 3 cars|Соберите 3 машины
Qaraj sahibi|Garage Owner|Владелец гаража
10 maşının olsun|Own 10 cars|Соберите 10 машин
Varlı sürücü|Rich Driver|Богатый водитель
Cəmi 50 000 qəpik qazan|Earn 50,000 coins in total|Заработайте всего 50 000 монет
Usta mexanik|Master Mechanic|Главный механик
Bir maşını tam tuning et|Fully tune one car|Полностью прокачайте одну машину
Yeni rekord!|New record!|Новый рекорд!
Rekordun: {0}|Your best: {0}|Ваш рекорд: {0}
Səviyyə {0}!|Level {0}!|Уровень {0}!
Videokart bu keyfiyyəti çəkmədi: {0}|Your graphics card could not handle this quality. Now: {0}|Видеокарта не справилась с этим качеством. Сейчас: {0}
Qəpik|Coins|Монеты
qəpik|coins|монет
Rəqib və vaxt yoxdur. Meydandakı qəpikləri yığ, topu istənilən an özünə çağır.|No rivals and no clock. Collect the coins on the field and call the ball to you at any time.|Без соперников и времени. Собирайте монеты на поле и подзывайте мяч, когда захотите.
Əvvəlcə qarajdan bir maşın al|Buy a car in the garage first|Сначала купите машину в гараже
Qəpik çatmır: daha {0} lazımdır. Missiya və mini oyunlardan qazan.|Not enough coins: you need {0} more. Earn them in missions and mini games.|Не хватает монет: нужно ещё {0}. Заработайте их в миссиях и мини-играх.
{0} sənindir!|{0} is yours!|{0}: теперь ваша!
Tam|Max|Макс.
Xoş gəldin! Qarajdan ilk maşınını seç.|Welcome! Choose your first car in the garage.|Добро пожаловать! Выберите в гараже первую машину.
Növbəti missiya|Next mission|Следующая миссия
Divar!|Wall!|Стена!
Olmadı!|Missed!|Мимо!
Qol buraxdın|Goal conceded|Гол пропущен
Strayk!|Strike!|Страйк!
Ötürdün!|Passed on!|Передали!
Bomba səndədir!|You have the bomb!|Бомба у вас!
Qurtarış!|Save!|Сейв!
Halqa|Ring|Кольцо
Qapı|Gate|Ворота
Hədəf|Target|Мишень
Kegli|Pins|Кегли
Raund|Round|Раунд
Can|Health|Здоровье
Yer|Place|Место
Rəqib|Knockouts|Выбито
Zərbə|Hits|Касания
Partlatma|Wrecks|Взрывы
Medalsız|No medal|Без медали
Bürünc medal|Bronze medal|Бронзовая медаль
Gümüş medal|Silver medal|Серебряная медаль
Qızıl medal|Gold medal|Золотая медаль
Bürünc|Bronze|Бронза
Gümüş|Silver|Серебро
Qızıl|Gold|Золото
Yenidən cəhd et|Try again|Попробовать ещё раз
Missiya keçildi!|Mission complete!|Миссия выполнена!
Missiya alınmadı|Mission failed|Миссия не выполнена
Sərbəst sür|Drive freely|Кататься свободно
Bu maşın qarajda səni gözləyir.|This car is waiting for you in the garage.|Эта машина ждёт вас в гараже.
Bu stadionda oynamısan?|Have you played in this stadium?|Вы уже играли на этом стадионе?
Mini oyunlarda sına, qızıl medal qazan!|Try the mini games and win gold!|Попробуйте мини-игры и выиграйте золото!
Bu profil silinsin?|Delete this profile?|Удалить этот профиль?
Maşınlar, qəpiklər və nəticələr geri qaytarılmayacaq.|Its cars, coins and results cannot be recovered.|Машины, монеты и результаты вернуть не получится.
Profil yarat|Create a profile|Создайте профиль
Adını yaz və başla. Tərəqqin, maşınların və qəpiklərin bu profildə saxlanacaq.|Enter your name and start. Your progress, cars and coins are saved in this profile.|Введите имя и начинайте. Прогресс, машины и монеты сохранятся в этом профиле.
Sürücünün adı|Driver name|Имя водителя
Başlanğıc üçün 6000 qəpik verilir. Bir güclü və ya iki sadə maşına çatır.|You start with 6000 coins. That buys one strong car or two simple ones.|Для старта даётся 6000 монет. Хватит на одну мощную или две простые машины.
Profili yarat|Create profile|Создать профиль
Başqa profil aç|Open another profile|Открыть другой профиль
Profillər|Profiles|Профили
Üç yaddaş yeri var. Hər profilin öz maşınları, qəpikləri və missiyaları olur.|There are three save slots. Each profile has its own cars, coins and missions.|Есть три слота сохранения. У каждого профиля свои машины, монеты и миссии.
Nə oynayaq?|What shall we play?|Во что сыграем?
Missiyalar|Missions|Миссии
24 mərhələ, ən çox qəpik burada|24 stages, the best place to earn coins|24 этапа, здесь больше всего монет
1×1-dən 5×5-ə qədər, botlarla|From 1×1 to 5×5, with bots|От 1×1 до 5×5, с ботами
Sərbəst sürüş|Free Ride|Свободная езда
Vaxt və rəqib yoxdur, qəpik yığ|No clock, no rivals, just collect coins|Без времени и соперников, собирайте монеты
Dostlarla|With Friends|С друзьями
Otaq aç, kodu göndər|Open a room and send the code|Откройте комнату и отправьте код
Mini oyunlar|Mini Games|Мини-игры
16 kiçik maşın oyunu|16 small car games|16 небольших игр с машинами
Üç matç, sonda 1000 qəpik|Three matches, 1000 coins at the end|Три матча, в конце 1000 монет
Tuning|Tuning|Тюнинг
Profili dəyiş|Switch profile|Сменить профиль
Reklama bax: 2×|Watch an ad: 2×|Смотреть рекламу: 2×
Reklam|Ad|Реклама
Bağla (mükafatsız)|Close (no reward)|Закрыть (без награды)
Qəpiklər|Coins|Монеты
Hər matç, missiya və mini oyun qəpik verir. Sonda qısa reklama baxsan, qazandığın ikiqat olur. Qəpiklə qarajdan maşın alırsan və hər maşının mühərrikini, turbosunu, nitrosunu və şinlərini üç mərhələ gücləndirirsən.|Every match, mission and mini game pays coins. Watch a short ad at the end to double them. Use coins in the garage to buy cars and to upgrade the engine, turbo, nitro and tyres of each car in three stages.|Каждый матч, миссия и мини-игра приносят монеты. Посмотрите в конце короткую рекламу, и награда удвоится. За монеты в гараже покупают машины и прокачивают двигатель, турбо, нитро и шины каждой машины в три стадии.
Yer: {0}|Place: {0}|Место: {0}
Vaxt yoxdur: gəz, qəpik yığ, tramplindən uç.|No timer: explore, collect coins, fly off ramps.|Без таймера: катайтесь, собирайте монеты, летайте с трамплинов.
Alınmayan bəzəklər çıxarıldı|Items you did not buy were removed|Некупленные детали сняты
{0} alınsın?|Buy {0}?|Купить {0}?
Qiyməti {0} qəpik. Səndə {1} qəpik var.|Price: {0} coins. You have {1}.|Цена: {0}. У вас {1} монет.
{0} bəzək alınsın?|Buy {0} items?|Купить детали ({0})?
Səndə {0} qəpik var.|You have {0} coins.|У вас {0} монет.
Alındı! Bu bəzək həmişə səndə qalacaq.|Bought! It is yours forever.|Куплено! Деталь останется у вас навсегда.
Səndə var|Owned|Есть
{0}: səviyyə {1}, {2} maşın, {3} qəpik|{0}: level {1}, {2} cars, {3} coins|{0}: уровень {1}, машин {2}, монет {3}
Google-da saxlanmış profil var|There is a saved profile on Google|В Google есть сохранённый профиль
Onu bu cihaza yükləyək?|Load it onto this device?|Загрузить его на это устройство?
Bu cihazdakı profil Google-a yazılsın?|Save this device's profile to Google?|Сохранить профиль с этого устройства в Google?
Google-dakı köhnə profil silinəcək.|The old profile on Google will be replaced.|Старый профиль в Google будет заменён.
Google-da saxlandı|Saved to Google|Сохранено в Google
Profil tapılmadı. Kodu və ya faylı yoxla.|Profile not found. Check the code or file.|Профиль не найден. Проверьте код или файл.
Bu profil yüklənsin?|Load this profile?|Загрузить этот профиль?
Bu cihazda açıq olan profilin yerinə yazılacaq.|It will replace the profile open on this device.|Он заменит открытый на этом устройстве профиль.
Profil yüklənmədi|The profile could not be loaded|Не удалось загрузить профиль
Fayl yadda saxlandı|File saved|Файл сохранён
Profil göndərildi|Profile sent|Профиль отправлен
Bu kodu o biri cihazda yaz|Enter this code on the other device|Введите этот код на другом устройстве
İnternet yoxdur|No internet connection|Нет интернета
Fəsil {0}|Chapter {0}|Глава {0}
Xəritəni dəyiş|Change map|Сменить карту
İdeal start!|Perfect launch!|Идеальный старт!
Yaxşı start|Good launch|Хороший старт
Təkərlər boşa fırlandı|Wheelspin|Пробуксовка
Zəif start|Weak launch|Слабый старт
Xəritə qurulur…|Building the map…|Строим карту…
Maşın|Car|Машина
Bəzək|Style|Детали
Arxası asan sürüşür: drift üçün əladır.|Its tail slides easily: great for drifting.|Корма легко скользит: отлично для дрифта.
Burnu çəkir: sabit gedir, sürətdə gec dönür.|Pulled by the front: stable, but turns wide at speed.|Тянет передок: едет ровно, но на скорости поворачивает широко.
Startda ən güclü qopur və yaxşı tutur.|Strongest off the line, with plenty of grip.|Мощнее всех на старте и хорошо держит дорогу.
Hamısını al: {0}|Buy all: {0}|Купить всё: {0}
Dönmə|Turning|Поворот
Cihaza görə özü seçir|Picks the best for your device|Подбирается под устройство
Ən yüngül|Lightest|Самая лёгкая
Çox yüngül|Very light|Очень лёгкая
Sadə işıq|Simple lighting|Простой свет
Kölgə və parıltı|Shadows and glow|Тени и блики
Hər şey tam gücdə|Everything at maximum|Всё на максимум
Yaddaş|Backup|Сохранение
Çarx|Wheel|Руль
Əymək|Tilt|Наклон
Google ilə saxlama hələ qoşulmayıb. Fayl və kod indidən işləyir.|Google backup is not connected yet. The file and the code already work.|Сохранение в Google пока не подключено. Файл и код уже работают.
Google hesabına qoşul: tərəqqin orada saxlanacaq.|Connect your Google account to keep your progress there.|Подключите аккаунт Google: прогресс будет храниться там.
Google gözlənilir…|Waiting for Google…|Ждём Google…
Google-da saxlanılıb. Dəyişikliklər özü göndərilir.|Saved to Google. Changes are sent automatically.|Сохранено в Google. Изменения отправляются сами.
Google icazəsinin vaxtı bitib. Yenidən qoşul.|Google access has expired. Connect again.|Доступ к Google истёк. Подключитесь снова.
Google-a çatmaq olmadı. Bir az sonra yenə yoxla.|Could not reach Google. Try again a bit later.|Нет связи с Google. Попробуйте чуть позже.
MAŞINƏ|MAŞINƏ|MAŞINƏ
Yeni sürücü|New driver|Новичок
Küçələr|The streets|Улицы
Böyük yollar|Big roads|Большие дороги
Gecə liqası|Night league|Ночная лига
İlk sifariş|First order|Первый заказ
Məhəllə yarışı|Neighbourhood race|Гонка по району
Qutu yağışı|Box storm|Ливень ящиков
Sahil gəzintisi|Coastal cruise|Прогулка у моря
Dörd yüz metr|Quarter mile|Четыреста метров
Sarı maşın|Yellow cab|Жёлтое такси
Radarın gözü|Eye of the radar|Глаз радара
Səhra tozu|Desert dust|Пыль пустыни
İki dövrə|Two laps|Два круга
Sandıqların izi|Treasure trail|По следам сундуков
Uçan maşın|Flying car|Летающая машина
Sürəti saxla|Keep the speed|Держи скорость
Limanda gecə|Night at the port|Ночь в порту
Qaçaq|The runaway|Беглец
Yağışda taksi|Taxi in the rain|Такси под дождём
Konus rəqsi|Cone dance|Танец конусов
Dumanlı kənd|Foggy village|Туманная деревня
Uçuş zolağı|The runway|Взлётная полоса
Neon dövrəsi|Neon lap|Неоновый круг
Təcili bağlama|Express parcel|Срочная посылка
Vaxt daralır|Running out of time|Время на исходе
İkiqat salto|Double flip|Двойное сальто
Şəhərin padşahı|King of the city|Король города
Qızıl yağış|Golden downpour|Золотой ливень
Sahil finalı|Coastal final|Финал на побережье
Zirvənin yolu|Road to the summit|Дорога к вершине
Tufanda qaçış|Escape in the storm|Побег в бурю
Tam sürət|Full speed|Полный ход
Əks istiqamət!|Wrong way!|Не туда!
Küçə yarışı|Street race|Уличная гонка
Beş rəqiblə dövrə yarışı. Birinci gəl|A circuit race against five rivals. Finish first|Кольцевая гонка с пятью соперниками. Придите первым
Vaxta qarşı|Time trial|На время
Bir dövrə, bütün qapılardan keç|One lap, pass every gate|Один круг, пройдите все ворота
400 metr düz yol. Hər şey startdan asılıdır|400 metres straight. It all depends on the launch|400 метров по прямой. Всё решает старт
Yoldan çıxma: kənarda vaxt daha tez gedir|Stay on the road: time runs faster off it|Не съезжайте с дороги: на обочине время идёт быстрее
Yoldan çıxdın!|Off the road!|Вы съехали с дороги!
Sonuncu çıxır|Last one out|Последний вылетает
Hər 16 saniyədə axırıncı gedən yarışdan kənarlaşır|Every 16 seconds the last car is knocked out|Каждые 16 секунд последний выбывает
Biri çıxdı!|One is out!|Один выбыл!
Çatdırılma|Delivery|Доставка
Bağlamanı götür, ünvana çatdır. Hər çatdırılma vaxt əlavə edir|Pick up the parcel and deliver it. Every delivery adds time|Заберите посылку и доставьте. Каждая доставка добавляет время
bağlama|parcels|посылок
Bağlama|Parcels|Посылки
Çatdırıldı!|Delivered!|Доставлено!
Götürüldü|Picked up|Забрали
Sərnişini götür, ünvanda tam dayan. Tez çatdırsan, çox qazanırsan|Pick up the passenger and stop at the address. Faster rides pay more|Заберите пассажира и остановитесь по адресу. Чем быстрее, тем больше заработок
Dağıntı|Smash|Разгром
Qutuları dağıt. Dalbadal vuranda xal çoxalır|Smash the boxes. Hits in a row give more points|Крушите ящики. Удары подряд дают больше очков
Qaçağı tut|Catch the runaway|Поймай беглеца
Sən polissən. Qaçan maşına altı dəfə çırpıl|You are the police. Ram the fleeing car six times|Вы полиция. Протараньте беглеца шесть раз
Zərbə!|Hit!|Удар!
Sürət radarı|Speed traps|Радары
Səkkiz radardan mümkün qədər sürətlə keç|Pass eight speed cameras as fast as you can|Проедьте восемь радаров как можно быстрее
Radardan yan keçdin|You missed the camera|Мимо радара
Tramplin şousu|Ramp show|Шоу трамплинов
Tramplinlərdən uç, havada salto et|Fly off the ramps and flip in the air|Прыгайте с трамплинов и делайте сальто
Xəzinə ovu|Treasure hunt|Охота за сокровищем
Gizli sandığı tap: ekranda yalnız məsafə görünür|Find the hidden chest: you only see the distance|Найдите спрятанный сундук: видно только расстояние
sandıq|chests|сундуков
Məsafə|Distance|Расстояние
Tapdın!|Found it!|Нашли!
Qızıl yol|Golden road|Золотая дорога
Yola düzülən qəpikləri buraxma|Do not miss the coins lined up on the road|Не пропускайте монеты, выложенные на дороге
Sürət düşsə, bomba partlayır. Getdikcə daha sürətli getmək lazımdır|If you slow down, the bomb goes off. The limit keeps rising|Сбросите скорость, и бомба взорвётся. Порог всё время растёт
Sürətlən!|Speed up!|Быстрее!
Gecə Şəhəri|Night City|Ночной город
Göydələnlər, küçələr və neon lövhələr|Skyscrapers, streets and neon signs|Небоскрёбы, улицы и неоновые вывески
Səhra Kanyonu|Desert Canyon|Каньон в пустыне
Qırmızı qayalar, kaktuslar və tramplinlər|Red rocks, cacti and ramps|Красные скалы, кактусы и трамплины
Konteyner Limanı|Container Port|Контейнерный порт
Dar keçidlər, konteynerlər və kranlar|Narrow lanes, containers and cranes|Узкие проезды, контейнеры и краны
Uzun uçuş zolağı: sürət və drag üçün|A long runway for speed and drag|Длинная полоса для скорости и драга
Qar Aşırımı|Snow Pass|Снежный перевал
Şam meşəsi, sürüşkən yol və qarlı zirvələr|Pine forest, slippery road and snowy peaks|Сосновый лес, скользкая дорога и снежные вершины
Palmalar, villalar və dənizdə batan günəş|Palms, villas and a sunset over the sea|Пальмы, виллы и закат над морем
Böyük Avtodrom|Grand Circuit|Большой автодром
Əsl yarış trası: haşiyələr, təkər divarları, tribunalar|A real race track with kerbs, tyre walls and stands|Настоящая трасса: поребрики, шины, трибуны
Payız Kəndi|Autumn Village|Осенняя деревня
Qızılı meşə, taxta evlər və ot tayaları|Golden forest, wooden houses and haystacks|Золотой лес, деревянные дома и стога сена
Duz Gölü|Salt Lake|Солёное озеро
Ucsuz-bucaqsız ağ düzənlik: drift və döyüş üçün|An endless white plain for drifting and battles|Бескрайняя белая равнина для дрифта и сражений
Yalnız sənə: 20% endirim. Qarajda səni gözləyir.|Just for you: 20% off. It is waiting in the garage.|Только для вас: скидка 20%. Ждёт в гараже.
Bütün maşınlar səndədir! {0} tuning hissəsi ilə maşınını daha da gücləndir.|You own every car! Make yours stronger with {0} tuning parts.|У вас есть все машины! Усильте свою: доступно деталей тюнинга: {0}.
Yaqut|Ruby|Рубин
Safir|Sapphire|Сапфир
Şokolad|Chocolate|Шоколад
Kapuçino|Cappuccino|Капучино
Limon|Lemon|Лимон
Şaftalı|Peach|Персик
Okean|Ocean|Океан
Orman|Forest|Лес
Şərab|Wine|Винный
Elektrik mavisi|Electric blue|Электрик
Neon çəhrayı|Neon pink|Неоновый розовый
Neon narıncı|Neon orange|Неоновый оранжевый
Poladı|Steel|Стальной
Kül|Ash|Пепельный
Qum|Sand|Песочный
Gavalı|Plum|Сливовый
Tünd zeytun|Dark olive|Тёмно-оливковый
Aqua|Aqua|Аква
Sirab|Mirage|Мираж
Kərpic|Brick|Кирпичный
Fil sümüyü|Ivory|Слоновая кость
Gecə bənövşəsi|Midnight violet|Ночная фиалка
Mis|Copper|Медь
Xameleon|Chameleon|Хамелеон
Saten|Satin|Сатин
Qızıl varaq|Gold leaf|Сусальное золото
Ulduz tozu|Stardust|Звёздная пыль
Üç cızıq|Three slashes|Три царапины
Xalça naxışı|Carpet pattern|Ковровый узор
Dalğalar|Waves|Волны
Piksel|Pixels|Пиксели
Yarış dairəsi|Race roundel|Гоночный круг
Çat|Cracks|Трещины
Neon konturlar|Neon outlines|Неоновые контуры
Buta|Paisley|Бута
Günəş şüaları|Sunrays|Лучи солнца
Rəng sıçrantısı|Paint splash|Брызги краски
Yeddilik|Seven-spoke|Семь спиц
Qoşa altılıq|Double six|Двойная шестёрка
Burulğan|Vortex|Вихрь
Tam disk|Full disc|Сплошной диск
Tor plus|Mesh plus|Сетка плюс
Pərvanə|Propeller|Пропеллер
On beşlik|Fifteen-spoke|Пятнадцать спиц
Ox|Arrow|Стрела
Nar alovu|Pomegranate flame|Гранатовое пламя
Elektrik|Electric|Электро
Limon alovu|Lemon flame|Лимонное пламя
Orkide|Orchid|Орхидея
Zümrüd alovu|Emerald flame|Изумрудное пламя
Mis alovu|Copper flame|Медное пламя
Kosmik|Cosmic|Космос
Tornado|Tornado|Торнадо
Ürəklər|Hearts|Сердца
Neon halqalar|Neon rings|Неоновые кольца
Meteor|Meteor|Метеор
Zurna|Zurna|Зурна
Xoruz|Rooster|Петух
Arkada|Arcade|Аркада
Zəng|Bell|Колокол
Qoşa bas|Double bass|Двойной бас
Marş|March|Марш
Nəhəng GT|Giant GT|Гигант GT
Üç qat|Triple deck|Три яруса
Köpək balığı|Shark fin|Акулий плавник
Qanadlar|Wings|Крылья
Tac|Crown|Корона
Bayraq|Flag|Флаг
Buynuzlar|Horns|Рога
Taksi lövhəsi|Taxi sign|Шашка такси
Mayak|Beacon|Маячок
Raket mühərriki|Rocket engine|Ракетный двигатель
Pişik qulaqları|Cat ears|Кошачьи ушки
Silindr papaq|Top hat|Цилиндр
Şarlar|Balloons|Шарики
Antena|Antenna|Антенна
Qılınc|Sword|Меч
Adi|Normal|Обычный
arxa ötürücü|rear-wheel drive|задний привод
ön ötürücü|front-wheel drive|передний привод
dörd çəkər|all-wheel drive|полный привод
Əyləclər|Brakes|Тормоза
Dayanma yolu|Stopping distance|Тормозной путь
Sürətlər qutusu|Gearbox|Коробка передач
Ötürücünün cəldliyi|Shift speed|Скорость переключения
Asqı|Suspension|Подвеска
Dönmə cəldliyi|Turn-in|Отклик руля
Yüngül kuzov|Light body|Лёгкий кузов
Çəki azalır|Less weight|Меньше веса
Nitro təzyiqi|Nitro pressure|Давление нитро
Nitronun gücü|Nitro power|Сила нитро
Aerodinamika|Aerodynamics|Аэродинамика
Sürətdə tutuş|Grip at speed|Сцепление на скорости
Nitro doldurucu|Nitro charger|Зарядка нитро
Balon tez dolur|Refills faster|Баллон быстрее полный
Egzoz|Exhaust|Выхлоп
Dartı və səs|Pull and sound|Тяга и звук
Drag|Drag|Драг
Taksi|Taxi|Такси
Dayanma!|Don't stop!|Не останавливайся!
Qar yolu|Snow road|Снежная дорога
Meteorlar|Meteors|Метеоры
Sonuncu olma|Don't be last|Не будь последним
Buzda ov|Hunt on ice|Охота на льду
Son qalan|Last one standing|Последний выживший
Radar rekordu|Radar record|Рекорд радара
Ustalar|Masters|Мастера
Aeroport|Airport|Аэропорт
Sahil Yolu|Coast Road|Прибрежная дорога
Karyeraçı|Career driver|Карьерист
20 missiya keç|Complete 20 missions|Пройдите 20 миссий
Zövqlü|Good taste|Со вкусом
10 bəzək al|Buy 10 items|Купите 10 деталей
Dizayner|Designer|Дизайнер
50 bəzək al|Buy 50 items|Купите 50 деталей
Dəqiq start|Precise launch|Точный старт
10 dəfə ideal start et|Do 10 perfect launches|Сделайте 10 идеальных стартов
Yol adamı|Road traveller|Путешественник
Bütün açıq xəritələrdə sür|Drive on every open map|Проедьте по всем открытым картам
Ekranda 1 görünəndə qaza bas|Hit the gas when you see 1|Жмите газ, когда появится 1
Google hesabı ilə davam et|Continue with Google|Продолжить с Google
Profili geri yüklə|Restore profile|Восстановить
60 mərhələ, ən çox qəpik burada|60 stages, the best pay is here|60 этапов, больше всего монет здесь
Stadionda və ya açıq xəritədə gəz|Cruise a stadium or an open map|По стадиону или открытой карте
30 oyun, 9 xəritə: şəhər, səhra, qar|30 games, 9 maps: city, desert, snow|30 игр, 9 карт: город, пустыня, снег
Üç matç, sonda 600 qəpik|Three matches, 600 coins at the end|Три матча, в конце 600 монет
Yadda saxla|Back up|Сохранить
Google hesabı|Google account|Аккаунт Google
Google ilə saxla|Save with Google|Сохранить в Google
Başqa cihaza keçir|Move to another device|Перенос на другое устройство
Köhnə cihazda kod al, yeni cihazda həmin kodu yaz.|Get a code on the old device and enter it on the new one.|Получите код на старом устройстве и введите его на новом.
Kod al|Get a code|Получить код
Yüklə|Load|Загрузить
Ehtiyat faylı|Backup file|Файл копии
Fayla yaz|Save file|Сохранить файл
Fayldan aç|Open file|Открыть файл
Hər matç, missiya və mini oyun qəpik verir. Sonda maşın təklifinə baxsan, qazandığın ikiqat olur və həmin maşına endirim alırsan. Qəpiklə qarajdan maşın, rəng və bəzək alırsan, hər maşının 12 hissəsini üç mərhələ gücləndirirsən.|Every match, mission and mini game pays coins. View a car offer at the end to double them and get a discount on that car. Spend coins in the garage on cars, colours and style items, and upgrade 12 parts of each car in three stages.|Каждый матч, миссия и мини-игра приносят монеты. Посмотрите в конце предложение машины: награда удвоится, а на эту машину будет скидка. В гараже за монеты покупаются машины, цвета и детали, а 12 узлов каждой машины улучшаются в три этапа.
Start nəzarəti|Launch control|Контроль старта
3-2-1 sayılanda qazı elə vaxtda bas ki, göstərici start anında yaşıl hissədə olsun. Onda maşın yerindən ox kimi çıxır. Çox tez bassan, təkərlər boşa fırlanır.|During 3-2-1, press the gas so that the bar is in the green part at the start. The car then shoots off the line. Press too early and the wheels spin.|Во время 3-2-1 нажмите газ так, чтобы в момент старта шкала была в зелёной зоне. Тогда машина рванёт с места. Нажмёте слишком рано, и колёса забуксуют.
Nitro sürdükcə özü dolur, drift onu daha tez doldurur. Topa tullanıb ikinci dəfə tullanmaqla vursan, zərbə ən güclü olur. Çox sürətlə rəqibə çırpılsan, o partlayır.|Nitro refills as you drive, and faster while drifting. Jump and then jump again into the ball for the hardest hit. Ram a rival at very high speed and they explode.|Нитро пополняется на ходу, а в дрифте быстрее. Прыгните и прыгните ещё раз в мяч: это самый сильный удар. Врежетесь в соперника на большой скорости, и он взорвётся.
Təklifə bax: 2×|See an offer: 2×|Предложение: 2×
Sənin üçün təklif|An offer for you|Предложение для вас
Kamera|Camera|Камера
ilk {1} yerdə gəl|finish in the top {1}|финишируйте не ниже {1}-го места
birinci gəl|finish first|придите первым
Kamera yeri|Camera position|Положение камеры
Qapı buraxıldı: +2 san|Gate missed: +2 s|Ворота пропущены: +2 с
Profil kodu|Profile code|Код профиля
manat|coins|монет
Yol|Road|Путь
Qazanc|Earnings|Заработок
Radar|Speed trap|Радар
Bomba|Bomb|Бомба
Sərnişin mindi|Passenger on board|Пассажир сел
Launch|Launch|Старт
Dam bəzəyi|Roof ornament|Украшение на крышу
Təkər tüstüsü|Tyre smoke|Дым из-под колёс
Balans|Balance|Баланс
KÜR NİTRO|KURA NITRO|КУРА НИТРО
XƏZƏR TURBO|CASPIAN TURBO|КАСПИЙ ТУРБО
QAFQAZ MOTORS|CAUCASUS MOTORS|КАВКАЗ МОТОРС
ODLAR NİTRO|FLAME NITRO|ПЛАМЯ НИТРО
ŞƏKİ ÇAY EVİ|SHEKI TEA HOUSE|ЧАЙХАНА ШЕКИ
NİTRO|NITRO|НИТРО
TURBO|TURBO|ТУРБО
OTEL|HOTEL|ОТЕЛЬ
KİNO|CINEMA|КИНО
ÇAY|TEA|ЧАЙ
KLUB|CLUB|КЛУБ
Oyun hazırlanır…|Getting ready…|Подготовка игры…
Oyun açılmadı. Yenidən yoxla.|The game did not start. Try again.|Игра не запустилась. Попробуйте ещё раз.
Yay təkəri|Summer tyres|Летние шины
Quru asfalt üçün. Qarda və buzda sürüşür|For dry asphalt. They slide on snow and ice|Для сухого асфальта. На снегу и льду скользят
Qış təkəri|Winter tyres|Зимние шины
Qarda möhkəm tutur, quru yolda bir az yumşaqdır|Strong grip on snow, a little soft on a dry road|Крепко держат на снегу, на сухой дороге мягковаты
Ralli təkəri|Rally tyres|Раллийные шины
Torpaq, qum və ot üçün iri naxış|Chunky tread for dirt, sand and grass|Крупный протектор для грунта, песка и травы
Slik|Slicks|Слики
Quru asfaltda ən güclü tutuş. Yağışda çox sürüşkəndir|The best grip on dry asphalt. Very slippery in the rain|Лучшее сцепление на сухом асфальте. В дождь очень скользят
Yağış təkəri|Rain tyres|Дождевые шины
Dərin kanallar suyu qovur|Deep grooves push the water away|Глубокие канавки отводят воду
Sünbüllü təkər|Studded tyres|Шипованные шины
Buz üçün metal sünbüllər|Metal studs for ice|Металлические шипы для льда
Küləkli gün|Windy day|Ветреный день
Əyləc və geri|Brake and reverse|Тормоз и задний ход
Ötürücünü qaldır|Shift up|Передача выше
Ötürücünü endir|Shift down|Передача ниже
Avtomat / mexanika|Automatic / manual|Автомат / механика
Yerinə qaytar|Reset the car|Вернуть машину
Sol klik|Left click|Левая кнопка
Orta klik|Middle click|Средняя кнопка
Sağ klik|Right click|Правая кнопка
Arxaya bax|Look back|Смотреть назад
Hazır mesaj|Quick message|Быстрое сообщение
Təkrarı keç|Skip the replay|Пропустить повтор
Tam ekran|Full screen|Полный экран
bar|bar|бар
PSI|PSI|PSI
Pozuntu!|Foul!|Нарушение!
Penalti!|Penalty!|Пенальти!
Penalti: {0}|Penalty: {0}|Пенальти: {0}
Toxundun!|You touched it!|Задели!
Girdi!|It's in!|Попал!
Qayda pozuntusu: {0}|Foul: {0}|Нарушение: {0}
Keçmək üçün ekrana toxun|Tap the screen to skip|Коснитесь экрана, чтобы пропустить
Keçmək üçün {0} bas|Press {0} to skip|Нажмите {0}, чтобы пропустить
Cərimə zərbəsi|Free kick|Штрафной удар
Cərimə zərbəsi: {0}|Free kick: {0}|Штрафной удар: {0}
Qırmızı kart: 14 saniyə meydandan kənardasan|Red card: you are off the pitch for 14 seconds|Красная карточка: вы вне поля 14 секунд
Turnir bitdi! {0} medal xalı, bonus {1} qəpik|Tournament over! {0} medal points, bonus {1} coins|Турнир окончен! Очки за медали: {0}, бонус: {1} монет
Turnir: {0}/4 mərhələ keçildi|Tournament: stage {0}/4 cleared|Турнир: пройден этап {0}/4
Turnirdən çıxdın: medal lazımdır|You are out of the tournament: a medal is needed|Вы выбыли из турнира: нужна медаль
Günün sınağı tamamlandı: +{0} qəpik|Daily challenge complete: +{0} coins|Испытание дня пройдено: +{0} монет
Yeni turnir|New tournament|Новый турнир
Mərhələ 1|Stage 1|Этап 1
Mərhələ 2|Stage 2|Этап 2
Mərhələ 3|Stage 3|Этап 3
Final yarışı|Final race|Финальная гонка
Bu gün tamamlandı ✓|Completed today ✓|Сегодня пройдено ✓
Gümüş medal: +{0}|Silver medal: +{0}|Серебряная медаль: +{0}
{0} mərhələ, ən çox qəpik burada|{0} stages, the most coins are here|Этапов: {0}, больше всего монет здесь
{0} oyun, {1} xəritə: şəhər, səhra, qar|{0} games, {1} maps: city, desert, snow|Игр: {0}, карт: {1}: город, пустыня, снег
VAR yoxlayır|VAR is checking|Проверка VAR
Qırmızı kart!|Red card!|Красная карточка!
Sarı kart!|Yellow card!|Жёлтая карточка!
Qırmızı kart|Red card|Красная карточка
Sarı kart|Yellow card|Жёлтая карточка
Ön bufer qopdu|The front bumper came off|Отлетел передний бампер
Arxa bufer və spoyler zədələndi|The rear bumper and spoiler are damaged|Повреждены задний бампер и спойлер
Yan şüşə sındı|A side window broke|Разбилось боковое стекло
Sürət yüksəkdir, ötürücü keçmədi|Too fast for that gear|Слишком большая скорость для этой передачи
Mühərrik zədələndi: güc azaldı. {0}|Engine damaged: less power. {0}|Двигатель повреждён: мощность упала. {0}
Qapına qayıt düyməsi təmir edir|The return button repairs the car|Кнопка возврата чинит машину
Yerinə qaytar düyməsi təmir edir|The reset key repairs the car|Клавиша возврата чинит машину
Şimal|North|Север
Hakim|Referee|Судья
Bağlı|Off|Выкл.
Dairəvi|Round|Круглая
İri|Large|Крупная
Avtomat|Automatic|Автомат
Mexanika|Manual|Механика
Turbo təzyiqi|Turbo pressure|Давление турбины
Hərəkət|Action|Действие
Düymə|Key|Клавиша
İkinci|Second|Вторая
Gamepad|Gamepad|Геймпад
Gamepad düyməsi…|Gamepad button…|Кнопка геймпада…
Düyməni bas…|Press a key…|Нажмите клавишу…
Bu düymə olmur, başqasını bas|This key cannot be used, press another one|Эта клавиша не подходит, нажмите другую
Bu xana gamepad üçündür|This cell is for the gamepad|Эта ячейка для геймпада
Bu xana klaviatura və siçan üçündür|This cell is for the keyboard and mouse|Эта ячейка для клавиатуры и мыши
{0} əvvəl "{1}" üçün idi|{0} was used for "{1}" before|{0}: раньше это было «{1}»
Düymələr ilkin vəziyyətə qayıtdı|Keys are back to default|Клавиши сброшены к исходным
Hazır mesajı göndər|Send a quick message|Отправить быстрое сообщение
{0} {1} {2} {3} ilə sür, {4} ilə nitro yandır.|Drive with {0} {1} {2} {3}, fire the nitro with {4}.|Управляйте клавишами {0} {1} {2} {3}, нитро включает {4}.
{0} düyməsinə iki dəfə bas: salto ilə topa vur.|Press {0} twice: hit the ball with a flip.|Нажмите {0} дважды: удар по мячу с сальто.
{0} düyməsi kameranı topa bağlayır.|{0} locks the camera on the ball.|{0} привязывает камеру к мячу.
Quru yol|Dry road|Сухая дорога
Yaş yol|Wet road|Мокрая дорога
Torpaq və ot|Dirt and grass|Грунт и трава
Qar|Snow|Снег
Təkər seç|Choose the tyres|Выберите шины
Yol: {0}. Uyğun təkər daha yaxşı tutur.|Surface: {0}. The right tyres grip better.|Покрытие: {0}. Подходящие шины держат лучше.
Taxılıb|Fitted|Установлены
Rəqibləri dairədən itələ. Dairə getdikcə kiçilir, kənarda bir saniyədən çox qalma|Push the rivals out of the ring. It keeps shrinking, do not stay outside for more than a second|Вытолкните соперников из круга. Он сужается, не оставайтесь снаружи дольше секунды
Dairəyə qayıt!|Back into the ring!|Вернитесь в круг!
Yeni yollar|New roads|Новые дороги
Qış mövsümü|Winter season|Зимний сезон
Böyük dövriyyə|The big circuit|Большой тур
Nitro ustası|Nitro master|Мастер нитро
Meşə cığırı|Forest trail|Лесная тропа
Çəllək fırtınası|Barrel storm|Буря бочек
Köhnə küçələr|Old streets|Старые улицы
İlk donut|First donut|Первый пятак
Kövrək bağlama|Fragile parcel|Хрупкая посылка
Qumda izlər|Tracks in the sand|Следы на песке
Küləkli matç|Windy match|Ветреный матч
Köhnə Zavod|Old Factory|Старый завод
Zavod taksisi|Factory taxi|Заводское такси
Qıl payı|Near miss|На волосок
Qum təpələri|Sand dunes|Песчаные дюны
Buz üstündə ilk addım|First steps on ice|Первые шаги по льду
Donmuş dövrə|Frozen lap|Замёрзший круг
Qarda het-trik|Hat-trick in the snow|Хет-трик на снегу
Çovğunda ralli|Blizzard rally|Ралли в метель
Qarlı xəzinə|Snowy treasure|Снежное сокровище
Buzda təqib|Chase on ice|Погоня на льду
Buz pisti|Ice track|Ледовая трасса
Şaxtada çatdırılma|Frosty delivery|Доставка в мороз
Qar altında qızıl|Gold under the snow|Золото под снегом
Qış finalı|Winter final|Зимний финал
Mühafizəçi|Bodyguard|Телохранитель
Meşədə uçuş|Flight in the forest|Полёт в лесу
Drift yolu|Drift road|Дрифт-дорога
Dairənin kralı|King of the ring|Король круга
Nəhəng qolf|Giant golf|Гигантский гольф
Yağışlı məhəllə|Rainy quarter|Дождливый квартал
Zavodda dağıntı|Havoc at the factory|Погром на заводе
Küləkdə vaxt|Time in the wind|Время на ветру
Üçə üç davası|Three-a-side battle|Битва три на три
Qumluqda yarış|Desert race|Гонка в песках
Donut kralı|Donut king|Король пятаков
Trafik rəqsi|Traffic dance|Танец в потоке
Buzda sonuncu|Last one on ice|Последний на льду
Zərgər dəqiqliyi|Jeweller's precision|Ювелирная точность
Yanacaq marafonu|Fuel marathon|Топливный марафон
Sipər|Shield|Щит
Drift simfoniyası|Drift symphony|Симфония дрифта
Beşə beş zirvəsi|Five-a-side summit|Вершина пять на пять
Səs sürəti|Speed of sound|Скорость звука
Fırtınanın sonu|End of the storm|Конец шторма
Meşə Rallisi|Forest Rally|Лесное ралли
Sıx meşədə torpaq yol, tramplinlər və şiddətli külək|A dirt road through thick forest, jumps and strong wind|Грунтовая дорога в густом лесу, трамплины и сильный ветер
Donmuş Göl|Frozen Lake|Замёрзшее озеро
Buzun üstündə sürüş: qış və ya sünbüllü təkər tax|Driving on ice: fit winter or studded tyres|Езда по льду: поставьте зимние или шипованные шины
Köhnə Məhəllə|Old Quarter|Старый квартал
Daş evlər, dar küçələr və kirəmit damlar|Stone houses, narrow streets and tiled roofs|Каменные дома, узкие улицы и черепичные крыши
Borular, çənlər, boş çəlləklər və geniş sexlər|Pipes, tanks, empty barrels and wide halls|Трубы, цистерны, пустые бочки и просторные цеха
Böyük Qumluq|Great Dunes|Большие дюны
Ucsuz qum, uzun tullanmalar: ralli təkəri ilə rahatdır|Endless sand and long jumps: rally tyres feel best|Бескрайний песок и длинные прыжки: удобнее на раллийных шинах
Donut ustası|Donut master|Мастер пятаков
Əl əyləci və qazla nişanın yanında iki tam dövrə fırlan, sonra növbətiyə keç|Use the handbrake and throttle to spin two full turns at the marker, then go to the next one|Ручником и газом сделайте два полных оборота у метки, затем езжайте к следующей
dövrə|turns|оборотов
Dövrə|Turns|Цикл
Əşya tufanı|Flying objects|Ураган вещей
Çəllək, qutu və ot tayalarını havaya uçur. Dalbadal vursan, xal artır|Send barrels, boxes and hay bales flying. Hits in a row score more|Отправляйте в полёт бочки, коробки и тюки сена. За удары подряд очков больше
Kövrək yük|Fragile cargo|Хрупкий груз
Beş ünvana şüşə qab apar. Zərbə, sürüşmə və tullanma onu sındırır|Take glassware to five addresses. Bumps, drifting and jumps break it|Отвезите стекло по пяти адресам. Удары, заносы и прыжки его разбивают
Yük|Cargo|Груз
Trafikdəki maşınların lap yanından sürətlə keç, amma toxunma|Pass traffic as closely as you can at speed, but do not touch|Проноситесь вплотную к машинам в потоке, но не касайтесь их
Lap yaxından!|Near miss!|Впритирку!
Topu altı dairəyə sal. Hər zərbə bir saniyə əlavə edir|Put the ball into six rings. Every hit adds one second|Закатите мяч в шесть кругов. Каждый удар добавляет секунду
Dairə|Ring|Круг
İşıqlı dairənin içində qal. Rəqib yoxdursa, xal iki dəfə tez yığılır|Stay inside the glowing ring. With no rivals in it, points come twice as fast|Оставайтесь в светящемся круге. Если соперников нет, очки идут вдвое быстрее
Dairə yerini dəyişdi|The ring has moved|Круг переместился
Sürət rekordu|Speed record|Рекорд скорости
45 saniyədə ən yüksək sürəti yığ|Reach the highest speed in 45 seconds|Наберите максимальную скорость за 45 секунд
Rekord|Record|Рекорд
Yol boyu yana sürüş. Yoldan çıxsan və ya divara dəysən, yığılan xal itir|Drift along the road. Leave it or touch a wall and the points you were building are lost|Дрифтуйте вдоль дороги. Вылет с дороги или касание стены сжигает набранные очки
Yığılan xal itdi|Points lost|Набранные очки сгорели
Mühafizə|Escort|Охрана
Ağ maşını qoru: ona çırpılmaq istəyən iki rəqibi vur və yoldan çıxar|Protect the white car: ram the two rivals who want to hit it|Защитите белую машину: тараньте двух соперников, которые хотят в неё врезаться
Son damla|Last drop|Последняя капля
Benzin azdır: yoldakı kanistrləri yığıb mümkün qədər uzağa get|Fuel is low: collect the cans on the road and go as far as you can|Топлива мало: собирайте канистры на дороге и проезжайте как можно дальше
m|m|м
Günün sınağı|Daily challenge|Испытание дня
Turnir|Tournament|Турнир
Dörd fərqli yarış, sonda 800 qəpik və bonus|Four different events, 800 coins and a bonus at the end|Четыре разных заезда, в конце 800 монет и бонус
Şanslı oyun|Lucky game|Счастливая игра
Təsadüfi oyun, qəpik 1,5 dəfə çox|A random game with 1.5 times the coins|Случайная игра, монет в 1,5 раза больше
Drift gecəsi|Drift night|Ночь дрифта
Neon işıqları altında yana sürüş|Drifting under neon lights|Дрифт под неоновыми огнями
Qış sınağı|Winter challenge|Зимнее испытание
Qar və buz, düzgün təkər seç|Snow and ice, pick the right tyres|Снег и лёд, выберите правильные шины
45 saniyədə maksimum sürət|Top speed in 45 seconds|Максимальная скорость за 45 секунд
Təkər|Tyres|Шины
Düymələr|Keys|Клавиши
Xanaya bas, sonra istədiyin düyməni bas. Delete xananı boşaldır, Esc ləğv edir.|Click a cell, then press the key you want. Delete clears the cell, Esc cancels.|Нажмите на ячейку, затем нужную клавишу. Delete очищает ячейку, Esc отменяет.
İlkin düymələr|Default keys|Исходные клавиши
Bütün düymələri Ayarlar, İdarə bölməsində istədiyin kimi dəyişə bilərsən. Tullan düyməsinə iki dəfə bassan, maşın salto edir.|You can change every key in Settings, Controls. Press jump twice and the car does a flip.|Все клавиши можно изменить в настройках, раздел «Управление». Двойное нажатие прыжка делает сальто.
Buksavat və təkərlər|Wheelspin and tyres|Пробуксовка и шины
Yerində qazla əyləci (və ya əl əyləcini) birlikdə bas: təkərlər boşa fırlanır, tüstü çıxır və qızır. Əyləci buraxanda qazdasansa, maşın təkər fırladaraq qopur. Hər təkərin öz istiliyi və təzyiqi var: 60–115° ən yaxşıdır, 130°-də xəbərdarlıq gəlir, 140°-də yalnız qızan təkər partlayır. Dayanıb 3 saniyə gözləyəndə ehtiyat təkər taxılır. Qar və buz üçün qış və ya sünbüllü təkər tax.|Standing still, press the gas and the brake (or the handbrake) together: the wheels spin, smoke and heat up. Release the brake with the gas held and the car launches with wheelspin. Each tyre has its own temperature and pressure: 60–115° is best, you get a warning at 130°, and at 140° only the overheated tyre bursts. Stop and wait 3 seconds to get a spare. For snow and ice, fit winter or studded tyres.|Стоя на месте, нажмите газ и тормоз (или ручник) вместе: колёса буксуют, дымят и греются. Отпустите тормоз, держа газ, и машина сорвётся с пробуксовкой. У каждого колеса своя температура и давление: лучше всего 60–115°, при 130° приходит предупреждение, при 140° лопается только перегретое колесо. Остановитесь и подождите 3 секунды, чтобы поставить запасное. Для снега и льда ставьте зимние или шипованные шины.
Zədə|Damage|Повреждения
Güclü zərbə maşını əzir: bufer, spoyler və şüşə qopa bilər. Can 40%-dən aşağı düşəndə mühərrik zəifləyir. Yerinə qayıtmaq maşını qismən təmir edir.|A hard hit dents the car: the bumper, spoiler and glass can come off. Below 40% health the engine gets weaker. Resetting the car repairs part of it.|Сильный удар мнёт машину: могут отлететь бампер, спойлер и стёкла. Когда здоровья меньше 40%, двигатель слабеет. Возврат на место частично чинит машину.
Topdan uzaqda rəqibə sərt çırpılmaq pozuntudur. Sarı kart xəbərdarlıqdır, ikinci dəfə və ya çox güclü zərbə qırmızı kartdır: 14 saniyə meydandan kənarda qalırsan. Cərimə meydançasında pozuntu penaltidir.|Ramming a rival away from the ball is a foul. A yellow card is a warning, a second one or a very hard hit is a red card: you are off the pitch for 14 seconds. A foul in the box is a penalty.|Жёсткий таран соперника вдали от мяча — нарушение. Жёлтая карточка — предупреждение, вторая или очень сильный удар — красная: 14 секунд вне поля. Нарушение в штрафной — пенальти.
Olduğu kimi sür|Drive as it is|Ехать как есть
Yenidən başla|Restart|Начать заново
Təzyiq vahidi|Pressure unit|Единица давления
Təkərlərin istiliyi və təzyiqi|Tyre temperature and pressure|Температура и давление шин
Ön sol|Front left|Переднее левое
Ön sağ|Front right|Переднее правое
Arxa sol|Rear left|Заднее левое
Arxa sağ|Rear right|Заднее правое
{0} təkər {1}° qızıb: partlaya bilər!|{0} tyre is at {1}°: it may burst!|{0} колесо нагрелось до {1}°: может лопнуть!
{0} təkər partladı! Dayan və 3 saniyə gözlə: ehtiyat təkər taxılacaq|{0} tyre burst! Stop and wait 3 seconds: a spare will be fitted|{0} колесо лопнуло! Остановитесь и подождите 3 секунды: поставят запасное
{0} təkər hava buraxır|{0} tyre is losing air|{0} колесо спускает
Ehtiyat təkərlər taxıldı|Spare tyres fitted|Запасные колёса установлены
{0} təkər qopdu! Dayan və 5 saniyə gözlə: yenisi taxılacaq|{0} wheel came off! Stop and wait 5 seconds for a new one|Отлетело колесо: {0}! Остановись и подожди 5 секунд, поставят новое
Robot qutu|Automated manual|Робот
Yeni səviyyə: +{0} brilyant|New level: +{0} diamonds|Новый уровень: +{0} алмазов
Bu dəfəlik bitdi. {0} dəqiqədən sonra yenə 10 təklif olacaq|That is all for now. 10 more offers in {0} min|Пока всё. Через {0} мин. будет ещё 10 предложений
Təklifə axıra qədər baxana {0} qəpik verilir|Watch the offer to the end to get {0} coins|Досмотри предложение до конца и получи {0} монет
5 dəqiqədən sonra yenə 10 təklif olacaq|10 more offers in 5 minutes|Через 5 минут будет ещё 10 предложений
Qalan təklif: {0}|Offers left: {0}|Осталось предложений: {0}
Qəpik qazan|Earn coins|Заработать монеты
Brilyant çatmır: daha {0} lazımdır. Missiya, səviyyə və tapşırıqlardan qazan.|Not enough diamonds: {0} more needed. Earn them from missions, levels and daily tasks.|Не хватает алмазов: нужно ещё {0}. Их дают за миссии, уровни и задания.
Qiyməti {0} brilyant. Səndə {1} brilyant var.|Price: {0} diamonds. You have {1}.|Цена: {0} алмазов. У тебя {1}.
Səndə {0} qəpik və {1} brilyant var.|You have {0} coins and {1} diamonds.|У тебя {0} монет и {1} алмазов.
Brilyant tapdın: +1|You found a diamond: +1|Найден алмаз: +1
Ön bufer|Front bumper|Передний бампер
Arxa bufer|Rear bumper|Задний бампер
Ön krılo|Front fenders|Передние крылья
Arxa krılo|Rear fenders|Задние крылья
Faralar|Headlights|Фары
Splitter|Splitter|Сплиттер
Qanadcıqlı|With canards|С клыками
İri hava girişi|Big air intake|Большой воздухозаборник
Qoruyucu çərçivə|Bull bar|Кенгурятник
Uzun dodaq|Long lip|Длинная губа
Diffuzor|Diffuser|Диффузор
İri diffuzor|Big diffuser|Большой диффузор
Boru çərçivə|Tube frame|Трубчатая рама
Hava çıxışlı|Vented|С отводом воздуха
Enli|Wide|Широкие
Pərçimli|Riveted|На заклёпках
Jalüzlü|Louvred|С жалюзи
Hava girişli|With intakes|С воздухозаборником
Yarış|Race|Гоночные
Hava qəbuledici|Air scoop|Воздухозаборник
Hündür|High|Высокий
Turbo boğaz|Turbo intake|Турбозабор
Qoşa yumru|Twin round|Двойные круглые
LED zolaq|LED strip|LED полоса
Qəzəbli|Angry|Злые
Dördlü projektor|Quad projectors|Четыре линзы
Sarı yarış|Yellow race|Жёлтые гоночные
Yaqut daşı|Ruby stone|Рубин
Brilyant|Diamond|Алмаз
Yaqut disk|Ruby rims|Рубиновый диск
Brilyant disk|Diamond rims|Алмазный диск
Yaqut nitro|Ruby nitro|Рубиновое нитро
Brilyant nitro|Diamond nitro|Алмазное нитро
Yaqut işığı|Ruby glow|Рубиновый свет
Yaqut tac|Ruby crown|Рубиновая корона
Yaqut Ürək|Ruby Heart|Рубиновое сердце
Brilyant Şah|Diamond Shah|Алмазный шах
Nadir hiperkar|Rare hypercar|Редкий гиперкар
Nadir konsept|Rare concept|Редкий концепт
Ayar|Setup|Настройка
Hündürlük|Ride height|Высота
Al: {0}|Buy: {0}|Купить: {0}
Aşağı: asfaltda yaxşı tutur. Yuxarı: qumda və qarda rahat gedir|Low grips better on tarmac. High runs easier on sand and snow|Низко: лучше держит на асфальте. Высоко: легче едет по песку и снегу
Ön amortizator|Front dampers|Передние амортизаторы
Yumşaq: burun yaxşı dönür. Sərt: burun az əyilir|Soft turns in better. Stiff dives less|Мягко: лучше входит в поворот. Жёстко: меньше клюёт
Yumşaq|Soft|Мягко
Sərt|Stiff|Жёстко
Arxa amortizator|Rear dampers|Задние амортизаторы
Yumşaq: arxa möhkəm tutur. Sərt: arxa asan sürüşür|Soft holds the rear. Stiff lets it slide|Мягко: зад держится. Жёстко: зад легче срывается
Ağırlıq mərkəzi: ön və arxa|Centre of gravity: front and rear|Центр тяжести: перед и зад
Arxada: arxa ötürücü güclü qopur, drift asandır. Öndə: maşın sabit gedir|Rear: stronger RWD launch and easy drifts. Front: stable|Сзади: сильнее старт на заднем приводе, легче дрифт. Спереди: стабильнее
Arxa|Rear|Зад
Ön|Front|Перед
Ağırlıq mərkəzi: hündürlük|Centre of gravity: height|Центр тяжести: высота
Aşağı: döngədə az əyilir, amma ağırdır. Yuxarı: yüngüldür, amma yellənir|Low rolls less but is heavier. High is lighter but sways|Низко: меньше крен, но тяжелее. Высоко: легче, но раскачивается
Aşağı|Low|Ниже
Yuxarı|High|Выше
Spoylerin ölçüsü|Wing size|Размер спойлера
Böyük spoyler sürətdə maşını yerə basır, son sürəti bir az azaldır|A big wing presses the car down at speed and costs a little top speed|Большой спойлер прижимает на скорости, но немного снижает максимальную
Kiçik|Small|Маленький
Nəhəng|Huge|Огромный
Spoylerin uzunluğu|Wing length|Длина спойлера
Uzun qanad daha çox tutuş verir|A longer wing gives more grip|Длинное крыло даёт больше сцепления
Qısa|Short|Короткий
Uzun|Long|Длинный
Zavod ayarı: dəyişiklik yoxdur|Factory setup: nothing changed|Заводская настройка: без изменений
Zavod ayarına qaytar|Back to factory setup|Вернуть заводскую
Egzoz çırtıldayır və alov atır|The exhaust pops and shoots flames|Выхлоп хлопает и стреляет огнём
Nitronun gücü|Nitro power|Сила нитро
Sürətdə tutuş|High-speed grip|Прижим на скорости
Ötürücü|Gear shifts|Переключение
Dolma|Refill|Заправка нитро
Zədələnmə|Damage taken|Получаемый урон
İkili mufta|Dual clutch|Два сцепления
Sekvental|Sequential|Секвентальная
Yumşaq keçir, dartı kəsilmir|Shifts softly, the pull never stops|Переключает мягко, тяга не прерывается
Keçəndə qaz kəsilir və maşın silkələnir|Power cuts during the shift and the car nods|При переключении тяга пропадает и машину дёргает
Mufta basılır, təkan hiss olunur|The clutch goes in and you feel the kick|Выжимается сцепление, чувствуется толчок
Göz qırpımında keçir, dartı itmir|Shifts in a blink without losing pull|Переключает мгновенно, без потери тяги
Yarış qutusu: sərt və çox cəld|Race gearbox: hard and very quick|Гоночная коробка: жёсткая и очень быстрая

Ötürücünü qaldır!|Shift up!|Повысьте передачу!
Sprint|Sprint|Спринт
Startdan finişə bir nəfəsə: üç rəqibi qabaqla|Start to finish in one breath: beat three rivals|От старта до финиша на одном дыхании: обгоните трёх соперников
İlk sprint|First sprint|Первый спринт
Radar sınağı|Radar test|Проверка на радаре
Avtodrom radarı|Speedway radar|Радар на автодроме
Liman sprinti|Port sprint|Портовый спринт
Meşə sprinti|Forest sprint|Лесной спринт
Şəhər radarları|City radars|Городские радары
Qarlı sprint|Snow sprint|Снежный спринт
Buzlu radar|Icy radar|Ледяной радар
Zavod sprinti|Factory sprint|Заводской спринт
Radar ustası|Radar master|Мастер радаров
Əyləc {0}° qızıb: zəif tutur|Brakes at {0}°: weaker grip|Тормоза нагрелись до {0}°: держат слабее
Mühərrik {0}° qızıb: qazı burax, yoxsa gücü azalır|Engine at {0}°: ease off or it loses power|Двигатель нагрелся до {0}°: сбросьте газ, иначе мощность упадёт
Maşın işə düşmür|The car won't start|Машина не заводится
Təmir et: {0} qəpik|Repair: {0} coins|Починить: {0} монет
Pulsuz təmir et|Repair for free|Починить бесплатно
Maşın təmir olundu: −{0} qəpik|Car repaired: −{0} coins|Машина починена: −{0} монет
Qəpiyin çatmadı: bu dəfə təmir pulsuzdur|Not enough coins: this repair is free|Монет не хватило: этот ремонт бесплатный
Əyləc və mühərrik|Brakes and engine|Тормоза и двигатель
Sürətdən sərt əyləc diskləri qızdırır. Göstəricidə ön və arxa disklərin istiliyi yazılır: 380°-dən disk közərir, 520°-dən sonra əyləc zəif tutur. Mühərrikin normal istiliyi 85–105°-dir, 118°-dən yuxarı buxar çıxır və güc azalır. Qazı buraxıb sürəndə hər ikisi soyuyur. Ön tərəfi əzilən maşın daha tez qızır.|Hard braking from speed heats the discs. The gauge shows the front and rear disc temperature: above 380° a disc glows, and past 520° the brakes grip less. The engine normally runs at 85–105°; above 118° it steams and loses power. Both cool down when you ease off and keep rolling. A car with a crushed front overheats faster.|Резкое торможение на скорости греет диски. На приборе видна температура передних и задних дисков: выше 380° диск раскаляется, а после 520° тормоза держат слабее. Нормальная температура двигателя 85–105°, выше 118° идёт пар и падает мощность. Если сбросить газ и катиться, остывает и то и другое. Машина с разбитым передом греется быстрее.
Güclü zərbə maşını əzir: bufer, spoyler və şüşə qopa bilər. Can 40%-dən aşağı düşəndə mühərrik zəifləyir, yerinə qayıtmaq maşını qismən təmir edir. Can 0% olanda maşın işə düşmür: 10 qəpiyə təmir etmək lazımdır.|Hard hits crush the car: bumpers, spoiler and windows can come off. Below 40% health the engine gets weaker, and returning to the track repairs part of the damage. At 0% the car won't start: you have to repair it for 10 coins.|Сильные удары мнут машину: могут отлететь бамперы, спойлер и стёкла. Ниже 40% прочности двигатель слабеет, а возврат на место чинит машину частично. При 0% машина не заводится: нужен ремонт за 10 монет.
`;
for (const l of RAW.split('\n')) { const p = l.trim().split('|'); if (p.length === 3) D.set(p[0], [p[1], p[2]]); }
let lang = 'az';
export const missing = new Set();
export function setLang(l) { lang = l === 'en' || l === 'ru' ? l : 'az'; document.documentElement.lang = lang; }
export function t(s, ...a) {
  let r = s; if (lang !== 'az' && typeof s === 'string') { const d = D.get(s); if (d) r = d[lang === 'en' ? 0 : 1]; else if (/\p{L}{2}/u.test(s) && !/^(RWD|FWD|AWD)$/.test(s)) missing.add(s); }
  return a.length ? r.replace(/\{(\d)\}/g, (_, i) => a[i]) : r;
}
export const upper = s => s.toLocaleUpperCase(lang === 'en' ? 'en' : lang);
// Səhifədəki sabit mətnlər: ilk görünəndə azərbaycanca əsli yadda saxlanır
const texts = [], SKIP = '#hud #n0,#hud #n1,#carName,#langs,#arenas,[data-dyn],script,style';
export function translatePage(root) {
  if (!texts.length) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode, k = n.data.replace(/\s+/g, ' ').trim(); if (D.has(k) && !n.parentElement.closest(SKIP)) texts.push([n, [k, n.data]]); }
    for (const e of root.querySelectorAll('[aria-label],[placeholder]')) for (const a of ['aria-label', 'placeholder']) { const v = e.getAttribute(a); if (v && D.has(v)) texts.push([e, [v, a]]); }
  }
  for (const [n, [k, o]] of texts) { if (n.nodeType === 3) n.data = lang === 'az' ? o : t(k); else n.setAttribute(o, t(k)); }
  document.getElementById('logo').textContent = t('Nitro Fırtınası').replace(' ', '\n');
}
