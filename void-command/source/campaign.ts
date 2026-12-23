export const episodes=[
 ['Ostatnia poczta','Przy bramie czeka kuter pocztowy. W ładowni są listy z Ziemi i zapasowe cewki. Ma paliwa na jeden lot.','Wyślij listy do rodzin','Odzyskaj części'],
 ['Cień Miry','Na starym nagraniu rozpoznajesz głos zaginionej załogi. Pochodzi z boi, która miała zamilknąć dekadę temu.','Zbadaj sygnał','Odbierz zapas paliwa'],
 ['Kwarantanna','W porcie czekają dwie kapsuły. Załoga może przyjąć rozbitków albo przekazać kapsuły lekarzom z Vesty.','Przyjmij ocalałych','Wspomóż szpital'],
 ['Głos z wieży','Strażnicy zarekwirowali nadajnik. Nadaje współrzędne tajnego przejścia przez pierścień.','Skopiuj częstotliwość','Sprzedaj położenie wieży'],
 ['Dług stoczni','Stoczniowcy odnaleźli wrak bliźniaczy do twojej jednostki. Jeden z doków nadal działa.','Rozbuduj stocznię','Odzyskaj części'],
 ['Szpital na lodzie','Na zamarzniętej planecie dogasają generatory kliniki. Lekarze proszą o transport.','Przyjmij ocalałych','Wspomóż szpital'],
 ['Dwa echa','Odbiorniki rejestrują dwie odpowiedzi na ten sam sygnał. Jedna prowadzi do Źródła, druga do cysterny.','Zbadaj sygnał','Odbierz zapas paliwa'],
 ['Atlas ciszy','Kartografowie oddadzą archiwum za prawo do korzystania z wyników twojej ekspedycji.','Udostępnij mapy','Sprzedaj położenie bram'],
 ['Szkielet giganta','W szczelinie między skałami dryfuje porzucona fabryka. Ramiona montażowe wciąż mają zasilanie.','Rozbuduj stocznię','Odzyskaj części'],
 ['Przed progiem','Strażnik uruchomił awaryjne pola. Ostatnie połączenie z koloniami wystarczy na jedną transmisję.','Odbierz kod ratunkowy','Odbierz zapas paliwa']
]
export const outcomes=['Morale +15, reputacja +2','Części +6','Sygnał +1, badania +2','Paliwo +6','Ocaleni +2, reputacja +2','Żywność +6, reputacja +1','Kredyty +110, reputacja −2','Punkty stoczni +6']
export const branches=[[0,1],[2,3],[4,5],[2,6],[7,1],[4,5],[2,3],[0,6],[7,1],[2,3]]
export function chapter(s,i){
 let n=(s.sector-1)/2,k=branches[n][i],f=s.owners[s.sector*16]
 if(s.choice!='chapter'||s.chapters.includes(s.sector))return
 s.chapters.push(s.sector);s.storyPath+=i?-1:1;s.choice=''
 if(k==0){s.team.forEach(c=>c.morale=Math.min(100,c.morale+15));s.rep[f]+=2}
 if(k==1)s.stock[2]+=6
 if(k==2){s.signals++;s.stock[5]+=2}
 if(k==3)s.stock[0]+=6
 if(k==4){s.rescued+=2;s.rep[f]+=2}
 if(k==5){s.stock[4]+=6;s.rep[f]++}
 if(k==6){s.money+=110;s.rep[f]-=2}
 if(k==7)s.yardBudget+=6
 s.message=episodes[n][i+2]+' • '+outcomes[k];s.log.unshift(s.message)
}
export function quote(s,i){
 let j=s.sector*16+s.node,f=s.owners[j],demand=s.demand?.[j]?.[i]||0
 return Math.max(2,Math.round((s.galaxy[j].price[i]+demand)*(zone(s)==2?1.3:zone(s)==3&&i==3?.6:1)*(1-Math.max(-5,Math.min(s.rep[f],10))*.02-(s.pacts[f]===1?.12:0))))
}
export function trade(s,i,side){
 let j=s.sector*16+s.node,c=quote(s,i)
 if(s.enemy||side===1&&s.money<c||side===-1&&!s.stock[i])return
 s.demand??={};s.demand[j]??=Array(7).fill(0)
 s.money+=side===1?-c:Math.floor(c*.75);s.stock[i]+=side
 s.demand[j][i]=Math.min(10,Math.max(-2,s.demand[j][i]+side))
}
export const phenomena=['Sztorm jonowy','Konwój pomocy','Blokada handlowa','Gorączka wydobycia','Serwis orbitalny']
export function world(s){
 s.news??=[];s.zones??={}
 let turn=s.travel,sector=(s.seed+turn*7)%20,off=sector*16,kind=(Math.floor(s.seed/3)+turn)%5
 if(turn%3==0)sector=s.sector
 off=sector*16
 let first=off+(s.seed+turn*11)%15,next=first+1,source=s.owners[first],old=s.owners[next]
 s.owners[next]=source
 s.zones[sector]={kind,until:turn+5}
 let n={sector,kind,turn,source,old,point:next%16+1}
 s.news.unshift(n);s.news.length=Math.min(20,s.news.length)
 if(s.mission&&turn>s.mission.deadline){s.rep[s.mission.faction]--;s.log.unshift('Minął termin kontraktu');s.mission=null}
}
export const zone=s=>s.zones?.[s.sector]?.until>=s.travel?s.zones[s.sector].kind:-1
export const work=['Ochrona szlaku','Pomoc kolonii','Transport rudy','Rozpoznanie']
export function assignments(s){
 let f=s.owners[s.sector*16+s.node]
 return work.map((name,i)=>({name,i,faction:f,deadline:s.travel+8,reward:[105,130,115,90][i],start:[s.frags,s.rescued,0,s.signals][i]}))
}
export function ready(s){
 let a=s.mission
 return a&&[s.frags>=a.start+2,s.rescued>a.start,s.stock[3]>=4,s.signals>a.start][a.i]
}
export function claim(s){
 if(!ready(s))return
 let a=s.mission;if(a.i==2)s.stock[3]-=4
 s.money+=a.reward;s.rep[a.faction]+=2;s.contracts=(s.contracts||0)+1;s.mission=null
}
export const awards=[
 ['Pierwsza ekspedycja','Zakończ wyprawę',s=>!!s.end],
 ['Pierwsza wygrana','Wygraj pojedynek',s=>s.frags>0],
 ['Ratownik','Ewakuuj mieszkańców',s=>s.rescued>0],
 ['Na krańcu galaktyki','Osiągnij sektor 20',s=>s.sector==19],
 ['Admirał floty','Zdobądź co najmniej trzy eskorty',s=>s.fleet.length>=3],
 ['Stoczniowiec','Wykorzystaj ponad 24 pkt',s=>s.fit.price>24],
 ['Inżynier','Uruchom trzy premie sąsiedztwa',s=>s.fit.pair.filter(Boolean).length>=3],
 ['Salwa','Zamontuj dwie wieżyczki',s=>s.turrets.filter(t=>t.w>=0).length==2],
 ['Weteran','Wygraj dziesięć bitew',s=>s.frags>=10],
 ['Naukowiec','Ukończ jedną gałąź badań',s=>s.level.includes(10)],
 ['Emisariusz','Podpisz dwa porozumienia',s=>s.pacts.filter(Boolean).length>=2],
 ['Zleceniobiorca','Rozlicz kontrakt frakcji',s=>s.contracts>0],
 ['Łowca sygnałów','Zdobądź trzy sygnały',s=>s.signals>=3],
 ['Instruktor','Wyszkol członka załogi do 3. stopnia',s=>s.team.some(c=>c.rank===3)],
 ['Ostatnia ekspedycja','Podejmij decyzję o Źródle',s=>s.finale!=null],
 ['Bez strat','Ukończ kampanię z całą załogą',s=>s.mode==0&&s.finale!=null&&s.team.every(c=>c.hp>0)]
]
