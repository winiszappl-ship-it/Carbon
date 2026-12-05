# Carbon – dziennik siłowni

Aplikacja webowa (PWA) do zapisywania treningów siłowych i śledzenia postępów. Można ją zainstalować na telefonie i używać offline. Nie ma backendu: wszystkie dane zostają na urządzeniu (localStorage).

## Funkcje

- **Trening**: start z pustego treningu, z szablonu (FBW, Push/Pull/Legs, Góra/Dół) albo przez powtórzenie poprzedniego. Przy każdej serii widać wynik z ostatniego razu. Seria odhaczona z pustymi polami przejmuje poprzednie wartości. Po każdej serii startuje timer przerwy z dźwiękiem i wibracją. Własne szablony.
- **Wcześniejsze treningi**: trening zrobiony bez telefonu można dopisać później. Wybierasz datę, godzinę, czas trwania oraz szablon albo poprzedni trening jako punkt wyjścia, a potem wpisujesz serie. Każdy zapisany trening można też edytować (serie, datę, czas trwania).
- **Mięśnie w tym tygodniu** (ekran Start): sylwetka z partiami pokolorowanymi według liczby serii od poniedziałku. Kolory: nie ćwiczone, lekko (<4), umiarkowanie (4–9), optymalnie (10–20), bardzo dużo (>20). Seria ćwiczenia pomocniczego liczy się jako ½. Po dotknięciu partii widać jej serie, ćwiczenia i podpowiedź.
- **Forma**: mapa ciała, na której każda partia mięśniowa ma kolor zależny od poziomu wytrenowania w porównaniu z przeciętną osobą (od „poniżej przeciętnej” do „elity”, w skali 0–100 pkt). Wynik liczony jest z najlepszych wyników z ostatnich 90 dni względem masy ciała i płci, według przybliżonych norm siłowych. Partie bez danych są szare i zakreskowane, z podpowiedzią, jakie ćwiczenie wykonać i zapisać. Po dotknięciu partii widać, z jakich ćwiczeń pochodzi ocena, ile wynosi wynik przeciętnej osoby i ile brakuje do kolejnego poziomu.
- **Sylwetki docelowe**: Zdrowy i sprawny, Plażowe ciało, Klepsydra, Atletyczny, Grecki bóg, Spartanin, Trójboista, Kulturysta albo własny cel ustawiany suwakami. Każda sylwetka ma docelowy poziom dla każdej partii. Aplikacja pokazuje kreskę celu na pasku, procent realizacji, największe braki, mapę „Teraz / Cel” oraz konkretny wynik potrzebny w ćwiczeniu do osiągnięcia celu.
- **Rangi sylwetki**: 🛋️ Kanapowiec → 🚶 Przeciętny człowiek → 🏃 Sprawny → 💪 Atleta → 🛡️ Spartanin → 🏛️ Grecki bóg → ⚡ Tytan z Olimpu. Wyższe rangi wymagają także harmonii (minimalny wynik najsłabszej partii) i oceny odpowiedniej liczby partii.
- **Postęp**: liczba treningów w tygodniu, seria tygodni z rzędu, wykres szacowanego 1RM, maksymalnego ciężaru i objętości dla każdego ćwiczenia, rekordy (PR) wykrywane po treningu, historia, masa ciała i obwód pasa.
- **Biblioteka ćwiczeń**: 55 ćwiczenia z mapą mięśni (przód i tył, główne i pomocnicze partie) oraz wskazówkami do techniki.
- **Sporty – atlas pracy mięśni** (zakładka Ćwiczenia → Sporty): mapa ciała pokazuje, jak mocno pracuje każda partia w czterech stopniach (najmocniej, mocno, lekko, prawie nie). Dostępne są: żeglarstwo ILCA 4, 6 i 7 przy czterech siłach wiatru, wingfoil w czterech warunkach, bieganie (spokojnie, sprint, pod górę, z górki), pływanie (kraul, żabka), wspinaczka (połóg, przewieszenie), kolarstwo (na siodle, na stojąco), wioślarstwo, kajak i narciarstwo. Do każdego sportu jest opis, ćwiczenia na siłownię, tabela porównania wariantów oraz sekcja „Na czym to opieram” z oceną pewności i źródłami.
- **Treningi sportowe**: sesję sportu zapisuje się jako trening (Trening → „Trening sportowy” albo „Zapisz jako trening” w atlasie): sport, wariant lub klasa i wiatr, data, godzina, czas trwania i notatka. Taki trening liczy się do celu tygodniowego, serii tygodni i historii. Na mapie „Mięśnie w tym tygodniu” liczy się jako ekwiwalent serii: 20 minut pracy „najmocniej” ≈ 1 seria, „mocno” ≈ ½, „lekko” ≈ ¼. Można go edytować i usuwać.
- **Wyszukiwarka ćwiczeń** po nazwie, partii mięśniowej (także potocznie: „klata”, „pośladki”, „tył uda”, „nogi”) i sprzęcie. Nie trzeba wpisywać polskich znaków, a pasujące fragmenty są podświetlone. Można też filtrować, dotykając mięśnia na sylwetce lub wybierając go z listy. Ta sama wyszukiwarka działa przy dodawaniu ćwiczenia do treningu.
- **Własne ćwiczenia**: nazwa, kategoria, rodzaj (ciężar, masa ciała, na czas), sprzęt, mięśnie główne i pomocnicze zaznaczane na sylwetce oraz opis. Można je edytować i usuwać, tworzyć prosto z treningu, gdy wyszukiwarka nic nie znajdzie, albo jako własną wersję ćwiczenia z biblioteki.
- **Cytaty motywacyjne**: cytat dnia na ekranie startowym, inny po skończonym treningu i w każdym przypomnieniu.
- **Przypomnienia**: wybrane dni i godzina oraz przypomnienie po X dniach bez treningu. Działają jako powiadomienia systemowe (gdy aplikacja jest otwarta lub działa w tle) albo jako eksport cyklicznego wydarzenia z alarmem do kalendarza (`.ics`). Ten drugi sposób działa zawsze.
- **Kalkulatory**: BMI ze zdrowym zakresem wagi, BMR/TDEE (Mifflin-St Jeor), makroskładniki, 1RM z tabelą procentową, tkanka tłuszczowa (US Navy) z FFMI, nawodnienie, talerze na sztangę.
- Kopia zapasowa: eksport i import do pliku JSON.
- **Działanie jak aplikacja natywna**:
  - przycisk „wstecz” najpierw zamyka okienko, potem wraca do poprzedniej zakładki z zachowaną pozycją przewinięcia, a na ekranie Start prosi o drugie naciśnięcie przed wyjściem;
  - okienka można zamknąć przeciągnięciem w dół albo klawiszem Esc;
  - po odświeżeniu aplikacja wraca do tej samej zakładki;
  - dane zapisują się natychmiast, gdy aplikacja jest chowana lub zamykana;
  - ekran nie gaśnie w trakcie treningu (można to wyłączyć);
  - aplikacja prosi o trwałe miejsce na dane i pokazuje komunikat o dostępnej nowej wersji;
  - skróty na ikonie aplikacji: Trening, Forma, Postęp.

## Uruchomienie

### Najprościej: jeden plik

Pobierz **`carbon.html`** (cała aplikacja w jednym pliku) i otwórz go w przeglądarce na telefonie lub komputerze. Serwer nie jest potrzebny. Dane zapisują się w przeglądarce, w której otwierasz plik.

Ograniczenia wersji z pliku: nie da się jej zainstalować jak aplikacji, nie działa offline przez service worker i nie wysyła powiadomień. Przypomnienia działają przez eksport do kalendarza. Aby mieć wszystko, użyj wersji z serwera (poniżej).

Po zmianach w kodzie plik budujesz od nowa poleceniem `node tools/build-single.mjs`.

> `index.html` nie zadziała otwarty prosto z dysku, bo przeglądarki blokują ładowanie modułów JS z plików lokalnych. Do tego służy `carbon.html`.

### Wersja z serwera (pełna)

Wystarczy dowolny serwer plików statycznych:

```bash
python3 -m http.server 8000
# otwórz http://localhost:8000
```

Aplikację można też opublikować na GitHub Pages (Settings → Pages → branch). Na telefonie otwórz stronę i wybierz „Dodaj do ekranu głównego”.

## Struktura

```
index.html              szkielet aplikacji
css/styles.css          wygląd (ciemny motyw, mobile-first)
js/app.js               logika, widoki, przypomnienia
js/data.js              ćwiczenia, cytaty, szablony
js/body.js              mapa mięśni (SVG)
js/charts.js            wykresy (canvas)
js/calc.js              kalkulatory
js/level.js             normy siłowe i ocena poziomu partii mięśniowych
js/sports.js            atlas pracy mięśni w sportach
sw.js                   service worker (offline + przypomnienia w tle)
manifest.webmanifest    manifest PWA
```
