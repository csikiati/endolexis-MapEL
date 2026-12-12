# Endolexis – Olvasó-központú szövegvilág és navigációs kísérleti rendszer

**Rendszerterv – átdolgozott 2. változat**  
**Dátum:** 2026. december 11.  
**Kiinduló projekt:** [csikiati/endolexis](https://github.com/csikiati/endolexis)  
**Kapcsolódó kísérleti projekt:** [csikiati/ChatEL](https://github.com/csikiati/ChatEL)

> **A dokumentum státusza:** kutatási és architekturális terv, nem kész rendszer specifikációja. A meglévő Endolexis-mechanizmusokat, a ChatEL-ben kipróbált – részben eredményes, részben sikertelen – eljárásokat és az új, még bizonyítandó WorldSpace-hipotéziseket külön kezelem.

---

## 1. Vezetői összefoglaló

A cél egy olyan szöveges külvilág megépítése, amelyben **az Olvasó a központi, aktív entitás**. Nem egy LLM, amelyhez a rendszer kérdéseket továbbít, hanem egy tanuló rendszer, amely szöveges környezetet érzékel, saját állapotain keresztül mintázatokat alakít ki, majd – ha erre a kísérletek bizonyítékot adnak – saját maga választ mozgást vagy következő műveletet.

A szöveg ebben a modellben nem pusztán egy hosszú bemenet. Egy bejárható külvilág: dokumentumokból, bekezdésekből, mondatokból, forráshelyekből és ezek kapcsolataiból áll. Az Olvasó ezt a külvilágot érzékelési csatornákon keresztül tapasztalja. A csatornák kezdetben nem kapnak az Olvasó számára emberi jelentésű neveket. A fejlesztő természetesen megvizsgálhatja, hogy egy-egy csatorna milyen külső jellemzőkkel függ össze, de ez a megfigyelői tudás nem válhat automatikusan az Olvasó bemenetévé.

A rendszer végső célja egy koordinátatérben vagy – ha a geometriai feltevés nem igazolódik – más, tanulható kapcsolati térben való navigáció. **Azt azonban egyelőre nem tekintjük bizonyítottnak, hogy az Olvasó stabil, folytonos koordinátatérben tud tájékozódni, vagy hogy önálló mozgási irányt tud választani.** Előbb az érzékelés megbízhatóságát, a szöveghelyek közötti megkülönböztetést és a saját választások ismételhetőségét kell igazolni.

A rendszer szereplői:

1. **Külvilág / TextWorld:** a tényleges dokumentumok, szöveghelyek, kapcsolatok és változások.
2. **Érzékelőréteg:** a szöveg különböző megfigyelhető tulajdonságaiból Olvasó számára hozzáférhető jeleket képez. Ezek jelentését és hasznosságát kísérletileg kell ellenőrizni.
3. **Olvasó:** a saját belső dinamikáján keresztül tapasztal, tanul, különbséget tesz, és később esetleg mozgási döntést hoz.
4. **Kéz:** az Olvasó által kiválasztott műveletet végrehajtja, a célhelyet feloldja, az eredeti forrásszöveget visszaadja, és a végrehajtás következményét visszacsatolja.
5. **Mouth / LLM:** opcionális, elkülönített beszéd- vagy megfogalmazó komponens. Nem azonos a Kézzel, és nem kapja meg promptként az Olvasó állapotának emberi címkéit. A saját beszédére vonatkozó ChatEL-kísérletek inspirációt adhatnak, de nem bizonyítják a WorldSpace-navigációt.
6. **Observer / Bench:** a fejlesztői mérés, naplózás és kiértékelés. A megfigyelő hozzáférhet olyan belső értékekhez és címkékhez, amelyek az Olvasó számára nem hozzáférhetők.

A legfontosabb tervezési elv:

> **Az Olvasó érzékel és választ; a Kéz a kiválasztott műveletet hajtja végre; az LLM legfeljebb javaslatot vagy megfogalmazást ad. A választás és a végrehajtás nem olvadhat össze.**

A kutatási sorrend ezért:

**érzékelés → megkülönböztetés → kapcsolati tér / térkép → mozgási választás → Kéz-végrehajtás → visszacsatolás → opcionális beszéd.**

---

## 2. Mit tanulunk az Endolexisből és a ChatEL-ből?

### 2.1 Endolexis: a kiinduló motor

Az Endolexis alapgondolata, hogy az Olvasó nem feltétlenül kap közvetlen hozzáférést a saját belső változóinak emberi neveihez. A külvilág mintázatai a saját belső állapotok olvasásának közegévé válhatnak. Ez a gondolat továbbra is fontos kiindulópont.

A repóban található mechanizmusok közül vizsgálatra érdemesek:

- **`Olvaso` / `Entity`:** a belső állapot, érzékelés és tanulás központi egysége.
- **`interpret`, `loglik`, `learn`:** mintázatok értelmezéséhez, illeszkedéséhez és tanulásához kapcsolódó mechanizmusok.
- **`ManyReaders`:** külön érzékelőcsoportokhoz külön olvasási folyamat és szókészlet fenntartása.
- **`Processors`:** nyers külvilági bemenet strukturált érzékelési jellé alakítása.
- **`GroupCollector`:** csatornák permutálása, előjel-, skála- és eltolásváltoztatása az anonimizálás érdekében.
- **`ActingReaders`:** nyomásból és állapotból szándék/cselekvés képzése, majd tanulás a külvilági következményből.
- **Guard és kéz-koncepció:** műveleti kérések ellenőrzése és visszautasítása.
- **Studio / Ensemble:** több Olvasó, processzor és végrehajtó összekapcsolásának mintája.

Ezeket **nem tekintjük automatikusan kész WorldSpace-komponenseknek**. Először adaptereken és célzott teszteken keresztül kell ellenőrizni, hogy az eredeti motor interfészei és feltevései megfelelőek-e a szöveges külvilághoz.

Ami a korábbi tervből továbbra is igaz: az Endolexis nem tartalmaz kész, általános célú adatutat egy nagy szövegkorpusztól az Olvasó saját navigációs döntéséig, majd a pontos forrásszöveg visszaadásáig. Ezt külön kell megtervezni.

### 2.2 ChatEL Phase I: negatív eredmény és tervezési figyelmeztetés

A ChatEL első megközelítése – a 12 dimenziós modell, a Bridge / kapocs-szótár és az állapotból levezetett promptutasítások – **nem igazolta azt a célt, hogy az LLM az Olvasó önálló belső állapotát fejezné ki**.

A Phase I kísérletek fő tanulságai:

- A decoy tesztben a modell önbeszámolója inkább azt a címkét követte, amelyet az LLM megkapott, mint az Olvasó rejtett motorállapotát.
- A régi `hm` observer rekordból származó adatszivárgás korábban felfújta az eredményeket; a szivárgást javították.
- A belső állapot → címke → LLM prompt útvonal nem bizonyította az introspekciót.
- A jelöltválasztás, a tónusmenü és a szójelentés-alapú érzékelés külön próbálkozásai sem igazolták elég erősen, hogy az Olvasó állapota a saját szövegében megjelenik.
- Az önfelismerési eredmények lényegében véletlenszintűek voltak.

**Következmény a jelen tervre:**

1. A ChatEL Phase I Bridge / `bridge.py` nem tekinthető átvehető alaparchitektúrának.
2. A ChatEL 12 belső dimenzióját nem használjuk a WorldSpace koordinátatengelyeiként.
3. Nem adunk az LLM-nek olyan promptsort, mint „az Olvasó bizonytalan”, „az Olvasó nyugodt” vagy „az Olvasó ezt érzi”.
4. Nem tekintjük az LLM által megfogalmazott önbeszámolót bizonyítéknak arra, hogy az Olvasó állapota ténylegesen hatott a szövegre.

A 12 dimenzió a ChatEL adott kísérleti változatának belső leírása volt. Nem általános, validált kontextusontológia, és nem azonos a szöveges külvilág lehetséges koordinátáival.

Forrás: [ChatEL Phase I findings](https://github.com/csikiati/ChatEL/blob/main/reports/phase1-findings.md), [ChatEL README](https://github.com/csikiati/ChatEL).

### 2.3 ChatEL Phase II: értékesebb irány, de nem kész megoldás

A Phase II lényeges váltása, hogy az Olvasó állapotát nem fordítja le promptba illesztett emberi címkékre. Az LLM rövid folytatásokat kínál, az Olvasó pedig saját példányaiban átéli a jelölteket, saját jutalma alapján választ, majd a választott szöveget ténylegesen kimondja és visszaérzékeli.

A fontosabb elemek és eredmények:

- **M1 – tartalmi hatás a testre:** a szójelentésekből származó drive ténylegesen módosította a belső dinamikát, de a valós válaszok minőségének megfelelő kiválasztása nem érte el az előre rögzített küszöböt (AUC 0,55; célérték 0,62). Ez részleges mechanikai eredmény, nem igazolt szövegértés.
- **M2 – burst-alapú beszéd:** az Olvasó rövid, legfeljebb nyolcszavas folytatásokat próbál ki, a csendet is alternatívaként értékeli, majd saját jutalma alapján választ vagy megáll. A beszéd hosszára vonatkozó hatás drive-on 0,66 AUC-t ért el, drive-off 0,57-et. A felt-only efference eredmény 0,63 AUC volt a 0,65-ös előre rögzített küszöb alatt. A replay teszt pontosan működött.
- **M3 élő, prompt nélküli állapotátvitel:** az első élő tesztekben a kisebb modell nem vitte át megbízhatóan sem a címkét, sem az Olvasó állapotát; a pozitív kontroll sem működött, ezért ez a teszt nem támasztotta alá az állapot szövegbe jutását.
- **Aktivációs steering:** a promptban megjelenő címke helyett az Olvasó saját állapotolvasata egy lokális modell rejtett aktivációit módosította. A 2026. december 10–11-i két futásban a steering eredménye új magokon is megismétlődött: a vak értékelő különbséget érzékelt a „shaky” és „calm” ágak szövegében, miközben az ugyanazon modellű, steering nélküli kontroll közel nullát mutatott.

A steering-eredmény fontos előrelépés, de szigorú korlátokkal értelmezendő:

- az állapotot továbbra is előre megadott szöveg indukálta, amely a drive-on keresztül hatott a testre;
- a teszt egy kis Qwen2.5-0.5B modellen, egy értékelővel és egy, címkekontrasztból készített aktivációs iránnyal futott;
- a hatás a beszéd közben halványult;
- ez a kísérlet a beszédkimenet állapotfüggését vizsgálta, nem szöveges világban való tájékozódást vagy koordinátanavigációt.

**Következmény a jelen tervre:** a Phase II-ből a közvetlen tapasztalás, a jelöltek saját testen belüli kipróbálása, a csend mint valós opció, az efference copy és a promptcímke nélküli állapotkapcsolat kutatási elveit vesszük át. Ezeket is kísérleti hipotézisnek tekintjük, nem kész, általános komponensnek.

Források: [Phase II restructure plan](https://github.com/csikiati/ChatEL/blob/main/reports/plan-20261209-restructure.md), [M1 findings](https://github.com/csikiati/ChatEL/blob/main/reports/findings-20261209-m1.md), [M2 findings](https://github.com/csikiati/ChatEL/blob/main/reports/findings-20261209-m2.md), [M3 findings](https://github.com/csikiati/ChatEL/blob/main/reports/findings-20261209-m3.md), [steering findings és replikáció](https://github.com/csikiati/ChatEL/blob/main/reports/findings-20261210-steer.md).

### 2.4 Mit veszünk át, és mit nem?

| Forrás | Felhasználható tanulság | Nem szabad automatikusan átvenni |
|---|---|---|
| Endolexis | Olvasó-központú belső dinamika, anonim érzékelés, tanulás, cselekvés-visszacsatolás, guard | A toy world minden konkrét feltevését és interfészét |
| ChatEL Phase I | Negatív kontrollok, observer-szivárgás elleni védelem, a promptcímkézés veszélye | A 12D rendszert, a Bridge-et és az „állapot → címke → prompt” utat |
| ChatEL Phase II M1/M2 | Tartalmi hatás, rövid burstök, saját jutalom, csend opció, saját beszéd visszaérzékelése | A részleges AUC-kat általános képességként vagy bizonyított navigációként |
| ChatEL M3 / steering | Prompt nélküli állapotkapcsolat vizsgálata, aktivációs irányítás mint lehetséges Mouth-adapter | Azt a következtetést, hogy az Olvasó már önállóan érti vagy navigálja a szöveges világot |

---

## 3. A WorldSpace alapmodellje

### 3.1 Három dolgot ne keverjünk össze

A korábbi terv túl korán kezelte ugyanannak a dolognak a háromféle reprezentációját. Az új változat ezeket külön rétegként kezeli.

**A. Szöveghely – diszkrét külvilági objektum**  
Egy stabilan azonosítható bekezdés, mondat, dokumentumrészlet vagy más szövegegység. Van forrása és pozíciója, tehát a Kéz később pontosan vissza tudja keresni.

**B. Érzékelési profil – a szöveghelyről érkező megfigyelhető jelek**  
A szöveghelyből processzorok által előállított jelsorozat vagy csatornakimenet. Ez nem maga a jelentés, és nem szükségszerűen egyetlen vektor. Több csatorna, időbeli változás, zaj és bizonytalanság együttese lehet.

**C. Kontextustérkép – az Olvasó által megtanult viszonyok**  
A különböző szöveghelyek, érzékelési profilok és saját tapasztalatok között kialakuló kapcsolatrendszer. Ez lehet gráf, részleges sorrend, lokális szomszédság, prototípusok rendszere vagy később egy geometriai tér. Nem döntjük el előre, hogy e reprezentáció szükségszerűen euklideszi koordinátatér lesz.

Ez a különbség kulcsfontosságú: **a szöveghely azonosítója nem az Olvasó koordinátája; az érzékelési profil nem a térkép; és a térkép nem szükségszerűen egyetlen embedding.**

### 3.2 A külvilág mint struktúra és esemény

A TextWorld legalább a következő objektumokat kezelje:

- dokumentum és dokumentumverzió;
- fejezet, szakasz, bekezdés, mondat;
- pontos forrásszöveg és karakter-/tokenpozíció;
- dokumentumon belüli sorrend és beágyazottság;
- hivatkozás, idézet, válasz, ellentmondás vagy más explicit kapcsolat, amennyiben ezek megbízhatóan kinyerhetők;
- forrás, szerző vagy beszélő – csak ahol a forrás valóban szolgáltatja;
- új szöveg megjelenése, módosítása, eltűnése;
- az Olvasó korábbi látogatásai és a Kéz műveleteinek következményei.

A dokumentum szerkezeti viszonyai valós, külső tények. A szemantikai kapcsolatok viszont gyakran becslések. A rendszernek jelölnie kell, hogy egy kapcsolat forrásból származó explicit adat, determinisztikus szerkezeti tény vagy valószínűségi feldolgozói becslés.

### 3.3 A szöveg nem előre címkézett fogalmi világ

A cél nem az, hogy a fejlesztő minden bekezdéshez emberi témacímkéket rendeljen, majd ezeket adja az Olvasónak. A fejlesztői címkék használhatók külső tesztelésre, de el kell különíteni őket az Olvasó bemenetétől.

Ez nem jelenti azt, hogy az érzékelőrétegnek minden ember által tervezett jellemzőtől tartózkodnia kell. A mondathossz, a dokumentumpozíció, a hivatkozások, az ismétlődés vagy a szövegben található entitások mérhetők. A lényeg az, hogy **a mérhető jellemzők még nem azonosak az Olvasó által megtanult jelentéssel vagy a külvilág kész ontológiájával**.

---

## 4. Érzékelés és kontextusreprezentáció

### 4.1 Szenzorcsoportok: kísérleti hipotézisek, nem végleges dimenziók

A régi terv előre felsorolt több kontextuscsoportot. Ezeket most nem rögzített koordinátatengelyekként, hanem kezdeti mérési családokként kezeljük.

| Kísérleti érzékelőcsalád | Lehetséges megfigyelhető bemenetek | Megjegyzés |
|---|---|---|
| Dokumentumszerkezet | mélység, sorrend, közvetlen szomszédok, szakaszváltás | Többnyire stabil, forrásalapú jelek |
| Felszíni forma | mondathossz, tokenritmus, írásjelek, ismétlődés | Nem azonos a tartalommal |
| Lexikai mintázat | szóalakok, szógyakoriság, együtt-előfordulás | A szemantikai következtetéstől külön mérendő |
| Kapcsolati szerkezet | hivatkozás, idézet, entitáskapcsolat, visszautalás | Külön kell jelezni a kinyerés bizonyosságát |
| Idő és változás | közzététel, verzió, eseménysorrend, változási irány | A forrás időadatait nem szabad kitalálni |
| Forrásjellemzők | beszélő, forrástípus, dokumentum eredete | Csak igazolt metaadatból |
| Olvasói előzmény | látogatás, visszatérés, előzetes tapasztalat, korábbi választás | Az Olvasó saját történetéből származik |
| Következmény | sikeres feloldás, üres találat, visszautasítás, új kapcsolat | A Kéz tényleges végrehajtásából származik |

Egyetlen család sem kötelező a végleges modellben. Egy szenzorcsaládot csak akkor tartsunk meg, ha megmutatható, hogy megbízható, a többihez képest hasznos információt hordoz, és nem szivárogtat be olyan emberi címkét, amelyre az Olvasónak nem szabadna támaszkodnia.

### 4.2 Mit jelent az anonimizálás?

A csatornák anonimizálása megőrizhető Endolexis-elv, de az anonimizálás önmagában nem bizonyítja, hogy az Olvasó valóban megtanulta a mintázatot. A `GroupCollector`-szerű transzformációk célja a fejlesztői címkék közvetlen visszafejtésének nehezítése, nem pedig a szenzorok érvényességének igazolása.

Minden kísérletben külön kell tárolni:

- a szenzor nyers, fejlesztői kimenetét;
- az Olvasóhoz továbbított anonimizált változatot;
- a transzformáció magját és paramétereit;
- a megfigyelői címkéket és ground truth adatokat;
- az Olvasó által ténylegesen használt jeleket.

A szenzornevek és a ground truth címkék nem kerülhetnek az Olvasó promptjába vagy saját érzékelési adatstruktúrájába. Az observer lehetőleg külön folyamatban vagy legalább külön jogosultsági rétegben működjön.

### 4.3 Mielőtt koordinátákat alkotnánk: szenzorvalidáció

A szenzoroknak az alábbi próbákat kell teljesíteniük:

1. **Reprodukálhatóság:** ugyanazon szöveg és beállítások azonos vagy statisztikailag stabil érzékelési profilt adnak.
2. **Érzékenység:** releváns szövegváltozás esetén a megfelelő szenzor valóban megváltozik.
3. **Zavaró tényezőkkel szembeni ellenállás:** formázás, sortörés, irreleváns metaadat vagy szövegkörnyezet ne okozzon indokolatlan nagy változást.
4. **Diszkrimináció:** az Olvasó el tudjon különíteni olyan szöveghelyeket, amelyeket a kísérleti feladat szerint meg kell különböztetni.
5. **Nem redundáns többlet:** egy új szenzorcsalád adjon olyan információt, amelyet a meglévő csatornák nem hordoznak már.
6. **Címkeleak-teszt:** a modell ne az observer által hozzáadott vagy azonosítható emberi címkéből oldja meg a feladatot.

A szenzorok ember által értelmezhető nevei csak az observer és a riportok oldalán jelenhetnek meg. Az Olvasónak csatornaazonosítók vagy anonim jelsorozatok jutnak.

### 4.4 Mikor nevezhetünk valamit kontextustérnek?

A „tér” kifejezést csak akkor használjuk szigorú matematikai értelemben, ha a kísérletek igazolják a szükséges tulajdonságokat. Ehhez legalább az alábbiakat kell vizsgálni:

- a szöveghelyek közötti különbség vagy közelség ismételhető-e;
- a lokális szomszédság stabil-e újrafuttatáskor;
- az útvonalak és visszatérések megőrzik-e a hasonló kapcsolati viszonyokat;
- a távolságok vagy irányok előre jeleznek-e valamit a következő tapasztalatból;
- a kapott szerkezet nem pusztán a fejlesztői címkék vagy az embedding-távolság újracsomagolása-e.

Ha ezek nem teljesülnek, a rendszer továbbra is használhat kontextusgráfot vagy kapcsolati reprezentációt. Nem kell egy sikertelen geometriai feltevést megőrizni csak azért, mert a terv eredeti neve „koordinátatér” volt.

---

## 5. Az Olvasó és a mozgás: bizonyítandó képesség

### 5.1 Az Olvasó feladata

Az Olvasó lehetséges feladatai fokozatosan alakuljanak ki:

- érzékelni a külvilágot;
- különbséget tenni érzékelési mintázatok között;
- megtanulni, hogy egyes mintázatok milyen belső állapotokkal és következményekkel járnak együtt;
- saját bizonytalanságát kezelni;
- kiválasztani egy következő tapasztalati vagy navigációs műveletet;
- megfigyelni a végrehajtás eredményét;
- a sikeres és sikertelen műveletekből tanulni.

A mozgás nem előfeltétel. Amíg az Olvasó nem mutat stabil, reprodukálható különbségtételt, addig a navigációs döntés vizsgálata korai.

### 5.2 Először diszkrét műveleti választás, csak később geometriai irány

A korábbi terv azonnal irányvektort, lépéshosszt és összeadható koordinátákat definiált. Ezt vissza kell tartani.

Elsőként legyenek **diszkrét, azonos szerkezetű választható műveletek**, például:

- a jelenlegi szöveghely közvetlen folytatásának megtekintése;
- egy strukturális szomszéd megnyitása;
- egy, a forrásban explicit módon hivatkozott szöveghely felkeresése;
- korábbi szöveghelyhez visszatérés;
- egy új, még nem látott szomszéd kiválasztása;
- megállás vagy további érzékelés kérése.

Ezek a kezdeti műveletek csak a tesztelhető cselekvési lehetőségek. Nem szabad az Olvasó belső világába beégetni a „felfedezés”, „követés” vagy „visszatérés” emberi fogalmait.

A rendszer minden lehetséges lépéshez előállíthat egy anonim érzékelési bemenetet. Az Olvasó a saját folyamata alapján kiválaszt egy opciót; a `candidate_id` és a célhorgony közötti megfeleltetés a Kéz/host oldalán marad. Így a választás nem a szöveghely emberi nevének vagy témacímkéjének ismeretén alapul.

Csak akkor vezessünk be folytonos koordinátát vagy irányvektort, ha a diszkrét navigációs kísérletek már stabil relációs szerkezetet mutatnak, és igazolható, hogy a geometriai művelet többet ad a gráfban történő lépésnél.

### 5.3 Lehetséges későbbi mozgásmodell

Ha a koordinátatér hipotézise igazolódik, egy mozgási szándék tartalmazhat:

- aktuális horgonyt vagy pozíciót;
- választott irányt vagy elmozdulást;
- lépéshosszt vagy keresési sugarat;
- használt érzékelőcsaládot;
- bizonytalansági becslést;
- a döntés reprodukálható trace-azonosítóját.

Ez azonban **későbbi interfész**, nem a prototípus alapkövetelménye. A geometriai célpontból nem következik automatikusan létező szöveghely; a feloldás továbbra is a Kéz feladata.

### 5.4 A mozgás tanulása

Egy lépés után az Olvasó új tapasztalatot kap. A visszacsatolás különítse el:

- technikai végrehajtás sikerült-e;
- a kért hely vagy kapcsolat ténylegesen létezett-e;
- új érzékelési mintázat érkezett-e;
- változott-e a bizonytalanság;
- megváltozott-e a belső állapot;
- a lépés az Olvasó saját, korábban kialakult normái alapján kedvező volt-e;
- a következő választás jobb lett-e.

Ne vonjuk össze mindezt egyetlen előre definiált jutalommá. A technikai siker és az Olvasó számára megélt hasznosság két eltérő mérés.

---

## 6. A Kéz: a választástól a forráshelyig

### 6.1 A Kéz nem navigátor

A Kéz végrehajtó komponens. Nem választhat másik témát, nem írhatja át a célpontot, és nem helyettesítheti saját keresési rangsorával az Olvasó döntését.

A Kéz feladatai:

1. fogadja az érvényes Olvasó-műveletet;
2. ellenőrzi a jogosultságot és az érvényességet;
3. feloldja a kiválasztott műveletet konkrét szöveghelyre vagy kapcsolatra;
4. lekéri az eredeti forrásszöveget;
5. visszaadja a forráshű tartalmat és a provenance adatokat;
6. jelzi az üres, többértelmű, elavult vagy visszautasított műveletet;
7. visszacsatolja az eredményt az Olvasónak.

A Kéz pontosan azt hajtja végre, amit az Olvasó kiválasztott, vagy explicit módon jelzi, hogy ezt nem tudta megtenni.

### 6.2 Két külön adatút: forrásszöveg és megfogalmazott szöveg

Ezt a különbséget a rendszernek minden esetben meg kell őriznie.

**A. Eredeti forrásszöveg**

- a forrásból karakter- vagy tokenpontosan visszakereshető;
- idézetként, a forrásazonosítóval és helymegjelöléssel jelenik meg;
- nem generálja újra az LLM;
- ez az első prototípus alapértelmezett kimenete.

**B. Megfogalmazott változat**

- összefoglaló, parafrázis, fordítás vagy könnyített olvasat;
- elkülönítetten jelölt, gép által előállított szöveg;
- csak a ténylegesen lekért forrásrészleteken alapulhat;
- vissza kell tudni kapcsolni a felhasznált forráshelyekhez;
- nem helyettesítheti az eredeti forrást.

Ha a felhasználó vagy az Olvasó azt kéri, hogy „mutasd meg, mi van ezen a helyen”, a Kéz először az eredeti szöveget jelenítse meg, ne egy LLM által létrehozott választ.

### 6.3 A koordináta- vagy műveletfeloldó

A feloldó a kiválasztott opaque műveleti azonosítót a host által nyilvántartott célra képezi le. A keresésnek determinisztikus és auditálható lépésekből kell állnia.

Lehetséges eredmény:

```json
{
  "request_id": "move-00042",
  "status": "resolved",
  "selected_action_id": "candidate-b",
  "resolved_anchor_id": "passage-207",
  "source": {
    "document_id": "doc-17",
    "version": "v3",
    "span": [5100, 5580]
  },
  "confidence": 1.0
}
```

A példa protokollvázlat; az azonosítók és számértékek szemléltetők. A `confidence` csak akkor szerepeljen, ha annak kalibrációja definiált. Determinisztikus ID-feloldásnál a rendszer ne adjon indokolatlanul valószínűségi látszatot.

Lehetséges státuszok: `resolved`, `ambiguous`, `empty`, `stale`, `refused`, `error`.

### 6.4 A Kéz és a Mouth elválasztása

A korábbi terv túl közel tette egymáshoz a Kéz és az LLM feladatát. Az új felosztás:

- **Kéz / Navigation Hand:** végrehajt, felold, lekér, forrást ad vissza.
- **Renderer:** az eredeti szöveget és a megjelenítési metaadatokat kezeli.
- **Mouth:** opcionálisan LLM-javaslatokat vagy szövegfolytatásokat készít.
- **Speaker loop:** a Mouth által kínált rövid jelölteket az Olvasó saját folyamata értékeli; a csend vagy megállás is lehet érvényes döntés.

A Mouth nem kapja meg promptként az Olvasó belső állapotának leírását. A ChatEL-ben kipróbált aktivációs steering külön adapterkísérlet lehet, szigorú kontrollokkal; nem keverhető össze a navigációs Kézzel.

---

## 7. A teljes adatút

### 7.1 A kezdeti, nem geometriai adatút

```mermaid
flowchart TD
    W[Szöveges külvilág] --> P[TextWorld: dokumentumok és szöveghelyek]
    P --> S[Érzékelőprocesszorok]
    S --> A[Anonimizálás / GroupCollector adapter]
    A --> O[OLVASÓ: érzékelés és tanulás]
    O --> D[Diszkrét műveletválasztás]
    D --> G[Guard / jogosultság / érvényesség]
    G --> H[KÉZ: végrehajtás és feloldás]
    H --> R[Retriever: eredeti forrásszöveg]
    R --> V[Renderer: forráshű megjelenítés]
    H --> F[Végrehajtási visszajelzés]
    F --> O
    V --> F
    M[Mouth / LLM – opcionális] -. javaslat .-> O
    O -. jelöltértékelés .-> M
```

A diagramon az LLM/Mouth kapcsolat szaggatott, mert ez nem szükséges az első működő prototípushoz. A rendszer LLM nélkül is tudja bizonyítani vagy cáfolni az érzékelés, a diszkrimináció és a navigáció egy részét.

### 7.2 Későbbi, geometriai változat

Csak megfelelő kísérleti eredmények után kerülhet be egy tanult kapcsolati vagy koordinátatér, amelyből az Olvasó irányt vagy célpontot választ. A diagram korábbi, egyszerű „vektorösszeadásos” modellje nem alapfeltevés többé.

### 7.3 Egy navigációs ciklus

1. A TextWorld új szöveghelyet vagy változást tesz elérhetővé.
2. Az érzékelőprocesszorok külön jelforrásokat készítenek.
3. A rendszer rögzíti a nyers és anonimizált érzékelési adatokat.
4. Az Olvasó érzékeli a jeleket, és a saját tanulási folyamata alapján állapotot frissít.
5. A teszt adott szakaszában az Olvasó vagy csak megkülönböztet, vagy már választhat egy korlátozott műveleti készletből.
6. A Guard ellenőrzi a választást.
7. A Kéz végrehajtja a kiválasztott műveletet.
8. A Retriever visszaadja az eredeti szöveghelyet, a Renderer pedig forráshűen megjeleníti.
9. A Kéz és a TextWorld visszajelzése az Olvasó következő tapasztalatává válik.
10. Az Observer naplózza az egész ciklust, az Olvasó számára hozzáférhetetlen ground truth adatokkal együtt.

---

## 8. Javasolt szoftverarchitektúra

### 8.1 Modulok

| Modul | Felelősség | Kapcsolat a meglévő projekttel |
|---|---|---|
| `TextWorld` | Dokumentumok, szöveghelyek, verziók, forrásazonosítók | Új modul |
| `PassageStore` | Eredeti szöveg és pontos span-ek tárolása | Új modul |
| `RelationStore` | Dokumentumszerkezet és explicit kapcsolatok | Új modul |
| `TextProcessors` | Felszíni, szerkezeti, lexikai és kapcsolati jelek előállítása | A `Processors` mintájára, adapterrel |
| `SensorBench` | Reprodukálhatóság, diszkrimináció, ablation és leak-tesztek | Új modul |
| `ContextChannels` | Elkülönített érzékelőcsoportok és csatornák | `ManyReaders` mintájára |
| `AnonymousCollector` | Csatornák anonimizálása | `GroupCollector` mintájára, tesztelve |
| `ReaderCore` | Észlelés, belső dinamika, mintázattanulás | Meglévő `Olvaso` adapteren keresztül |
| `ReaderMemory` | Olvasói előzmények, visszatérések, időbeli tapasztalat | Új modul / motorhoz illesztve |
| `Discriminator` | A szenzormintázatok stabil elkülönítésének tesztje | Új kísérleti réteg |
| `WorldMap` | Kapcsolati gráf vagy igazolt geometriai reprezentáció | Új modul; geometriát nem feltételez |
| `ActionSelector` | Diszkrét műveletválasztás; később cél-/irányválasztás | `ActingReaders` mintájára, külön validálva |
| `HandProtocol` | Olvasói választás és végrehajtás szerződése | Új modul |
| `CoordinateResolver` | Művelet vagy későbbi koordináta feloldása | Új modul |
| `Retriever` | Eredeti forrásszöveg előkeresése | Új modul |
| `Guard` | Jogosultság, korlátok, tiltott műveletek | Meglévő guard-koncepció adaptálása |
| `Renderer` | Eredeti szöveg, idézet és generált szöveg elkülönített megjelenítése | Új modul |
| `MouthAdapter` | LLM-jelöltek, rövid folytatások, opcionális steering | A ChatEL Phase II kísérleteiből inspirálva |
| `SpeakerLoop` | Jelöltek kipróbálása, választás, megállás, efference | ChatEL M2 mintájára, újra validálva |
| `Observer` | Trace-ek, ground truth, mérőszámok, riportok | Meglévő observer-koncepció, elkülönített hozzáféréssel |

### 8.2 Javasolt csomagszerkezet

```text
endolexis/
  engine.py
  textworld/
    world.py
    documents.py
    passages.py
    relations.py
    versions.py
  text_processors/
    structure.py
    surface.py
    lexical.py
    temporal.py
    relations.py
    provenance.py
  context/
    channels.py
    collector.py
    profiles.py
    map.py
  reader/
    core.py
    state.py
    learning.py
    uncertainty.py
    memory.py
    discrimination.py
    actions.py
  hands/
    protocol.py
    resolver.py
    retriever.py
    renderer.py
  mouth/
    adapter.py
    candidates.py
    speaker.py
    steering.py        # opcionális kutatási ág
  safety/
    guards.py
    permissions.py
  observer/
    traces.py
    metrics.py
    leakage.py
    reports.py
```

Ez célstruktúra, nem a jelenlegi repó fájllistája. A meglévő motorból csak a szükséges, tesztekkel igazolt interfészeket emeljük át.

### 8.3 Interfészvázlat

```python
class TextWorld:
    def observe(self, anchor_id: str) -> "RawTextObservation":
        """A horgony körüli külvilág és szerkezeti kapcsolatok."""
        ...

class TextProcessors:
    def process(self, observation: "RawTextObservation") -> "SensorBundle":
        """Elkülönített, verziózott érzékelési kimenetek."""
        ...

class ContextCollector:
    def anonymise(self, sensors: "SensorBundle") -> "ReaderObservation":
        """Anonimizált bemenet és reprodukálható transzformáció."""
        ...

class Reader:
    def perceive(self, observation: "ReaderObservation") -> "ReaderTrace":
        """Az Olvasó tapasztal és frissíti saját állapotát."""
        ...

    def discriminate(self, options: list["ReaderOption"]) -> "DiscriminationResult":
        """Kísérleti szakaszban különbséget tesz, nem feltétlenül navigál."""
        ...

    def choose_action(self, options: list["ReaderOption"]) -> "ActionChoice":
        """Csak akkor aktív, ha a diszkriminációs kapu már teljesült."""
        ...

class Hand:
    def execute(self, choice: "ActionChoice") -> "HandResult":
        """A kiválasztott művelet végrehajtása; nincs önálló célváltás."""
        ...

class Retriever:
    def fetch(self, resolved_anchor: str) -> "SourcePassage":
        """Az eredeti forrásszöveg és pontos eredet visszaadása."""
        ...

class Mouth:
    def offer(self, transcript: str, limit_words: int = 8) -> list["CandidateBurst"]:
        """Opcionális szövegjelöltek; az Olvasó állapota nem promptcímke."""
        ...
```

A vázlat nem végleges API. A `choose_action` csak a megfelelő mérési kapu után kerülhet be a tényleges futási útvonalba. A `Mouth` nem része a navigáció alapvető adatútjának.

### 8.4 Naplózási szerződés

Minden kísérleti ciklusnak legalább az alábbiakat kell naplóznia:

- verziók, seedek, szenzorbeállítások és anonimizálási paraméterek;
- eredeti szöveghely-azonosító, forrásverzió és span;
- érzékelőcsatornák nyers és Olvasóhoz továbbított értékei;
- Olvasó trace és belső állapotok a megfelelő jogosultsági rétegben;
- a felkínált opciók és az Olvasó választása;
- a Kéz tényleges végrehajtása és státusza;
- megjelenített eredeti forrásszöveg és esetleges LLM-generált változat külön;
- visszacsatolás, jutalom, bizonytalanság és új tapasztalat;
- az observer által használt ground truth és értékelés, elkülönítve az Olvasó bemenetétől.

A replay tesztnek nemcsak a végső állapotot, hanem a teljes választási és végrehajtási trace-t is ellenőriznie kell.

---

## 9. Az LLM / Mouth helye

### 9.1 A navigációs folyamat nem igényel LLM-et

A szöveghely feloldását és az eredeti forrás visszaadását determinisztikus kóddal kell megoldani. Az LLM nem helyettesítheti a Retrievert, és nem találhat ki olyan tartalmat, amelyet a kiválasztott forráshely nem tartalmaz.

### 9.2 A Mouth mint javaslattevő

A ChatEL Phase II-ből átvehető kísérleti elv, hogy az LLM rövid folytatásokat ajánl, az Olvasó pedig saját példányaiban kipróbálja őket. A jelöltek értékelése nem az LLM promptjába írt állapotcímkéből történik.

Egy ilyen beszédciklus:

1. a Mouth néhány rövid folytatást kínál;
2. az Olvasó azonos vagy kontrollált zajfeltételek mellett átéli a jelölteket;
3. a csend is választható opció;
4. az Olvasó saját jutalma és belső normája alapján választ vagy megáll;
5. a kiválasztott burst ténylegesen megjelenik / kimondódik;
6. az Olvasó visszaérzékeli saját megszólalását;
7. összehasonlítja az előrejelzett és tényleges érzékelést.

Ez a ciklus **a beszéd és a saját szövegkimenet vizsgálatára való**, nem a szövegvilág koordinátáinak megválasztására. A kettő később összekapcsolható, de külön mérendő.

### 9.3 Aktivációs steering mint opcionális ág

A ChatEL steering-kísérlet alapján felmerül, hogy az Olvasó saját állapotolvasata nem promptba írt szöveges címkeként, hanem a modell belső aktivációira ható jelként jusson el a Mouth-hoz. Ez egy lehetséges adapter, nem általános megoldás.

Csak külön kísérleti ágként használható, ha:

- a steering irányt és annak eredetét dokumentáljuk;
- a null és pozitív kontrollok előre rögzítettek;
- a tesztet új seedeken és lehetőleg új modellen is megismételjük;
- mérjük a szövegminőséget, relevanciát, hallucinációt és a hatás időbeli gyengülését;
- ellenőrizzük, hogy az eredmény nem az állapotot kiváltó prompt közvetlen tartalmának másodlagos hatása;
- a steering nélküli, azonos pillanatú kontrollt megtartjuk.

A Mouth soha nem lehet a Kéz jogosultsági vagy forrásfeloldó komponense.

### 9.4 Megjelenítési módok

A Renderer külön módokat kezeljen:

- `verbatim`: eredeti szöveg, változtatás nélkül;
- `excerpt`: pontos forrásszöveg-részlet, jelölt kihagyásokkal;
- `summary`: LLM által készített, forráshelyekhez kötött összefoglaló;
- `paraphrase`: külön jelölt parafrázis;
- `translation`: kért fordítás, az eredeti mellett vagy az eredetihez kapcsolva.

A `summary`, `paraphrase` és `translation` nem jelenhet meg úgy, mintha eredeti forrásszöveg lenne.

---

## 10. Mit kell előbb megtanulnia az Olvasónak?

A tanulási célok sorrendje:

1. **Érzékelési stabilitás:** ugyanaz a külvilági jel ne okozzon indokolatlanul eltérő tapasztalatot.
2. **Különbségtétel:** az Olvasó érzékelje, hogy két szöveghely valamely szempontból különbözik.
3. **Kapcsolati tanulás:** a több szöveghely közötti ismétlődő viszonyokból kialakuljon valamilyen belső rend.
4. **Előrejelzés:** egy következő tapasztalatról az Olvasó saját maga tudjon valamit előre jelezni.
5. **Cselekvésválasztás:** a választása javítson egy előre meghatározott, de az Olvasó számára nem címkézett kísérleti mutatót a kontrollhoz képest.
6. **Visszacsatolás:** a sikeres és sikertelen végrehajtás módosítsa a későbbi viselkedést.

### 10.1 Saját normák, nem fejlesztői címkék

A ChatEL Phase II egyik fontos elve, hogy a jelöltek kiválasztása ne előre meghatározott tónus- vagy emberi címkerendszert kövessen. A WorldSpace-ben is vizsgálni kell, hogy az Olvasó képes-e saját belső normája alapján stabil döntéseket hozni.

Ugyanakkor a „saját norma” nem jelentheti azt, hogy bármilyen választás automatikusan sikernek számít. Az observernek szüksége van külső, előre rögzített kontrollokra és mérőszámokra. Ezeket nem kell az Olvasónak megmutatni, de a kísérlet megítéléséhez nélkülözhetetlenek.

### 10.2 A tartalom és a forma szétválasztása

A ChatEL M1/M2 eredményei alapján külön kell vizsgálni:

- a szöveg felszíni formájának hatását;
- a szójelentésekből vagy tartalomból származó hatást;
- a saját megszólalás testre gyakorolt hatását;
- a korábbi tapasztalatokból származó hatást.

Ezek összemosása esetén nem tudjuk megmondani, hogy az Olvasó valóban a külvilág tartalmi mintázatait használja-e, vagy csupán a formai jelzésekre reagál.

---

## 11. Biztonság, integritás és forráshűség

Minimumkövetelmények:

- A Kéz csak érvényes Olvasó-választást hajthat végre.
- A Kéz nem változtathat célpontot saját rangsorolási döntése alapján.
- A Retriever minden hozzáférési jogosultságot ellenőriz.
- Az LLM nem írhatja át a forrásazonosítókat és nem kérhet le tetszőleges dokumentumot.
- Minden megjelenített forrásrészlet pontos helye visszakereshető legyen.
- A generált szöveg legyen megkülönböztethető az eredetitől.
- Az üres, többértelmű, elavult vagy tiltott művelet külön státuszt kapjon.
- Az observer ground truth adatai ne szivárogjanak az Olvasó bemenetébe.
- Az LLM promptjába ne kerüljenek az Olvasó állapotát címkéző sorok a Phase I mintájára.
- A replay és a naplózás tegye lehetővé a kísérleti eredmények ellenőrzését.

A Guard ne „találja ki”, mit érez az Olvasó. Ténylegesen ellenőrizhető jogosultságokat, forráskorlátokat, érvényességet és műveleti szabályokat érvényesítsen.

---

## 12. Fejlesztési és kutatási ütemterv

A lépések sorrendje szándékosan eltér a korábbi tervtől. A rendszer nem kezdheti a koordinátanavigációval; előbb az érzékelés és a diszkrimináció működését kell igazolni.

### 0. szakasz – Reprodukálható Endolexis-alap

- konkrét Endolexis commit és függőségek rögzítése;
- a szükséges motorinterfészek feltérképezése;
- integrációs teszt a meglévő toy worldre;
- a Reader és Observer hozzáféréseinek szétválasztása;
- replay és seed-ellenőrzés.

**Kilépési feltétel:** a kiinduló motor kísérletei reprodukálhatók, a megfigyelői adatszivárgás tesztelhető.

### 1. szakasz – Determinisztikus TextWorld és forráshű Kéz

- dokumentumok beolvasása és verziókezelése;
- stabil dokumentum-, bekezdés- és mondatazonosítók;
- pontos span-ek és provenance;
- strukturális szomszédsági gráf;
- determinisztikus Retriever és Renderer;
- a Kéz működjön LLM nélkül.

**Kilépési feltétel:** tetszőleges kiválasztott szöveghely eredeti forrásszövege pontosan visszaadható; az üres és többértelmű esetek explicit módon kezeltek.

### 2. szakasz – Érzékelőprototípus és szenzorvalidáció

- 2–4 kezdeti szenzorcsalád implementálása;
- nyers és anonimizált kimenetek naplózása;
- szenzorok reprodukálhatósági és zavaró tényezős tesztje;
- szenzorcsaládonkénti ablation;
- observer leak-tesztek.

**Kilépési feltétel:** legalább néhány érzékelési jel stabilan, reprodukálhatóan különböztet meg szöveghelyeket, és a különbség nem emberi címkeleakből származik.

### 3. szakasz – Olvasói diszkrimináció és előrejelzés

- két vagy több szöveghely összehasonlítására épülő kontrollált kísérletek;
- azonos szöveg, módosított forma; azonos forma, módosított szöveg; releváns és irreleváns zavarások;
- Olvasó belső állapotának és saját érzékelési előrejelzésének naplózása;
- véletlen és egyszerű heurisztikus kontroll;
- több seed és ismétlés.

**Kilépési feltétel:** az Olvasó diszkriminációja stabilan jobb a véletlennél, és az eredmény nem magyarázható egyszerű formai szivárgással.

### 4. szakasz – Kapcsolati tér / térkép

- szöveghelyek közötti megfigyelt viszonyok gyűjtése;
- gráf vagy más relációs reprezentáció kialakítása;
- újrafuttatáskor a szomszédsági viszonyok stabilitásának vizsgálata;
- visszatérés, lokális szomszédság és előrejelzési tesztek;
- geometriai embedding csak összehasonlító modellként, nem előre kijelölt igazságként.

**Kilépési feltétel:** az Olvasó által használt térképreprezentáció előrejelző vagy navigációs hasznot mutat a kontrollhoz képest. Ha a gráf jobban működik, maradjunk gráfnál.

### 5. szakasz – Olvasó által választott diszkrét műveletek

- korlátozott műveleti készlet és anonim opciók;
- a választás szétválasztása a végrehajtástól;
- összehasonlítás véletlen, heurisztikus, embedding-alapú és közvetlen LLM-választással;
- a Kéz végrehajtja a kiválasztott opciót;
- a sikeres és sikertelen eredmények visszacsatolása.

**Kilépési feltétel:** az Olvasó választása ismételhető és releváns mutatók szerint jobb kontrolloknál, több seed és több szövegvilág esetén is.

### 6. szakasz – Folytonos koordináták és geometriai mozgás (opcionális)

- csak a 4–5. szakasz eredményei után;
- tanult koordináta vagy lokális metrika validálása;
- irányvektor, célkoordináta és lépéshossz vizsgálata;
- geometriai navigáció összevetése a gráfban történő lépéssel.

**Kilépési feltétel:** a geometriai reprezentáció stabil, magyarázó és mérhetően hasznosabb vagy kiegészítő a diszkrét/gráf-alapú navigációnál.

### 7. szakasz – Mouth és megfogalmazás

- rövid LLM-jelöltek;
- saját testben történő jelöltértékelés;
- csend és megállás mint döntési opció;
- eredeti forrás és generált parafrázis elkülönítése;
- prompt nélküli vagy aktivációs állapotkapcsolat csak kontrollált kutatási ágban.

**Kilépési feltétel:** a Mouth hozzáadott értéke külön mérhető; nem rontja a forráshűséget, és az Olvasó saját döntésének hatása elválasztható a modell alapviselkedésétől.

### 8. szakasz – Hosszú távú olvasói történet

- visszatérés és emlékezet;
- mintázatok stabilizálása és elavulása;
- alvás/konszolidáció, ha az Endolexis mechanizmusai megfelelőnek bizonyulnak;
- több Olvasó külön történettel és esetleg külön érzékelőcsoportokkal;
- hosszú távú replay és drift-mérés.

**Kilépési feltétel:** tartós, mérhető tanulási változás, amely nem pusztán véletlen drift vagy egy adott kísérleti korpusz memorizálása.

---

## 13. Mérhető kísérletek és kontrollok

A rendszer sikerét nem az alapján ítéljük meg, hogy az LLM milyen szép szöveget generál, vagy hogy az observer utólag értelmes nevet tud-e adni egy csatornának.

| Kísérlet | Kérdés | Fő mérőszám / kontroll |
|---|---|---|
| Szenzorreprodukálhatóság | Ugyanaz a szöveg stabil jelet ad? | ismételt futások közti eltérés |
| Szenzorérzékenység | A releváns változás megjelenik a jelben? | kontrollált perturbációs hatás |
| Címkeleak-teszt | Nem az observer címkéjét olvassa vissza a rendszer? | címkepermutáció, `hm`-szerű mezők scramblingje |
| Forma/tartalom szétválasztása | Melyik változás hat az Olvasóra? | formaazonos és tartalomazonos kontrollpárok |
| Diszkrimináció | Megkülönbözteti-e a szöveghelyeket? | vak pontosság, AUC, CI, véletlen kontroll |
| Saját előrejelzés | Előre tudja-e jelezni saját következő érzékelését? | előrejelzési hiba, efference összevetés |
| Térképstabilitás | Stabilak-e a lokális kapcsolatok? | ismételt szomszédsági/relációs egyezés |
| Navigáció | Hasznosabb-e a választása a kontrolloknál? | célhoz jutás, releváns új helyek, ismételhetőség |
| Visszatérés | Van-e haszna a korábbi hely felkeresésének? | visszatérési haszon, időbeli stabilitás |
| Kéz-hűség | A Kéz a kiválasztott eredeti helyet adja vissza? | anchor- és span-egyezés |
| Mouth-hatás | Az Olvasó saját folyamata befolyásolja-e a jelöltválasztást? | vak értékelés, null/pozitív kontroll, ablation |
| Forráshűség | A parafrázis csak a forrásból következő állításokat tartalmazza? | forrásból nem alátámasztható állítások aránya |
| Replay | Ugyanaz a trace reprodukálható-e? | 0 eltérés vagy dokumentált tolerancia |

### 13.1 Kötelező kontrollágak

Legalább az alábbi kontrollok legyenek minden releváns navigációs benchmarkban:

- véletlenszerű választás;
- egyszerű, előre rögzített heurisztika;
- hagyományos embedding-alapú keresés;
- közvetlen LLM-választás Olvasó nélkül;
- Olvasó, de egy-egy szenzorcsalád kikapcsolásával;
- Olvasó állapotkapcsolat nélkül;
- promptcímke nélküli és promptcímkés kontroll, ha beszédkimeneti állapotkapcsolatot vizsgálunk.

A kísérleti pass markokat az adatfelvétel előtt rögzíteni kell. Ne a mért eredmények láttán csökkentsük a küszöböt.

### 13.2 Mit tekintünk valódi eredménynek?

Azt, hogy a modell belső állapota megváltozott, önmagában nem tekintjük sikerkritériumnak. Azt sem, hogy egy LLM-értékelő egy szöveget „bizonytalannak” vagy „nyugodtnak” nevezett.

Erősebb bizonyíték, ha:

- az Olvasó saját tapasztalata reprodukálható;
- egy beavatkozás várható irányban változtatja meg az érzékelését vagy választását;
- a hatás hiányzik a megfelelő null kontrollból;
- a választás új seedeken és új szövegvilágban is fennmarad;
- az eredmény független értékelővel vagy közvetlen, nem LLM-alapú mérőszámmal is ellenőrizhető;
- a navigáció nem csak a feladat címkéjét vagy a fejlesztő által beépített heurisztikát követi.

---

## 14. Első működő prototípus

Az első prototípus célja nem az, hogy bizonyítsa a teljes Olvasó-központú navigációt. A cél a mérhető alapok létrehozása.

Javasolt minimális összeállítás:

- 1 Olvasó;
- 1 kis, verziózott szövegvilág (kezdetben 20–50 bekezdés a mechanikai tesztekhez; diszkriminációs állításhoz több szöveghely és ismétlés szükséges);
- 2–4 elkülönített, mérhető szenzorcsalád;
- nyers és anonimizált érzékelési log;
- forráshű, determinisztikus Kéz;
- strukturális szomszédság és néhány explicit kapcsolat;
- megállás és legfeljebb néhány diszkrét művelet;
- LLM nélküli alapműködés;
- teljes replay, null kontrollok és observer leak-teszt.

A képernyőn három külön panel legyen:

1. **Külvilág / aktuális szöveghely:** pontos forrás és dokumentumstruktúra.
2. **Olvasó tapasztalata:** anonimizált csatornák, bizonytalanság és a választás trace-e. Emberi címkék ne legyenek az Olvasó saját nézetében.
3. **Kéz eredménye:** a választott művelet, annak státusza, a feloldott forráshely és az eredeti szöveg.

A fejlesztői Observer külön, jogosultsággal védett nézetben láthatja a belső motorállapotokat, szenzormegfeleltetéseket és ground truth címkéket.

### A prototípus elfogadási feltételei

- A forrásszöveg pontosan visszakereshető.
- A szenzorok ismételt futásban reprodukálhatók.
- Az anonimizálás és az observeri adatok hozzáférése tesztelt.
- Az Olvasó legalább egy kontrollált feladatban véletlennél jobb diszkriminációt mutat, több seed mellett.
- A Kéz pontosan a kiválasztott szöveghelyet jeleníti meg, vagy explicit hibastátuszt ad.
- Az LLM hiánya nem akadályozza az alapvető érzékelési és végrehajtási teszteket.
- A térképre és navigációra vonatkozó állításokat csak a megfelelő kísérleti kapu teljesülése után vezetjük be.

---

## 15. A legfontosabb tervezési döntések

### Döntés 1: a ChatEL Phase I nem építőkő

A Phase I Bridge és a 12D rendszer a kísérleti történet része, nem a WorldSpace architektúrája. A fő tanulság az állapotcímkék LLM-nek történő átadásának hibája és a kontrollkísérletek szükségessége.

### Döntés 2: a ChatEL Phase II elvek, nem bizonyított általános képességek

A saját testben történő jelöltértékelés, a burst-ös beszéd, a megállás, az efference és az aktivációs steering további kutatásra érdemes. A beszédkimenetben mért hatás nem bizonyítja a szövegvilágban való navigációt.

### Döntés 3: a 12D belső állapot nem WorldSpace-koordinátarendszer

A ChatEL 12 dimenziója és a külvilág lehetséges érzékelőcsatornái eltérő fogalmi rétegek. Nem feleltetjük meg őket egymásnak.

### Döntés 4: a koordinátatér hipotézis, nem kiinduló tény

Először a diszkriminációt és a kapcsolati stabilitást vizsgáljuk. A világ lehet gráf vagy más relációs szerkezet is. Folytonos koordináták csak empirikus igazolás után következnek.

### Döntés 5: előbb forráshű Kéz, később Mouth

A Kéz feloldása, visszakeresése és forráshű megjelenítése determinisztikus legyen. Az LLM ne írja át a forrást, és ne vegye át a célválasztást.

### Döntés 6: a Reader és Observer nézőpontja maradjon külön

A fejlesztő megismerheti a rejtett változókat és az emberi értelmezéseket. Ezek nem kerülhetnek automatikusan az Olvasó bemenetébe vagy a Mouth promptjába.

### Döntés 7: a navigációt kontrollokkal kell bizonyítani

A véletlen, heurisztikus, embedding-alapú és közvetlen LLM-választás összehasonlítása nélkül nem állíthatjuk, hogy a navigáció az Olvasó saját tanulásából származik.

---

## 16. Záró kép

A cél továbbra is egy olyan rendszer, amelyben a szöveg a külvilág, az Olvasó pedig nem egyszerűen kérdéseket küld egy LLM-nek. A korábbi terv azonban túl korán feltételezte, hogy a szöveg eleve egy többdimenziós koordinátatérbe rendezhető, és hogy az Olvasó ebből már képes irányt választani.

Az új megközelítés szerényebb, de szigorúbb: előbb meg kell építeni a szöveges külvilágot, meg kell mérni, mit érzékel belőle az Olvasó, és igazolni kell, hogy saját tapasztalatai alapján stabil különbségeket tud kialakítani. Csak ezután érdemes térképről és mozgásról beszélni. A Kéz mindvégig a választott művelet végrehajtója marad, az LLM pedig különálló Mouth lehet, nem az Olvasó helyettesítője.

A kívánt végállapot továbbra is az, hogy **a képernyőn megjelenő szöveg az Olvasó külvilágban tett mozgásának következménye legyen**. Ezt azonban nem deklaráljuk előre: a kísérleteknek kell megmutatniuk, hogy az Olvasó valóban képes-e erre.
