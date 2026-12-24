# Parkur Sandry – realizm ruchu i oprawy 3D

Pracujesz jako programista Three.js, animator czworonogów i grafik techniczny. Rozwijasz istniejącą, polskojęzyczną grę jeździecką Parkur Sandry. Użytkownik gra głównie na telefonie, również bez połączenia z internetem. Wprowadź zmiany w kodzie i pokaż zrzuty z działającej gry. Dokumentacja projektu ma opisywać to, co faktycznie zostało uruchomione.

## 1. Zacznij od porównywalnych ujęć

Zapisz zrzuty wyjściowe i końcowe z tego samego miejsca. Ustaw tę samą odległość kamery, konia, fazę kroku, porę dnia i pogodę. Uwzględnij skok nad okserem z boku i od przodu, podejście do przeszkody z perspektywy jeźdźca, ciasny zakręt na leśnej pętli oraz zjazd w Dolinie Wisłoka. Zarejestruj też zbliżenie twarzy z przodu i z profilu.

## 2. Koń i ruch

- Korzystaj z rzeczywistych sekwencji ruchu koni. Dla każdej referencji odnotuj autora, źródło, prawa do wykorzystania i zastosowany chód. Rozróżnij ręczne dopasowanie klatek od bezpośredniego odczytu danych z czujników.
- Dla stępa, kłusa i galopu wyznacz fazy kontaktu, oderwania, przenoszenia i ponownego kontaktu. Porównaj przód i tył, obie nogi prowadzące oraz fazę zawieszenia. Zsynchronizuj ugięcie pęcin, uniesienie kopyt, pracę szyi i głowy z istniejącą fazą kroku. Sprawdź zmianę chodu, cofanie i zatrzymanie.
- Uwzględnij proporcje każdego z dziesięciu koni. Przy nierównym podłożu sprawdzaj wysokość gruntu pod każdą nogą. Kontroluj przenikanie siodła, wodzy, strzemion i nóg jeźdźca przez model.
- Zachowaj fizykę najazdu, ocenę skoku, kary, czasy i reguły zawodów. Nowe krzywe animacji mają wpływać wyłącznie na obraz. Nie podmieniaj wyników rozgrywki danymi z materiału referencyjnego.

## 3. Jeździec

Zaprojektuj oryginalną twarz 3D z profilowanymi policzkami, podbródkiem, nosem, powiekami i ustami. Dodaj naturalne mruganie i popraw prowadzenie wzroku nad przeszkodą. Zachowaj kask, pasek pod brodą, fryzury, stroje i ruch dłoni. W stajni zapewnij przełącznik portretu, obrót, zmianę odległości i zapis zdjęcia. Po wyłączeniu portretu przywróć poprzednie ustawienie kamery.

## 4. Podłoże, teren i światło

Użyj lokalnych tekstur fotograficznych dopuszczonych do publikacji w publicznym repozytorium. Na parkurze połącz kolor, mapę normalnych w konwencji OpenGL i mapę chropowatości ze śladami kopyt. Zachowaj naturalną skalę ziarna piasku. W terenie połącz ziemię, ściółkę i trawę z uwzględnieniem koloru ścieżek oraz przebiegu rzeki. Zadbaj o widoczność drągów, numerów, czerwonych i białych chorągiewek także w deszczu, o zmierzchu i na słabszym telefonie.

## 5. Wydajność i odbiór

- Współdziel materiały, geometrię i tekstury. Po zmianie sceny lub konia sprawdź zużycie pamięci. Przy wolnym połączeniu zapewnij czytelny obraz zastępczy. Uwzględnij wszystkie nowe pliki w pamięci offline i zaktualizuj widoczny numer wersji.
- Uruchom testy symulacji i testy ciągłości ruchu. Sprawdź ekran telefonu 390 × 844 i komputer. Zweryfikuj start gry, zmianę konia, portret, powtórkę, Grand Prix, stajnię, las, dolinę i ponowne otwarcie bez internetu. Odróżnij test w przeglądarce od pomiaru na fizycznym telefonie.
- Nie zmieniaj zapisów profilu ani niezwiązanych projektów. Przed publikacją porównaj zakres zmian z ostatnią wersją. Po wdrożeniu porównaj zawartość opublikowanych plików z przetestowanymi kopiami.
- Zdaj krótki raport po polsku. Podaj link do gry, numer wersji, zrzuty z rozgrywki, wyniki testów oraz zakres, którego nie udało się potwierdzić. Nie deklaruj fotorealizmu ani liczby klatek na sekundę bez materiału potwierdzającego.

## Materiały referencyjne użyte w wydaniu 5.0

- Eadweard Muybridge, [stęp](https://commons.wikimedia.org/wiki/File:Muybridge_horse_walking_animated.gif), [kłus](https://commons.wikimedia.org/wiki/File:Descriptive_Zoopraxography_Horse_Trotting_Animated_12.gif), [galop – Annie G.](https://commons.wikimedia.org/wiki/File:Horse_Annie_G._cantering,_saddled_with_rider_(rbm-QP301M8-1887-620).jpg). Analiza wizualna faz ruchu, bez dołączania obrazów do gry.
- Poly Haven, [Sand 01](https://polyhaven.com/a/sand_01), [Park Dirt](https://polyhaven.com/a/park_dirt), [Forrest Ground 01](https://polyhaven.com/a/forrest_ground_01), [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock). [Licencja CC0](https://polyhaven.com/license). Mapy zapisane lokalnie jako WebP 512 × 512.

## 6. Porównaj dziesięć popularnych gier jeździeckich

Przy kolejnych wydaniach sprawdź oficjalne karty gier. Odnotuj datę, platformę, próg pobrań i zakres porównania. Oddziel obserwacje ze sklepu od własnych testów. Dla każdej gry wybierz jeden problem gracza i zaproponuj rozwiązanie możliwe bez internetu, z obsługą kciukiem. Oceń widoczność celu, prowadzenie konia, informację po błędzie, sens powrotu do gry i koszt renderowania. Używaj oryginalnych modeli, grafiki i kodu. Każdą nową funkcję powiąż z testem, bez zmian zasad zawodów i istniejących zapisów.

### Analiza do wersji 5.1.0 z 24 grudnia 2026

Próba obejmuje dziesięć popularnych gier mobilnych z jazdą konną, dobranych pod kątem skoków, treningu i terenu. Kolejność grup wynika z dolnych progów pobrań Google Play. W obrębie grup brak wiarygodnej kolejności. Sklep nie podaje wspólnych danych o aktywnych graczach na Androidzie, iOS i komputerach. Analiza opiera się na opisach i materiałach wydawców podlinkowanych w tabeli. Nie przeprowadzano własnych sesji we wszystkich dziesięciu grach.

| Gra i źródło | Pobrania | Obserwacja i wniosek | Decyzja dla Parkuru Sandry |
|---|---:|---|---|
| [Horse World: Show Jumping](https://play.google.com/store/apps/details?id=com.tivola.ShowJumping) | 10 mln+ | Turnieje w różnych miastach i budowanie tras pozwalają ćwiczyć ten sam element. | W powtórce można zapętlić jedną próbę i obejrzeć ją z innej kamery. |
| [Rival Stars Horse Racing](https://play.google.com/store/apps/details?hl=en_US&id=com.pikpok.hrc.play) | 10 mln+ | Widok wyścigu i jazda w terenie wymagają czytelnego tempa i linii jazdy. | W treningu podaj kierunek korekty i dystans do wybicia. W dolinie odróżnij ziemię od pól. |
| [Horse Riding Tales](https://play.google.com/store/apps/details?id=com.FoxieGames.HorseRidingTales) | 10 mln+ | Personalizacja ma sens, gdy gracz widzi swoją postać w siodle. | Zachowaj fryzurę, strój i sprzęt. W portrecie popraw powieki i przywracaj cały kadr po wyjściu. |
| [My Horse](https://play.google.com/store/apps/details?hl=en_US&id=com.naturalmotion.myhorse) | 10 mln+ | Aparat w grze wiąże opiekę nad koniem z fotografowaniem go w ruchu. | Zostaw zapis zdjęcia dostępny w stajni i powtórce. Pętla pozwoli trafić w szczyt skoku. |
| [Horse World: My Riding Horses](https://play.google.com/store/apps/details?hl=en_US&id=com.tivola.horseworld.ranch.gp) | 10 mln+ | Lekcje na placu i teren pozwalają przechodzić od ćwiczeń do samodzielnej jazdy. | Podpowiadaj tylko podczas treningu z włączonym prowadzeniem. Zachowaj samodzielne decyzje w zawodach. |
| [Star Stable Online](https://play.google.com/store/apps/details?gl=pl&hl=pl&id=com.starstable.ssom) | 5 mln+ | Zadania prowadzą przez rozpoznawalne miejsca. Przy dłuższej jeździe sam kierunek do celu to mało. | Połącz dotychczasowe nazwy punktów z przejechanym dystansem i nachyleniem. |
| [Horse Paradise: My Dream Ranch](https://play.google.com/store/apps/details?id=com.FoxieGames.HorseParadiseOnline) | 5 mln+ | Las i odkrywanie kolejnych obszarów dają graczowi cel poza wyścigiem. | Zachowaj leśną trasę i misje. Zmniejsz kępy przy szlaku i dopasuj je do stoku. |
| [Horse Legends: Epic Ride Game](https://play.google.com/store/apps/details?gl=us&hl=en&id=com.crazylabs.my.horse.stories.two) | 1 mln+ | Praca z zespołem koni zachęca do porównywania ich podczas skoku. | Dopasuj rozstaw nóg i butów do sylwetki. Porównuj konie na tym samym okserze. |
| [Wildshade: Fantasy Horse Races](https://play.google.com/store/apps/details?hl=en_US&id=com.tivola.wildshade.gp) | 1 mln+ | Barwy, wyposażenie i sylwetka ułatwiają rozpoznanie konia w ruchu. | Zachowaj własne maści i naturalne światło. Wyróżnij chorągiewki oraz numer przeszkody także pod światło. |
| [Horse Riding – Horse Games](https://play.google.com/store/apps/details?gl=us&hl=en&id=com.horse.riding.simulator.stable.games) | 1 mln+ | Trening i rozwój konia wymagają czytelnej informacji, co poprawić w kolejnej próbie. | Połącz komunikat przed skokiem z istniejącymi pomiarami kąta i miejsca wybicia w powtórce. |

Najwięcej korzyści daje krótki cykl treningowy. Wybierz zwykły trening na parkurze i włącz prowadzenie trasy. W ostatnich 15 m najazdu obserwuj podpowiedź w polu tempa. Po skoku zatrzymaj grę, otwórz powtórkę, wybierz próbę, zaznacz „Pętla skoku” i ustaw prędkość 0,25×. Zmień kamerę z bocznej na widok jeźdźca. Pętla obejmuje do 2,5 s przed próbą i 2,25 s po niej, w granicach nagrania. Po odznaczeniu wraca zwykłe odtwarzanie. W terenie pole tempa podaje dystans przejazdu, w dolinie również nachylenie powyżej 2% po zaokrągleniu. Nie dodano usług sieciowych ani nowej waluty.

### Ruch i zakres sprawdzenia

Podstawą są trzy podlinkowane wyżej sekwencje Eadwearda Muybridge’a. Oryginalne fotografie stępa, kłusa i galopu są w domenie publicznej. Fazy dopasowano ręcznie na podstawie obserwacji. Nie korzystano z czujników. Krzywe składania kończyn podczas skoku są autorskie. Poniższe wartości opisują model animacji gry w procentach cyklu. Dla galopu podano prowadzenie prawą nogą, przy lewym strony zamieniają się miejscami.

| Chód | Kontakt przód L / P | Kontakt tył L / P | Długość podporu przód / tył | Zawieszenie w próbie 1000 faz |
|---|---|---|---|---|
| Stęp | 26 / 76 | 1 / 51 | 62 / 60 | 0% |
| Kłus | 2 / 52 | 52 / 2 | 41,5 / 40,5 | 16,8% |
| Galop | 24 / 39 | 4 / 24 | 32 / 30, dla prowadzących +2,1 pkt proc. | 30,8% |

Po kontakcie narasta ugięcie pęciny. Koniec podporu wyznacza oderwanie. Pozostałą część cyklu zajmuje przeniesienie do kolejnego kontaktu. Dla obu nóg prowadzących test liczy chwile, w których wszystkie cztery kopyta mają dodatnie uniesienie. Na stoku gra pobiera wysokość osobno dla każdego przewidywanego miejsca postawienia kopyta. Model ma ograniczony zasięg kończyn.

Wydanie 5.1 zachowuje lokalne mapy 512 × 512 i skalę piasku z wersji 5.0. Zmieniono siłę normalnych, odcienie pól, ustawienie traw, sylwetkę uszu, widoczność numerów i chorągiewek oraz rysy twarzy i mruganie. Dla każdej z dziesięciu sylwetek dopasowano pozycję buta do osi strzemienia. Sześć bazowych zestawów proporcji łączy się z indywidualną skalą i maścią konia.

Uruchomiono `node qa/stride.mjs` i `node qa/rides.mjs`. Sprawdzono 12 960 próbek chodu, 960 próbek skoku, zmianę chodów, zatrzymanie i cofanie dla 10 koni, 120 symulacji i 100 kontroli układów oraz drągów. W Chromium trzy cykle po 10 zmian konia kończyły się odczytem 208 geometrii i 44 tekstur w Three.js. To liczba zasobów w tej scenie. Test sprawdzał też położenie butów i skończoną długość wodzy. Nie wyklucza wszystkich przecięć powierzchni w ruchu.

Porównanie korzysta z kontrolowanych ustawień w działającym silniku gry. Luna, dzień, bez opadów, okser nr 4, faza 0,72, kamera obrotowa 90° i 180° w odległości 5. Las i dolina w fazie 0,27. Portret przy ustawieniu odległości 59, kąty 180° i 90°. Dodatkowy najazd o zachodzie słońca w deszczu przy niskiej jakości. Na ekranie 390 × 844 w Chromium sprawdzono zmianę konia, zapis PNG, przywrócenie kamery, start stadionu Grand Prix i ponowne otwarcie offline z wyjazdem do doliny oraz lasu. Na komputerze sprawdzono m.in. komunikat wybicia i zapętlenie próby z powrotem do pauzy. Testy wykonano w odizolowanych profilach przeglądarki. Pozostają testy na fizycznych telefonach i pomiar rzeczywistego zużycia pamięci.

## 7. Realizacja w 6.0.0

### Dane pomiarowe i animacja

[Jacob Kamminga, Horsing Around — A Dataset Comprising Horse Movement, 2019, wersja 1](https://doi.org/10.4121/uuid:2e08745c-4178-4183-8551-f248c992cb14), 4TU.ResearchData, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). [Opis zbioru i sposobu rejestracji](https://www.mdpi.com/2306-5729/4/4/131).

Z archiwum pobrano zakres obejmujący plik CSV konia Patron i zweryfikowano sumę kontrolną pliku. Z kolumny A3D, czyli wartości wypadkowej przyspieszenia, odczytano po 1000 próbek przy 100 Hz.

| Chód pod jeźdźcem | Etykieta | Segment | Zastosowanie |
|---|---|---|---|
| Stęp | walking-rider | 1474029 | Dwa impulsy w cyklu |
| Kłus | trotting-rider | 1474017 | Dwa impulsy w cyklu |
| Galop | galloping-rider | 1474015 | Jeden impuls w cyklu |

Plik źródłowy to `csv/subject_11_Patron_part_1.csv`. Polecenie `python qa/imu.py data.zip > imu.mjs` wymaga NumPy i archiwum 4TU. Skrypt wybiera oznaczone odcinki, wyszukuje częstotliwość dominującą w wybranym paśmie, składa cztery harmoniczne, wyrównuje maksima i normalizuje 48 wartości na wzorzec. Faza względem kontaktu kopyta, liczba powtórzeń i amplitudy są dopasowane ręcznie. Gra skaluje tę składową ruchu tułowia, szyi i jeźdźca z prędkością i wyłącza ją przy skoku oraz cofaniu. Nie pobiera archiwum w czasie jazdy.

Pomiary dotyczą jednego konia i nie zawierają pełnych pozycji stawów. Każdy z dziesięciu koni ma odrębny zestaw proporcji, wspólny szkielet i wspólne wzorce. Podstawą faz nóg pozostaje analiza Muybridge’a opisana wyżej. Skok jest animacją autorską. W grze zachowano oryginalną symulację i zasady oceniania.

### Zastosowanie porównania dziesięciu gier

| Inspiracja z analizy w części 6 | Co jest dostępne w wydaniu |
|---|---|
| Horse World Show Jumping | Edytor, podpowiedzi przy najeździe, pętla próby i cel pięciu czystych skoków |
| Rival Stars Horse Racing | Przejazdy z porównaniem tempa, praca z terenem i dystans w dolinie |
| Horse Riding Tales | Personalizacja, opieka, indywidualne cele dla pary |
| My Horse | Portret, zdjęcia konia i źrebaka, odznaka za różne zabiegi |
| Horse World My Riding Horses | Przejście od zadania do treningu, ćwiczenie zmian chodu |
| Star Stable Online | Zadania na dwóch trasach dostępne bez sieci |
| Horse Paradise | Leśna wyprawa, zróżnicowane drzewa, podszyt, misja dystansowa |
| Horse Legends | Osobne wyniki zadań dla dziesięciu koni i cele startów bez kar |
| Wildshade | Dobór pary rodziców, maść w podglądzie potomka i etapy dorastania |
| Horse Riding – Horse Games | Stopniowanie celów od opieki do konkursu 120 cm bez kar |

Powyższe rozwiązania obejmują funkcje zachowane i nowe. Zakres zmian w 6.0.0 opisuje README. Modele, nazwy postaci, kod i materiały innych gier nie zostały przeniesione. Nie przeprowadzano testów porównawczych na fizycznych urządzeniach ani pełnych sesji we wszystkich tytułach.

### Weryfikacja

- `node qa/stride.mjs` sprawdza 12 960 próbek chodu, 960 próbek skoku, fazy zawieszenia po obu stronach i trzy zapętlone sygnały IMU. Normalizacja odnosi się do największej wartości bezwzględnej.
- `node qa/rides.mjs` obejmuje 120 symulacji, 100 kontroli układów i drągów, odmowy, klasyfikację, zmianę chodów, zatrzymanie i cofanie dla wszystkich koni. Test odznak sprawdza też konkurs przerwany, przejazd z karami i próg wysokości.
- Chromium z renderowaniem programowym, komputer i emulacja dotykowa 390 × 844. W teście powtórki odtworzono skok, zapętlono próbę i zmieniono kamerę. W stajni sprawdzono utworzenie źrebaka, widok 3D, opiekę, odznakę, zmianę konia, portret, przywrócenie kamery i pobranie PNG. Sprawdzono start na stadionie Grand Prix. Po napełnieniu pamięci podręcznej przeglądarkę przełączono w tryb offline i ponownie otwarto grę oraz obie trasy.
- W trzech cyklach po dziesięć zmian konia oraz przełączeniu na las i dolinę odczytano liczniki Three.js. Dwa ostatnie cykle dały identyczne wyniki. Na padoku było 212 geometrii i 52 tekstury, w lesie i dolinie po 201 geometrii i 41 tekstur. Kontrola położenia butów i długości obu części wodzy nie wykryła odchylenia od założonych granic. Nie jest to pełny test przecięć każdej powierzchni w każdej fazie.
- Porównanie 5.1 i 6.0 wykorzystuje te same parametry kadrów co w części 6. Dodatkowe ujęcie w deszczu przedstawia ustawienie niskiej jakości. Nie mierzono wydajności, zużycia pamięci w bajtach ani działania na fizycznym telefonie.
