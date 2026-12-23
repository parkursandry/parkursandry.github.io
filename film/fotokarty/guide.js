const guides=`Góry nad jeziorem|Świt przed wschodem słońca|Na statywie wydłuż czas, jeśli odbicie jest zbyt ciemne.|24
Śnieg w pełnym słońcu|Jasne południe|Sprawdź histogram. Jeśli biel jest szara, wydłuż czas do 1/200 s i sprawdź fakturę.|35
Warstwy gór|Niskie, boczne słońce|Zbliż odległe grzbiety dłuższą ogniskową. Gdy słońce zniknie, podnieś ISO.|135
Jedwabisty wodospad|Cień w lesie, statyw|Zmierz czas bez filtra. Jeśli wychodzi 1/30 s, filtr ND o mocy 5 EV da około sekundy.|24
Rozbryzg fali|Jasny dzień|Jeśli krople tworzą kreski, przejdź na 1/4000 s i podwój ISO.|135
Odbicie na jeziorze|Spokojny poranek|Obróć filtr polaryzacyjny lub zdejmij go, jeżeli odbicie zanika.|50
Portret pod światło|Słońce za modelem|Oceń skórę, a nie samo tło. Rozjaśnij twarz blendą, jeśli tło już traci kolor.|85
Portret przy oknie|Miękkie światło dzienne|Gdy drugie oko jest nieostre, ustaw f/2.8 i podwój ISO.|50
Portret grupowy|Otwarty cień|Przy dwóch rzędach przejdź na f/8 i podwój ISO. Porównaj skrajne twarze.|50
Siatkówka w hali|Oświetlona hala sportowa|Jeśli piłka się rozmazuje, spróbuj 1/1600 s. Przy pasach od lamp sprawdź migawkę mechaniczną.|135
Skoki przez przeszkody|Słoneczny parkur|Prowadź konia już na dojeździe. Zostaw zapas nad głową jeźdźca i przed przeszkodą.|135
Panoramowanie auta|Dzień w cieniu|Zacznij od 1/80 s. Przy płynnym prowadzeniu zejdź do 1/40 s i przymknij przysłonę o stopień.|70
Pies w biegu|Pochmurny dzień|Przy biegu wprost na aparat ustaw f/4 i podwój ISO, żeby zwiększyć szansę na ostry pysk.|135
Zwierzę przy oknie|Jasny cień|Gdy kot odwraca głowę, wybierz ciągły AF i 1/640 s zamiast pojedynczego AF.|85
Ptak w locie|Jasne niebo|Jeśli ptak wychodzi za ciemny na tle nieba, podnieś ISO i sprawdź jasne pióra.|400
Zabawa w domu|Duże okno, bez lampy|Gdy dziecko biegnie, skróć czas do 1/1000 s i podwój ISO. Przy spokojnej zabawie wystarczy 1/250 s.|35
Śniadanie przy oknie|Boczne światło dzienne|Przesuń talerz bliżej okna i sprawdź, czy jasna porcelana zachowała rysunek.|50
Wnętrze na statywie|Pokój ze światłem z okna|Zrób drugą, krótszą ekspozycję dla widoku za oknem. Nie przechylaj aparatu do góry.|20
Droga Mleczna|Ciemne niebo bez Księżyca|Przy 14 mm zacznij od 15 s. Przy 24 mm sprawdź 8 s. Oceń gwiazdy w powiększeniu 100%.|14
Pełnia Księżyca|Czyste nocne niebo|Sprawdź kratery. Jeśli tarcza jest całkiem biała, skróć czas do 1/500 s.|500
Zorza polarna|Wyraźna, wolna zorza|Przy szybkich falach skróć czas z 4 do 2 s i podnieś ISO o stopień.|16
Miasto nad rzeką|Po zmroku, statyw|Na początku niebieskiej godziny zacznij od krótszego czasu. Pilnuj odbić latarni.|35
Neony i mokra ulica|Noc z ręki|Pilnuj szczegółów w neonach. Jeśli litery zlewają się, skróć czas do 1/250 s.|35
Szklane fasady|Słoneczny dzień|Przesuń się o kilka kroków, żeby zmienić odbicie. Sprawdź najjaśniejsze szyby.|50
Widok z pociągu|Dzień, odległy krajobraz|Przy bliskich drzewach skróć czas do 1/2000 s. Nie opieraj aparatu o drgającą szybę.|35
Wnętrze katedry|Półmrok, bez statywu|Dla nieruchomych detali ze stabilizacją spróbuj 1/60 s i obniż ISO o stopień.|20
Ulica w ruchu|Jasny dzień w cieniu|Jeśli chcesz rozmyć nogi przechodniów, wydłuż czas do 1/60 s i obniż ISO lub przymknij przysłonę.|35
Rosa na liściu|Poranek bez wiatru|Powiększ kroplę na ekranie. Przy małej odległości przesunięcie aparatu o milimetr zmienia ostrość.|100
Motyl na kwiatku|Jasny ogród|Na poruszające się skrzydła spróbuj 1/2000 s. Dla siedzącego owada możesz zejść z ISO.|100
Biżuteria z bliska|Rozproszone światło, statyw|Jeśli przód i tył nie są ostre, wykonaj serię z różnymi punktami ostrości do połączenia.|90
Urodziny przy torcie|Światło pokoju i świec|Sprawdź twarz przed zdmuchnięciem świec. Przy samych świecach potrzebne może być wyższe ISO.|50
Koncert na scenie|Reflektor na wykonawcy|Kontroluj czerwony kanał histogramu. Gdy twarz traci detale, obniż ISO.|85
Fajerwerki|Noc, statyw|Jeśli kilka wybuchów nachodzi na siebie, skróć ekspozycję. Przy białych smugach przymknij do f/11.|24
Światła samochodów|Ruchliwa ulica nocą|Dopasuj czas do przejazdu auta przez cały kadr. Gdy smugi są za jasne, przymknij przysłonę.|35
Malowanie światłem|Ciemne otoczenie, statyw|Gdy linia jest za jasna, poruszaj latarką szybciej. Zacznij rysować po otwarciu migawki.|35
Morze jak mgła|Zmierzch lub mocny filtr ND|Przy pomiarze 1/100 s filtr 10 EV da około 10 s. Osłoń obiektyw przed rozbryzgami.|35`.split('\n').map((s,i)=>{
const [title,light,advice,mm]=s.split('|'),examples=cards.slice(i*5,i*5+5)
const first=examples[0]
if(i===11) first.base[1]=80
if(i===18) first.base[1]=-15
if(i===27) first.kind='H'
if(i===29||i===32||i===34) first.kind='L'
return {...first,title,light,advice,mm:+mm,examples,i}
})
