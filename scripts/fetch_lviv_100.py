import json
import math
import urllib.request
import urllib.parse
from collections import defaultdict

STREETS = [
    # --- Historic Center (20) ---
    ("ploshcha-rynok", "площа Ринок", ["площа Ринок"], "Галицький", True, True, "Серце Старого міста, Ратуша та 4 фонтани"),
    ("prospekt-svobody", "проспект Свободи", ["проспект Свободи"], "Галицький", True, True, "Головний проспект Львова, Оперний театр"),
    ("prospekt-shevchenka", "проспект Тараса Шевченка", ["проспект Тараса Шевченка"], "Галицький", True, True, "Алея від площі Міцкевича до пам'ятника Грушевському"),
    ("virmenska", "вул. Вірменська", ["Вірменська вулиця"], "Галицький", True, True, "Атмосферна пішохідна вулиця, Вірменський собор"),
    ("halytska", "вул. Галицька", ["Галицька вулиця"], "Галицький", True, True, "Веде від площі Ринок до площі Міцкевича"),
    ("krakivska", "вул. Краківська", ["Краківська вулиця"], "Галицький", True, True, "Пішохідна вулиця від площі Ринок на північ"),
    ("serbska", "вул. Сербська", ["Сербська вулиця"], "Галицький", True, False, "Історична пішохідна вуличка біля площі Ринок"),
    ("ruska", "вул. Руська", ["Руська вулиця"], "Галицький", True, False, "Успенська церква, Вежа Корнякта та трамвай у центрі"),
    ("pidvalna", "вул. Підвальна", ["Підвальна вулиця"], "Галицький", True, True, "Порохова вежа, Арсенал та міські вали"),
    ("stavropihiiska", "вул. Ставропігійська", ["Ставропігійська вулиця"], "Галицький", True, False, "Біля Домініканського собору та Музею історії релігії"),
    ("lesi-ukrainky", "вул. Лесі Українки", ["вулиця Лесі Українки"], "Галицький", True, True, "Прогулянкова вулиця від Опери до Підвальної"),
    ("fedorovycha", "вул. Івана Федоровича", ["вулиця Івана Федоровича"], "Галицький", True, False, "Поруч із Домініканським собором (кол. Івана Федорова)"),
    ("brativ-rohatyntsiv", "вул. Братів Рогатинців", ["вулиця Братів Рогатинців"], "Галицький", True, False, "Гастрономічна вулиця на південній межі Старого міста"),
    ("valova", "вул. Валова", ["Валова вулиця"], "Галицький", True, False, "Проходить уздовж давніх валів біля площі Галицької"),
    ("staroyevreiska", "вул. Староєврейська", ["Староєврейська вулиця"], "Галицький", True, False, "Пішохідна вулиця кафе в історичному єврейському кварталі"),
    ("teatralna", "вул. Театральна", ["Театральна вулиця"], "Галицький", True, False, "Гарнізонний храм, театр ім. Заньковецької та Природознавчий музей"),
    ("drukarska", "вул. Друкарська", ["Друкарська вулиця"], "Галицький", True, False, "З'єднує площу Ринок з Вірменською та Лесі Українки"),
    ("shevska", "вул. Шевська", ["Шевська вулиця"], "Галицький", True, False, "Коротка пішохідна вулиця між площею Ринок і Театральною"),
    ("kryva-lypa", "проїзд Крива Липа", ["проїзд Крива Липа"], "Галицький", True, False, "Затишний пішохідний пасаж між Дорошенка та Січових Стрільців"),
    ("ploshcha-mitskevycha", "площа Адама Міцкевича", ["площа Адама Міцкевича"], "Галицький", True, False, "Центральна площа між проспектами Свободи та Шевченка"),

    # --- Inner Center / Halytskyi (17) ---
    ("doroshenka", "вул. Петра Дорошенка", ["вулиця Гетьмана Петра Дорошенка"], "Галицький", True, True, "Головна трамвайна вулиця від проспекту Свободи на захід"),
    ("kopernyka", "вул. Миколая Коперника", ["вулиця Миколая Коперника"], "Галицький", True, True, "Палац Потоцьких, Палац мистецтв і кінопалац"),
    ("sichovykh-striltsiv", "вул. Січових Стрільців", ["вулиця Січових Стрільців"], "Галицький", True, False, "Веде від проспекту Свободи до парку ім. Івана Франка"),
    ("universytetska", "вул. Університетська", ["Університетська вулиця"], "Галицький", True, False, "Головний корпус ЛНУ ім. Івана Франка"),
    ("lystopadovoho-chynu", "вул. Листопадового Чину", ["вулиця Листопадового Чину"], "Галицький", True, False, "Проходить уздовж парку ім. Івана Франка до Святого Юра"),
    ("hnatiuka", "вул. Володимира Гнатюка", ["вулиця Академіка Володимира Гнатюка"], "Галицький", True, False, "Театр Леся Курбаса, паралельна проспекту Свободи"),
    ("slovatskoho", "вул. Юліуша Словацького", ["вулиця Юліуша Словацького"], "Галицький", True, False, "Головпоштамт, поруч із парком ім. Івана Франка"),
    ("hrushevskoho", "вул. Михайла Грушевського", ["вулиця Михайла Грушевського"], "Галицький", False, False, "Біологічний факультет ЛНУ, веде від просп. Шевченка на південь"),
    ("saksahanskoho", "вул. Панаса Саксаганського", ["вулиця Панаса Саксаганського"], "Галицький", False, False, "Сполучає проспект Шевченка з вулицею Івана Франка"),
    ("dudaieva", "вул. Джохара Дудаєва", ["вулиця Джохара Дудаєва"], "Галицький", False, False, "Затишна вулиця з кав'ярнями між просп. Шевченка і Коперника"),
    ("kniazia-romana", "вул. Князя Романа", ["вулиця Князя Романа"], "Галицький", True, False, "З'єднує Галицьку площу з вул. Івана Франка"),
    ("shota-rustaveli", "вул. Шота Руставелі", ["вулиця Шота Руставелі"], "Галицький", False, False, "Важлива артерія від вул. Зеленої до Стрийського ринку"),
    ("vynnychenka", "вул. Володимира Винниченка", ["вулиця Володимира Винниченка"], "Галицький", True, False, "Львівська ОВА та парк «На валах»"),
    ("ivana-franka", "вул. Івана Франка", ["вулиця Івана Франка"], "Галицький", False, True, "Довга історична магістраль від центру до Стрийського парку"),
    ("vitovskoho", "вул. Дмитра Вітовського", ["вулиця Дмитра Вітовського"], "Галицький", False, False, "Парк культури та Цитадель, від Сахарова до Франка"),
    ("sviatoho-yura", "площа Святого Юра", ["площа Святого Юра"], "Галицький", False, False, "Архикатедральний собор Святого Юра та Митрополичі сади"),
    ("kryvonosa", "вул. Максима Кривоноса", ["вулиця Максима Кривоноса"], "Галицький", False, False, "Підйом до парку «Високий замок»"),

    # --- Frankivskyi (16) ---
    ("bandery", "вул. Степана Бандери", ["вулиця Степана Бандери"], "Франківський", False, True, "Львівська політехніка, костел Ольги і Єлизавети"),
    ("chuprynky", "вул. Генерала Чупринки", ["вулиця Генерала Чупринки"], "Франківський", False, True, "Сецесійні вілли Кастелівки, трамвай №2"),
    ("konovaltsia", "вул. Євгена Коновальця", ["вулиця Євгена Коновальця"], "Франківський", False, False, "Історичний район Новий Світ, вілли та Піскові озера"),
    ("sakharova", "вул. Академіка Сахарова", ["вулиця Академіка Андрія Сахарова"], "Франківський", False, False, "Від перехрестя з Коперника до Княгині Ольги"),
    ("kniahyni-olhy", "вул. Княгині Ольги", ["вулиця Княгині Ольги"], "Франківський", False, True, "Аквапарк «Пляж», головна магістраль південного заходу"),
    ("naukova", "вул. Наукова", ["Наукова вулиця"], "Франківський", False, True, "Головна магістраль спального Франківського району"),
    ("volodymyra-velykoho", "вул. Володимира Великого", ["вулиця Володимира Великого"], "Франківський", False, True, "Горіховий гай, з'єднує Стрийську та Виговського"),
    ("kulparkivska", "вул. Кульпарківська", ["Кульпарківська вулиця"], "Франківський", False, True, "ТРЦ Victoria Gardens, від Привокзальної до кільцевої"),
    ("heroiv-upa", "вул. Героїв УПА", ["вулиця Героїв УПА"], "Франківський", False, False, "Популярна ділова вулиця від Бандери до Кульпарківської"),
    ("antonovycha", "вул. Володимира Антоновича", ["вулиця Володимира Антоновича"], "Франківський", False, False, "Паралельна вул. Героїв УПА, від Бандери до Кульпарківської"),
    ("stryiska", "вул. Стрийська", ["Стрийська вулиця"], "Франківський", False, True, "Автовокзал, Стрийський парк, Арена Львів та виїзд на південь"),
    ("heroiv-maidanu", "вул. Героїв Майдану", ["вулиця Героїв Майдану"], "Франківський", False, False, "Академія сухопутних військ, поруч із Парком культури"),
    ("kyivska", "вул. Київська", ["Київська вулиця"], "Франківський", False, False, "Район Нового Світу, сполучає Чупринки з Коновальця"),
    ("puliuya", "вул. Івана Пулюя", ["вулиця Івана Пулюя"], "Франківський", False, False, "Від Наукової до Кульпарківської на південному заході"),
    ("rubchaka", "вул. Івана Рубчака", ["вулиця Івана Рубчака"], "Франківський", False, False, "Сполучає Стрийську, Наукову та Тролейбусну"),
    ("truskavetska", "вул. Трускавецька", ["Трускавецька вулиця"], "Франківський", False, False, "Південна вулиця між Науковою та Стрийською"),

    # --- Lychakivskyi (13) ---
    ("lychakivska", "вул. Личаківська", ["Личаківська вулиця"], "Личаківський", False, True, "Одна з найдавніших вулиць, веде до Личаківського цвинтаря"),
    ("pekarska", "вул. Пекарська", ["Пекарська вулиця"], "Личаківський", False, True, "Медичний та Ветеринарний університети, старовинні палаци"),
    ("kostia-levytskoho", "вул. Костя Левицького", ["вулиця Костя Левицького"], "Личаківський", False, False, "Веде від центру до Погулянки паралельно Пекарській"),
    ("zelena", "вул. Зелена", ["Зелена вулиця"], "Личаківський", False, True, "Одна з найдовших вулиць Львова — від центру до Сихова"),
    ("pasichna", "вул. Пасічна", ["Пасічна вулиця"], "Личаківський", False, False, "Сполучає Личаківську із Зеленою та Майорівкою"),
    ("mechnykova", "вул. Іллі Мечникова", ["вулиця Іллі Мечникова"], "Личаківський", False, False, "Уздовж Личаківського цвинтаря між Личаківською та Левицького"),
    ("vashynhtona", "вул. Джорджа Вашингтона", ["вулиця Джорджа Вашингтона"], "Личаківський", False, False, "Магістраль між Пасічною та Зеленою на сході"),
    ("bohdanivska", "вул. Богданівська", ["Богданівська вулиця"], "Личаківський", False, False, "Сполучає Знесіння, Кривчиці та Тракт Глинянський"),
    ("hlynianskyi-trakt", "вул. Глинянський Тракт", ["вулиця Глинянський Тракт", "вулиця Тракт Глинянський"], "Личаківський", False, False, "Східний виїзд зі Львова від Личаківської"),
    ("opryshkivska", "вул. Опришківська", ["Опришківська вулиця"], "Личаківський", False, False, "Сполучає вул. Богдана Хмельницького зі Знесінням"),
    ("plastova", "вул. Пластова", ["Пластова вулиця"], "Личаківський", False, False, "Північно-східна артерія між Хмельницького та Богданівською"),
    ("tarnavskoho", "вул. Генерала Тарнавського", ["вулиця Генерала Тарнавського"], "Личаківський", False, False, "Затишна історична вулиця між Зеленою і Левицького"),
    ("pohulianka", "вул. Погулянка", ["вулиця Погулянка"], "Личаківський", False, False, "Веде до парку «Погулянка» та Центру творчості"),

    # --- Shevchenkivskyi (13) ---
    ("chornovola", "проспект В'ячеслава Чорновола", ["проспект Вʼячеслава Чорновола"], "Шевченківський", False, True, "Головний північний проспект від Опери до Голоска"),
    ("lypynskoho", "вул. В'ячеслава Липинського", ["вулиця Вʼячеслава Липинського", "Вячеслава Липинського"], "Шевченківський", False, False, "Велика транспортна магістраль від Чорновола до Хмельницького"),
    ("khmelnytskoho", "вул. Богдана Хмельницького", ["вулиця Богдана Хмельницького"], "Шевченківський", False, True, "Давній шлях через Підзамче на північний схід"),
    ("tarasa-shevchenka", "вул. Тараса Шевченка", ["вулиця Тараса Шевченка"], "Шевченківський", False, False, "Довга магістраль від центру до Рясного"),
    ("zamarstynivska", "вул. Замарстинівська", ["Замарстинівська вулиця"], "Шевченківський", False, False, "Одна з найдовших північних вулиць через Замарстинів"),
    ("varshavska", "вул. Варшавська", ["Варшавська вулиця"], "Шевченківський", False, False, "З'єднує просп. Чорновола, Голоско та північний виїзд"),
    ("mazepy", "вул. Гетьмана Івана Мазепи", ["вулиця Гетьмана Івана Мазепи"], "Шевченківський", False, False, "ТРЦ Spartak, центр мікрорайону Топольна"),
    ("mykolaichuka", "вул. Івана Миколайчука", ["вулиця Івана Миколайчука"], "Шевченківський", False, False, "Лікарня швидкої допомоги, мікрорайон Топольна"),
    ("hrinchenka", "вул. Бориса Грінченка", ["вулиця Бориса Грінченка"], "Шевченківський", False, False, "Мікрорайон Збоїща на півночі Львова"),
    ("linkolna", "вул. Авраама Лінкольна", ["вулиця Авраама Лінкольна"], "Шевченківський", False, False, "Сполучає Липинського та Замарстинівську"),
    ("pid-dubom", "вул. Під Дубом", ["вулиця Під Дубом"], "Шевченківський", False, False, "ТРЦ Forum Lviv, сполучає Чорновола та Джерельну"),
    ("kleparivska", "вул. Клепарівська", ["Клепарівська вулиця"], "Шевченківський", False, False, "Краківський ринок, СКА, веде на Клепарів"),
    ("kulisha", "вул. Пантелеймона Куліша", ["вулиця Пантелеймона Куліша"], "Шевченківський", False, False, "Паралельна проспекту Чорновола біля центру"),

    # --- Zaliznychnyi (11) ---
    ("horodotska", "вул. Городоцька", ["Городоцька вулиця"], "Залізничний", False, True, "Найдовша західна магістраль: від Опери через Цирк і Привокзальну"),
    ("liubinska", "вул. Любінська", ["Любінська вулиця"], "Залізничний", False, False, "Веде до Міжнародного аеропорту «Львів»"),
    ("vyhovskoho", "вул. Івана Виговського", ["вулиця Івана Виговського"], "Залізничний", False, False, "Південний ринок, сполучає Городоцьку, Любінську та В. Великого"),
    ("patona", "вул. Євгена Патона", ["вулиця Євгена Патона"], "Залізничний", False, False, "Велика магістраль між Виговського та Ряшівською"),
    ("shyroka", "вул. Широка", ["Широка вулиця"], "Залізничний", False, False, "Головна вулиця мікрорайону Левандівка"),
    ("siaivo", "вул. Сяйво", ["вулиця Сяйво"], "Залізничний", False, False, "Сполучає Городоцьку та Левандівку"),
    ("levandivska", "вул. Левандівська", ["Левандівська вулиця"], "Залізничний", False, False, "Веде від Залізничної та Шевченка на Левандівку"),
    ("petliury", "вул. Симона Петлюри", ["вулиця Симона Петлюри"], "Залізничний", False, False, "Сполучає Любінську з Кульпарківською на південному заході"),
    ("oleny-stepanivny", "вул. Олени Степанівни", ["вулиця Олени Степанівни"], "Залізничний", False, False, "Ближній Залізничний район між Городоцькою та Шевченка"),
    ("chernivetska", "вул. Чернівецька", ["Чернівецька вулиця"], "Залізничний", False, False, "Пряма алея від площі Кропивницького до Головного вокзалу"),
    ("zaliznychna", "вул. Залізнична", ["Залізнична вулиця"], "Залізничний", False, False, "Проходить уздовж колії від Городоцької до Левандівської"),

    # --- Sykhivskyi (10) ---
    ("chervonoi-kalyny", "проспект Червоної Калини", ["проспект Червоної Калини"], "Сихівський", False, True, "Головний проспект Сихова, центр Довженка та трамвай №8"),
    ("sykhivska", "вул. Сихівська", ["Сихівська вулиця"], "Сихівський", False, False, "ТЦ «Іскра», перетинає проспект Червоної Калини"),
    ("ivana-pavla", "проспект Святого Івана Павла II", ["проспект Святого Івана Павла II"], "Сихівський", False, False, "Колишня вул. Хуторівка, сполучає Стрийську та Сихів"),
    ("luhanska", "вул. Луганська", ["Луганська вулиця"], "Сихівський", False, False, "Велике південне півкільце між Стрийською та Зеленою"),
    ("stusa", "вул. Василя Стуса", ["вулиця Василя Стуса"], "Сихівський", False, False, "Снопківський парк, веде з центру на Сихів (трамвай №8)"),
    ("uhorska", "вул. Угорська", ["Угорська вулиця"], "Сихівський", False, False, "Сполучає проспект Червоної Калини, Стуса та Луганську"),
    ("khotkevycha", "вул. Гната Хоткевича", ["вулиця Гната Хоткевича"], "Сихівський", False, False, "Поруч із ТЦ «Шувар» та Сихівським парком"),
    ("antonycha", "вул. Богдана-Ігоря Антонича", ["вулиця Богдана-Ігоря Антонича"], "Сихівський", False, False, "Південно-східна вулиця Сихова"),
    ("dovzhenka", "вул. Олександра Довженка", ["вулиця Олександра Довженка"], "Сихівський", False, False, "Центральна частина Сихова біля парку ім. Івана Павла II"),
    ("vernadskoho", "вул. Володимира Вернадського", ["вулиця Володимира Вернадського"], "Сихівський", False, False, "Веде від Сихова у напрямку Арени Львів"),
]

assert len(STREETS) == 100, f"Expected 100 streets, got {len(STREETS)}"
top25 = [s for s in STREETS if s[5]]
print(f"Total streets: {len(STREETS)}, Top25: {len(top25)}")

# Build exact OSM name filter strictly inside Lviv city area (relation 2032280 = Lviv city)
all_osm_names = sorted({n for s in STREETS for n in s[2]})
escaped_names = "|".join(n.replace(".", r"\.") for n in all_osm_names)

query = f"""
[out:json][timeout:60];
rel(2032280);map_to_area->.lviv;
(
  way["highway"~"^(trunk|primary|secondary|tertiary|pedestrian|residential|living_street|unclassified)$"]["name"~"^({escaped_names})$"](area.lviv);
);
out geom;
"""

req = urllib.request.Request(
    "https://overpass-api.de/api/interpreter",
    data=urllib.parse.urlencode({"data": query}).encode("utf-8"),
    headers={"Accept": "application/json", "User-Agent": "LvivStreetsQuiz/1.0"}
)
with urllib.request.urlopen(req, timeout=90) as resp:
    raw = json.loads(resp.read().decode("utf-8"))

elements = raw.get("elements", [])
print(f"Fetched {len(elements)} OSM ways inside Lviv admin boundary")

ways_by_name = defaultdict(list)
for el in elements:
    if el.get("type") != "way":
        continue
    name = el.get("tags", {}).get("name")
    geom = el.get("geometry", [])
    if name and len(geom) >= 2:
        pts = [[round(p["lat"], 5), round(p["lon"], 5)] for p in geom]
        ways_by_name[name].append(pts)

def perp_dist(pt, start, end):
    x, y = pt
    x1, y1 = start
    x2, y2 = end
    dx, dy = x2 - x1, y2 - y1
    if dx == 0 and dy == 0:
        return math.hypot(x - x1, y - y1)
    t = max(0.0, min(1.0, ((x - x1)*dx + (y - y1)*dy) / (dx*dx + dy*dy)))
    return math.hypot(x - (x1 + t*dx), y - (y1 + t*dy))

def simplify_dp(pts, eps=0.00004):
    if len(pts) <= 2:
        return pts
    max_d = 0.0
    idx = 0
    for i in range(1, len(pts) - 1):
        d = perp_dist(pts[i], pts[0], pts[-1])
        if d > max_d:
            max_d = d
            idx = i
    if max_d > eps:
        left = simplify_dp(pts[:idx+1], eps)
        right = simplify_dp(pts[idx:], eps)
        return left[:-1] + right
    return [pts[0], pts[-1]]

def merge_segments(segments):
    """Merge connected way segments sharing exact endpoints to reduce draw calls."""
    if not segments:
        return []
    remaining = [list(s) for s in segments]
    merged = []
    while remaining:
        chain = remaining.pop(0)
        changed = True
        while changed:
            changed = False
            for i in range(len(remaining) - 1, -1, -1):
                seg = remaining[i]
                if chain[-1] == seg[0]:
                    chain.extend(seg[1:])
                    remaining.pop(i)
                    changed = True
                elif chain[-1] == seg[-1]:
                    chain.extend(reversed(seg[:-1]))
                    remaining.pop(i)
                    changed = True
                elif chain[0] == seg[-1]:
                    chain = seg[:-1] + chain
                    remaining.pop(i)
                    changed = True
                elif chain[0] == seg[0]:
                    chain = list(reversed(seg[1:])) + chain
                    remaining.pop(i)
                    changed = True
        merged.append(simplify_dp(chain))
    return merged

def haversine_m(p1, p2):
    R = 6371000
    lat1, lon1 = math.radians(p1[0]), math.radians(p1[1])
    lat2, lon2 = math.radians(p2[0]), math.radians(p2[1])
    dlat, dlon = lat2 - lat1, lon2 - lon1
    a = math.sin(dlat/2)**2 + math.cos(lat1)*math.cos(lat2)*math.sin(dlon/2)**2
    return 2 * R * math.asin(math.sqrt(a))

def total_length_m(segs):
    total = 0.0
    for s in segs:
        for i in range(len(s) - 1):
            total += haversine_m(s[i], s[i+1])
    return total

def compute_center(segs):
    # Pick midpoint along the longest segment so label/pin lands ON the street!
    longest = max(segs, key=lambda s: total_length_m([s]))
    half = total_length_m([longest]) / 2.0
    acc = 0.0
    for i in range(len(longest) - 1):
        d = haversine_m(longest[i], longest[i+1])
        if acc + d >= half and d > 0:
            t = (half - acc) / d
            return [
                round(longest[i][0] + t * (longest[i+1][0] - longest[i][0]), 5),
                round(longest[i][1] + t * (longest[i+1][1] - longest[i][1]), 5),
            ]
        acc += d
    return longest[len(longest)//2]

def in_lviv_proper(pt, is_center):
    lat, lon = pt
    if is_center:
        return haversine_m(pt, [49.8419, 24.0315]) < 1800
    # Exclude suburban satellite towns that share street names with Lviv
    if lat > 49.873 and lon < 23.96:  # Briukhovychi
        return False
    if lon < 23.915:  # Riasne-Ruske / Rudne west
        return False
    if lat < 49.815 and lon < 23.945:  # Rudne / Zymna Voda
        return False
    if lat > 49.874 and lon > 24.05:  # Malekhiv / Hrybovychi
        return False
    if lat < 49.782 and lon > 24.075:  # Zubra / Vynnyky south
        return False
    if lat < 49.792 and lon < 24.008:  # Sokilnyky
        return False
    return haversine_m(pt, [49.8419, 24.0315]) < 9500

result = []
missing = []
for sid, display_name, osm_names, district, is_center, is_top25, hint in STREETS:
    segs = []
    for n in osm_names:
        segs.extend(ways_by_name.get(n, []))
    filtered = [s for s in segs if in_lviv_proper(s[len(s)//2], is_center)]
    # Special checks for streets that share names in suburbs
    if sid == "kyivska":
        filtered = [s for s in filtered if s[0][0] < 49.855 and s[0][1] < 24.03]
    if sid == "tarasa-shevchenka":
        filtered = [s for s in filtered if s[0][0] > 49.835]
    merged = merge_segments(filtered)
    if not merged:
        missing.append((sid, display_name, osm_names))
        continue
    length_m = round(total_length_m(merged))
    all_pts = [p for s in merged for p in s]
    lats = [p[0] for p in all_pts]
    lons = [p[1] for p in all_pts]
    result.append({
        "id": sid,
        "name": display_name,
        "district": district,
        "isCenter": is_center,
        "isTop25": is_top25,
        "hint": hint,
        "lengthM": length_m,
        "center": compute_center(merged),
        "bounds": [[min(lats), min(lons)], [max(lats), max(lons)]],
        "segments": merged,
    })

print(f"Successfully processed: {len(result)} / 100")
if missing:
    print("MISSING:", missing)

# Print any suspiciously short (<80m) or huge (>12km) or wide-bbox streets
for r in result:
    span = haversine_m(r["bounds"][0], r["bounds"][1])
    if r["lengthM"] < 80 or span > 10000:
        print(f"CHECK: {r['name']} | len={r['lengthM']}m | span={round(span)}m | segs={len(r['segments'])}")

with open("/Users/ihor/lviv-streets-quiz/streets_data.json", "w", encoding="utf-8") as f:
    json.dump(result, f, ensure_ascii=False, separators=(",", ":"))

import os
print(f"Saved streets_data.json ({os.path.getsize('/Users/ihor/lviv-streets-quiz/streets_data.json') / 1024:.1f} KB)")
