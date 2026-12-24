# Parkur Sandry · 6.0.0

[Gra](https://parkursandry.github.io/) · [Źródła](https://github.com/hhccc922dz-lgtm/Gra-sandry) · [Publikacja](https://github.com/parkursandry/parkursandry.github.io)

## Nowości w 6.0.0

- Wybierz **Kariera → Odznaki**. Każdy z dziesięciu koni ma swój zestaw ośmiu celów. Pierwszą odznakę można zdobyć w stajni po trzech różnych zabiegach. Każdy kolejny przejazd uzupełnia wyniki po zakończeniu jazdy. Przycisk pod zadaniem prowadzi do odpowiedniej sekcji. Wysokość konkursu wybierasz samodzielnie w granicach zdobytej licencji.
- Wybierz **Stajnia → Hodowla**, wskaż rodziców i nadaj imię. W dwunastu boksach można obserwować rozwój młodych koni. Co 300 m jazdy na jednym z rodziców młody koń przechodzi kolejno w etap roczniaka, dwulatka i trzylatka. Jest to umowna mechanika gry. Przycisk **Zobacz w 3D** otwiera widok z obrotem, przybliżeniem i zapisem zdjęcia. Młode konie pozostają w stajni. W zawodach startuje dotychczasowa dziesiątka.
- Odznaki i hodowla korzystają z lokalnego zapisu na danym urządzeniu, z osobnym kluczem dla nazwy profilu i gościa. Nowe dane nie są wysyłane do rankingu, przechowywane w chmurze ani dołączane do dotychczasowego eksportu. Usunięcie danych witryny kasuje je.
- Gra wczytuje z pakietu trzy wzorce rytmu oparte na pomiarach. Na stoku każda noga ma osobną wysokość docelową, a kopyta uwzględniają nachylenie. Doszły dwuczęściowe wodze, płynniejsze przejścia między chodami, praca brwi i ust, dokładniejszy kształt sylwetki oraz podszyt i zróżnicowane pnie.

## Menu

Na ekranie głównym wybierz konia lub skorzystaj z przycisku na dole, aby ruszyć w wybranym trybie. Przycisk „Menu” i klawisz Esc pozwalają wrócić z działu do ekranu głównego. W sekcji „Profil” ustawisz pseudonim albo odzyskasz konto.

| Dział | Co tu znajdziesz |
| --- | --- |
| Jazda | Padok, lekcje, wyprawy, pogodę i edytor parkuru |
| Stajnia | Wybór konia, opiekę, trening, hodowlę i rozbudowę ośrodka |
| Zawody | Pojedynczy konkurs, puchar, sezon dziewięciu rund i wyzwania klubowe |
| Wyposażenie | Oddzielne zakładki sprzętu konia i stroju jeźdźca |
| Kariera | Postępy, odznaki, historię przejazdów, ranking i kontrakt ze sponsorem |
| Ustawienia | Grafikę, model jazdy, sterowanie i zasady zawodów |

## Jak grać
 
Przycisk „Stajnia 3D” otwiera podgląd z obrotem palcem, regulacją odległości, wyborem konia i zapisem zdjęcia. W zakładce „Sezon” kolejne rundy prowadzą od szkółki w Luboniu do finału w Genewie. Tabela, historia startów i archiwum miejsc są zapisywane lokalnie dla danego profilu. Prowadzący pokazuje linię przejazdu, nie ma kolizji z graczem. Po pierwszym ukończeniu etapu otrzymujesz 250 XP.

Wybierz konia w stajni, przejdź do „Jazda”, wybierz „Padok” i naciśnij „Wjedź na padok”. Zmień chód na ekranie albo klawiszami ↑ i ↓. Kieruj strzałkami, skacz spacją, zmieniaj tempo klawiszami Q i E. Na kontrolerze użyj lewej gałki, przycisków naramiennych i dolnego przycisku głównego. W pauzie możesz zamienić strony paneli dotykowych lub zmniejszyć przyciski.

- W dziale „Jazda” wybierz „Sceneria”. Dziesięć wariantów korzysta z tych samych wymiarów placu. Osobne trasy prowadzą przez las i dolinę.
- Na treningu tryb początkujący pomaga skoczyć na prostym najeździe z wystarczającym tempem. Konkurs wymaga samodzielnego sygnału.
- W „Stajni” wybierz konia i cel treningowy. Sponsora wybierzesz w dziale „Kariera”. Własny koń daje premię do XP. Sprzedaż do klubu zachowuje kartę i historię. Wszystkie zakupy korzystają z monet gry.
- W edytorze przeciągnij przeszkodę albo dotknij miejsca po wybraniu funkcji dodawania. Zapis kopii zachowuje do 30 układów na urządzeniu. Plik JSON służy do przenoszenia układu. Link do wyzwania zawiera szerokości, start i metę.
- W pauzie wybierz powtórkę. Zapamiętaj przejazd i otwórz powtórkę kolejnej jazdy na tej samej trasie, aby zobaczyć turkusowy wzorzec. Przewiń do początku, jeśli wzorzec jest krótszy. Kamera swobodna udostępnia obrót, odległość i ekspozycję. Zdjęcie zapisuje samą scenę. Wideo działa na urządzeniach udostępniających MediaRecorder i captureStream, bez dźwięku, do 60 sekund.
- Ranking sieciowy wymaga połączenia. Liga z pięcioma symulowanymi rywalami działa lokalnie przy ukończeniu konkursu jednofazowego. Filtry okresu obejmują 20 ostatnich własnych wpisów.

## Kod i uruchomienie

Aplikacja statyczna ES modules. Działa przez HTTPS lub localhost. W katalogu głównym uruchom `python3 -m http.server 8212 --bind 127.0.0.1`. Otwórz http://127.0.0.1:8212/ w przeglądarce z WebGL 2. Tryb diagnostyczny `?classic=1` używa pierwotnego renderera bez nowych scenerii.

| Moduł | Odpowiedzialność |
|---|---|
| stud.mjs | lokalne odznaki pary i rozwój młodych koni |
| imu.mjs, stride.mjs | próbki z pomiarów i wizualne krzywe chodu |
| anatomy.mjs, rider.mjs | sylwetka, sierść, grzywa, mimika i kask |
| game.mjs | symulacja 120 Hz, sędziowanie, animacja, wejście, powtórki, dźwięk |
| riding.mjs | optymalizacja sceny, pogoda, drągi, pad, generowanie tras, rywale |
| venues.mjs | dekoracje, oświetlenie nieba i warianty otoczenia |
| series.mjs | sezon, klasyfikacja, trasa konia prowadzącego, stajnia 3D |
| academy.mjs | rynek, analiza prób, porównanie zapisów w IndexedDB |
| progression.mjs, stable-sync.mjs | profil, rozwój, opieka, zapis i synchronizacja |
| rank.mjs | istniejąca usługa wyników i profili |
| woodland.mjs, cross-country.mjs | teren, przeszkody naturalne i przejazdy przez wodę |
| sw.js | pamięć offline, aktualizacje, wyłączenie /film/ |

Biblioteka Three.js r180 jest dostarczana lokalnie. [Licencja MIT](vendor/THREE-LICENSE.txt). Podłoże wykorzystuje lokalne tekstury Poly Haven CC0. Źródła pomiarów i opis ręcznego dopasowania ruchu znajdują się w [dokumentacji wydania](Prompt-Parkur-Sandry.md). Nie włączono zewnętrznych modeli o niepewnych prawach. [Przegląd publicznych projektów](qa/projects.tsv) to selekcja na podstawie publicznych opisów i oznaczeń licencji. Nie stanowi audytu bezpieczeństwa ani licencji każdej wersji.

## Wydawanie kolejnej wersji

Gałąź dev/parkur-3 służy do testów. Publikacja następuje przez main w parkursandry.github.io. Utrzymuj identyczne pliki gry w Gra-sandry. Nie nadpisuj katalogu film. Zwiększ wersję w index.html i identyfikator CACHE w sw.js. Dodaj nowe zależności offline do FILES. Sprawdź testy i pobranie wszystkich plików z origin. Zainstalowana PWA sprawdza aktualizacje online, zmienia wersję w menu lub na ekranie wyniku. Nie czyść danych przeglądarki.

Kopia bazowa w obu projektach to gałąź backup/2.4.5-20261222. Przy wycofaniu odtwórz z niej kod w nowym commicie z unikalną nazwą cache. Nie resetuj main. Zachowaj klucze localStorage i bazę parkur-academy. Starsza aplikacja obsługuje tylko sześć koni. Przed przywróceniem starszego formatu zrób kopię zapisów i zapewnij zgodność profili z nowszymi polami.

[Porównanie gier, źródła i testy wydania](Prompt-Parkur-Sandry.md)
