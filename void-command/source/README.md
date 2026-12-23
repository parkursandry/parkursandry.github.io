# Void Command — Ostatnia ekspedycja

Samodzielna gra przeglądarkowa. Wybierz Akademię kapitana lub rozpocznij kampanię. Spacja zatrzymuje walkę. Wybierz członka załogi, potem pomieszczenie. Okna zarządzania automatycznie wstrzymują czas.

Node 24. Uruchom npm ci, npm test, npm run dev lub npm run build. Wersja statyczna powstaje w dist. Do publikacji kopiuj zawartość dist do katalogu gry. Nie zmieniaj głównej domeny ani katalogów innych projektów. Hosting pod drugim adresem wymaga osobnego wdrożenia tego samego wydania.

Zapis jest lokalny dla danego adresu i urządzenia. Eksportuj JSON, aby przenieść go między przeglądarkami. Import zastępuje slot 5. Tryb offline wymaga pełnego pierwszego załadowania oraz obsługi Service Worker.

Silnik Phaser 3.90. Licencja w public/THIRD_PARTY_NOTICES.md. Ilustracja menu wygenerowana dla tej gry, grafika pokładu i efekty dźwiękowe tworzone programowo.

## 6.0

Konstruktor jest dostępny z menu oraz pomiędzy starciami. Przydział mocy, masa, dostępne punkty, opancerzenie, rozmieszczenie i wyposażenie są sprawdzane przed zatwierdzeniem projektu. Poligon korzysta z osobnych symulacji i nie narusza zapisów. Wczytywanie starszych wypraw dodaje wyposażenie bazowe. Plany pięciu projektów pozostają lokalne. Zapisy wypraw zawierają aktywną konfigurację statku.

Polecenia testowe — npm test oraz node campaign-test.mjs. Test kampanii stosuje jedną strategię automatyczną i stałe ziarna. Wynik nie jest prognozą dla graczy.
Grafiki flot i pokładów oraz dwa instrumentalne utwory i efekt skoku powstały na potrzeby gry przy użyciu narzędzi generatywnych. Pozostałe efekty są renderowane w przeglądarce.

## 7.0 • montaż zewnętrzny

Każdy z 12 kadłubów ma 10 gniazd. Można je obsługiwać dotykiem lub przeciąganiem. Górna i dolna burta obsługują montaż parami. Wspólne obliczenia wykorzystują konstruktor, poligon i walka. Próba trafienia zakłada jednorazowe 100 obrażeń przy pełnym naładowaniu, bez uników, modyfikatorów poziomu i regeneracji. Projekty z 6.0 otrzymują puste gniazda. Grafiki części powstały na potrzeby gry.

## 8.0

Konstruktor kadłuba ma trzy warstwy po 11 × 7 sekcji. Układ wnętrza pozostaje osobnym widokiem taktycznym. Punktem startowym jest mostek. Połączenia pionowe wymagają wspólnego pola, a silniki wolnej przestrzeni w lewo. Puste pola można uzupełnić z niższego pokładu. Szturm uszkadza działa, Nalot daje większe obrażenia, Obrona uzupełnia osłony. Własne kadłuby można zapisać w Projektach i porównać na Poligonie. Starsze zapisy bez pola frame zachowują fabryczną sylwetkę.
