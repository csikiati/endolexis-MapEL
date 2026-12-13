# Az Olvasó útvonalának háromrétegű reprezentációja

> Forrás: Attila által megosztott külső gondolatmenet (2026-12-13), az [`olvaso_utvonal_mint_jelentes.md`](olvaso_utvonal_mint_jelentes.md) folytatása. Az eredeti szöveg illusztráló webes képei kimaradtak, a képleteket LaTeX-be rendeztük; a szöveg egyébként változatlan.

Az előző gondolatmenetet továbbfejlesztve az Olvasó útvonalát egy olyan összetett modellként érdemes kezelni, amelyben három különböző, de egymással szorosan összefüggő reprezentáció jelenik meg:

- **Geometriai reprezentáció** – az útvonal mint térbeli pálya.
- **Időbeli reprezentáció** – az útvonal mint eseménysorozat.
- **Topológiai reprezentáció** – az útvonal mint kapcsolati és szerkezeti rendszer.

A három reprezentáció ugyanannak az olvasási folyamatnak három különböző nézőpontja. Nem három különálló adatmodellről van szó, hanem ugyanazon folyamat háromféle értelmezéséről.

A legfontosabb különbség közöttük:

- A geometriai réteg azt mutatja meg, hol és milyen irányban mozog az Olvasó.
- Az időbeli réteg azt mutatja meg, mikor, milyen sorrendben és milyen dinamikával történnek az események.
- A topológiai réteg azt mutatja meg, milyen szerkezeti kapcsolatokat hoz létre az Olvasó útvonala.

Ezek együttes alkalmazása lehetővé teszi, hogy az olvasási folyamatot ne pusztán állapotok sorozataként, hanem összetett jelentésképző folyamatként vizsgáljuk.

## 1. Geometriai reprezentáció – az útvonal mint térbeli pálya

### 1.1. Alapgondolat

A geometriai reprezentáció az Olvasó helyzetének és mozgásának térbeli leképezése.

Ebben a megközelítésben az olvasás egy többdimenziós értelmezési térben történő mozgásként jelenik meg.

Jelölje az Olvasó pillanatnyi pozícióját:

$$P(t) = (x_1(t), x_2(t), \ldots, x_n(t))$$

A koordináták olyan értelmezési dimenziókat képviselnek, amelyek mentén az Olvasó helyzete változhat.

Például:

| Dimenzió            | Mit fejez ki?                                                     |
| ------------------- | ----------------------------------------------------------------- |
| Figyelem            | Mennyire koncentrál az adott tartalomra?                          |
| Érzelmi bevonódás   | Mennyire érinti meg az olvasott rész?                             |
| Bizonyosság         | Mennyire érzi stabilnak az értelmezését?                          |
| Absztrakció         | Konkrét részletekkel vagy általános összefüggésekkel foglalkozik? |
| Narratív orientáció | Mennyire követi az események és szereplők viszonyait?             |
| Reflexivitás        | Mennyire vonatkoztatja az olvasottakat saját gondolkodására?      |

Ezek természetesen csak példák. A modell egyik előnye, hogy a dimenziók az adott olvasási helyzethez igazíthatók.

### 1.2. Miért fontos maga a geometria?

A geometriai pálya olyan információkat tesz láthatóvá, amelyek az egyedi pozíciókból nem feltétlenül következnek.

Ilyen például:

- a mozgás iránya;
- a mozgás intenzitása;
- a visszatérések helye;
- az útvonal kiterjedése;
- a különböző értelmezési tartományok közötti átmenet;
- az útvonal önmagával való találkozása.

Különösen fontos az útvonal alakja.

Egy monoton, közel egyenes pálya például más olvasási folyamatra utalhat, mint egy sok hurkot, irányváltást és kitérést tartalmazó pálya.

Ezt azonban nem szabad értékítéletként kezelni. A bonyolultabb útvonal nem feltétlenül jelent mélyebb olvasást, és az egyenesebb útvonal sem feltétlenül felszíneset.

### 1.3. A geometriai reprezentáció elemzési előnyei

**A. Az értelmezési távolság vizsgálata**

Megmérhető, hogy az Olvasó mennyire távolodott el egy korábbi értelmezési pozíciójától.

$$d(P_a, P_b) = \|P_b - P_a\|$$

Ez segíthet az értelmezési változás mértékének vizsgálatában.

**B. A mozgás irányának vizsgálata**

A pálya érintővektora:

$$V(t) = \frac{dP(t)}{dt}$$

Megmutatja, hogy az Olvasó milyen irányban változtatja az értelmezési pozícióját.

**C. A pálya görbületének vizsgálata**

A görbület azt jelezheti, hogy mennyire változik folyamatosan az értelmezési irány.

A hirtelen irányváltozások különösen érdekesek lehetnek, mert egy-egy jelentős felismeréshez vagy értelmezési fordulathoz kapcsolódhatnak.

**D. Az útvonal sűrűségének vizsgálata**

Megfigyelhető, hogy az Olvasó mely értelmezési tartományokban időzik sokat, és melyeken halad át gyorsan.

Ez lehetőséget ad a jelentőséggel bíró régiók azonosítására.

### 1.4. A geometriai réteg korlátja

A geometria önmagában nem tudja megmondani, hogy miért történt egy mozgás.

Egy visszatérés például lehet:

- tudatos újraolvasás;
- bizonytalanság;
- egy korábbi gondolat felidéződése;
- technikai navigáció.

A geometriai reprezentáció a mozgást rögzíti, de annak jelentését csak további információkkal együtt lehet értelmezni.

Ez vezet el a második réteghez.

## 2. Időbeli reprezentáció – az útvonal mint eseménysorozat

### 2.1. Az állapotok és események közötti különbség

A geometriai réteg folytonos pályát mutat. Az időbeli réteg ezzel szemben az útvonal fontos eseményeit emeli ki.

Ez lényeges különbség.

Egy olvasási folyamatban nem minden pillanat egyformán fontos. A folyamat bizonyos pontjain olyan események történnek, amelyek megváltoztatják az olvasás további menetét.

Például:

- az Olvasó visszatér egy korábbi szöveghelyhez;
- hosszabb időre megáll;
- megváltoztatja az értelmezési irányát;
- elhagy egy korábbi hipotézist;
- új kapcsolatot hoz létre két korábban különálló gondolat között.

Ezek nem egyszerű pozíciók, hanem útvonal-események.

### 2.2. Az eseménymodell

Minden eseményhez hozzárendelhető egy leíró struktúra.

Egy esemény például a következő információkat tartalmazhatja:

| Adat             | Jelentés                                |
| ---------------- | --------------------------------------- |
| Eseményazonosító | Egyedi azonosítás                       |
| Időpont          | Mikor történt?                          |
| Szövegpozíció    | Hol tartott az Olvasó?                  |
| Térbeli pozíció  | Hol volt az értelmezési térben?         |
| Eseménytípus     | Megállás, visszatérés, irányváltás stb. |
| Intenzitás       | Mekkora változás történt?               |
| Előzmény         | Mely korábbi eseményhez kapcsolódik?    |
| Következmény     | Milyen későbbi változások követték?     |

Az események egymásutánja így egy második, önálló útvonalleírást alkot.

### 2.3. Miért nem elegendő egy egyszerű idővonal?

Mert az olvasás időbeli szerkezete nem feltétlenül lineáris.

Az Olvasó például:

- eljut egy szövegrészhez;
- visszatér egy korábbi részhez;
- ott hosszasan időzik;
- előreugrik egy későbbi részhez;
- majd visszakapcsolja az ott talált információt a korábbi gondolathoz.

A szövegbeli sorrend és az olvasási események sorrendje tehát különbözhet.

Ezért legalább két időbeli változót érdemes megkülönböztetni:

$$t_r = \text{olvasási idő}, \qquad s = \text{szövegbeli pozíció}$$

Az olvasási idő folyamatosan előrehalad, miközben a szövegbeli pozíció előre és hátra is mozoghat.

### 2.4. Az eseményekből kirajzolódó jelentés

Az időbeli reprezentáció egyik legnagyobb előnye, hogy lehetővé teszi a folyamatok elemzését.

Nem csupán azt vizsgáljuk, hogy megtörtént-e egy visszatérés, hanem azt is, hogy:

- mi előzte meg;
- mennyi ideig tartott;
- milyen állapotváltozások kísérték;
- milyen esemény következett utána;
- megváltozott-e az Olvasó későbbi viselkedése.

Például egy megállás önmagában kevés információt hordoz.

De ha a megállást egy visszatérés, majd egy irányváltás követi, már egy jelentős értelmezési folyamat körvonalazódhat.

### 2.5. Az időbeli reprezentáció elemzési előnyei

**A. A jelentős események azonosítása**

Kiemelhetők azok a pillanatok, amelyek az olvasási folyamat további alakulását meghatározták.

**B. A folyamatok sorrendjének elemzése**

Vizsgálható, hogy bizonyos eseménytípusok milyen sorrendben fordulnak elő.

Például:

$$\text{Megállás} \rightarrow \text{Visszatérés} \rightarrow \text{Irányváltás}$$

**C. Az események közötti idő vizsgálata**

Mérhető, mennyi idő telik el két jelentős esemény között.

**D. A folyamat ritmusának felismerése**

Az olvasás ritmusa megmutathatja, hogy a folyamat inkább:

- egyenletes;
- szakaszos;
- koncentrált;
- ismétlődő;
- vagy intenzív változásokkal tarkított.

**E. Az események következményeinek vizsgálata**

Ez különösen fontos: nemcsak azt kell vizsgálni, hogy mi történt, hanem azt is, hogy az esemény után hogyan változott meg az útvonal.

Így megkülönböztethetők az egyszerű navigációs események és a potenciálisan jelentős értelmezési fordulópontok.

## 3. Topológiai reprezentáció – az útvonal mint kapcsolati és szerkezeti rendszer

A harmadik réteg a modell leginkább újszerű és talán legnagyobb lehetőségeket rejtő eleme.

A topológiai reprezentáció már nem elsősorban azt vizsgálja, hogy az Olvasó hol tartózkodik, milyen irányban mozog vagy mikor történt egy esemény.

Hanem azt, hogy az útvonal különböző részei milyen kapcsolatban állnak egymással.

Ez egy alapvető szemléletváltás.

A geometriai reprezentációban két útvonal különbözhet, ha eltérő alakúak. A topológiai reprezentációban viszont azt vizsgáljuk, hogy az útvonalak szerkezete hasonló-e, függetlenül a konkrét geometriai alakjuktól.

### 3.1. Mit jelent a topológia ebben az összefüggésben?

A topológia a kapcsolatok, összefüggések és szerkezeti tulajdonságok vizsgálatával foglalkozik.

Az Olvasó útvonalára alkalmazva ez többek között azt jelenti, hogy vizsgáljuk:

- hányszor tér vissza korábban meglátogatott régiókba;
- milyen kapcsolatot teremt egymástól távoli szövegrészek között;
- kialakulnak-e visszatérő útvonalhurkok;
- vannak-e elágazó gondolati utak;
- az elágazások később összekapcsolódnak-e;
- létrejönnek-e elszigetelt vagy nehezen megközelíthető értelmezési régiók.

A topológiai modellben az útvonal tehát nem pusztán egy vonal, hanem egy kapcsolatrendszer.

### 3.2. Az útvonalhurkok jelentősége

A hurok az egyik legfontosabb topológiai alakzat.

Akkor jön létre, amikor az Olvasó egy korábban meglátogatott értelmezési régióhoz tér vissza, és az útvonalon keresztül összekapcsolódik két korábban különálló szakasz.

Például:

- az Olvasó megismer egy szereplőt;
- később találkozik egy, a szereplő múltjára vonatkozó információval;
- ezután visszatér a szereplő korábbi cselekedetéhez;
- az új információ fényében újraértelmezi azt.

A visszatérés geometriai esemény.

A hurok viszont már az útvonal szerkezeti tulajdonsága.

Ez a különbség azért fontos, mert nem minden visszatérés hoz létre jelentős topológiai hurkot. Egy rövid navigációs visszalépés például lehet szerkezetileg jelentéktelen.

Ezzel szemben egy későbbi felismerés által kiváltott visszatérés egy egész értelmezési folyamatot kapcsolhat össze.

### 3.3. Elágazások és alternatív értelmezési utak

Az elágazás akkor jelenik meg, amikor az Olvasó egy adott pontból több lehetséges értelmezési irányba indul el.

Egy szövegrész például többféle értelmezést is lehetővé tehet:

- az események szó szerinti értelmezése;
- a szereplők motivációinak vizsgálata;
- szimbolikus értelmezés;
- személyes tapasztalatokhoz való kapcsolás.

Ezek kezdetben különálló útvonalakat alkothatnak.

Később azonban összekapcsolódhatnak.

Ennek elemzési értéke jelentős.

Megfigyelhetővé válik, hogy az Olvasó:

- egyetlen értelmezési irányt követ;
- több lehetséges értelmezést párhuzamosan tart fenn;
- váltogatja az értelmezési lehetőségeket;
- vagy végül egyetlen összetettebb értelmezésbe integrálja őket.

Ez utóbbi különösen érdekes: az értelmezés nem egyszerűen egy út kiválasztása, hanem több gondolati út eredményének összeolvadása is lehet.

### 3.4. Kapcsolódási pontok és csomópontok

A topológiai modellben különösen fontosak azok a pontok, ahol több útvonalszakasz találkozik.

Ezeket csomópontokként lehet kezelni.

Egy csomópont például jelentheti:

- egy korábbi gondolat újbóli aktiválódását;
- több különböző szövegrész összekapcsolását;
- egy központi motívum felismerését;
- egy értelmezési hipotézis kialakulását;
- több alternatív gondolat integrációját.

Érdemes különbséget tenni két csomóponttípus között:

- **Navigációs csomópont:** több útvonalszakasz ugyanazon szöveghelyen vagy térbeli régióban találkozik.
- **Jelentésbeli csomópont:** az Olvasó több különböző tartalom között értelmezési kapcsolatot hoz létre.

A kettő nem feltétlenül esik egybe.

Egy szöveghely lehet navigációs csomópont anélkül, hogy különösebb jelentésbeli szerepe lenne. Ugyanakkor egyetlen felismerés több, egymástól távoli szöveghelyet is összekapcsolhat.

### 3.5. Topológiai tulajdonságok és lehetséges mutatók

A topológiai rétegben néhány különösen hasznos mutató vezethető be.

| Mutató            | Mit vizsgál?                                       | Lehetséges jelentés                   |
| ----------------- | -------------------------------------------------- | ------------------------------------- |
| Hurokszám         | Hány zárt útvonalszerkezet jön létre?              | Visszatérő értelmezések               |
| Elágazási fok     | Hány irányból folytatódhat a gondolatmenet?        | Alternatív értelmezések               |
| Összekapcsoltság  | Mennyire kapcsolódnak az útvonalszakaszok?         | Integrált gondolkodás                 |
| Csomópontsűrűség  | Mennyire koncentrálódnak a kapcsolatok?            | Kiemelt jelentéscsomópontok           |
| Elszigeteltség    | Mely útvonalszakaszok maradnak kapcsolatok nélkül? | Félbehagyott gondolati utak           |
| Visszakapcsolódás | Hány korábbi útvonalszakasz aktiválódik újra?      | Emlékezeti és értelmezési kapcsolatok |

Ezek nem automatikusan értelmezhető pszichológiai mérőszámok. Inkább az útvonal szerkezetének leírására szolgálnak.

### 3.6. A topológiai reprezentáció elemzési előnyei

A topológiai réteg olyan kérdésekre adhat választ, amelyekre a geometriai és időbeli elemzés önmagában nem képes.

Például:

- Az Olvasó mennyire épít kapcsolatokat különböző szövegrészek között?
- Visszatérő értelmezési szerkezeteket alakít-e ki?
- Képes-e alternatív gondolati irányokat összekapcsolni?
- Egy felismerés csak egyetlen szövegrészhez kötődik, vagy több korábbi tapasztalatot is integrál?
- Milyen mértékben válik az olvasási folyamat egy összefüggő értelmezési hálózattá?

A legfontosabb előny talán az, hogy a topológia lehetővé teszi az útvonalak szerkezeti összehasonlítását.

Két Olvasó teljesen más geometriai pályát járhat be, de mindketten létrehozhatnak például egy hasonló szerkezetű, többszörösen visszakapcsolódó értelmezési hálózatot.

Ez azt jelenti, hogy az olvasási folyamatok összehasonlítása függetleníthető a konkrét térbeli elrendezéstől.

## 4. A három reprezentáció együttes működése

A három réteg igazi értéke nem külön-külön, hanem együttes alkalmazásukban mutatkozik meg.

Érdemes úgy tekinteni rájuk, mint ugyanazon útvonal három egymásra vetített leírására.

| Réteg       | Kérdés                          | Tartalom                                                                 | Adatmodell                                  |
| ----------- | ------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------- |
| Geometriai  | Hol és merre?                   | Pozíciók, irányok, távolságok, sebességek és görbületek leírása.          | Folytonos többdimenziós pálya.              |
| Időbeli     | Mikor és milyen sorrendben?     | Megállások, visszatérések, irányváltások, gyorsulások és más események.  | Időbélyeggel ellátott eseménysorozat.       |
| Topológiai  | Hogyan kapcsolódnak?            | Hurkok, elágazások, csomópontok és visszakapcsolódások leírása.          | Kapcsolati gráf és topológiai struktúra.    |

A geometriai rétegből az útvonal eseményei azonosíthatók; az időbeli rétegből az események közötti kapcsolatok tárhatók fel. **Eredmény:** az olvasási folyamat mint jelentésképző rendszer.

A három réteg együtt nemcsak a helyzetváltozásokat, hanem az értelmezés kialakulását, átalakulását és belső szerkezetét is vizsgálhatóvá teszi.

### 4.1. Egy konkrét példa: egy regényrészlet újraértelmezése

Tegyük fel, hogy az Olvasó egy regényben találkozik egy olyan szereplővel, akinek a viselkedése elsőre nehezen érthető.

Később kiderül valami a szereplő múltjáról, ami új megvilágításba helyezi korábbi cselekedeteit.

A folyamatot a három réteg eltérően írja le.

| Fázis              | Geometriai értelmezés       | Időbeli esemény      | Topológiai következmény           |
| ------------------ | --------------------------- | -------------------- | --------------------------------- |
| 1. Első találkozás | Új régió elérése            | Előrehaladás         | Új útvonalszakasz                 |
| 2. Bizonytalanság  | Mozgás lelassulása          | Megállás             | Nincs feltétlenül új kapcsolat    |
| 3. Új információ   | Másik értelmezési régió     | Előrehaladás         | Új csomópont                      |
| 4. Visszatérés     | Korábbi régió megközelítése | Visszatérés          | Hurok létrejötte                  |
| 5. Újraértelmezés  | Irányváltás                 | Értelmezési fordulat | Korábbi szakaszok összekapcsolása |
| 6. Integráció      | Új stabil pozíció           | Új szakasz kezdete   | Összefüggőbb hálózat              |

A három nézőpontból három különböző, de egymást kiegészítő következtetés vonható le:

- Geometriailag az Olvasó eltávolodott a korábbi értelmezésétől.
- Időbelileg egy új információt követően visszatért, majd irányt váltott.
- Topológiailag összekapcsolta a szereplő korábbi cselekedeteit és a később megismert motivációit.

Ez utóbbi talán a legfontosabb.

Az Olvasó nem pusztán új állapotba került, hanem megváltoztatta a korábban kialakított jelentések közötti kapcsolatrendszert.

## 5. Milyen további előnyökkel jár a háromrétegű megközelítés?

Az eddigiek alapján legalább hét jelentős elemzési előny különíthető el.

### 5.1. Azonos végállapotok mögötti különböző folyamatok felismerése

Ez a megközelítés egyik legfontosabb előnye.

Két Olvasó eljuthat ugyanahhoz az értelmezési pozícióhoz, de az oda vezető útjuk teljesen eltérő lehet.

Az egyik:

- fokozatosan halad;
- ritkán tér vissza;
- kevés irányváltást végez.

A másik:

- többször megáll;
- alternatív értelmezéseket alakít ki;
- visszatér korábbi szövegrészekhez;
- végül összekapcsolja az eltérő gondolati irányokat.

Ha csak a végállapotot vizsgálnánk, a két folyamat azonosnak tűnne.

A háromrétegű modell viszont láthatóvá teszi a különbséget.

### 5.2. A jelentős fordulópontok felismerése

A modell lehetőséget ad arra, hogy ne csak a szöveg szerkezetéből, hanem az Olvasó útvonalából is azonosítsuk a jelentős pontokat.

Egy fordulópontot például a következő jelenségek együttes előfordulása jelezhet:

- geometriai irányváltás;
- időbeli megállás vagy visszatérés;
- topológiai összekapcsolódás.

Ezek együttesen erősebb jelzést adhatnak, mint bármelyik külön-külön.

### 5.3. A tartalmi és a folyamatbeli jelentőség szétválasztása

Egy szövegrész lehet tartalmilag fontos anélkül, hogy az Olvasó számára ténylegesen jelentős változást okozna.

És fordítva: egy látszólag mellékes részlet jelentős fordulatot idézhet elő az értelmezésben.

A háromrétegű modell segít különválasztani:

- a szöveg objektív szerkezeti jelentőségét;
- az Olvasó által tanúsított figyelmet;
- az értelmezési folyamatban betöltött tényleges szerepet.

Ez különösen hasznos lehet adaptív olvasási rendszerekben, ahol nemcsak a tartalom fontossága, hanem az Olvasó reakciója is számít.

### 5.4. Az egyéni olvasási stratégiák összehasonlítása

A modell nem feltétlenül az olvasók teljesítményét hasonlítja össze.

Sokkal érdekesebb lehet az olvasási stratégiák összevetése.

Például:

- lineáris és visszatérő olvasás;
- gyors és elmélyült olvasás;
- asszociatív és koncentrált olvasás;
- több alternatív értelmezést fenntartó és gyorsan stabilizálódó olvasás.

Ezek nem személyiségdiagnózisok, hanem az adott olvasási folyamatban megfigyelhető viselkedési minták.

### 5.5. Az olvasási folyamat különböző időléptékeinek elemzése

Az útvonal vizsgálata lehetővé teszi a mikro- és makroszintű elemzést.

**Mikroszint:**

- egyetlen mondat feldolgozása;
- rövid megállás;
- egy fogalom értelmezése;
- egy mondat újraolvasása.

**Mezoszint:**

- egy bekezdés értelmezése;
- egy motívum felismerése;
- egy gondolati egység feldolgozása.

**Makroszint:**

- egy fejezet értelmezési íve;
- a teljes mű értelmezési struktúrája;
- a korábbi értelmezések átalakulása.

Ez azért lényeges, mert egy helyi visszatérés csak egy hosszabb folyamat részeként válhat jelentőssé.

### 5.6. Az olvasási folyamat előrehaladásának újradefiniálása

A hagyományos olvasási modellekben az előrehaladás gyakran a szövegben megtett távolsággal azonosítható.

A háromrétegű modell ennél többet kínál.

Az előrehaladás jelentheti:

- új értelmezési régió elérését;
- korábbi gondolatok újraértelmezését;
- különálló gondolatok összekapcsolását;
- alternatív értelmezések integrációját;
- az értelmezési hálózat szerkezetének megváltozását.

Ebből következik egy fontos megállapítás:

**Az Olvasó akkor is előrehaladhat az értelmezésben, amikor a szövegben egyáltalán nem halad előre.**

Például amikor ugyanazt a bekezdést többször elolvassa, de minden alkalommal új összefüggéseket fedez fel benne.

### 5.7. Az olvasási folyamat visszajátszhatósága

A három reprezentáció lehetővé teszi az olvasási folyamat rekonstruálását.

Egy adott időpillanatra visszaugorva megvizsgálható:

- hol volt az Olvasó;
- milyen események vezettek oda;
- milyen korábbi útvonalakhoz kapcsolódott;
- milyen értelmezési lehetőségek álltak rendelkezésére.

Ez nemcsak vizualizációs előny, hanem kutatási és oktatási szempontból is hasznos lehet.

## 6. A háromrétegű modell és az útvonal-aláírás kapcsolata

Az előzőekben bevezetett útvonal-aláírás fogalma a három reprezentáció együttes eredményeként válhat igazán értékessé.

Az útvonal-aláírás nem egyszerűen egy útvonal rövid leírása, hanem annak tömör strukturális jellemzése.

Három összetevőből épülhet fel. Egy lehetséges útvonal-aláírás:

| Összetevő           | Példa                                                                  |
| ------------------- | ---------------------------------------------------------------------- |
| Geometriai aláírás  | Kis kezdeti mozgás, két irányváltás, egy nagy kitérés                   |
| Időbeli aláírás     | Hosszú megállás, két visszatérés, gyors lezárás                         |
| Topológiai aláírás  | Egy jelentős hurok, két elágazás, egy összekapcsolódás                  |
| Összetett karakter  | Visszatérő, reflektív, alternatív értelmezéseket integráló olvasási folyamat |

*Illusztratív példa, nem pszichológiai besorolás.*

Az útvonal-aláírás lehetővé teszi, hogy nagy mennyiségű olvasási folyamatot ne csak geometriai hasonlóság, hanem esemény- és szerkezeti hasonlóság alapján is összehasonlítsunk.

Különösen érdekes lehet például egy olyan összehasonlítás, amelyben az egyik Olvasó sok kis visszatérést végez, a másik pedig csak néhányat, de ezek nagyobb jelentésbeli átalakulást eredményeznek.

A visszatérések száma önmagában tehát nem elegendő. Figyelembe kell venni azok időbeli és topológiai szerepét is.

## 7. A modell gyakorlati megvalósításának javasolt adatstruktúrája

A háromrétegű megközelítés akkor működik igazán jól, ha a három reprezentáció ugyanabból az alapul szolgáló esemény- és állapotadatból épül fel.

Nem célszerű három egymástól független adatbázist fenntartani.

Ehelyett egy közös útvonal-adatmodell kialakítását javaslom.

Ennek három alapvető eleme lehet:

1. **Állapotpontok (State Points)** – Az Olvasó egy adott időpontban rögzített pozíciója az értelmezési térben.
2. **Események (Events)** – Az állapotok közötti jelentős változások és azok típusai.
3. **Kapcsolatok (Relations)** – Az állapotpontok és események közötti szerkezeti összefüggések.

Például egy visszatéréshez tartozhat:

- egy korábbi állapotpont azonosítója;
- az újra meglátogatott szöveghely;
- a visszatérés időpontja;
- az új és a korábbi értelmezési pozíció közötti különbség;
- az esemény után kialakult új kapcsolatok.

Ebből mindhárom reprezentáció előállítható.

### Az adatmodell logikai felépítése

```text
READER_PATH
│
├── STATE_POINTS
│   ├── state_id
│   ├── reading_time
│   ├── text_position
│   ├── coordinates[]
│   └── state_metadata
│
├── EVENTS
│   ├── event_id
│   ├── event_type
│   ├── timestamp
│   ├── source_state
│   ├── target_state
│   ├── intensity
│   └── event_metadata
│
└── RELATIONS
    ├── relation_id
    ├── source_node
    ├── target_node
    ├── relation_type
    └── relation_metadata
```

A `RELATIONS` rész különösen fontos, mert lehetővé teszi, hogy a geometriai egymásutániságtól eltérő kapcsolatokat is rögzítsünk.

Például egy későbbi állapot nem feltétlenül az előző állapot közvetlen folytatása. Lehet, hogy egy korábbi, már elhagyott értelmezési pozícióhoz kapcsolódik.

## 8. Fontos módszertani kérdés: mit tekintünk jelentéses mozgásnak?

A modell kialakításakor az egyik legnagyobb veszély, hogy minden mozgást jelentéssel ruházunk fel.

Pedig a tényleges olvasási folyamatban sok olyan változás történhet, amelynek nincs különösebb értelmezési jelentősége.

Például:

- az Olvasó véletlenül visszalapoz;
- megszakítja az olvasást;
- elterelődik a figyelme;
- technikai okból újranyit egy szövegrészt.

Ezért fontos különválasztani a megfigyelt eseményt és annak értelmezését.

Én három szintet alkalmaznék:

| Szint                   | Tartalom                                        |
| ----------------------- | ----------------------------------------------- |
| Megfigyelés             | Az Olvasó visszatért egy korábbi szöveghelyhez. |
| Strukturális felismerés | Az útvonal egy korábbi szakaszhoz kapcsolódott. |
| Jelentésbeli hipotézis  | A visszatérés újraértelmezést jelezhetett.      |

Ez a megkülönböztetés megakadályozza, hogy a vizualizáció a ténylegesen rendelkezésre álló információknál többet állítson.

Ha nincs közvetlen információnk az Olvasó gondolatairól, akkor az útvonal alapján legfeljebb lehetséges értelmezéseket fogalmazhatunk meg.

A modell tehát nem gondolatolvasó rendszer, hanem az értelmezési folyamat megfigyelhető és rekonstruálható struktúrájának leírása.

## 9. Egy negyedik, opcionális réteg: a jelentésbeli értelmezés

A három reprezentáció mellett érdemes megfontolni egy negyedik réteg bevezetését is.

Ezt nevezhetnénk szemantikai rétegnek.

A három korábbi réteg leírja az útvonalat, de önmagában nem feltétlenül tudja megmondani, hogy egy adott mozgás milyen tartalmi jelentést hordoz.

A szemantikai réteg az eseményekhez és kapcsolatokhoz értelmezési címkéket rendelhet.

Például:

| Útvonalesemény   | Lehetséges szemantikai értelmezés |
| ---------------- | --------------------------------- |
| Visszatérés      | Újraértelmezés                    |
| Hosszú megállás  | Mérlegelés                        |
| Irányváltás      | Felismerés                        |
| Elágazás         | Alternatív hipotézis              |
| Összekapcsolódás | Szintézis                         |
| Kitérés          | Asszociáció                       |

Fontos, hogy ezek a címkék nem közvetlenül a geometriából következnek. Származhatnak például az Olvasó önbeszámolójából, explicit jelöléseiből vagy további tartalmi elemzésből is.

A szemantikai réteg tehát az útvonal leírását összekapcsolja az értelmezés lehetséges tartalmával.

Ez egy négyrétegű modellhez vezethet:

1. **Geometria** – Hol és milyen irányban?
2. **Időbeliség** – Mikor és milyen sorrendben?
3. **Topológia** – Hogyan kapcsolódnak egymáshoz a szakaszok?
4. **Szemantika** – Milyen jelentést hordozhatnak ezek a kapcsolatok?

A negyedik réteg nem helyettesíti a másik hármat, hanem értelmezési lehetőséget biztosít számukra.

## 10. Összegzés: miért érdemes ezt a modellt alkalmazni?

A háromrétegű reprezentáció legfontosabb hozadéka, hogy az olvasási folyamat elemzését kimozdítja az állapotközpontú gondolkodásból.

A hagyományos megközelítésben az Olvasó pozíciója a központi információ. A háromrétegű modellben viszont a pozíció csak egy eleme egy sokkal gazdagabb rendszernek.

A modell segítségével:

- Megkülönböztethetők az azonos végállapothoz vezető különböző olvasási folyamatok.
- Felismerhetők az értelmezés szempontjából jelentős fordulópontok.
- Vizsgálhatók a visszatérő és ismétlődő gondolati mintázatok.
- Feltárhatók a különböző szövegrészek között kialakuló kapcsolatok.
- Összehasonlíthatók az egyéni olvasási stratégiák.
- Elkülöníthető a szövegben való előrehaladás az értelmezésben való előrehaladástól.
- Rekonstruálható és visszajátszható az olvasási folyamat.

### A legfontosabb elméleti következtetés

Szerintem a modell valódi jelentősége egy még általánosabb felismerésben rejlik:

**Az Olvasó útvonala nem csupán annak története, hogy milyen állapotokon haladt keresztül, hanem annak a története is, hogy milyen kapcsolatokat hozott létre ezek között az állapotok között.**

Ez két különböző jelentésréteget különít el:

- Az állapotok a pillanatnyi értelmezést reprezentálják.
- Az állapotok közötti kapcsolatok az értelmezés történetét és szerkezetét reprezentálják.

A második legalább annyira fontos lehet, mint az első.

Sőt, elképzelhető, hogy bizonyos olvasási folyamatokban éppen a kapcsolatrendszer változása hordozza a legfontosabb információt.

A továbbfejlesztéshez ezért azt az alapelvet javaslom, hogy az Olvasó útvonalát ne egy térbeli objektumként kezeljük, amelyhez eseményeket és kapcsolatokat rendelünk, hanem egy összetett dinamikus struktúraként, amelynek a geometria, az időbeliség és a topológia egyenrangú tulajdonságai.

A vizualizációban pedig mindhárom rétegnek önállóan vizsgálhatónak, ugyanakkor egymással összehangoltan megjeleníthetőnek kell lennie. Ez teremti meg annak lehetőségét, hogy az olvasás ne pusztán követhető, hanem szerkezetileg is elemezhető folyamattá váljon.
