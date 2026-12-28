# Parkur Sandry – 6.4.0, etap przygotowania 7.0
Meshy nie jest podłączone. Katalog `assets/meshy/catalog.json` zawiera zlecenia, a nie wygenerowane zasoby. Nie wydano kredytów. Dotychczasowe 10 koni i identyfikatory jeźdźców pozostają bez zmian. Cztery nowe warianty jeźdźców są proceduralne.
 
## Wydanie
Geometria Blendera: 29 782 / 17 868 / 10 422 trójkątów. W grze poziomy pełny, zrównoważony i niski oraz automatyczne dopasowanie z histerezą, bez wymiany szkieletu. Na etapie lotu przełączenie jest odroczone. Wszystkie trzy zasoby są w pamięci offline; FPS nie są gwarantowane bez pomiarów sprzętowych.

## Przyjęcie modelu z Meshy
1. Wygeneruj oryginalny model z legalnymi zdjęciami referencyjnymi. Zapisz identyfikator zlecenia, źródła, licencję i koszt kredytów; nie kupuj pakietu bez zgody.
2. Pobierz GLB i uruchom:
   `blender -b -P tools/meshy_asset_audit.py -- model.glb --kind horse --source "ID i źródło" --license "licencja" --report audit.json`
3. Napraw geometrię, UV, PBR, przygotuj pełny rig, weight painting i LOD w Blenderze. Porównaj sylwetkę i ruch z legalnymi nagraniami. Raport techniczny nie certyfikuje anatomii ani poprawności ruchu.
4. Dopasuj rig do aktualnego systemu animacji Three.js; nie wymieniaj konia ani avatarId w zapisach. Nie zastępuj działającego modelu bez regresji i pomiarów.
5. Sprawdź kontakt kopyt, pozycję jeźdźca, kolizje, kroki, trajektorię, offline i rzeczywiste telefony. Zapisz zdjęcia porównawcze w identycznych ujęciach oraz ocenę eksperta, jeśli dostępny.
 
Próba skryptu na roboczym GLB istniejącego modelu zwróciła 17 868 trójkątów oraz wykryła brak UV, materiału, szkieletu i animacji w tym pośrednim eksporcie (runtime stosuje własny system). To prawidłowa odmowa automatycznej akceptacji jako gotowego zasobu. Nie testowano modelu Meshy.
