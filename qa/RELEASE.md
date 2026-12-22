# Weryfikacja 3.2 · 22 grudnia 2026

## Testy lokalne
 
Wersja 3.2 rozszerza testy o stajnię 3D i sezon. Test stanu podaje wyniki dziewięciu rund, próbuje przyznać nagrodę ponownie i sprawdza zapis podium oraz przejście do drugiego sezonu. Widoki doliny, stadionu i powtórki pochodzą z 3.1. Menu, stajnia 3D i Puchar pochodzą z 3.2.

- Node 24, `node qa/rides.mjs` – 120 krótkich symulacji sterowania i ruchu (10 koni × 12 wariantów), 100 losowań układu z odczytem JSON i kontrolą opadania drąga. Progi eliminacji zweryfikowano dla 120 i 130 cm. To nie jest 120 kompletnych konkursów.
- Chromium z programowym WebGL, Playwright, `node qa/browser.cjs` – widok 390 × 844, 10 koni, strój, stajnia, scenerie, generator, zapis i odczyt układu, ruch, kamera dronowa, zapis odniesienia, odczyt drugiej powtórki, wznowienie offline, dolina, slalom i las.
- `node qa/legacy.cjs` – migracja przykładowego profilu gościa z sześciu do dziesięciu miejsc, zachowanie XP, salda i zaufania, zakup i sprzedaż, starszy link, nowy link z szerokością 4,2 m i uruchomienie wyzwania.
- Do testów w przeglądarce uruchom serwer z README i zainstaluj Playwright z Chromium. Zmienna CHROME pozwala wskazać lokalną przeglądarkę. Testy blokują połączenia z usługą zewnętrzną. Nie zapisują wyników testowych w rankingu.
- Pierwsze pomiary załadowania w programowym Chromium 760 × 480 wyniosły ok. 45 s dla 2.4.5 i 75 s po pierwszej zamianie renderera. Po wygenerowaniu tekstur w buforze i odroczeniu portretów do wejścia do stajni czas pośredniego buildu spadł do ok. 2,5 s. Pojedyncze próby w środowisku testowym nie są miarodajnym pomiarem FPS na telefonie.

## Kadry kontrolne

[Puchar](season.png) · [Stajnia 3D](barn.png) · [Menu](phone.png) · [Stadion](phone-ride.png) · [Dolina](phone-valley.png) · [Powtórka](phone-replay.png)

## Dobór rozwiązań

| Narzędzia | Decyzja |
|---|---|
| Three.js, Playwright | renderer i testy przeglądarkowe |
| Rapier, Cannon-es, Ammo.js, Jolt | na razie model balistyczny dwóch końców drąga z odbiciem, odtwarzalny przy przewijaniu |
| Howler, Tone.js | zachowano istniejący Web Audio z panoramą i generatorem odgłosów |
| Dexie, idb, localForage | natywne IndexedDB dla wzorca i istniejące profile lokalne |
| Blender, glTF-Transform, glTF Validator, Meshoptimizer, Draco, KTX | kandydaci do przyszłej wymiany modeli. Brak plików GLB w wydaniu |
| Workbox, Vite, esbuild | na razie własny service worker i lokalne moduły bez wymaganego bundlera |
| Colyseus, Socket.IO, Nakama | kandydaci do trybu na żywo. Teraz działają linki asynchroniczne i dotychczasowe API |
| stats.js, Spector.js | dalsze pomiary na GPU |

## Granice wydania

Zachowano autorskie modele proceduralne z przegubami i odwrotną kinematyką. Dziesięć koni korzysta z wariantów wspólnej geometrii. Brak pełnego riggu mięśniowego, fotorealistycznych modeli ras, szczegółowych animacji upadków i fizyki zderzeń drągów między sobą. Scenerie korzystają z jednego placu. Nie ma osobnej, swobodnie zwiedzanej stajni 3D ani kompletnego świata otwartego. Rywale mają symulowane wyniki, bez przejazdów pięciu postaci na żywo. Dziewięć lokalnych rund korzysta z autorskiego systemu punktów. Przewodnik porusza się po wyznaczonej trasie, bez niezależnej symulacji wszystkich przeciwników. Filtry historii nie zastępują globalnych rankingów okresowych.

[Przepisy PZJ 2026, strona 15](https://pzj.pl/wp-content/uploads/2026/04/Przepisy_B_2026_ZATWIERDZONE_PRZEZ_KS.pdf#page=15) wykorzystano do sprawdzenia progów nieposłuszeństw. Nie przeprowadzono pełnej certyfikacji zgodności z PZJ i FEI. Zweryfikuj pełne konkursy, sprzętowy kontroler, film i audio na fizycznym iPhonie oraz synchronizację profilu online na koncie testowym.

## Multiplayer

Do rywalizacji na żywo potrzebny będzie serwer pokoi i uwierzytelnienie. GitHub Pages dostarcza pliki statyczne. Proponowany prototyp to prywatny pokój dla dwóch graczy z jednorazowym kodem, obliczaniem wyniku na serwerze i interpolacją pozycji. Bez czatu i bez przesyłania danych osobowych. Najpierw należy potwierdzić dostęp do backendu i przetestować opóźnienie. Nie założono nowej usługi ani płatnego planu.
