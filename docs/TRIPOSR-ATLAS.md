# Atlas – pierwsze rzeczywiste porównanie bez płatnych kredytów
- Obraz referencyjny: oryginalny syntetyczny obraz ImageGen, nie fotografia ani pomiar anatomiczny.
- TRELLIS.2: próba uruchomienia w publicznym demo; limit ZeroGPU wyczerpany, brak modelu.
- Oficjalne demo TripoSR: błąd uruchomienia. Działające publiczne demo: https://huggingface.co/spaces/AleenDG/3DGenTripoSR. Model TripoSR (MIT, https://github.com/VAST-AI-Research/TripoSR). Nie zakupiono kredytów. Surowy OBJ: 4 738 232 B, 43 922 wierzchołki, 87 712 trójkątów, kolor wierzchołków, brak UV i riggingu.
- Blender 4.3.2: kontrola siatki, normalnych, orientacji, skali, decymacja. LOD średni 21 999 trójkątów; niski 10 000 (GLB). Szczegóły w audit.json.
- Wady: brak pełnego ogona, nierówna sylwetka i niedokładna głowa/proporcje, otwarte/nieszczelne krawędzie, brak UV, PBR i riggingu. Nie dopuszczono do animacji, jazdy ani oceny anatomicznej. Nie zastępuje konia w grze.
- Three.js: porównanie statyczne w istniejącej stajni 3D po wybraniu Atlasa. Identyczny obrót i odległość kamery, skala orientacyjna, nie pomiar rzeczywistego konia. Model gry i wszystkie dane gracza pozostają bez zmian. Referencja syntetyczna dostępna obok.
- Następny etap: poprawna rekonstrukcja wielowidokowa, rzeczywiste licencjonowane materiały, rig i porównanie z aktualną animacją.
