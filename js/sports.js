// Atlas pracy mięśni w sportach: poziomy 0–3 dla każdej partii (0 – prawie nie, 3 – najmocniej).
// Opis źródeł i pewności każdej oceny jest w SPORT_EV.
export const SPORT_RAMP = ['#3d4453', '#8f432e', '#c24c2f', '#ff8f5f'];
export const SPORT_LV = ['Prawie nie', 'Lekko', 'Mocno', 'Najmocniej'];

/* ---------- ILCA: wzór dla ILCA 6, różnice klas jako przesunięcia ---------- */
export const WINDS = [
  { short: 'Słaby', btn: 'Słaby', name: 'Słaby wiatr', kn: '0–6 węzłów',
    desc: 'Siedzisz w łódce lub na burcie, łódka lekko przechylona na zawietrzną, ciało z przodu. Bez wybalastowania. Najwięcej ruchu dają zwroty z przechyłem (roll tack i roll gybe), w których pracują nogi i brzuch. Wysiłek mały, głównie statyczna, skulona pozycja.',
    m: { quads: 1, glutes: 1, abs: 1, lower_back: 1, forearms: 1 },
    gym: 'mobilność bioder i odcinka piersiowego, plank, przysiady z masą ciała (szybkie wstawanie jak w roll tacku)' },
  { short: 'Średni', btn: 'Średni', name: 'Średni wiatr', kn: '7–11 węzłów',
    desc: 'Zaczyna się wybalastowanie na taśmie: najpierw na ugiętych kolanach, przy górnej granicy już pełne. Szot coraz cięższy. Z wiatrem, gdy sędziowie wywieszą flagę O (zwykle od ok. 10 węzłów), wolno pompować żaglem i bujać łódką.',
    m: { quads: 2, abs: 2, obliques: 1, lower_back: 1, forearms: 2, biceps: 1, lats: 1, rear_delts: 1 },
    gym: 'przysiad przy ścianie (krzesełko) 1–3 min, wyprosty nóg na maszynie z zatrzymaniem, brzuch na ławce rzymskiej, wiosłowanie, zwis na drążku' },
  { short: 'Mocny', btn: 'Mocny', name: 'Mocny wiatr', kn: '12–17 węzłów',
    desc: 'Pełne wybalastowanie na prawie prostych nogach przez całą halsówkę: uda i brzuch pracują statycznie na bardzo wysokim poziomie, a ręce cały czas luzują i wybierają szot na falach. Z wiatrem ślizg, pompowanie na falach i balansowanie ciałem.',
    m: { quads: 3, abs: 3, obliques: 2, lower_back: 2, forearms: 3, biceps: 2, lats: 2, rear_delts: 2, shoulders: 1, traps: 1, glutes: 1 },
    gym: 'izometria ud i brzucha w długich seriach (2–3 min), martwy ciąg, wiosłowanie i ściąganie drążka, uginanie ramion, chwyt (farmer walk), interwały na rowerze' },
  { short: 'B. mocny', btn: 'Bardzo mocny', name: 'Bardzo mocny wiatr', kn: 'powyżej 18 węzłów',
    desc: 'Łódka jest przepowerowana: maksymalne wybalastowanie, mocno napięty obciągacz bomu i cunningham, ciągłe luzowanie szota w szkwałach. Z wiatrem walka o kontrolę: ciało przesunięte do tyłu, sterowanie na falach, ryzyko wywrotki na nawietrzną. Najbardziej obciążone są uda, brzuch, chwyt i plecy.',
    m: { quads: 3, abs: 3, obliques: 3, lower_back: 2, forearms: 3, biceps: 2, lats: 3, rear_delts: 2, shoulders: 1, traps: 1, glutes: 1, hamstrings: 1 },
    gym: 'jak przy mocnym wietrze, plus siła ogólna (przysiad, martwy ciąg, podciąganie), plank boczny i dłuższe interwały – wyścig w takim wietrze to ciągły wysiłek bliski maksimum' },
];
export const CLASSES = [
  { id: '4', name: 'ILCA 4', sail: '4,7 m²', kg: 'ok. 50–65 kg, głównie młodzież',
    note: 'Mały żagiel i lekki, często jeszcze rosnący żeglarz. Pełne wybalastowanie zaczyna się wcześniej, już przy średnim wietrze, ale siły na szocie są najmniejsze.',
    d: [{}, { quads: 1, abs: 1 }, { biceps: -1 }, {}] },
  { id: '6', name: 'ILCA 6', sail: '5,76 m²', kg: 'ok. 60–75 kg, kobiety i juniorzy',
    note: 'Klasa olimpijska kobiet. Żagiel jest dobrany do lżejszych zawodników tak, że obciążenie wypada podobnie jak w ILCA 7. To wzorzec, od którego liczone są pozostałe klasy.',
    d: [{}, {}, {}, {}] },
  { id: '7', name: 'ILCA 7', sail: '7,06 m²', kg: 'ok. 75–85+ kg, mężczyźni',
    note: 'Największy żagiel i najcięższy szot. Względem wagi obciążenie nóg i brzucha jest podobne jak w ILCA 6, ale przy mocnym wietrze więcej pracuje góra ciała przy wybieraniu szota: biceps, najszerszy grzbietu i tył barków.',
    d: [{}, {}, { biceps: 1, lats: 1 }, { biceps: 1, rear_delts: 1 }] },
];
export const ilcaLevels = (c, w) => { const o = { ...WINDS[w].m }; for (const [k, v] of Object.entries(CLASSES[c].d[w])) o[k] = Math.max(0, Math.min(3, (o[k] || 0) + v)); return o; };

/* ---------- pozostałe sporty ---------- */
export const SPORTS = [
  { id: 'ilca', name: 'Żeglarstwo ILCA' },
  { id: 'wingfoil', name: 'Wingfoil', v: [
    { short: 'Słaby', name: 'Słaby wiatr', sub: 'ok. 8–14 węzłów', desc: 'Żeby wyjść na foil, trzeba długo pompować skrzydłem i deską. Najcięższe warunki dla nóg i barków, do tego duży wysiłek tlenowy.',
      m: { quads: 3, glutes: 3, lats: 3, shoulders: 3, calves: 2, rear_delts: 2, hamstrings: 2, forearms: 2, abs: 2, traps: 1, lower_back: 1, triceps: 1, biceps: 1, obliques: 1, chest: 1 },
      gym: 'przysiady i wykroki, skoki, wiosłowanie, ściąganie drążka, wyciskanie nad głowę, interwały' },
    { short: 'Średni', name: 'Średni wiatr', sub: 'ok. 15–22 węzłów', desc: 'Wyjście na foil jest łatwe, potem głównie trzymasz skrzydło i balansujesz. Chwyt, brzuch i uda w ugiętej postawie pracują cały czas; łydki stale korygują foil.',
      m: { forearms: 3, abs: 2, obliques: 2, quads: 3, calves: 2, shoulders: 2, rear_delts: 2, glutes: 2, lower_back: 1, traps: 1, biceps: 1, hamstrings: 1 },
      gym: 'zwis na drążku, farmer walk, plank i Pallof press, przysiad przy ścianie, wspięcia na palce, wznosy bokiem w długich seriach' },
    { short: 'Silny', name: 'Silny i porywisty wiatr', sub: 'powyżej 25 węzłów', desc: 'Skrzydło mocno ciągnie, trzeba je odpuszczać i trzymać się w odchyleniu. Najmocniej pracują chwyt, tył barków, plecy i brzuch, a nogi amortyzują krótką, twardą falę.',
      m: { forearms: 3, rear_delts: 3, shoulders: 2, lower_back: 2, abs: 3, obliques: 2, quads: 3, calves: 2, traps: 2, lats: 2, glutes: 2, hamstrings: 1, biceps: 2 },
      gym: 'face pull, odwrotne rozpiętki, martwy ciąg, wiosłowanie, zwis na drążku, przysiad bułgarski, plank boczny' },
    { short: 'Fale', name: 'Fale / downwind', sub: 'napęd daje fala', desc: 'Skrzydło często wisi luźno w jednej ręce, a deskę napędza fala i pompowanie nogami. Pracują głównie nogi i pośladki, a brzuch przy skrętach na fali.',
      m: { quads: 3, glutes: 3, calves: 2, obliques: 2, hamstrings: 2, abs: 1, lower_back: 1, shoulders: 1, forearms: 1 },
      gym: 'przysiady, wykroki, przysiad bułgarski, hip thrust, skoki, wspięcia na palce, rotacje z gumą' },
  ] },
  { id: 'bieganie', name: 'Bieganie', v: [
    { short: 'Spokojny', name: 'Bieg spokojny', sub: 'tempo rozmowy, długi dystans', desc: 'Przy wolnym i średnim tempie największą siłę dają łydki (płaszczkowaty i brzuchaty), które unoszą ciało przy każdym kroku. Czworogłowe amortyzują lądowanie. Ręce pracują lekko.',
      m: { calves: 3, quads: 2, glutes: 2, hamstrings: 2, adductors: 1, abs: 1, obliques: 1, lower_back: 1, shoulders: 1 },
      gym: 'wspięcia na palce (też na jednej nodze i z ugiętym kolanem), przysiady, wykroki, hip thrust, plank' },
    { short: 'Sprint', name: 'Sprint', sub: 'maksymalna prędkość', desc: 'Przy dużej prędkości główną rolę przejmują mięśnie biodra: tył uda i pośladki szybko przenoszą nogę, a zginacze biodra ją wyrzucają. Tył uda najmocniej pracuje pod koniec wymachu, gdy hamuje goleń – stąd częste naderwania. Mocna praca rąk i brzucha.',
      m: { hamstrings: 3, glutes: 3, quads: 3, calves: 3, adductors: 2, abs: 2, obliques: 2, lower_back: 2, shoulders: 2, rear_delts: 1, lats: 1 },
      gym: 'nordic curl, martwy ciąg na prostych nogach, hip thrust, skoki, przysiad, wspięcia na palce' },
    { short: 'Pod górę', name: 'Bieg pod górę', sub: 'podbiegi, trail', desc: 'Pochylona sylwetka i wypychanie ciała w górę: najmocniej pośladki, łydki i czworogłowe. Plecy trzymają pochylenie, ręce pracują mocniej niż na płaskim.',
      m: { glutes: 3, calves: 3, quads: 3, hamstrings: 2, lower_back: 1, shoulders: 1, abs: 1, adductors: 1 },
      gym: 'wejścia na skrzynię, wykroki, przysiad bułgarski, wspięcia na palce, hip thrust' },
    { short: 'Z górki', name: 'Bieg z górki', sub: 'zbiegi', desc: 'Czworogłowe hamują każdy krok, pracując ekscentrycznie (wydłużając się pod obciążeniem). To ten rodzaj pracy powoduje największe zakwasy dzień–dwa później. Brzuch stabilizuje tułów.',
      m: { quads: 3, glutes: 2, calves: 2, abs: 1, hamstrings: 1, lower_back: 1, adductors: 1 },
      gym: 'powolne opuszczanie w przysiadzie i wykroku (3–4 s), zejścia ze skrzyni, przysiad na jednej nodze' },
  ] },
  { id: 'plywanie', name: 'Pływanie', v: [
    { short: 'Kraul', name: 'Kraul (styl dowolny)', sub: 'ręce dają ok. 85–90% napędu', desc: 'Napęd daje głównie pociągnięcie ręką: najszerszy grzbietu i klatka ciągną wodę, triceps kończy ruch wypchnięciem. Barki przenoszą rękę nad wodą. Nogi głównie stabilizują i trzymają ciało poziomo; brzuch pracuje przy obrotach tułowia.',
      m: { lats: 3, triceps: 3, shoulders: 3, chest: 2, rear_delts: 2, obliques: 2, traps: 1, forearms: 1, abs: 1, quads: 1, biceps: 1, lower_back: 1, glutes: 1, hamstrings: 1 },
      gym: 'ściąganie drążka, pullover, wyprosty ramion na wyciągu, face pull, rotacje zewnętrzne z gumą, plank' },
    { short: 'Żabka', name: 'Żabka (styl klasyczny)', sub: 'większość napędu z nóg', desc: 'Najwięcej napędu daje kopnięcie żabkowe: czworogłowe prostują kolana, przywodziciele zamykają nogi, pośladki prostują biodra. Ręce zagarniają wodę do środka – mocno pracuje klatka. Plecy unoszą tułów do wdechu.',
      m: { quads: 3, adductors: 3, chest: 3, glutes: 2, lats: 2, shoulders: 2, lower_back: 2, hamstrings: 1, biceps: 1, forearms: 1, abs: 1, triceps: 1, traps: 1, calves: 1 },
      gym: 'przysiad szeroki (sumo), przywodzenie na maszynie, rozpiętki, ściąganie drążka, superman na plecy' },
  ] },
  { id: 'wspinaczka', name: 'Wspinaczka', v: [
    { short: 'Pion / połóg', name: 'Ściana pionowa i połóg', sub: 'ciężar głównie na nogach', desc: 'Na pionie i połogu ciało niosą nogi: łydki trzymają stanie na palcach i tarcie, uda i pośladki wypychają ciało w górę. Ręce głównie utrzymują równowagę; chwyt pracuje, ale dużo słabiej niż w przewieszeniu.',
      m: { forearms: 2, calves: 3, quads: 2, glutes: 2, lats: 1, biceps: 1, shoulders: 1, triceps: 1, abs: 1, lower_back: 1, adductors: 1 },
      gym: 'zwis na drążku, wspięcia na palce, przysiad na jednej nodze, wejścia na skrzynię, mobilność bioder' },
    { short: 'Przewieszenie', name: 'Przewieszenie i bouldering', sub: 'ciężar na rękach i brzuchu', desc: 'Im bardziej przewieszona ściana, tym mocniej pracują prawie wszystkie mięśnie. Najwięcej: zginacze palców, najszerszy grzbietu i biceps, a brzuch trzyma nogi na stopniach. Haki piętą okazjonalnie angażują tył uda.',
      m: { forearms: 3, lats: 3, biceps: 3, abs: 2, obliques: 2, rear_delts: 2, traps: 2, shoulders: 2, lower_back: 1, glutes: 1, hamstrings: 1, chest: 1, triceps: 1, quads: 1, calves: 1 },
      gym: 'podciąganie, zwis na drążku, unoszenie nóg w zwisie, face pull, uginanie ramion młotkowe, pompki (dla równowagi barków)' },
  ] },
  { id: 'kolarstwo', name: 'Kolarstwo', v: [
    { short: 'Płasko', name: 'Jazda na siodle', sub: 'płasko, równe tempo', desc: 'Główną moc dają czworogłowe i pośladki przy nacisku na pedał w dół. Łydki przenoszą siłę na pedał, tył uda pracuje w dolnej części obrotu. Plecy i brzuch trzymają pochyloną sylwetkę.',
      m: { quads: 3, glutes: 3, calves: 2, hamstrings: 2, lower_back: 1, adductors: 1, forearms: 1 },
      gym: 'przysiad, wykroki, hip thrust, martwy ciąg rumuński, wspięcia na palce, plank' },
    { short: 'Podjazd', name: 'Podjazd na stojąco', sub: 'stromo, poza siodłem', desc: 'Na stojąco mocniej pracują pośladki i czworogłowe, a prostowniki grzbietu, brzuch i biceps trzymają tułów nad kierownicą. Ręce ciągną kierownicę lekko, do nogi, która naciska – to praca stabilizująca, nie siłowa.',
      m: { quads: 3, glutes: 3, calves: 2, hamstrings: 2, lower_back: 2, biceps: 1, forearms: 1, abs: 1, triceps: 1, lats: 1, adductors: 1 },
      gym: 'przysiad bułgarski, wejścia na skrzynię, hip thrust, plank' },
  ] },
  { id: 'wioslarstwo', name: 'Wioślarstwo', v: [
    { short: 'Łódź / ergometr', name: 'Wiosłowanie', sub: 'łódź lub ergometr', desc: 'Pociągnięcie zaczynają nogi (ok. połowa mocy), potem otwiera się tułów, a na końcu ręce dociągają wiosło. Prostowniki grzbietu przenoszą siłę z nóg na ręce. Najszerszy grzbietu i tył barków kończą ruch.',
      m: { quads: 3, glutes: 3, hamstrings: 3, lower_back: 3, lats: 3, rear_delts: 2, traps: 2, biceps: 2, forearms: 2, abs: 2, calves: 1 },
      gym: 'martwy ciąg, przysiad, wiosłowanie sztangą, ściąganie drążka, face pull, plank' },
  ] },
  { id: 'kajak', name: 'Kajak', v: [
    { short: 'Kajak', name: 'Kajakarstwo', sub: 'wiosło dwupióre', desc: 'Siła płynie z obrotu tułowia: skośne brzucha i najszerszy grzbietu ciągną pióro, górna ręka wypycha wiosło (triceps, klatka, przód barków). Nogi naciskają podnóżek po stronie pociągnięcia – w kajaku sportowym mocno, w turystycznym słabiej.',
      m: { lats: 3, obliques: 3, shoulders: 2, rear_delts: 2, triceps: 2, chest: 2, biceps: 1, forearms: 1, traps: 1, abs: 1, lower_back: 1, quads: 1, glutes: 1 },
      gym: 'wiosłowanie, ściąganie drążka, rotacje z wyciągiem (woodchop), wyciskanie, Pallof press' },
  ] },
  { id: 'narty', name: 'Narciarstwo', v: [
    { short: 'Zjazdowe', name: 'Narciarstwo zjazdowe', sub: 'skręty cięte', desc: 'Czworogłowe pracują w półprzysiadzie statycznie i ekscentrycznie, a w skręcie zewnętrzna noga przyjmuje kilkukrotność ciężaru ciała. Pośladki i przywodziciele prowadzą kolana i krawędzie, brzuch stabilizuje tułów.',
      m: { quads: 3, glutes: 3, hamstrings: 2, adductors: 2, abs: 2, obliques: 1, lower_back: 1, calves: 1 },
      gym: 'przysiad przy ścianie, przysiad, wykroki boczne, skoki boczne, przysiad na jednej nodze, plank boczny' },
  ] },
];

export const SPORT_EV = {
  ilca: { c: 3, t: [
    ['Uda i brzuch', 3, 'Przy wybalastowaniu czworogłowe pracują statycznie na poziomie ok. 30–40% siły maksymalnej, z chwilami powyżej 100%. W badaniu z 2025 r. najbardziej aktywny był mięsień prosty brzucha (ok. 46%). Pracują też zginacze biodra i piszczelowy przedni (stopa pod taśmą) – tych mięśni nie ma na modelu.'],
    ['Kurs na wiatr i z wiatrem', 3, 'Na halsówce tętno jest wyższe niż z wiatrem. Pompowanie (przy fladze O) podnosi tętno i angażuje barki oraz plecy, a nogi po nim są bardziej zmęczone następnego dnia.'],
    ['Różnice między klasami', 1, 'To mój model: klasy są dobrane tak, żeby żeglarz pasujący wagą miał podobne obciążenie. Różnice w mapach (wcześniejsze wybalastowanie w ILCA 4, cięższy szot w ILCA 7) wynikają z rozmiaru żagla i wagi zawodników, nie z pomiarów.'],
    ['Granice wiatru', 2, 'Progi w węzłach są orientacyjne. Moment, w którym zaczyna się wybalastowanie i przepowerowanie, zależy od wagi, wzrostu i techniki.'],
  ], src: [['Rogge tribute: muscle activity and fatigue during hiking', 'https://www.researchgate.net/publication/315416844_Tribute_to_Dr_Jacques_Rogge_muscle_activity_and_fatigue_during_hiking_in_Olympic_dinghy_sailing'], ['Hiking position in Laser class sailing (2025)', 'https://doi.org/10.3390/app15189853'], ['Pumping maneuver in Laser-class sailing (2026)', 'https://doi.org/10.3390/sports14030113'], ['Workload demands of Laser regattas', 'https://www.researchgate.net/publication/352305768_Workload_demands_of_laser_class_sailing_regattas'], ['Laser 4.7 / Radial / Laser – Wikipedia', 'https://en.wikipedia.org/wiki/Laser_Radial']] },
  wingfoil: { c: 2, t: [
    ['Brak badań samego wingfoila', 1, 'Nie ma jeszcze pomiarów pracy mięśni w wingfoilu. Mapy opieram na windsurfingu na foilu, kitesurfingu, żeglarstwie i surfingu.'],
    ['Nogi', 3, 'Statyczna praca czworogłowych to główne zmęczenie nóg w kitesurfingu i żeglarstwie. Przy pompowaniu na foilu kolano zgina się o ok. 60°. W surfingu głównymi mięśniami nóg były łydki i czworogłowe.'],
    ['Pompowanie', 2, 'W pompowaniu w windsurfingu kluczowe były m.in. pośladkowy wielki, dwugłowy i prosty uda oraz triceps.'],
  ], src: [['iQfoil pumping technique (PubMed)', 'https://pubmed.ncbi.nlm.nih.gov/42576689/'], ['Muscle synergy of pumping in windsurfers', 'https://www.nature.com/articles/s41598-025-34222-w'], ['Simulating surfing with optimal control', 'https://link.springer.com/article/10.1007/s11044-025-10071-3'], ['Physiological demand in kitesurfing', 'https://www.researchgate.net/publication/23305772_Assessment_of_physiological_demand_in_kitesurfing']] },
  bieganie: { c: 3, t: [
    ['Łydki przy wolnym tempie, biodra w sprincie', 3, 'Do ok. 7 m/s (ok. 25 km/h) najwięcej siły podporowej dają łydki (płaszczkowaty i brzuchaty). Powyżej tej prędkości przyspieszanie zależy głównie od zginaczy i prostowników biodra: biodrowo-lędźwiowego, pośladkowego wielkiego i tyłu uda.'],
    ['Z górki', 3, 'Zbieganie to praca ekscentryczna czworogłowych – dobrze znana przyczyna zakwasów (DOMS).'],
  ], src: [['Dorn, Schache, Pandy 2012 – Muscular strategy shift in human running', 'https://pubmed.ncbi.nlm.nih.gov/22573774/']] },
  plywanie: { c: 3, t: [
    ['Kraul', 3, 'Ręce dają ok. 85–90% napędu, nogi ok. 10–15%. Przy zmęczeniu rośnie aktywność najszerszego grzbietu i tricepsa.'],
    ['Żabka', 3, 'Większość napędu dają mięśnie dolnej części ciała; góra ciała pracuje słabiej niż w kraulu.'],
  ], src: [['EMG w czterech stylach pływackich – przegląd systematyczny', 'https://www.researchgate.net/publication/272153123_Electromyography_in_the_four_competitive_swimming_strokes_A_systematic_review'], ['Front crawl vs breaststroke (Frontiers 2021)', 'https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2021.644765/full'], ['Biomechanics of competitive swimming strokes', 'https://www.intechopen.com/chapters/19665']] },
  wspinaczka: { c: 3, t: [
    ['Chwyt i plecy', 3, 'Najwyższą aktywność ma zginacz powierzchowny palców, potem biceps i najszerszy grzbietu.'],
    ['Kąt ściany', 2, 'Na bardziej stromej ścianie rośnie aktywność większości mięśni, także nóg i tułowia. Mapa połogu jest bardziej szacunkowa niż mapa przewieszenia.'],
  ], src: [['Muscle excitation at different wall angles (2025)', 'https://link.springer.com/article/10.1007/s00421-025-06047-y'], ['Upper extremity EMG during bouldering', 'https://www.researchgate.net/publication/377302606_Upper_Extremity_Electromyography_During_Bouldering_Research_Report']] },
  kolarstwo: { c: 2, t: [['Nogi', 3, 'Czworogłowe (obszerne) i pośladkowy wielki to główne źródło mocy przy pedałowaniu.'], ['Na stojąco', 3, 'W badaniu podjazdów (Duc i in. 2008) jazda na stojąco zwiększała aktywność pośladkowego, czworogłowych, dwugłowego uda, bicepsa, prostego brzucha i prostowników grzbietu. Najszerszego grzbietu nie mierzono – dlatego ma tylko „lekko”, i tylko na stojąco.']], src: [['Duc i in. 2008 – uphill cycling, seated vs standing', 'https://pubmed.ncbi.nlm.nih.gov/17123833/'], ['Seated vs standing uphill cycling (2020)', 'https://pubmed.ncbi.nlm.nih.gov/32922629/']] },
  wioslarstwo: { c: 2, t: [['Ogólna biomechanika', 2, 'Według analiz mocy w wioślarstwie nogi dają ok. połowy mocy pociągnięcia, tułów ok. 1/3, ręce resztę. Do tego sportu nie szukałem osobnych źródeł.']], src: [] },
  kajak: { c: 2, t: [['Ogólna biomechanika', 2, 'Rotacja tułowia i praca najszerszego grzbietu to podstawa techniki kajakowej. Udział nóg mocno zależy od rodzaju kajaka. Do tego sportu nie szukałem osobnych źródeł.']], src: [] },
  narty: { c: 2, t: [['Ogólna biomechanika', 2, 'Dominacja czworogłowych (praca statyczna i ekscentryczna) i pośladków to typowy obraz w narciarstwie. Pracuje też piszczelowy przedni (dociskanie cholewki), którego nie ma na modelu. Do tego sportu nie szukałem osobnych źródeł.']], src: [] },
};
