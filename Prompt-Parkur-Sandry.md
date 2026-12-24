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
