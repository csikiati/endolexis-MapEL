# Vizualizációs koncepció: az Olvasó kontextustája

## Alapötlet

A javasolt megoldás nem hagyományos koordinátarendszer, hanem egy **folyamatosan változó, perspektivikus kontextustáj**. Ez egy színes, domborzatszerű, kétdimenziós képernyőn megjelenő világ, amelyben az Olvasó helyzete, útvonala és az őt körülvevő szöveges környezet egyszerre látható.

Az Olvasó nem egy grafikonon mozog, hanem egy tájon halad keresztül. A táj nem előre megrajzolt földrajz: a szöveges külvilág és az Olvasó aktuális viszonyának vizuális megjelenítése.

## 1. Több dimenzió, több vizuális tulajdonság

A rendszer belsőleg többdimenziós koordinátavektort kezel:

\[
\mathbf{x}(t)=(d_1(t),d_2(t),\ldots,d_n(t))
\]

A képernyő nem próbál minden dimenziót geometriai tengelyként megjeleníteni. Ehelyett a koordináták különböző vizuális tulajdonságokká alakulnak.

| Belső adat | Lehetséges képernyőbeli megjelenés |
|---|---|
| 1. dimenzió | Vízszintes pozíció |
| 2. dimenzió | Mélységi / függőleges pozíció |
| 3. dimenzió | Domborzatmagasság |
| 4. dimenzió | Színárnyalat |
| 5. dimenzió | Színtelítettség |
| 6. dimenzió | Felületmintázat |
| 7. dimenzió | Fényerő vagy ragyogás |
| További dimenziók | Kiegészítő vizuális rétegek, szűrők |

Ez csak egy lehetséges kiosztás; a dimenziók jelentését egyelőre nem szükséges rögzíteni. A felhasználó kiválaszthatja, hogy éppen mely dimenziókat szeretné látni.

**Tervezési elv:** hat-hét vizuális csatornánál többet nem érdemes egyszerre erősen hangsúlyozni, mert a megjelenítés könnyen áttekinthetetlenné válik.

## 2. A táj felépítése

A képernyő központi része egy perspektivikusan ábrázolt terep.

- **Domborzat:** egy kiválasztott dimenzió vagy több dimenzió kombinációja határozhatja meg a magasságot.
- **Színek:** egy másik dimenzió a színárnyalatot változtathatja. Például kék–türkiz–zöld–sárga–narancs–bíbor átmenet mutathat folytonos változást.
- **Mintázatok:** egy további dimenzió a felszín szerkezetét alakíthatja. Alacsony értéknél sima, magasabb értéknél hullámosabb, sűrűbb vagy koncentrikus mintázat jelenhet meg.
- **Fény és ragyogás:** egy dimenzió vagy az aktuális aktivitás határozhatja meg a fényerőt. Ez alkalmas lehet az Olvasó helyének kiemelésére.

A színskála önmagában nem jelent jót vagy rosszat; egy dimenzió értékét kódolja. A használt leképezésnek mindig visszakereshetőnek kell lennie.

## 3. Az Olvasó megjelenítése

Az Olvasót egy jól felismerhető, fénylő gömb vagy mag jelképezheti.

- A gömb középpontja az Olvasó aktuális, kétdimenziós vetített pozíciója.
- A gömb mérete például egy kiválasztott intenzitásdimenziót kódolhat.
- A fényudvar az aktuális aktivitást jelezheti.
- A fényudvar elmosódottsága a becslés bizonytalanságát mutathatja.

A megjelenítés jelezheti, hogy az Olvasó érzékel, feldolgoz, választ vagy megszólal. Ezek a jelzések csak akkor jelenjenek meg, ha a rendszer ténylegesen ismeri az adott eseményt.

## 4. Az útvonal: az Olvasó mozgása

Az Olvasó útját nem egyszerű vonalként, hanem **időben változó fénycsóvaként** érdemes kirajzolni.

- Az aktuális pozíció fényes, jól látható gömb.
- A mögötte húzódó útvonal fokozatosan elhalványul.
- A régebbi útvonalszakaszok vékonyabbak és kevésbé fényesek.
- A hosszabb tartózkodás kis fénylő csomópontot hozhat létre.
- A hirtelen irányváltoztatás éles kanyarként látható.
- A mozgás sebessége a fénycsóva hosszával is érzékeltethető.

Az útvonal színe megőrizheti az adott szakaszban érvényes színárnyalatot. Így a mozgás közbeni belső vagy kontextuális változás is látható marad.

## 5. A szöveges külvilág megjelenítése

A táj ne csak absztrakt domborzat legyen: jelenjen meg rajta az Olvasót körülvevő szöveges környezet is.

- Egy szövegrészlet egy kis fénylő pont vagy objektum.
- Egy összetartozó szövegcsoport egy sziget vagy dombvidék.
- Egy visszatérő téma egy jól felismerhető alakzat.
- A már bejárt területek halványan kirajzolódhatnak.
- A fel nem tárt területek ködösebbek vagy kevésbé részletesek lehetnek.

Egy szövegegység kiválasztásakor megjelenhet maga a szöveg, a forrás, a koordináta és az, hogy az Olvasó milyen útvonalon jutott el hozzá.

A térkép a helyet és a kapcsolatokat mutatja, de nem helyettesíti a tényleges szöveget.

## 6. A képernyő elrendezése

A felület három fő területből állhat:

1. **Központi kontextustáj:** a képernyő legnagyobb része; itt látszik a domborzat, a szöveges objektumok és az Olvasó.
2. **Állapot- és részletpanel:** az aktuális koordinátaértékek, az aktív dimenziók, a kiválasztott szövegrészlet és a forrás adatai.
3. **Idővonal:** az út visszajátszása, időpont kiválasztása és események közötti navigáció.

A felület sematikus képe:

```text
┌──────────────────────────────────────────────────────────────┐
│ OLVASÓ – KONTEXTUSTÁJ                              Élő nézet │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│             SZÖVEGES OBJEKTUMOK / SZIGETEK                   │
│                                                              │
│       ·            ╭──── domborzati felszín ────╮             │
│            ·       │                            │             │
│       ─ ─ ─ ─ ─ ─ ─┘       ◎ Olvasó             │             │
│    korábbi útvonal          ╲                   │             │
│                              ╲ fénycsóva        │             │
│                               ·                 │             │
│                                                              │
├──────────────────────────────┬───────────────────────────────┤
│ Koordináta / állapot         │ Kiválasztott szöveg / forrás  │
├──────────────────────────────┴───────────────────────────────┤
│ IDŐVONAL:  kezdet ─────────── események ─────────────── most │
└──────────────────────────────────────────────────────────────┘
```

## 7. A többdimenziós vetítés kezelése

A sokdimenziós tér nem ábrázolható egyértelműen és torzítás nélkül kétdimenziós felületen. Ezért a rendszernek vetítést kell használnia.

### A. Kiválasztott dimenziók szerinti vetítés

A felhasználó kiválasztja, hogy melyik két dimenzió határozza meg a vízszintes és függőleges helyzetet. A többi dimenzió színként, magasságként vagy mintázatként jelenik meg.

Ez a legérthetőbb és legkönnyebben ellenőrizhető megoldás.

### B. Összetett vetítés

Később olyan algoritmus vezethető be, amely több dimenzió súlyozott kombinációjából állítja elő a képernyőbeli pozíciót:

\[
\begin{bmatrix}u\\v\end{bmatrix}=P\cdot\mathbf{x}
\]

Itt \(P\) a vetítési mátrix. Kísérletezni lehet PCA-val vagy nemlineáris módszerekkel is, ha a cél az, hogy a hasonló kontextusok egymáshoz közel kerüljenek.

A két módszer között fontos különbség van: az első értelmezhető dimenziókat mutat, a második a sokdimenziós tér szerkezetét próbálja megőrizni.

**Stabilitási szabály:** az aktív vetítés ne változzon észrevétlenül mozgás közben. Ha a vetítési rendszer újraszámolódik, a térkép elmozdulhat, és úgy tűnhet, mintha az Olvasó mozgott volna. A vetítés maradjon rögzített egy munkameneten belül, vagy a változás legyen jól látható és visszajátszható.

## 8. Három összekapcsolható nézet

### 1. Domborzati nézet

A teljes kontextustáj látható. Ez alkalmas az Olvasó hosszabb távú útjának, visszatérő területeinek és a szöveges környezetnek a bemutatására.

### 2. Útvonalnézet

A domborzat háttérbe húzódik, és az Olvasó útja kerül előtérbe. A mozgás, a megállások, az irányváltások és a visszatérések jól követhetők.

### 3. Dimenziónézet

Az egyes dimenziók változása külön-külön vagy egymásra vetítve jelenik meg. Ez segíthet megérteni, hogy az út egy adott szakaszában mi változott.

## 9. Mit jelent mindez az Olvasó szempontjából?

A vizualizáció nem csupán technikai diagnosztikai eszköz, hanem az Olvasó működésének külső megjelenítése lehet.

Példa egy lehetséges útra:

1. Az Olvasó érzékel egy szövegrészletet. A térképen megjelenik egy új pont.
2. A szövegrészlet hatására megváltozik az Olvasó koordinátavektora. A gömb elmozdul.
3. Az Olvasó egy közeli szövegrészlet felé indul. A térképen fénylő útvonal rajzolódik ki.
4. Egy újabb szövegegység más irányba változtatja az állapotát. Az útvonal irányt vált.
5. Az Olvasó visszatér egy korábbi kontextus közelébe. A térképen láthatóvá válik a visszatérés.

Ezeket a változásokat nem kell előre meghatározott érzelmi vagy jelentésbeli kategóriákhoz rendelni. A megjelenítés a rendszer által ténylegesen szolgáltatott koordinátákat mutatja. A néző később felismerhet ismétlődő mintázatokat.

Az útvonal visszajátszható: egy időpontra kattintva megtekinthető az akkori szöveg, állapot és koordináta. Így a vizualizáció összeköti az absztrakt mozgást a konkrét szöveges eseményekkel.

## 10. Megvalósítási terv

Az első változatot nem a teljes, dinamikus domborzati rendszerrel érdemes kezdeni. Először egy egyszerű, de látványos prototípus készüljön.

1. **Alapvető koordinátamegjelenítés:** 2D pozíció, színárnyalat, magasság, fényudvar. Egy gömb mozog a képernyőn, mögötte megjelenik az útvonala.
2. **Domborzat:** a koordinátákból színes, hullámos terep generálódik. Az Olvasó mozgása ezen a terepen történik.
3. **Szöveges pontok:** megjelennek a szövegegységek, kattintással előhívható a hozzájuk tartozó tartalom.
4. **Visszajátszás:** a rendszer rögzíti az időbeli koordinátákat és eseményeket, így az útvonal visszanézhető.
5. **Interaktív dimenzióválasztás:** a felhasználó kiválaszthatja, mely dimenziók határozzák meg a pozíciót, a magasságot, a színt és a mintázatot.

**Technikai javaslat:** az első prototípushoz WebGL-alapú Three.js használható. Ez alkalmas perspektivikus domborzat, fényhatások, részecskék és mozgó útvonal valós idejű megjelenítésére. A felület köré hagyományos webes kezelőfelület építhető.

## 11. A legfontosabb tervezési döntés

A rendszert **nem egy többdimenziós koordinátarendszer kétdimenziós leképezéseként**, hanem egy többdimenziós világ vizuális metaforájaként érdemes kezelni.

A vizualizáció célja nem feltétlenül az, hogy a néző a képernyőről pontosan vissza tudja számítani az összes koordinátaértéket. Inkább az, hogy intuitívan érzékelje:

- hol tartózkodik az Olvasó;
- merre és hogyan mozog;
- milyen területekre tér vissza;
- mikor változik meg jelentősen a mozgása;
- hogyan alakul a viszonya az őt körülvevő szöveges külvilághoz.

A végső kép egy **interaktív térkép, egy absztrakt digitális táj és egy élő útvonal-napló** között helyezkedhet el.

A legfontosabb gondolat: nem egy előre megrajzolt világban mutatja az Olvasót, hanem azt a világot rajzolja ki, amelyet az Olvasó a saját tapasztalatain keresztül bejár.

---

*Megjegyzés: a színek, dimenzió-hozzárendelések és domborzati formák szemléltető jellegűek. A vizualizáció nem bizonyítja önmagában, hogy a belső koordinátatérnek ilyen geometriai szerkezete van.*
