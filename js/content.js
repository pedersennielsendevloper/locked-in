/* Locked In – indhold. Ingen personlige oplysninger her (repoet er offentligt). */
"use strict";
window.LI_CONTENT = (function () {

  /* ---------- DANSK STAVNING: [ord, sætning] ---------- */
  const STAVE = {
    6: {
      hv: { t: "Stumme bogstaver", w: [["hvad","Hvad skal vi lave i dag?"],["hvor","Hvor bor du?"],["hvem","Hvem ringede?"],["hvis","Hvis det regner, bliver vi inde."],["hjem","Jeg går hjem nu."],["hjælpe","Kan du hjælpe mig?"],["kold","Vandet er koldt."],["mand","En mand stod ved døren."],["land","Danmark er et lille land."],["halv","Klokken er halv tre."],["selv","Det kan jeg selv."],["fugl","En fugl sad på taget."],["nogle","Jeg har nogle venner med."],["også","Jeg vil også med."],["guld","Hun vandt guld."]] },
      dk: { t: "Dobbelt konsonant", w: [["hoppe","Hesten kan hoppe højt."],["sommer","Om sommeren bader vi."],["kommer","Hun kommer i morgen."],["alle","Alle var der."],["pakke","Jeg fik en pakke."],["sukker","Kaffe uden sukker."],["sidde","Du må gerne sidde her."],["lille","Et lille hus."],["drikke","Jeg vil drikke vand."],["stille","Vær stille, tak."],["glemme","Jeg må ikke glemme nøglen."],["vinter","Det er koldt om vinteren."]] },
      nr: { t: "Nutids-r", w: [["løber","Hun løber hver morgen."],["læser","Han læser en bog."],["skriver","Jeg skriver en besked."],["hører","Jeg hører musik."],["spiser","Hunden spiser sin mad."],["leger","Børnene leger i haven."],["tænker","Hvad tænker du på?"],["køber","Vi køber ind efter skole."],["svarer","Han svarer ikke."],["prøver","Jeg prøver igen."]] },
      jul: { t: "Juleord", w: [["juletræ","Vi pynter juletræet."],["gaver","Der ligger gaver under træet."],["nisse","Nissen bor på loftet."],["pebernødder","Vi bager pebernødder."],["risalamande","Vi spiser risalamande juleaften."],["mandelgave","Hun vandt mandelgaven."],["julekalender","Jeg åbner min julekalender."],["sne","Der faldt sne i nat."],["stjerne","Stjernen sidder i toppen."],["advent","I dag er det første søndag i advent."],["julestue","Vi holder julestue i klassen."],["kravlenisse","Vi klipper en kravlenisse."]] },
      hverdag: { t: "Hverdagsord", w: [["fordi","Jeg kom for sent, fordi bussen var forsinket."],["måske","Måske kommer hun i morgen."],["nogen","Er der nogen hjemme?"],["rigtig","Det er rigtig godt."],["færdig","Er du færdig?"],["desværre","Desværre kan jeg ikke."],["pludselig","Pludselig gik lyset ud."],["bibliotek","Jeg lånte en bog på biblioteket."],["matematik","Vi har matematik i første time."],["lærer","Vores lærer er sød."],["computer","Min computer er langsom."],["weekend","Hvad skal du i weekenden?"]] }
    },
    8: {
      hv: { t: "Stumme bogstaver", w: [["hvordan","Hvordan gik det?"],["hvorfor","Hvorfor er du sur?"],["hjerte","Mit hjerte banker."],["holdt","Vi holdt pause."],["sølv","Ringen er af sølv."],["hjælpsom","Hun er meget hjælpsom."],["hvilken","Hvilken farve kan du lide?"],["kvinde","En kvinde stod ved kassen."],["skuldre","Han trak på skuldrene."],["sjældent","Det sner sjældent i november."],["ældre","Min bror er ældre end mig."],["mindst","Der skal være mindst tre."]] },
      dk: { t: "Dobbelt konsonant", w: [["tømme","Husk at tømme skraldespanden."],["gemme","Vi skal gemme gaverne."],["hilse","Jeg skal hilse fra mor."],["vinkede","Hun vinkede farvel."],["glemte","Jeg glemte min jakke."],["spillede","Vi spillede kort."],["tillykke","Tillykke med fødselsdagen."],["hurtigt","Hun løb hurtigt hjem."],["chokolade","Jeg elsker chokolade."],["interessant","Bogen var interessant."],["kommunikation","God kommunikation er vigtig."],["sammenhæng","Der er en sammenhæng mellem de to ting."]] },
      nr: { t: "Nutid / datid", w: [["spørger","Hun spørger læreren."],["glæder","Jeg glæder mig til jul."],["fortæller","Hun fortæller en historie."],["vælger","Jeg vælger den røde."],["bestemmer","Hvem bestemmer her?"],["spurgte","Han spurgte om vej."],["fortalte","Hun fortalte en vits."],["valgte","Vi valgte den billigste."],["lagde","Hun lagde telefonen."],["sagde","Han sagde ikke noget."],["gjorde","Hvad gjorde du i weekenden?"],["vidste","Jeg vidste det godt."]] },
      ig: { t: "-ig og -lig", w: [["egentlig","Hvad hedder du egentlig?"],["selvfølgelig","Selvfølgelig må du komme."],["tydelig","Skriv tydeligt."],["lykkelig","Hun var lykkelig."],["mærkelig","Det var en mærkelig dag."],["venlig","Han er altid venlig."],["vigtig","Det er vigtigt at sove."],["forskellige","Vi har forskellige meninger."],["økonomisk","Det er en økonomisk beslutning."],["samfundsmæssig","Det er et samfundsmæssigt problem."],["personlig","Det er et personligt valg."],["umulig","Det er næsten umuligt."]] },
      fag: { t: "Fagord", w: [["demokrati","Danmark er et demokrati."],["levevilkår","Levevilkår handler om, hvordan man har det."],["uddannelse","Uddannelse er gratis i Danmark."],["velfærd","Velfærdsstaten hjælper borgerne."],["kriminalitet","Kriminaliteten er faldet."],["ideologi","Liberalisme er en ideologi."],["argument","Hun kom med et godt argument."],["konklusion","Skriv en konklusion til sidst."],["eksempel","Giv et eksempel."],["beskrivelse","Lav en kort beskrivelse."],["analyse","Vi skal lave en analyse af novellen."],["synsvinkel","Historien er fortalt fra drengens synsvinkel."]] },
      endelser: { t: "Endelser", w: [["bøgerne","Bøgerne står på hylden."],["børnene","Børnene leger i haven."],["træerne","Træerne har mistet bladene."],["lærerne","Lærerne holder møde."],["øjnene","Hun lukkede øjnene."],["tingene","Læg tingene på plads."],["pengene","Hvor er pengene?"],["forældrene","Forældrene kom til møde."]] }
    }
  };

  /* ---------- LÆSEFORSTÅELSE (skolens model: Tænk over / Står der / Står der også / Egen viden) ---------- */
  const LAES = {
    6: [
      { id:"a1", title:"Den forsvundne kat",
        text:"Ida kom hjem fra skole og kaldte på Mikkel. Mikkel var hendes kat, og han plejede altid at ligge i vindueskarmen. Men i dag var vindueskarmen tom. Ida ledte under sengen, i vasketøjskurven og i haven. Ingen kat. Hun satte sig på trappen og mærkede en klump i halsen. Så hørte hun en svag mjaven. Lyden kom fra skuret. Døren havde stået åben om morgenen, da far hentede cyklen. Nu var den lukket. Ida åbnede døren, og Mikkel sprang ud og gned sig mod hendes ben, som om intet var sket.",
        q:[
          { k:"Tænk over", q:"Hvad tror du, historien handler om, når den hedder 'Den forsvundne kat'?", o:["En kat, der bliver væk","En kat, der vinder en konkurrence","En hund, der jager en kat"], a:0 },
          { k:"Hvad står der?", q:"Hvor plejede Mikkel at ligge?", o:["Under sengen","I vindueskarmen","I vasketøjskurven","I skuret"], a:1 },
          { k:"Hvad står der også?", q:"Hvorfor var Mikkel i skuret?", o:["Han jagede en mus","Far lukkede ham inde ved et uheld","Ida gemte ham der","Han ville sove i fred"], a:1 },
          { k:"Brug din egen viden", q:"Hvad betyder det, at Ida 'mærkede en klump i halsen'?", o:["Hun var syg","Hun var ked af det og bange","Hun var sulten","Hun var vred på far"], a:1 }
        ]},
      { id:"a2", title:"Isbjørne",
        text:"Isbjørnen er verdens største landrovdyr. En voksen han kan veje over 500 kilo. Isbjørne lever ved Nordpolen og i Grønland, hvor de jager sæler på havisen. Under den hvide pels er huden faktisk sort. Den sorte hud hjælper bjørnen med at holde på varmen fra solen. Isbjørne er dygtige svømmere og kan svømme mange kilometer. Men når klimaet bliver varmere, smelter havisen tidligere om foråret. Så har isbjørnene kortere tid til at jage, og nogle af dem får svært ved at finde mad nok.",
        q:[
          { k:"Tænk over", q:"Hvilken slags tekst er det her?", o:["En faktatekst","Et digt","En reklame"], a:0 },
          { k:"Hvad står der?", q:"Hvilken farve har isbjørnens hud?", o:["Hvid","Lyserød","Sort","Grå"], a:2 },
          { k:"Hvad står der også?", q:"Hvorfor er varmere klima et problem for isbjørne?", o:["De kan ikke tåle solen","Isen smelter, så de har kortere tid til at jage","Sælerne bliver for store","De kan ikke svømme i varmt vand"], a:1 },
          { k:"Brug din egen viden", q:"Hvad kan mennesker gøre for at hjælpe isbjørnene?", o:["Udlede mindre CO2","Fodre dem med fisk fra Danmark","Male isen hvid"], a:0 }
        ]},
      { id:"a3", title:"Klassens nye elev",
        text:"Mandag morgen stod der en ny pige ved tavlen. Hun hed Leila og var lige flyttet fra Aarhus. Læreren bad hende fortælle lidt om sig selv, men Leila kiggede bare ned i gulvet og sagde næsten ingenting. I frikvarteret stod hun alene ved cykelstativet. Sofie tøvede lidt. Så gik hun hen og spurgte, om Leila ville spille rundbold med de andre. Leila smilede for første gang den dag. Hun viste sig at være klassens bedste til at slå.",
        q:[
          { k:"Tænk over", q:"Hvordan tror du, det føles at starte i en ny klasse?", o:["Spændende og lidt svært","Helt ligegyldigt","Kedeligt"], a:0 },
          { k:"Hvad står der?", q:"Hvor kom Leila fra?", o:["Odense","Aarhus","Aalborg","København"], a:1 },
          { k:"Hvad står der også?", q:"Hvorfor sagde Leila næsten ingenting ved tavlen?", o:["Hun var genert og usikker","Hun kunne ikke dansk","Hun var sur på læreren","Hun havde ondt i halsen"], a:0 },
          { k:"Brug din egen viden", q:"Hvad kan man lære af Sofie?", o:["At det betyder meget at invitere nogen med","At man skal vinde i rundbold","At nye elever vil være alene"], a:0 }
        ]},
      { id:"a4", title:"Sådan bager du boller",
        text:"Du skal bruge: 50 g gær, 5 dl lunken mælk, 1 tsk salt, 2 spsk sukker, 50 g smør og cirka 800 g mel. Rør gæren ud i mælken. Tilsæt salt, sukker og smeltet smør. Kom melet i lidt ad gangen, og ælt dejen godt. Lad dejen hæve i 30 minutter et lunt sted. Form dejen til 16 boller og lad dem efterhæve i 20 minutter. Pensl dem med æg og bag dem ved 200 grader i cirka 12 minutter.",
        q:[
          { k:"Tænk over", q:"Hvad er formålet med teksten?", o:["At forklare, hvordan man gør noget","At fortælle en spændende historie","At sælge boller"], a:0 },
          { k:"Hvad står der?", q:"Hvor længe skal bollerne bage?", o:["20 minutter","30 minutter","Cirka 12 minutter","1 time"], a:2 },
          { k:"Hvad står der også?", q:"Hvor lang tid går der i alt, fra dejen er æltet, til bollerne er bagt?", o:["Cirka 32 minutter","Cirka 62 minutter","Cirka 12 minutter","Cirka 2 timer"], a:1 },
          { k:"Brug din egen viden", q:"Hvorfor skal mælken være lunken og ikke kogende?", o:["Gæren dør, hvis det er for varmt","Så smager den sødere","Det er lige meget"], a:0 }
        ]}
    ],
    8: [
      { id:"s1", title:"Telefonen",
        text:"Emma havde lovet sig selv, at hun ville lægge telefonen væk efter klokken ti. Det var tredje aften i træk, hun brød løftet. Først var det bare lige en besked fra Freja. Så en video, så en til. Da hun kiggede op, var klokken kvart over et. Næste morgen sov hun over sig og nåede ikke at spise morgenmad. I matematik kunne hun ikke koncentrere sig, og hun fik ikke lavet halvdelen af opgaverne. Om eftermiddagen lagde hun telefonen ude i køkkenet, før hun gik i seng. Det føltes mærkeligt tomt, men hun sov som en sten.",
        q:[
          { k:"Tænk over", q:"Hvad tror du, teksten handler om ud fra titlen og første linje?", o:["En pige og hendes vaner med telefonen","En telefon, der går i stykker","Et opkald fra en ukendt"], a:0 },
          { k:"Hvad står der?", q:"Hvad var klokken, da Emma kiggede op?", o:["22.00","Kvart over et","Midnat","Halv to"], a:1 },
          { k:"Hvad står der også?", q:"Hvad siger teksten mellem linjerne om Emma?", o:["Hun har svært ved at stoppe, selvom hun gerne vil","Hun er ligeglad med skolen","Hun er uvenner med Freja","Hun hader matematik"], a:0 },
          { k:"Brug din egen viden", q:"Hvorfor sov Emma bedre, da telefonen lå i køkkenet?", o:["Skærmen og beskederne holdt hende ikke vågen","Køkkenet er tættere på","Telefonen var løbet tør for strøm"], a:0 }
        ]},
      { id:"s2", title:"Fattig i et rigt land?",
        text:"Danmark er et af verdens rigeste lande. Alligevel taler man om fattigdom i Danmark. Det skyldes, at man skelner mellem absolut og relativ fattigdom. Absolut fattigdom betyder, at man ikke har råd til det mest nødvendige som mad, rent vand og et sted at bo. Det er meget sjældent i Danmark. Relativ fattigdom betyder, at man har væsentligt færre penge end de fleste andre i samfundet. Et barn i en relativt fattig familie har som regel mad på bordet, men kan måske ikke gå til fodbold, tage på klassetur eller få nyt tøj. Mange forskere mener, at det kan påvirke, hvordan barnet trives og klarer sig i skolen.",
        q:[
          { k:"Tænk over", q:"Hvilket fag passer teksten bedst til?", o:["Samfundsfag","Fysik/kemi","Idræt"], a:0 },
          { k:"Hvad står der?", q:"Hvad er absolut fattigdom?", o:["At have færre penge end naboen","Ikke at have råd til det mest nødvendige","At bo i et lille hus","At have et dårligt job"], a:1 },
          { k:"Hvad står der også?", q:"Hvorfor kan relativ fattigdom have betydning for børn?", o:["De kan føle sig udenfor og trives dårligere","De får ingen mad","De må ikke gå i skole","De skal arbejde"], a:0 },
          { k:"Brug din egen viden", q:"Hvilket eksempel passer på relativ fattigdom?", o:["En familie, der ikke har råd til, at børnene går til sport","En familie uden rent drikkevand","En familie, der bor på gaden i en krigszone"], a:0 }
        ]},
      { id:"s3", title:"Brevet",
        text:"Morfar skrev aldrig beskeder. Han ringede eller skrev breve med blå kuglepen. Da Jonas fyldte femten, lå der et tykt brev i postkassen. Det første, han tænkte, var, at der nok var penge i. Det var der ikke. Der var tre sider om dengang, morfar selv var femten og stak af hjemmefra for at komme ud at sejle. 'Jeg fortrød det aldrig,' stod der til sidst, 'men jeg fortrød, at jeg ikke sagde farvel til min mor.' Jonas lagde brevet i skuffen. Om aftenen gik han ind i køkkenet og gav sin mor et kram uden at sige hvorfor.",
        q:[
          { k:"Tænk over", q:"Hvad forventer man typisk af et brev fra en morfar på en fødselsdag?", o:["Penge eller et kort","En regning","En reklame"], a:0 },
          { k:"Hvad står der?", q:"Hvad gjorde morfar, da han var femten?", o:["Han flyttede til København","Han stak af for at sejle","Han begyndte på efterskole","Han fik sit første job i en butik"], a:1 },
          { k:"Hvad står der også?", q:"Hvorfor krammer Jonas sin mor til sidst?", o:["Brevet fik ham til at tænke over, hvor vigtigt det er at vise, man holder af nogen","Hun havde givet ham penge","Han var ked af, at der ikke var penge i brevet","Hun bad ham om det"], a:0 },
          { k:"Brug din egen viden", q:"Hvad er tekstens tema?", o:["Familie og ting, man ikke får sagt","Sejlsport","Penge og gaver"], a:0 }
        ]},
      { id:"s4", title:"Unge og nyheder",
        text:"En undersøgelse blandt 15–18-årige viser, at 7 ud af 10 får det meste af deres nyheder fra sociale medier. Kun hver tiende læser regelmæssigt en avis. Forskerne peger på en fordel og en ulempe. Fordelen er, at unge møder nyheder hver dag uden at lede efter dem. Ulempen er, at algoritmerne viser det, man allerede kan lide, og at det kan være svært at se, om en kilde er troværdig. Derfor anbefaler forskerne, at man altid spørger: Hvem står bag? Hvornår er det skrevet? Og kan jeg finde det samme et andet sted?",
        q:[
          { k:"Tænk over", q:"Hvad tror du, teksten handler om ud fra titlen?", o:["Hvordan unge får nyheder","Hvordan man skriver en avis","Unge, der laver nyheder på TV"], a:0 },
          { k:"Hvad står der?", q:"Hvor mange af de unge får det meste af deres nyheder fra sociale medier?", o:["1 ud af 10","Halvdelen","7 ud af 10","Alle"], a:2 },
          { k:"Hvad står der også?", q:"Hvad er problemet med algoritmer ifølge teksten?", o:["De viser mest det, man allerede kan lide","De er for langsomme","De koster penge","De virker kun på avisers hjemmesider"], a:0 },
          { k:"Brug din egen viden", q:"Hvilket af disse er et godt tjek af en kilde?", o:["Finde den samme nyhed fra et andet medie","Se hvor mange likes den har","Tjekke om billedet er pænt"], a:0 }
        ]}
    ]
  };

  /* ---------- ENGELSK ---------- */
  const EN_VOCAB = {
    6: [["fordi","because"],["ven","friend"],["smuk","beautiful"],["skole","school"],["onsdag","Wednesday"],["februar","February"],["i morgen","tomorrow"],["anderledes","different"],["mennesker","people"],["vide","know"],["vej","road"],["vindue","window"],["sulten","hungry"],["sjov","funny"],["svær","difficult"],["altid","always"],["aldrig","never"],["sommetider","sometimes"],["køkken","kitchen"],["morgenmad","breakfast"],["vinter","winter"],["sne","snow"],["gave","present"],["jul","Christmas"]],
    8: [["fordi","because"],["sandsynligvis","probably"],["selvfølgelig","of course"],["opførsel","behaviour"],["beslutning","decision"],["miljø","environment"],["regering","government"],["samfund","society"],["uddannelse","education"],["forskellig","different"],["nødvendig","necessary"],["tro (på)","believe"],["modtage","receive"],["overraske","surprise"],["sikker","sure"],["gennem","through"],["tænkte (datid af tænke)","thought"],["nok","enough"],["selvom","although"],["mening","opinion"],["dele","share"],["privatliv","privacy"],["anmeldelse","review"],["fremtid","future"]]
  };
  const EN_GRAM = {
    6: [["She ___ football every Monday.","play","plays"],["He ___ in a big house.","live","lives"],["I ___ to school yesterday.","walk","walked"],["They ___ happy.","be (nu)","are"],["My dog ___ very fast.","run","runs"],["We ___ pizza last Friday.","eat","ate"],["She ___ a cat.","have","has"],["I ___ my homework yesterday.","do","did"],["Tom ___ TV every evening.","watch","watches"],["We ___ to London last summer.","go","went"],["It ___ cold today.","be (nu)","is"],["I ___ a funny film last night.","see","saw"]],
    8: [["She usually ___ the bus to school.","take","takes"],["Yesterday I ___ my phone at home.","leave","left"],["They have ___ to Spain twice.","be","been"],["He ___ a message when I called.","write (datid, -ing)","was writing"],["If it rains, we ___ stay inside.","will / would","will"],["I ___ never seen that film.","have / has","have"],["She ___ me the truth last week.","tell","told"],["My brother is ___ than me.","tall","taller"],["This is the ___ day of my life.","good","best"],["We ___ English since we were nine.","study (have + ...)","have studied"],["He ___ his keys yesterday.","lose","lost"],["The teacher ___ us a test tomorrow.","give (fremtid)","will give"]]
  };

  /* ---------- TYSK ---------- */
  const DE_VOCAB = {
    6: [["jul","Weihnachten"],["juletræ","Weihnachtsbaum"],["gave","Geschenk"],["stjerne","Stern"],["sne","Schnee"],["julemand","Weihnachtsmann"],["lys","Kerze"],["småkager","Plätzchen"],["hund","Hund"],["kat","Katze"],["skole","Schule"],["mor","Mutter"],["far","Vater"],["bror","Bruder"],["søster","Schwester"],["rød","rot"],["blå","blau"],["grøn","grün"],["en","eins"],["to","zwei"],["tre","drei"],["hej","hallo"],["tak","danke"],["godmorgen","guten Morgen"]],
    8: [["by","Stadt"],["togstation","Bahnhof"],["havn","Hafen"],["billet","Fahrkarte"],["gade","Straße"],["butik","Geschäft"],["billig","billig"],["dyr","teuer"],["venstre","links"],["højre","rechts"],["ligeud","geradeaus"],["undskyld","Entschuldigung"],["hvor meget koster det?","Wie viel kostet das?"],["ven","Freund"],["veninde","Freundin"],["fritid","Freizeit"],["weekend","Wochenende"],["at købe","kaufen"],["at gå","gehen"],["at spise","essen"],["at drikke","trinken"],["jul","Weihnachten"],["vinter","Winter"],["i morgen","morgen"]]
  };
  const DE_VERB = {
    6: [["ich ___ (sein)","bin"],["du ___ (sein)","bist"],["er ___ (sein)","ist"],["ich ___ (haben)","habe"],["du ___ (haben)","hast"],["sie ___ (haben)","hat"],["ich ___ (heißen)","heiße"],["du ___ (wohnen)","wohnst"],["wir ___ (spielen)","spielen"],["er ___ (kommen)","kommt"]],
    8: [["ich ___ (können)","kann"],["du ___ (müssen)","musst"],["er ___ (wollen)","will"],["wir ___ (fahren)","fahren"],["du ___ (fahren)","fährst"],["sie (hun) ___ (essen)","isst"],["du ___ (sprechen)","sprichst"],["ihr ___ (sein)","seid"],["ich habe ... ___ (spielen, perfektum)","gespielt"],["ich bin ... ___ (gehen, perfektum)","gegangen"],["er ___ (lesen)","liest"],["wir ___ (haben)","haben"]]
  };

  /* ---------- SAMFUNDSFAG (8. kl.) ---------- */
  const SAMF = [
    { tema:"Levevilkår og livsformer", q:"Hvad betyder 'levevilkår'?", o:["De vilkår, man lever under, fx økonomi, bolig, uddannelse og helbred","Hvor mange venner man har","Hvilket parti man stemmer på","Ens yndlingsfritidsinteresse"], a:0 },
    { tema:"Levevilkår og livsformer", q:"Hvad er en 'livsform'?", o:["Sammenhængen mellem ens arbejde og ens fritid","Hvor gammel man er","Hvilken by man bor i","Ens højde og vægt"], a:0 },
    { tema:"Levevilkår og livsformer", q:"Hvilken livsform har en, der ejer sin egen virksomhed, fx en landmand eller frisør?", o:["Den selvstændige livsform","Lønarbejderlivsformen","Karrierelivsformen"], a:0 },
    { tema:"Levevilkår og livsformer", q:"Hvilken livsform passer til en, der arbejder for at tjene penge og helst har fri kl. 16 for at nyde fritiden?", o:["Lønarbejderlivsformen","Karrierelivsformen","Den selvstændige livsform"], a:0 },
    { tema:"Levevilkår og livsformer", q:"Hvilken livsform passer til en, der arbejder meget og ser arbejdet som en vej til at udvikle sig og blive forfremmet?", o:["Karrierelivsformen","Lønarbejderlivsformen","Den selvstændige livsform"], a:0 },
    { tema:"Levevilkår og livsformer", q:"Hvad er 'social arv'?", o:["At børn ofte får lignende uddannelse og levevilkår som deres forældre","At man arver penge efter sine bedsteforældre","At man arver sine forældres hus","En lov om arv"], a:0 },
    { tema:"Levevilkår og livsformer", q:"Hvad kaldes det, når nogen bryder den sociale arv?", o:["Mønsterbryder","Trendsætter","Grænsegænger","Pendler"], a:0 },
    { tema:"Levevilkår og livsformer", q:"Hvad er relativ fattigdom?", o:["At have væsentligt færre penge end de fleste andre i samfundet","Ikke at have mad, vand eller tag over hovedet","At have gæld","At være arbejdsløs"], a:0 },
    { tema:"Levevilkår og livsformer", q:"Hvad er absolut fattigdom?", o:["Ikke at have råd til det allermest nødvendige som mad og rent vand","At tjene mindre end naboen","At bo til leje","At have en lav uddannelse"], a:0 },
    { tema:"Levevilkår og livsformer", q:"Hvad er velfærdsstaten?", o:["Et samfund, hvor staten sørger for fx gratis skole, sundhed og hjælp ved arbejdsløshed, betalt via skat","Et land uden skatter","En stat, hvor kongen bestemmer","Et privat forsikringsfirma"], a:0 },
    { tema:"Levevilkår og livsformer", q:"Hvordan betales velfærdsstaten i Danmark primært?", o:["Gennem skatter og afgifter","Gennem gaver fra virksomheder","Gennem lotteri","Gennem EU alene"], a:0 },
    { tema:"Levevilkår og livsformer", q:"Hvad betyder 'ulighed' i samfundsfag?", o:["At ressourcer som penge og uddannelse er skævt fordelt","At alle tjener det samme","At der er lige mange drenge og piger","At man er uenig"], a:0 },
    { tema:"Levevilkår og livsformer", q:"Hvad er en sociolog?", o:["En forsker, der undersøger mennesker i grupper og samfund","En læge, der behandler hjertet","En, der studerer planter","En politiker"], a:0 },
    { tema:"Levevilkår og livsformer", q:"Hvad er 'socialisering'?", o:["Den proces, hvor man lærer samfundets normer og regler","At gå til fest","At blive medlem af et parti","At skifte skole"], a:0 },
    { tema:"Levevilkår og livsformer", q:"Hvad er en 'norm'?", o:["En uskreven regel for, hvordan man forventes at opføre sig","En lov vedtaget af Folketinget","En karakter i skolen","En type skat"], a:0 },
    { tema:"Demokrati og magt", q:"Hvad betyder 'demokrati'?", o:["Folkestyre – borgerne har magten, fx gennem valg","Styre ved én person","Styre ved militæret","Styre ved kirken"], a:0 },
    { tema:"Demokrati og magt", q:"Hvad kaldes Danmarks parlament?", o:["Folketinget","Regeringen","Højesteret","Kommunalbestyrelsen"], a:0 },
    { tema:"Demokrati og magt", q:"Hvem har den lovgivende magt i Danmark?", o:["Folketinget","Domstolene","Politiet","Kongen alene"], a:0 },
    { tema:"Demokrati og magt", q:"Hvem har den dømmende magt i Danmark?", o:["Domstolene","Folketinget","Regeringen","Medierne"], a:0 },
    { tema:"Demokrati og magt", q:"Hvor gammel skal man være for at stemme til folketingsvalg?", o:["18 år","16 år","15 år","21 år"], a:0 },
    { tema:"Økonomi", q:"Hvad er inflation?", o:["At priserne generelt stiger, så pengene bliver mindre værd","At priserne falder","At man sparer op","At banken lukker"], a:0 },
    { tema:"Økonomi", q:"Hvad er BNP?", o:["Værdien af alt, hvad et land producerer på et år","Hvor mange penge staten har i banken","Prisen på brød","Antallet af indbyggere"], a:0 },
    { tema:"Kriminalitet", q:"Hvad betyder 'varetægtsfængsling'?", o:["At en sigtet sidder fængslet, før sagen er afgjort","En straf efter dom","Samfundstjeneste","En bøde"], a:0 },
    { tema:"Kriminalitet", q:"Hvad er 'præventiv' kriminalitetsbekæmpelse?", o:["At forebygge, at kriminalitet sker","At straffe hårdere","At bygge flere fængsler","At ændre loven bagefter"], a:0 }
  ];

  /* ---------- GRAMMATIK OG TEGNSÆTNING ----------
     type "t": skriv ordet (p = sætning med ___, h = hjælp i parentes)
     type "m": vælg det rigtige (q = spørgsmål, o = muligheder, a = rigtigt index) */
  const GRAM = {
    6: [
      { k: "nutid", t: 1, p: "Hun ___ hver morgen.", h: "løbe – nutid", a: "løber" },
      { k: "nutid", t: 1, p: "Han ___ en bog lige nu.", h: "læse – nutid", a: "læser" },
      { k: "nutid", t: 1, p: "De ___ meget sjove.", h: "være – nutid", a: "er" },
      { k: "datid", t: 1, p: "Vi ___ fodbold i går.", h: "spille – datid", a: "spillede" },
      { k: "datid", t: 1, p: "Jeg ___ en is i går.", h: "spise – datid", a: "spiste" },
      { k: "datid", t: 1, p: "Hun ___ hjem klokken tre i går.", h: "gå – datid", a: "gik" },
      { k: "datid", t: 1, p: "Han ___ på sin cykel i går.", h: "køre – datid", a: "kørte" },
      { k: "flertal", t: 1, p: "Jeg har to ___.", h: "bog – flertal", a: "bøger" },
      { k: "flertal", t: 1, p: "Der leger tre ___ i haven.", h: "barn – flertal", a: "børn" },
      { k: "flertal", t: 1, p: "Vi så fire ___ i skoven.", h: "fugl – flertal", a: "fugle" },
      { k: "flertal", t: 1, p: "Han har to ___.", h: "bror – flertal", a: "brødre" },
      { k: "ligge", q: "Katten ___ på sofaen.", o: ["ligger", "lægger"], a: 0 },
      { k: "ligge", q: "Jeg ___ bogen på bordet.", o: ["lægger", "ligger"], a: 0 },
      { k: "navnemaade", q: "Jeg kan godt lide at ___.", o: ["læse", "læser"], a: 0 },
      { k: "navnemaade", q: "Hun ___ altid sine lektier.", o: ["laver", "lave"], a: 0 },
      { k: "ordklasse", q: "Hvilken ordklasse er ordet 'hund'?", o: ["Navneord", "Udsagnsord", "Tillægsord"], a: 0 },
      { k: "ordklasse", q: "Hvilken ordklasse er ordet 'løbe'?", o: ["Udsagnsord", "Navneord", "Tillægsord"], a: 0 },
      { k: "ordklasse", q: "Hvilken ordklasse er ordet 'grøn'?", o: ["Tillægsord", "Navneord", "Udsagnsord"], a: 0 },
      { k: "stort", q: "Hvilken sætning er skrevet rigtigt?", o: ["Vi skal til Aarhus på mandag.", "Vi skal til aarhus på Mandag.", "Vi skal til Aarhus på Mandag."], a: 0 },
      { k: "stort", q: "Hvilken sætning er skrevet rigtigt?", o: ["Mads taler dansk og engelsk.", "Mads taler Dansk og Engelsk.", "mads taler dansk og engelsk."], a: 0 },
      { k: "stort", q: "Hvilken sætning er skrevet rigtigt?", o: ["Vi gik hjem. Det var koldt.", "Vi gik hjem. det var koldt.", "vi gik hjem. Det var koldt."], a: 0 },
      { k: "tegn", q: "Hvilket tegn skal stå til sidst? »Hvor bor du«", o: ["?", ".", "!"], a: 0 },
      { k: "tegn", q: "Hvilket tegn skal stå til sidst? »Pas på, bilen kommer«", o: ["!", "?"], a: 0 },
      { k: "komma", q: "Hvor står kommaet rigtigt?", o: ["Jeg købte æbler, pærer og bananer.", "Jeg købte æbler pærer, og bananer.", "Jeg købte, æbler pærer og bananer."], a: 0 },
      { k: "komma", q: "Hvor står kommaet rigtigt?", o: ["Når det regner, bliver vi inde.", "Når det regner bliver, vi inde.", "Når, det regner bliver vi inde."], a: 0 },
      { k: "sammensat", q: "Hvordan staves ordet rigtigt?", o: ["fodboldkamp", "fodbold kamp", "fod-boldkamp"], a: 0 },
      { k: "sammensat", q: "Hvordan staves ordet rigtigt?", o: ["skoletaske", "skole taske", "skole-taske"], a: 0 }
    ],
    8: [
      { k: "datid", t: 1, p: "Hun ___ læreren om hjælp i går.", h: "spørge – datid", a: "spurgte" },
      { k: "datid", t: 1, p: "Han ___ mig sandheden.", h: "fortælle – datid", a: "fortalte" },
      { k: "datid", t: 1, p: "Vi ___ den billigste.", h: "vælge – datid", a: "valgte" },
      { k: "datid", t: 1, p: "Han ___ ikke, hvad han skulle sige.", h: "vide – datid", a: "vidste" },
      { k: "datid", t: 1, p: "Hvad ___ du i weekenden?", h: "gøre – datid", a: "gjorde" },
      { k: "foernutid", t: 1, p: "Jeg har ___ hele bogen.", h: "læse – har ...", a: "læst" },
      { k: "foernutid", t: 1, p: "Hun har ___ hele dagen.", h: "arbejde – har ...", a: "arbejdet" },
      { k: "flertal", t: 1, p: "Jeg har to ___.", h: "søster – flertal", a: "søstre" },
      { k: "flertal", t: 1, p: "Hun har tre ___.", h: "datter – flertal", a: "døtre" },
      { k: "flertal", t: 1, p: "___ holder på vejen.", h: "bil – bestemt flertal", a: "bilerne" },
      { k: "grad", t: 1, p: "Han er ___ end mig.", h: "høj – højere grad", a: "højere" },
      { k: "grad", t: 1, p: "Det er den ___ film, jeg har set.", h: "god – højeste grad", a: "bedste" },
      { k: "ligge", q: "Han ___ sig på sofaen.", o: ["lagde", "lå"], a: 0 },
      { k: "ligge", q: "Telefonen ___ på bordet hele dagen.", o: ["lå", "lagde"], a: 0 },
      { k: "nogle", q: "Er der ___ hjemme?", o: ["nogen", "nogle"], a: 0 },
      { k: "nogle", q: "Jeg har ___ gode venner.", o: ["nogle", "nogen"], a: 0 },
      { k: "ordklasse", q: "Hvilken ordklasse er 'hurtigt' i sætningen »Hun løb hurtigt«?", o: ["Biord", "Tillægsord", "Udsagnsord"], a: 0 },
      { k: "ordklasse", q: "Hvilken ordklasse er ordet 'og'?", o: ["Bindeord", "Forholdsord", "Biord"], a: 0 },
      { k: "ordklasse", q: "Hvilken ordklasse er ordet 'han'?", o: ["Stedord", "Navneord", "Biord"], a: 0 },
      { k: "komma", q: "Hvilken sætning har rigtigt komma?", o: ["Hun ville gerne med, men hun var syg.", "Hun ville gerne med men, hun var syg.", "Hun ville, gerne med men hun var syg."], a: 0 },
      { k: "komma", q: "Hvilken sætning har rigtigt komma?", o: ["Ja, det vil jeg gerne.", "Ja det, vil jeg gerne.", "Ja det vil, jeg gerne."], a: 0 },
      { k: "komma", q: "Hvilken sætning har rigtigt komma?", o: ["Da vi kom hjem, var maden klar.", "Da vi kom hjem var, maden klar.", "Da, vi kom hjem var maden klar."], a: 0 },
      { k: "stort", q: "Hvilken sætning er skrevet rigtigt?", o: ["Vi holder juleferie i december.", "Vi holder Juleferie i December.", "Vi holder juleferie i December."], a: 0 },
      { k: "stort", q: "Hvilken sætning er skrevet rigtigt?", o: ["Hun er dansker, men hun taler flydende tysk.", "Hun er Dansker, men hun taler flydende Tysk.", "Hun er dansker, men hun taler flydende Tysk."], a: 0 },
      { k: "genitiv", q: "Hvad er skrevet rigtigt?", o: ["Peters cykel", "Peter's cykel", "Peters' cykel"], a: 0 },
      { k: "genitiv", q: "Hvad er skrevet rigtigt?", o: ["Klaus' bil", "Klauss bil", "Klaus's bil"], a: 0 },
      { k: "sammensat", q: "Hvordan staves ordet rigtigt?", o: ["fodboldkamp", "fodbold kamp", "fod-boldkamp"], a: 0 },
      { k: "sammensat", q: "Hvordan staves ordet rigtigt?", o: ["computerspil", "computer spil", "computer-spil"], a: 0 }
    ]
  };
  const GRAM_NAMES = { nutid: "Nutid", datid: "Datid", foernutid: "Førnutid", flertal: "Flertal", grad: "Gradbøjning", ligge: "Ligge / lægge", navnemaade: "Navnemåde eller nutid", nogle: "Nogen / nogle", ordklasse: "Ordklasser", stort: "Stort eller lille bogstav", tegn: "Tegnsætning", komma: "Komma", sammensat: "Sammensatte ord", genitiv: "Ejefald (-s)" };
  const GRAM_TIP = {
    nutid: "Nutid ender næsten altid på -r: jeg løber, hun spiser, vi leger, de er.<br>Undtagelser: kan, skal, vil, må (jeg kan, du skal, han vil, vi må).",
    datid: "Datid er det, der er sket: i dag spiller jeg → i går spillede jeg. Nogle verber er uregelmæssige: gå → gik, spørge → spurgte, vide → vidste.",
    foernutid: "Efter 'har' bruger man førnutid: jeg har spist, hun har læst, vi har arbejdet.",
    flertal: "Flertal: en bil → to biler → bilerne. Nogle ord skifter vokal: bog → bøger, bror → brødre, datter → døtre.",
    grad: "høj → højere → højest. Uregelmæssige: god → bedre → bedst, stor → større → størst.",
    ligge: "ligge = være i ro (ligger, lå). lægge = gøre noget med noget (lægger, lagde). Tip: kan du sætte 'noget' bagefter, er det lægge: jeg lægger noget.",
    navnemaade: "Efter 'at', 'kan', 'skal', 'vil' og 'må' bruges navnemåden UDEN -r: at læse, jeg kan læse. Ellers nutid MED -r: jeg læser.",
    nogle: "nogen = nogen som helst / en person, ofte i spørgsmål og nægtelser: Er der nogen? nogle = flere end én: Jeg har nogle venner.",
    ordklasse: "Navneord = ting/personer (en hund). Udsagnsord = noget man gør (at løbe). Tillægsord = beskriver (grøn, stor). Biord = beskriver hvordan/hvor/hvornår (hurtigt, hjemme). Stedord = han, hun, den. Bindeord = og, men, fordi.",
    stort: "Stort begyndelsesbogstav: navne (Ida, Aarhus, Danmark) og efter punktum. Lille: ugedage, måneder, sprog og nationaliteter (mandag, december, dansk, dansker).",
    tegn: "Spørgsmål → ?   Udråb og ordrer → !   Almindelig sætning → .",
    komma: "Komma ved opremsning (æbler, pærer og bananer), mellem to sætninger med 'men' (…, men …), efter en ledsætning først i sætningen (Når det regner, bliver vi inde) og efter 'ja/nej' (Ja, tak).",
    sammensat: "Sammensatte ord skrives i ét ord: fodboldkamp, skoletaske, computerspil. Hjælp: siger man ordet med ét tryk, er det ét ord.",
    genitiv: "Ejefald får bare -s uden apostrof: Peters cykel. Ender navnet på s, x eller z, sætter man kun apostrof: Klaus' bil."
  };

  /* ---------- JOKES ---------- */
  const JOKES = [
    ["Hvorfor går fisk ikke i skole?","De er allerede i en stime."],["Hvad er gult og kan ikke svømme?","En gravko."],["Hvad er orange og kører op og ned?","En gulerod i en elevator."],["Hvad kalder man en bjørn uden tænder?","En gummibjørn."],["Hvad kalder man en hund med feber?","En hotdog."],["Hvad er en vampyrs yndlingsfrugt?","Blodappelsin."],["Hvad får man, hvis man krydser en snemand med en vampyr?","Frostbid."],["Hvad får man, hvis man krydser en ko med en trampolin?","En milkshake."],["Hvorfor er spøgelser så dårlige til at lyve?","Man kan se lige igennem dem."],["Hvorfor er matematikbogen altid ked af det?","Den har så mange problemer."],["Hvad sagde nullet til ottetallet?","Fedt bælte!"],["Hvad sagde havet til stranden?","Ingenting. Det vinkede bare."],["Hvad siger den ene væg til den anden?","Vi ses i hjørnet."],["Hvorfor gik computeren til lægen?","Den havde fået virus."],["Hvad kalder man en pingvin i ørkenen?","Fortabt."],["Læreren: \"Nævn to stedord.\" Eleven: \"Hvem, mig?\"","Læreren: \"Helt rigtigt!\""],["Læreren: \"Jeg har 5 æbler i den ene hånd og 6 i den anden. Hvad har jeg så?\"","Eleven: \"Kæmpe store hænder.\""],["Kunden: \"Tjener, der er en flue i min suppe!\"","Tjeneren: \"Bare rolig, den spiser ikke ret meget.\""],["Hvad sagde den ene snemand til den anden?","\"Kan du også lugte gulerødder?\""],["Hvorfor tog Rasmus en stige med i skole?","Han skulle op i overbygningen."],["Hvad sagde rensdyret, da det løb ind i juletræet?","\"Det var en stikkende bemærkning.\""],
    ["Why can't a bicycle stand up by itself?","It's two tired.",1],["What do you call a fake noodle?","An impasta.",1],["Why did the student eat his homework?","The teacher said it was a piece of cake.",1],["What do you call a snowman in July?","A puddle.",1],["Why are elevator jokes so good?","They work on many levels.",1],["Why don't eggs tell jokes?","They would crack each other up.",1],["How does a penguin build its house?","Igloos it together.",1]
  ];

  return { GRAM, GRAM_NAMES, GRAM_TIP, STAVE, LAES, EN_VOCAB, EN_GRAM, DE_VOCAB, DE_VERB, SAMF, JOKES };
})();
