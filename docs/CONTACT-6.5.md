# Parkur Sandry 6.5 – kontakt kopyt i pomiar wydajności

Zmiana działa na istniejącym szkielecie w Three.js, nie zastępuje symulacji jazdy ani systemu punktacji. Meshy nadal niedostępne; brak zasobów z tego narzędzia.

- Faza podparcia blokuje poziomy cel kopyta w przestrzeni świata. Na ciasnych skrętach cel może się przesunąć, aby nie wymuszać niemożliwej konfiguracji stawów. Przy zmianie chodu, odtworzeniu klatki lub skoku cel jest resetowany.
- Pozycja docelowa jest przeliczana z układu świata do układu tułowia, z uwzględnieniem terenu i skali konia. Trójwymiarowa kinematyka odwrotna dopasowuje kąt biodra i kolana, z ograniczonym wychyleniem bocznym.
- Obniżenie tułowia w fazie podparcia ograniczono do 14 cm w jednostkach modelu. Ruch tego offsetu wygaszany jest przy odciążeniu. Podczas skoku pozostała istniejąca animacja.
- Orientacja kopyta w podparciu odpowiada lokalnemu kierunkowi i nachyleniu terenu. Przebudowy szkieletu i profesjonalnej anatomii kończyn jeszcze nie wykonano.

## Pomiary
Test syntetyczny 2430 celów (różne długości kończyn, przemieszczenia w przód/tył/bok, przednie i tylne nogi): średni pionowy błąd celu przy sztywnym położeniu tułowia 18,48 mm, przy korekcji 0,01 mm. Maksymalny błąd przestrzenny po korekcji 5,57 mm. Porównanie dotyczy solvera matematycznego bez korekty i z korektą, nie rzeczywistego chodu ani zrzutu poprzedniej wersji. 30 układów kości Three.js potwierdza zgodność z obliczeniami.

## Diagnostyka na telefonie
Otwórz https://parkursandry.github.io/?diagnostics=1, rozpocznij jazdę i odczekaj kilka sekund. Nakładka pokazuje średnią FPS i P95 odstępu między renderowanymi klatkami (ostatnie maks. 120 próbek), aktywny LOD i trójkąty skóry konia, liczbę kopyt w podparciu, maksymalny pionowy błąd celu stawu kopyta oraz przesunięcie podpartego kopyta między sąsiednimi klatkami. Ostatnie dwie wartości nie są pomiarami powierzchni podeszwy ani pełnego poślizgu przez całą fazę. Nakładka jest niewidoczna przy zwykłym adresie gry. Nie zbiera danych zdalnie.

Uruchom test w stępie, kłusie, galopie, skręcie, podczas skoku i w Dolinie Wisłoka oraz na co najmniej dwóch telefonach. Ocena niezależnego trenera i kalibracja biomechaniczna pozostają otwarte. Nie deklarujemy osiągnięcia 30/60 FPS na rzeczywistym sprzęcie.
