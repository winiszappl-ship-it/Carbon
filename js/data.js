// Dane statyczne: partie mięśniowe, biblioteka ćwiczeń, cytaty, gotowe plany.

export const MUSCLES = {
  chest:      'Klatka piersiowa',
  shoulders:  'Barki (przód/bok)',
  rear_delts: 'Tylne aktony barków',
  traps:      'Czworoboczny (kaptury)',
  biceps:     'Biceps',
  triceps:    'Triceps',
  forearms:   'Przedramiona',
  abs:        'Brzuch (prosty)',
  obliques:   'Skośne brzucha',
  lats:       'Najszerszy grzbietu',
  lower_back: 'Prostowniki grzbietu',
  glutes:     'Pośladki',
  quads:      'Czworogłowe ud',
  hamstrings: 'Dwugłowe ud',
  adductors:  'Przywodziciele',
  calves:     'Łydki',
};

// Dodatkowe słowa, po których można znaleźć daną partię (wyszukiwarka ignoruje polskie znaki).
export const MUSCLE_ALIASES = {
  chest:      'klatka piersiowa klata piersiowy piersi pec',
  shoulders:  'barki bark ramie delty naramienny przedni boczny akton',
  rear_delts: 'tylne barki tyl barku tylny akton naramienny',
  traps:      'kaptury czworoboczny trapez kark',
  biceps:     'biceps dwuglowy ramienia bica',
  triceps:    'triceps trojglowy ramienia',
  forearms:   'przedramiona przedramie chwyt nadgarstek',
  abs:        'brzuch brzuszek prosty kaloryfer core',
  obliques:   'skosne brzucha boczki talia core',
  lats:       'najszerszy grzbietu plecy szerokosc pleców',
  lower_back: 'prostowniki grzbietu ledzwia ledzwiowy dolny odcinek plecy',
  glutes:     'posladki posladkowy pupa',
  quads:      'czworoglowe uda przod uda nogi',
  hamstrings: 'dwuglowe uda tyl uda nogi',
  adductors:  'przywodziciele wewnetrzna strona uda nogi',
  calves:     'lydki lydka brzuchaty nogi',
};

export const CATEGORIES =['Klatka', 'Plecy', 'Nogi', 'Barki', 'Ramiona', 'Brzuch'];

// type: 'w' = ciężar × powtórzenia, 'bw' = masa ciała (+ opcjonalne obciążenie), 't' = czas (sekundy)
const E = (id, name, cat, eq, p, s, tips, type = 'w') => ({ id, name, cat, eq, p, s, tips, type });

export const EXERCISES = [
  // KLATKA
  E('bench', 'Wyciskanie sztangi na ławce płaskiej', 'Klatka', 'Sztanga', ['chest'], ['shoulders', 'triceps'], [
    'Ściągnij łopatki i lekko wygnij plecy – stopy mocno w podłodze.',
    'Opuszczaj sztangę kontrolowanie na dolną część mostka.',
    'Łokcie ok. 45–70° od tułowia, nie na boki pod kątem 90°.',
  ]),
  E('incline_bench', 'Wyciskanie sztangi na skosie dodatnim', 'Klatka', 'Sztanga', ['chest'], ['shoulders', 'triceps'], [
    'Ławka pod kątem 30–45°.',
    'Sztanga opada na górną część klatki, pod obojczyki.',
    'Nie odrywaj pośladków od ławki.',
  ]),
  E('db_bench', 'Wyciskanie hantli na ławce płaskiej', 'Klatka', 'Hantle', ['chest'], ['shoulders', 'triceps'], [
    'Większy zakres ruchu niż ze sztangą – zejdź nisko, ale bez bólu barku.',
    'Na górze nie uderzaj hantlami o siebie.',
  ]),
  E('incline_db', 'Wyciskanie hantli na skosie dodatnim', 'Klatka', 'Hantle', ['chest'], ['shoulders', 'triceps'], [
    'Kąt ławki 30° najlepiej angażuje górną część klatki.',
    'Prowadź hantle po lekkim łuku do środka.',
  ]),
  E('db_fly', 'Rozpiętki z hantlami', 'Klatka', 'Hantle', ['chest'], ['shoulders'], [
    'Łokcie lekko ugięte i zablokowane przez cały ruch.',
    'Poczuj rozciągnięcie klatki na dole, nie schodź za nisko.',
  ]),
  E('cable_cross', 'Krzyżowanie linek wyciągu', 'Klatka', 'Wyciąg', ['chest'], ['shoulders'], [
    'Lekki wykrok i pochylenie tułowia do przodu.',
    'Na końcu ruchu mocno spnij klatkę na 1 sekundę.',
  ]),
  E('pec_deck', 'Butterfly na maszynie', 'Klatka', 'Maszyna', ['chest'], ['shoulders'], [
    'Ustaw siedzisko tak, by uchwyty były na wysokości klatki.',
    'Kontroluj fazę powrotu – nie pozwól ciężarowi szarpnąć barków.',
  ]),
  E('pushup', 'Pompki', 'Klatka', 'Masa ciała', ['chest'], ['triceps', 'shoulders', 'abs'], [
    'Ciało w jednej linii od głowy do pięt – napnij brzuch i pośladki.',
    'Klatka schodzi prawie do podłogi.',
  ], 'bw'),
  E('dips', 'Pompki na poręczach (dipy)', 'Klatka', 'Masa ciała', ['chest', 'triceps'], ['shoulders'], [
    'Pochylenie do przodu = więcej klatki, pion = więcej tricepsa.',
    'Schodź do kąta ok. 90° w łokciach.',
  ], 'bw'),

  // PLECY
  E('deadlift', 'Martwy ciąg', 'Plecy', 'Sztanga', ['lower_back', 'glutes', 'hamstrings'], ['traps', 'lats', 'forearms', 'quads'], [
    'Sztanga nad środkiem stopy, blisko piszczeli.',
    'Plecy proste, klatka do przodu – zanim podniesiesz, „naciągnij” sztangę.',
    'Ruch zaczynaj od wypchnięcia podłogi nogami, kończ wyprostem bioder.',
  ]),
  E('pullup', 'Podciąganie nachwytem', 'Plecy', 'Drążek', ['lats'], ['biceps', 'rear_delts', 'forearms'], [
    'Zacznij od ściągnięcia łopatek w dół.',
    'Prowadź łokcie w stronę bioder, broda nad drążek.',
  ], 'bw'),
  E('chinup', 'Podciąganie podchwytem', 'Plecy', 'Drążek', ['lats', 'biceps'], ['forearms'], [
    'Chwyt na szerokość barków.',
    'Pełen zwis na dole, bez bujania.',
  ], 'bw'),
  E('barbell_row', 'Wiosłowanie sztangą w opadzie', 'Plecy', 'Sztanga', ['lats'], ['traps', 'rear_delts', 'biceps', 'lower_back'], [
    'Tułów pochylony ok. 45°, plecy proste.',
    'Przyciągaj sztangę do dolnej części brzucha.',
  ]),
  E('db_row', 'Wiosłowanie hantlem jednorącz', 'Plecy', 'Hantle', ['lats'], ['traps', 'rear_delts', 'biceps'], [
    'Oprzyj kolano i dłoń o ławkę.',
    'Ciągnij łokieć w stronę biodra, nie barku.',
  ]),
  E('lat_pulldown', 'Ściąganie drążka wyciągu górnego', 'Plecy', 'Wyciąg', ['lats'], ['biceps', 'rear_delts'], [
    'Drążek do górnej części klatki, nie za głowę.',
    'Lekko odchyl tułów i wypnij klatkę.',
  ]),
  E('seated_row', 'Przyciąganie linki wyciągu dolnego', 'Plecy', 'Wyciąg', ['lats', 'traps'], ['biceps', 'rear_delts'], [
    'Nie bujaj tułowiem – ruch wykonują ramiona i łopatki.',
    'Na końcu ściśnij łopatki.',
  ]),
  E('shrugs', 'Szrugsy (wzruszanie ramion)', 'Plecy', 'Hantle', ['traps'], ['forearms'], [
    'Unoś barki prosto w górę, bez krążenia.',
    'Przytrzymaj chwilę na górze.',
  ]),
  E('hyperext', 'Wyprosty tułowia na ławce rzymskiej', 'Plecy', 'Ławka', ['lower_back'], ['glutes', 'hamstrings'], [
    'Nie przeprostowuj kręgosłupa na górze.',
    'Ruch płynny, bez szarpania.',
  ], 'bw'),
  E('face_pull', 'Face pull', 'Barki', 'Wyciąg', ['rear_delts'], ['traps'], [
    'Linka na wysokości twarzy, ciągnij do czoła rozchylając ręce.',
    'Świetne dla zdrowia barków – lekki ciężar, dużo powtórzeń.',
  ]),

  // NOGI
  E('squat', 'Przysiad ze sztangą', 'Nogi', 'Sztanga', ['quads', 'glutes'], ['adductors', 'hamstrings', 'lower_back'], [
    'Stopy na szerokość barków, palce lekko na zewnątrz.',
    'Kolana podążają za palcami stóp.',
    'Schodź przynajmniej do równoległej, plecy neutralne.',
  ]),
  E('front_squat', 'Przysiad przedni', 'Nogi', 'Sztanga', ['quads'], ['glutes', 'abs', 'lower_back'], [
    'Sztanga na przednich aktonach barków, łokcie wysoko.',
    'Tułów bardziej pionowo niż w przysiadzie klasycznym.',
  ]),
  E('goblet', 'Przysiad goblet', 'Nogi', 'Hantle', ['quads', 'glutes'], ['adductors', 'abs'], [
    'Trzymaj hantel/kettlebell przy klatce.',
    'Łokcie schodzą między kolana.',
  ]),
  E('leg_press', 'Wypychanie nóg na suwnicy', 'Nogi', 'Maszyna', ['quads', 'glutes'], ['hamstrings', 'adductors'], [
    'Nie blokuj kolan na górze.',
    'Lędźwia przyklejone do oparcia przez cały ruch.',
  ]),
  E('rdl', 'Rumuński martwy ciąg', 'Nogi', 'Sztanga', ['hamstrings', 'glutes'], ['lower_back', 'forearms'], [
    'Biodra cofają się do tyłu, kolana lekko ugięte.',
    'Sztanga sunie po udach – czuj rozciąganie tyłu ud.',
  ]),
  E('lunges', 'Wykroki z hantlami', 'Nogi', 'Hantle', ['quads', 'glutes'], ['hamstrings', 'adductors'], [
    'Długi krok, tylne kolano prawie dotyka podłogi.',
    'Tułów wyprostowany.',
  ]),
  E('bulgarian', 'Przysiad bułgarski', 'Nogi', 'Hantle', ['quads', 'glutes'], ['adductors', 'hamstrings'], [
    'Tylna stopa na ławce, przednia ok. 60 cm przed nią.',
    'Pochylenie tułowia = więcej pośladków.',
  ]),
  E('leg_ext', 'Prostowanie nóg na maszynie', 'Nogi', 'Maszyna', ['quads'], [], [
    'Oś maszyny na wysokości kolan.',
    'Przytrzymaj chwilę wyprost na górze.',
  ]),
  E('leg_curl', 'Uginanie nóg na maszynie', 'Nogi', 'Maszyna', ['hamstrings'], ['calves'], [
    'Biodra dociśnięte do ławki.',
    'Powolna faza ekscentryczna (3 s).',
  ]),
  E('adductor', 'Przywodzenie nóg na maszynie', 'Nogi', 'Maszyna', ['adductors'], [], [
    'Ruch powolny i kontrolowany, bez odbijania ciężaru.',
    'Pracuj w zakresie, w którym nie czujesz bólu w pachwinie.',
  ]),
  E('hip_thrust', 'Hip thrust', 'Nogi', 'Sztanga', ['glutes'], ['hamstrings', 'quads'], [
    'Łopatki oparte o ławkę, broda przy klatce.',
    'Na górze mocno spnij pośladki, bez przeprostu w lędźwiach.',
  ]),
  E('calf_raise', 'Wspięcia na palce stojąc', 'Nogi', 'Maszyna', ['calves'], [], [
    'Pełen zakres: rozciągnij łydkę na dole, pauza na górze.',
  ]),
  E('seated_calf', 'Wspięcia na palce siedząc', 'Nogi', 'Maszyna', ['calves'], [], [
    'Wersja siedząca mocniej angażuje mięsień płaszczkowaty.',
  ]),

  // BARKI
  E('ohp', 'Wyciskanie żołnierskie (OHP)', 'Barki', 'Sztanga', ['shoulders'], ['triceps', 'traps', 'abs'], [
    'Napnij pośladki i brzuch, nie odchylaj się do tyłu.',
    'Po minięciu czoła wsuń głowę „pod” sztangę.',
  ]),
  E('db_press', 'Wyciskanie hantli nad głowę siedząc', 'Barki', 'Hantle', ['shoulders'], ['triceps'], [
    'Oparcie pod kątem ok. 80–90°.',
    'Opuszczaj hantle do wysokości uszu.',
  ]),
  E('arnold', 'Wyciskanie Arnolda', 'Barki', 'Hantle', ['shoulders'], ['triceps'], [
    'Zacznij z dłońmi do siebie, obracaj je w trakcie wyciskania.',
  ]),
  E('lateral_raise', 'Unoszenie hantli bokiem', 'Barki', 'Hantle', ['shoulders'], ['traps'], [
    'Prowadź ruch łokciami, unoś do wysokości barków.',
    'Lżejszy ciężar, czysta technika, bez bujania.',
  ]),
  E('front_raise', 'Unoszenie hantli przodem', 'Barki', 'Hantle', ['shoulders'], ['chest'], [
    'Unoś do wysokości oczu, kontroluj opuszczanie.',
  ]),
  E('rear_fly', 'Odwrotne rozpiętki w opadzie', 'Barki', 'Hantle', ['rear_delts'], ['traps'], [
    'Tułów niemal równolegle do podłogi.',
    'Unoś ręce na boki, małe ciężary.',
  ]),
  E('upright_row', 'Wiosłowanie sztangą wzdłuż tułowia', 'Barki', 'Sztanga', ['shoulders', 'traps'], ['biceps'], [
    'Chwyt szerszy niż barki – łagodniej dla stawów.',
    'Łokcie prowadzą ruch, do wysokości barków.',
  ]),

  // RAMIONA
  E('bb_curl', 'Uginanie ramion ze sztangą', 'Ramiona', 'Sztanga', ['biceps'], ['forearms'], [
    'Łokcie przyklejone do tułowia.',
    'Bez bujania tułowiem.',
  ]),
  E('db_curl', 'Uginanie ramion z hantlami', 'Ramiona', 'Hantle', ['biceps'], ['forearms'], [
    'Supinuj (obracaj) nadgarstek w trakcie unoszenia.',
  ]),
  E('hammer', 'Uginanie młotkowe', 'Ramiona', 'Hantle', ['biceps', 'forearms'], [], [
    'Chwyt neutralny (kciuki do góry).',
    'Buduje mięsień ramienny i przedramiona.',
  ]),
  E('preacher', 'Uginanie na modlitewniku', 'Ramiona', 'Sztanga', ['biceps'], [], [
    'Nie prostuj łokcia do końca z ciężarem – chroni ścięgno.',
  ]),
  E('pushdown', 'Prostowanie ramion na wyciągu', 'Ramiona', 'Wyciąg', ['triceps'], [], [
    'Łokcie nieruchomo przy tułowiu.',
    'Pełny wyprost na dole.',
  ]),
  E('skullcrusher', 'Wyciskanie francuskie leżąc', 'Ramiona', 'Sztanga', ['triceps'], [], [
    'Opuszczaj sztangę za czoło, łokcie skierowane w sufit.',
  ]),
  E('overhead_ext', 'Prostowanie ramion z hantlem nad głową', 'Ramiona', 'Hantle', ['triceps'], [], [
    'Rozciąga długą głowę tricepsa – zejdź nisko za głowę.',
  ]),
  E('cgbp', 'Wyciskanie wąsko', 'Ramiona', 'Sztanga', ['triceps', 'chest'], ['shoulders'], [
    'Chwyt na szerokość barków, łokcie blisko tułowia.',
  ]),
  E('wrist_curl', 'Uginanie nadgarstków', 'Ramiona', 'Sztanga', ['forearms'], [], [
    'Przedramiona oparte o uda lub ławkę.',
  ]),

  // BRZUCH
  E('plank', 'Deska (plank)', 'Brzuch', 'Masa ciała', ['abs'], ['obliques', 'shoulders', 'lower_back'], [
    'Ciało w linii prostej, pośladki napięte.',
    'Wpisuj czas w sekundach.',
  ], 't'),
  E('side_plank', 'Deska boczna', 'Brzuch', 'Masa ciała', ['obliques'], ['abs', 'glutes'], [
    'Biodra wysoko, ciało w jednej linii.',
    'Wpisuj czas w sekundach.',
  ], 't'),
  E('crunch', 'Brzuszki (spięcia)', 'Brzuch', 'Masa ciała', ['abs'], ['obliques'], [
    'Odrywaj tylko łopatki, nie ciągnij głowy rękami.',
  ], 'bw'),
  E('hanging_leg', 'Unoszenie nóg w zwisie', 'Brzuch', 'Drążek', ['abs'], ['obliques', 'forearms'], [
    'Podwijaj miednicę, nie tylko unoś nogi.',
    'Bez bujania.',
  ], 'bw'),
  E('cable_crunch', 'Allahy (spięcia na wyciągu)', 'Brzuch', 'Wyciąg', ['abs'], ['obliques'], [
    'Zwijaj tułów łokciami do kolan, biodra nieruchome.',
  ]),
  E('russian_twist', 'Russian twist', 'Brzuch', 'Masa ciała', ['obliques'], ['abs'], [
    'Skręt wykonuje tułów, nie tylko ręce.',
  ], 'bw'),
  E('ab_wheel', 'Wałek do brzucha (ab wheel)', 'Brzuch', 'Wałek', ['abs'], ['lats', 'obliques', 'shoulders'], [
    'Nie pozwól, by lędźwia opadły – brzuch cały czas napięty.',
  ], 'bw'),
];

export const DEFAULT_TEMPLATES = [
  { id: 'tpl_fbw_a', name: 'FBW – A', builtin: true, exercises: ['squat', 'bench', 'barbell_row', 'ohp', 'plank'] },
  { id: 'tpl_fbw_b', name: 'FBW – B', builtin: true, exercises: ['deadlift', 'incline_db', 'pullup', 'lunges', 'hanging_leg'] },
  { id: 'tpl_push', name: 'Push (klatka, barki, triceps)', builtin: true, exercises: ['bench', 'incline_db', 'ohp', 'lateral_raise', 'pushdown', 'overhead_ext'] },
  { id: 'tpl_pull', name: 'Pull (plecy, biceps)', builtin: true, exercises: ['deadlift', 'pullup', 'barbell_row', 'face_pull', 'bb_curl', 'hammer'] },
  { id: 'tpl_legs', name: 'Legs (nogi)', builtin: true, exercises: ['squat', 'rdl', 'leg_press', 'leg_curl', 'calf_raise', 'cable_crunch'] },
  { id: 'tpl_upper', name: 'Góra ciała', builtin: true, exercises: ['bench', 'barbell_row', 'db_press', 'lat_pulldown', 'db_curl', 'pushdown'] },
  { id: 'tpl_lower', name: 'Dół ciała', builtin: true, exercises: ['squat', 'rdl', 'bulgarian', 'leg_ext', 'seated_calf', 'ab_wheel'] },
];

export const QUOTES = [
  { t: 'Nie musisz być świetny, żeby zacząć. Ale musisz zacząć, żeby być świetny.' },
  { t: 'Ból, który czujesz dziś, będzie siłą, którą poczujesz jutro.' },
  { t: 'Najtrudniejszy ciężar do podniesienia to ten z kanapy.' },
  { t: 'Dyscyplina to robienie tego, co trzeba, nawet gdy nie masz ochoty.' },
  { t: 'Każde powtórzenie się liczy. Każdy trening to krok do przodu.' },
  { t: 'Twoje ciało osiągnie wszystko, w co uwierzy twój umysł.' },
  { t: 'Motywacja pozwala zacząć. Nawyk sprawia, że idziesz dalej.' },
  { t: 'Nie porównuj się z innymi. Porównuj się z tym, kim byłeś wczoraj.' },
  { t: 'Zmęczenie mija. Duma zostaje.' },
  { t: 'Trening, którego żałujesz, to ten, którego nie zrobiłeś.' },
  { t: 'Małe postępy to wciąż postępy.' },
  { t: 'Siła nie pochodzi z wygrywania. Pochodzi z walki.' },
  { t: 'Wymówki nie spalają kalorii.' },
  { t: 'Rób to dla siebie za pół roku.' },
  { t: 'Najlepszy moment na trening był wczoraj. Drugi najlepszy jest teraz.' },
  { t: 'Wyniki przychodzą do tych, którzy się nie poddają.' },
  { t: 'Silne ciało, silna głowa.' },
  { t: 'Nie licz dni. Spraw, żeby dni się liczyły.', a: 'Muhammad Ali' },
  { t: 'Nienawidziłem każdej minuty treningu, ale mówiłem sobie: nie poddawaj się. Cierp teraz i żyj resztę życia jako mistrz.', a: 'Muhammad Ali' },
  { t: 'Ostatnie trzy, cztery powtórzenia sprawiają, że mięsień rośnie.', a: 'Arnold Schwarzenegger' },
  { t: 'Siła nie pochodzi z fizycznych możliwości. Pochodzi z niezłomnej woli.', a: 'Mahatma Gandhi' },
  { t: 'Jesteśmy tym, co w swoim życiu powtarzamy. Doskonałość nie jest jednorazowym aktem, lecz nawykiem.', a: 'Will Durant (o Arystotelesie)' },
  { t: 'Sukces to suma małych wysiłków powtarzanych dzień po dniu.', a: 'Robert Collier' },
  { t: 'To nigdy nie robi się łatwiejsze. Ty stajesz się lepszy.' },
  { t: 'Pot to po prostu tłuszcz, który płacze.' },
  { t: 'Twój jedyny limit to ty sam.' },
  { t: 'Kiedy chcesz się poddać, przypomnij sobie, dlaczego zacząłeś.' },
  { t: 'Nie trenujesz, żeby być lepszym od innych. Trenujesz, żeby być lepszym od siebie.' },
  { t: 'Konsekwencja wygrywa z intensywnością.' },
  { t: 'Godzina treningu to tylko 4% twojego dnia. Bez wymówek.' },
  { t: 'Ciało słyszy wszystko, co mówi umysł. Mów mu dobre rzeczy.' },
  { t: 'Ciężar zawsze jest uczciwy. 100 kg to zawsze 100 kg.' },
  { t: 'Zacznij tam, gdzie jesteś. Użyj tego, co masz. Zrób, co możesz.', a: 'Arthur Ashe' },
  { t: 'Upadek to część treningu. Wstawanie – to cały trening.' },
  { t: 'Dziś zrób to, czego inni nie chcą, a jutro będziesz mieć to, czego inni nie mają.' },
  { t: 'Nie szukaj motywacji. Zbuduj nawyk.' },
  { t: 'Progres, nie perfekcja.' },
  { t: 'Trudne dni budują silnych ludzi.' },
  { t: 'Każdy mistrz był kiedyś początkującym, który się nie poddał.' },
  { t: 'Twoja przyszła sylwetka dziękuje ci za dzisiejszy trening.' },
];
