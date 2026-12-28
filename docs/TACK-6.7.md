# Parkur Sandry 6.7.0 — nowy sprzęt jeździecki

Bazą jest opublikowana 6.6.0. Osiem niezależnych części oryginalnego siodła angielskiego: czaprak, lamówka, siedzisko (łęk przedni i tylny), tybinki z klockami kolanowymi, puśliska, metalowe strzemiona, wkładki i popręg. Wygenerowano w Blenderze 4.3.2, bez kupowania kredytów. Zamiast niepoprawnego modelu TripoSR wykorzystano istniejącą, zamkniętą siatkę konia jako powierzchnię dopasowania (ray casting). Wszystkie 10 koni, 3 istniejące warianty siodła, 5 czapraków oraz zapisane identyfikatory pozostają. Wersja klasyczna nadal korzysta z dawnej geometrii.

Inspiracja techniczna — wyłącznie nazwy i funkcje konstrukcyjnych części, bez kopiowania grafik lub modeli:
- https://afs.mgcafe.uky.edu/files/parts_english_saddle.pdf — Kentucky Horse Council, Parts of an English Saddle, 2009, konsultacja dokumentu.
- https://extension.oregonstate.edu/sites/extd8/files/2023-07/pnw587-04.pdf — Oregon State University Extension, Hunt Seat Tack, konsultacja dokumentu.
Wszystkie siatki są oryginalne, utworzone procedurą w tools/blender_tack.py.

| Parametr | Wysoki | Mobilny |
|---|---:|---:|
| Trójkąty całego wyposażenia | 8 628 | 3 872 |
| GLB | 215 604 B | 101 484 B |
| Części z oddzielnym materiałem | 8 | 8 |
| Zdegenerowane ściany po kwantyzacji | 0 | 0 |
| Krawędzie nie-manifold | 0 | 0 |

Oba GLB ponownie zaimportowano do Blendera. Three.js ładuje kwantyzowane bufory i stosuje istniejące kolory wyposażenia, parametry PBR, automatyczny LOD konia oraz zachowuje szkielet animacji. W trybie mobilnym środkowy i niski LOD konia korzystają z mobilnej wersji sprzętu. Zmiana LOD zachowuje obiekty i materiały; w powietrzu nie dokonuje się przełączenia. Offline precache zawiera oba warianty.

## Testy
- 30 kombinacji rzeczywistych profili sylwetek i ustawień siodła w Three.js.
- 1060 próbek zewnętrznej powierzchni czapraka w neutralnej pozycji, 0 przeniknięć przez skórę, minimalny odstęp 15,2 mm.
- 720 wewnętrznych próbek obszaru czapraka w mobilnym LOD, 0 przeniknięć, minimalny odstęp 11,9 mm.
- test topologii, poprawności indeksów, geometrii po kwantyzacji, przełączania LOD bez zmiany materiałów.
- Testy istniejącej mechaniki i profili graczy: npm test.
- Test przeglądarkowy dodatkowo sprawdza aktualny sprzęt w stajni i podczas jazdy offline.

To jest dopasowanie do cyfrowego modelu Parkuru, nie certyfikat dopasowania siodła do prawdziwego konia. Testy nie potwierdzają bezkolizyjności wszystkich faz animacji, nacisku na grzbiet ani liczby FPS na prawdziwych telefonach. TripoSR nie zastąpił animowanej sylwetki, TRELLIS.2 nie został ponownie uruchomiony w tej iteracji (wcześniej wyczerpany limit). Nie korzystano z płatnych usług.

## Odtworzenie
`blender -b -t 2 -P tools/blender_tack.py`
`npm test`

Wytworzone pliki: assets/tack/jump-tack.glb, jump-tack-low.glb, fit.mjs, fit-low.mjs, audit.json. Render review.png jest technicznym podglądem Blendera istniejącej siatki bez dodatkowych szczegółów konia.
