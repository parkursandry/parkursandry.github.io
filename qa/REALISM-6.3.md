# Audyt i plan realizmu — 6.3.0-rc1, 28.12.2026

Punkt odniesienia: 6.2.0, commit 8c023e3b17767ac956095295e63a3128dd84bdcc.
Wydanie przedprodukcyjne: nie publikować na main bez testu przeglądarkowego.

## Audyt

| Obszar | Stan wyjściowy | Dalsza praca |
|---|---|---|
| Anatomia | wspólny proceduralny model warmblood, warianty proporcji, maści i grzywy | autorska topologia z rzeczywistych proporcji, co najmniej trzy sylwetki, rig od kopyt po uszy |
| Jeździec | osiem postaci, proceduralna twarz i dosiad | osobny rig, synchronizacja miednicy, dłoni i stóp z siodłem i wodzami |
| Chody | krzywe ręczne, rytm IMU (jeden koń) | pomiar klatek 3D, transfer ruchu, fazy podporu, walidacja na innym koniu |
| Skok i kolizje | balistyka oraz osobne wizualne składanie nóg, autorskie sędziowanie | pięć faz skoku, testy nad okserem 60–130 cm; zasady rozgrywki pozostają niezmienione |
| Parkury i teren | lokalne tekstury CC0, proceduralny krajobraz, pogoda | mapy wysokości i indywidualne otoczenia, LOD, oświetlenie |
| Sterowanie i menu | dotyk, klawiatura, kontroler i sześć kafli | testy zadaniowe na telefonie, czas do rozpoczęcia jazdy |
| Dane/progres | klucze localStorage, IndexedDB, usługa rankingu | testy aktualizacji oraz starych zapisów, żadnej migracji bez kopii |
| Wydajność | Three.js r180 lokalnie, instancjonowanie, kontrola jakości, duży game.mjs | profil GPU/CPU na sprzęcie, budżety tekstur, podział modułów dopiero po testach |
| Offline | service worker z listą zasobów | test zimnego i ponownego startu; nie kasować pamięci innych aplikacji |

## Surowe materiały, kolejność i prawa

1. [PFERD, Li i in. 2024](https://doi.org/10.1038/s41597-024-03312-1) — pięć koni, ponad 100 markerów na koniu i dziesięć zsynchronizowanych widoków; m.in. skoki. [Kod i warunki](https://github.com/Celiali/PFERD), [dane](https://doi.org/10.7910/DVN/2EXONE). Najlepszy kandydat na pomiary punktów stawowych 3D. Licencje danych i hSMAL są odrębne; do czasu potwierdzenia nie importujemy ani nie publikujemy żadnych plików lub krzywych z PFERD.
2. [Vienna Horse Data Collection](https://horse.informatik.uni-bonn.de/vhdc-home.html), CC BY-SA 3.0 — motion capture, kandydat do niezależnego pomiaru faz. Warunków atrybucji i share-alike nie pomijać. Nie zaimportowano.
3. [Horsing Around](https://www.mdpi.com/2306-5729/4/4/131), CC0 — 18 koni i kuców, IMU 100 Hz, nie pozycje stawów. Już wykorzystany w 6.0; dobry do rytmu, nie do dokładnej anatomii.
4. [Biomechanika skoku, Fercher 2017](https://doi.org/10.1016/j.jevs.2016.10.002); [pomiar ruchu kopyta na okserze](https://doi.org/10.3390/ani13132122) — fazy, obciążenie i przesunięcie kopyta to osobne mierzalne wielkości. Artykuły są referencją, nie zasobem gry.
5. Oryginalna sesja zdjęciowa: profile obu stron, przód, tył, półprofil, skala w kadrze, prosta i krzywa, różne serie przy 60–120 kl./s; zsynchronizowane kamery podczas najazdu, skoku, lądowania. Zgody właściciela, jeźdźca i autora. Nie przeprowadzono sesji. Zachować śledzenie pochodzenia każdej próbki oraz oddzielić konie testowe od treningowych.
6. Dotychczasowe źródła Muybridge (domena publiczna), Poly Haven CC0, oraz opis analizy zdjęć 2D w README zachowane. 2D i IMU nie zastępują danych kinematycznych 3D.

## Benchmark produktowy

Dziesięć tytułów z wcześniejszego udokumentowanego porównania w Prompt-Parkur-Sandry.md nie jest rankingiem jakości. To przegląd opisów producentów, bez pełnych sesji:
Horse World Show Jumping (edytor i trening), Rival Stars Horse Racing (tempo i teren), Horse Riding Tales (postać), My Horse (opieka), Horse World My Riding Horses (lekcje), Star Stable Online (eksploracja), Horse Paradise (misje), Horse Legends (postęp), Wildshade (czytelność sylwetki), Horse Riding Horse Games (informacja zwrotna).
Dodatkowo [Equestrian the Game](https://play.google.com/store/apps/details?id=com.kavalrigames.etg) jest bliskim punktem porównania ze względu na skoki, cross-country i różnice ras. Nie kopiować zasobów, interfejsu ani tras. W symulatorach lotu i samochodowych wzorzec stanowią powtarzalne scenariusze, telemetria oraz sprawdzanie parametrów względem rzeczywistego sprzętu; nie importujemy ich silników.

## Technologie

Zachować Three.js i PWA; zbudować autorski rig w Blenderze; eksport GLB, LOD, [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html), Meshopt/KTX2 po pomiarach. Python + NumPy/OpenCV do próbkowania C3D/wideo i wykresów. Rapier ([repozytorium i licencja](https://github.com/dimforge/rapier)) rozważyć do przewracanych obiektów dopiero po porównaniu deterministycznych wyników; nie zastępować działającego mechanizmu ocen w RC1. Playwright i testy Node do regresji, WebGL/Spector do profilowania. Bez nowych zależności wykonawczych w RC1.

## Wykonane w RC1

- Rozdzielono amplitudę uniesienia nogi od zakresu poziomego w stępie, kłusie i galopie. Cofanie używa .8 m, zgodnie z istniejącym zegarem symulacji. Wcześniej używało domyślnego 1.55 m. Nadal istnieje limit zasięgu .525 jednostki lokalnej.
- Zamiast radialnego skracania pozycji kopyta rozwiązanie IK ogranicza najpierw zasięg poziomy. Utrzymuje żądaną wysokość w osiągalnych przypadkach. Nie zmieniono mechanizmu skoku, ocen, wyników, zapisu profilu ani danych użytkownika.
- npm test obejmuje istniejący zestaw przejazdów oraz chody i IK. CI uruchamia oba.

### Wyniki lokalne (Node 24.24.0)

120 symulacji, 100 kontroli układów i drągów, progi odmów, dziewięć rund, brak podwójnego przyznania nagród, 10 koni i zmiany chodu, 12 960 próbek chodu, 960 próbek skoku, 3 pętle IMU: PASS.
30 prób celu podporu: suma bezwzględnych odchyleń drogi w 30 próbkach 1.23128 m → 0.02771 m (26 bez limitu, 4 ograniczone). 5696 prób IK: maksymalna różnica żądanej i odtworzonej wysokości 0.21163 m → <1e-10 m dla osiągalnych wysokości. To analityczne testy celu animacji i kinematyki, nie pomiar rzeczywistego kopyta w świecie gry ani zgodności z koniem.
Test przeglądarkowy lokalnie zablokowany (brak binarnego Chromium w środowisku). Rzeczywiste urządzenia i niezależni gracze: nie wykonano.

## Bramka jakości przed wydaniem

| Pomiar | Proponowany próg odbioru | Status |
|---|---|---|
| Symulacje i animacja | 100% testów | PASS lokalnie |
| Przeglądarka / stary zapis / offline | 100% E2E, zero nieobsłużonych błędów | oczekuje |
| Holdout ruchu 3D | mediana błędu punktów <5 cm dla przeskalowanego konia, fazy kontaktu ±5% cyklu | brak danych testowych |
| Kopyta | przesuw w podporze <5 cm na prostym odcinku; mierzyć w świecie, nie tylko cel lokalny | niezmierzone |
| Wydajność | mediana ≥30 FPS na fizycznym telefonie średniej klasy, 95 percentyl czasu klatki ≤50 ms | niezmierzone |
| Użyteczność | 5 niezależnych osób; ≥4 bez pomocy rozpoczynają i kończą wybrany trening | brak uczestników |
| Ocena fachowa | niezależny instruktor i animator ocenia stęp, kłus, galop i 3 skoki, skala 1–5, minimum 4 | brak oceny |

Progi są projektową propozycją, nie normą biomedyczną. Kolejność: licencje i dane 3D → rig jednego konia → walidacja holdout → przeniesienie na pozostałe konie → jeździec i skoki → teren i wydajność → test odbiorczy. Bez praw do danych przygotować własne ujęcia i pomiary. Przed main wymagana regresja i porównywalne kadry. Nie oznaczać wersji jako fotorealistycznej na podstawie samych testów matematycznych.

## Etap 2 — 6.3.0-rc2

Zrealizowany na tej samej gałęzi przedprodukcyjnej. Podczas testu faktycznej funkcji renderera wykryto i naprawiono odwołanie do usuniętej zmiennej `kneeAngle` z RC1; dlatego same testy matematyczne poprzedniego etapu nie były wystarczające do publikacji.

- Szkielet skóry rozszerzony z 15 do 19 kości, osobna pęcina każdej kończyny, cztery znormalizowane wpływy na wierzchołek. Ruch kończyn obejmuje odrębne ugięcie pęciny, pozycję kopyta i adaptację zakresu do osiągalnego celu. W podporze ograniczona wizualna korekta wysokości tułowia, bez zmiany fizyki punktacji. Obecny limit zasięgu nadal powoduje ograniczenia podczas części ruchów.
- Trzy autorskie typy regionalnych proporcji tułowia (sport, kompaktowy, lekki) dla dziesięciu koni. To nie jest komplet dziesięciu niezależnie zeskanowanych ras.
- Długości ramienia/przedramienia i uda/podudzia są stałe; rozwiązanie 3D wskazuje łokieć i kolano przy dotychczasowych celach dłoni i stopy. Kontakt ze strzemieniem i wodzami musi być jeszcze sprawdzony obrazem.
- Dodano drobne, instancjonowane kamienie na poboczach poza torem. Nie są przeszkodami ani nie zmieniają mapy kolizji.
- Rzeczywiste odstępy requestAnimationFrame (nie ograniczony krok fizyki) mierzą FPS, medianę, p95, maksymalny czas klatki i liczniki Three.js; ustawienie jakości auto reaguje na pomiar, a ustawienia pokazują ostatni pomiar z jazdy. Nie jest to pomiar na telefonie fizycznym.
- Testy offline obejmują 23 przechodnie importy modułów i 41 plików cache. GitHub CI ma zachowywać kadry oraz performance.json jako artefakt, jeśli test przeglądarkowy je wytworzy.

### Model produkcyjny jako materiał do dalszego projektowania

Autorska, dotychczasowa siatka z gry z aktualnymi wariantami i nowymi wagami została wyeksportowana przez Blender 4.3.2. Trzy skóry (Luna, Figa, Iskra), każda 14 902 wierzchołki i 29 800 trójkątów przed eksportem glTF, trzy szkielety po 19 kości i dziewięć klipów (stęp, kłus, galop). Pliki .blend i .glb zbudowano lokalnie; Blender ponownie otworzył .blend, wyrenderował podgląd, GLB zawiera trzy zestawy po 19 stawów i 9 animacji. Brak kompresora Draco w wykonanym eksporcie — GLB nie jest jeszcze zoptymalizowanym zasobem runtime. W grze nadal używany jest autorski, skórkowany model Three.js z nowymi wagami. Nie dołączamy do publicznego kodu ogromnych pośrednich plików ani surowych danych zewnętrznych. Edytowalny plik odtwarza się samodzielnie z repozytorium:

```sh
node tools/export-rig.mjs /tmp/parkur-rig.json
blender -b --python tools/blender_rig.py -- /tmp/parkur-rig.json /tmp/parkur-rig
blender -b --python tools/blender_preview.py -- /tmp/parkur-rig.blend /tmp/parkur-rig-preview.png
```

[Wyrenderowany podgląd samych skór](rig-preview.webp) — bez grzywy, ogona, uszu, siodła i jeźdźca, które pozostają osobnymi elementami gry. Nie jest to screenshot rozgrywki.

### Materiał naukowy

Praca Herring, Thompson i Jarret (1992), [DOI](https://doi.org/10.1016/S0737-0806(06)81476-0), wskazuje pomiary osobnych stawów dalszej części kończyn i kopyt podczas stępa, kłusa oraz galopu. Traktujemy ją jako uzasadnienie rozdzielenia przegubów, nie jako źródło dopasowanych krzywych. Kod PFERD ma CC BY-NC-SA 4.0, model i zbiór odrębne warunki. Próby pobrania surowych danych z VHDC (HTTP 503) i Dataverse (HTTP 403) z tego środowiska nie powiodły się. Nie wprowadzono ich do gry. Nadal trzeba pozyskać legalny zbiór pomiarowy albo nagrać autorskie pomiary.

### Testy RC2

- `npm test`: wszystkie zachowane testy RC1 oraz 4320 prób faktycznej funkcji renderera z macierzami Three.js. Błąd między pozycją wyliczoną i odtworzoną z macierzy < 5e-16 m, ale 1358 celów z 4320 wymagało ograniczenia zasięgu — nie mylić zgodności macierzy ze zgodnością realnego konia.
- 606 prób ramion i 606 prób nóg jeźdźca: stałe długości członów; brak ograniczonych celów ramienia w tym zestawie. Nie jest to test wszystkich konfiguracji rzeczywistej postaci.
- 44 706 sprawdzonych wierzchołków trzech skór: suma wag i indeksy 19 kości poprawne; próbki deformacji skończone.
- Pięć okien ze znanym FPS i testy przerw/długich klatek oraz dopasowania rozdzielczości: PASS. 23 importy i 41 zasobów offline: PASS.
- Brak lokalnej binarki Chromium. Test E2E, render w grze, rzeczywiste FPS i niezależna ocena instruktorów pozostają bramkami wydania. Nie publikować na main bez ich adekwatnej weryfikacji. Testy fizyczne i wywiady z użytkownikami wymagają urządzeń i osób.
