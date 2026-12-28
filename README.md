# Parkur Sandry · 6.3.0-rc2

[Gra](https://parkursandry.github.io/) · [Źródła](https://github.com/hhccc922dz-lgtm/Gra-sandry) · [Publikacja](https://github.com/parkursandry/parkursandry.github.io)

## Wersja przedprodukcyjna 6.3.0-rc2

Poprawiono cele animacji podporu, rozszerzono szkielet do 19 kości, dodano osobne ugięcie pęcin, trzy typy sylwetki, stałe długości segmentów kończyn jeźdźca i pomiar rzeczywistego czasu klatek. W ustawieniach pojawia się pomiar ostatniej jazdy. [Audyt, dowody i warunki odbioru](qa/REALISM-6.3.md). Nie zmieniono zapisów i zasad rozgrywki.

## Postać i sprzęt w 6.2.0

Na ekranie głównym wybierz **Postać i sprzęt → Postać**. Możesz wybrać Sandrę, Maję, Lenę, Julię, Adama, Filipa, Leona lub Michała. Cztery przyciski pokazują przód, półprofil, profil albo sylwetkę na koniu. Wybór działa od razu. Przeglądarka przechowuje go lokalnie pod osobnym kluczem `parkur-avatar-v1` dla wszystkich koni. Po zablokowaniu zapisu wybór obowiązuje do przeładowania. Ubranie i sprzęt nadal dobierasz dla konkretnego konia. Nowe twarze są częścią standardowego widoku Three.js. Uproszczony tryb klasyczny nie pokazuje wszystkich szczegółów.

W 3D zmieniliśmy kształt twarzy, ramion i marynarki, włosy, kask, pracę rąk, ustawienie butów oraz płynność przejścia do półsiadu. U koni chrapy poruszają się w rytmie oddechu. Drągi mają paski, ślady zużycia i zabezpieczone końce. Boksy mają zasuwy i okucia, a pobocza w terenie kępy kwiatów i trawę w różnych odcieniach. Zmiany nie modyfikują parametrów jazdy, kar ani zapisów kariery.

### Jak dopasowano ruch

W analizie wykorzystano 946 zdjęć [COCO 2017](https://cocodataset.org/#download) i 296 zdjęć [Stanford 40 Actions](https://vision.stanford.edu/Datasets/40actions.html). Oznaczenia COCO oraz estymator RTMPose pozwoliły oszacować kąty w 981 kadrach. W 416 zdjęciach z widocznymi punktami COCO mediana odchylenia tułowia od pionu wyniosła około 8°, a kąta w kolanie 135°. To pomiary w płaszczyźnie obrazu, zależne od perspektywy. Posłużyły do ręcznego dostrojenia animacji.

Ponownie wykorzystano 288 klipów [UCF101](https://www.crcv.ucf.edu/research/data-sets/ucf101/) z 50 grup. Tym razem oszacowano pozycję jeźdźca w 864 klatkach. W 94 klipach uzyskano wynik dla tułowia, w 35 również dla nogi. W pozostałych zabrakło wystarczająco czytelnych punktów. Gra nie zawiera tych zdjęć, nagrań ani modeli analitycznych. Twarze są autorskie.

Testy objęły symulacje `node qa/rides.mjs`, ciągłość ruchu `node qa/stride.mjs`, widok komputerowy oraz mobilny 390 × 844 w Chromium. Nie mierzono wydajności na fizycznym telefonie.

## Konie w 6.1.1

W stajni obróć Lunę bokiem i spójrz na linię od uszu do kłębu. W modelu 3D obniżyliśmy wypukłość za uszami i zmieniliśmy profil nosa, policzków, oczu oraz chrap. Zmieniliśmy mocowanie ogłowia i osadzenie uszu. Grzywa ma 336 pasm na szyi i 75 na czole. Każdy z dziesięciu koni ma przypisaną długość i kierunek opadania włosia. Dwie współdzielone dla danego konia siatki zmieniają kształt w rytmie ruchu i przy wietrze. Model klasyczny ma uproszczone włosie. Parametry koni, punktacja, symulacja jazdy i format zapisu pozostały bez zmian.

### Materiał porównawczy

- Zdjęcia z części A [Horse2Zebra](https://efrosgans.eecs.berkeley.edu/cyclegan/datasets/horse2zebra.zip) zespołu Zhu, Park, Isola i Efros oraz [Weizmann Horses](https://github.com/pvishrut05/CNN-Image-Segmentation-Weizmann-Horses/tree/1bb2c67f74ccd387f6b2b162fc38179c4593d61f) Borensteina i Ullmana. Po odrzuceniu identycznych i podobnych kadrów oraz selekcji obrazów Weizmann i detekcji konia od 0,30 pozostało 1296 obrazów. Automatyczna selekcja może zawierać pomyłki i powtarzające się zwierzęta.
- W 325 ujęciach profilowych oszacowaliśmy kąt linii oko–nos względem poziomu obrazu. Mediana wyniosła 66°, środkowa połowa wyników mieściła się między 55° a 73°. To wskazówka przy ręcznym ustawieniu głowy. Wpływ mają poza, perspektywa i błędy estymacji punktów ciała.
- [UCF101](https://www.crcv.ucf.edu/research/data-sets/ucf101/) zespołu Soomro, Zamir i Shah obejmuje w badanej części 164 klipy jazdy i 124 wyścigów. Zmierzyliśmy ruch obrazu w 63 147 klatkach i próbkowaliśmy pozę trzy razy na klip. Klipy pochodzą z 50 grup i mogą przedstawiać te same wydarzenia. Ruch kamery i tła ogranicza dokładność. Reakcje grzywy, głowy i uszu dobraliśmy ręcznie. Z tych nagrań nie odczytywaliśmy danych z czujników.
- Zdjęcia i klipy służyły do analizy. Prawa do materiałów pozostają przy właścicielach. Gra nie zawiera tych plików ani modeli użytych do analizy.

Wykonano testy `node qa/stride.mjs` i `node qa/rides.mjs` oraz próby w Chromium ze sprzętem emulowanym programowo. Widok 390 × 844 nie jest pomiarem na fizycznym telefonie.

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
