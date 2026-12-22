import { worldFish } from "./world-fish.js?v=2.0.0-03a89e73";
export const areas = [
  ["Margem do Sol", 1, 0, "Águas tranquilas, o início da jornada."],
  ["Lago da Várzea", 3, 100, "Um espelho de água entre vitórias-régias."],
  ["Igarapé das Pedras", 5, 250, "Sombras frescas e correnteza cristalina."],
  ["Floresta Inundada", 8, 500, "A floresta também é rio."],
  ["Canal do Rio", 11, 900, "Corrente forte e grandes encontros."],
  ["Afluentes Distantes", 15, 1600, "Uma jornada longa, além do horizonte."],
  ["Igapó do Rio Negro", 20, 2600, "Águas escuras e ácidas entre troncos submersos."],
  ["Encontro das Águas", 26, 4000, "Onde o rio negro e o barrento correm lado a lado."],
  ["Arquipélago das Ilhas", 33, 6000, "Centenas de ilhas, canais e lagos escondidos."],
  ["Corredeiras do Xingu", 40, 9000, "Pedras, quedas d'água e espécies que só existem ali."],
  // 1.0: 8 regiões do mundo × 5 pontos. Quinto campo = índice da região.
  ["Baía do Pantanal", 42, 9600, "Pântano aberto com aguapés flutuando.", 2],
  ["Corixo das Garças", 44, 10200, "Canal estreito com garças na margem.", 2],
  ["Salto do Rio Paraná", 46, 10900, "Rio de pedras com uma pequena cachoeira.", 2],
  ["Delta do Prata", 48, 11600, "Estuário largo e barrento entre juncos.", 2],
  ["Lagoa dos Dourados", 50, 12300, "Lagoa dourada e clara com bancos de areia.", 2],
  ["Lago dos Pinheiros", 50, 13100, "Lago calmo cercado de pinheiros.", 3],
  ["Rio das Trutas", 52, 14000, "Riacho rápido e cristalino sobre seixos.", 3],
  ["Pântano dos Ciprestes", 54, 14900, "Pântano de ciprestes com barba-de-velho.", 3],
  ["Corredeira do Norte", 56, 15900, "Corredeiras brancas entre rochas.", 3],
  ["Grandes Lagos", 58, 16900, "Margem enorme com dunas e bétulas.", 3],
  ["Manguezal Turquesa", 58, 18000, "Raízes de mangue em água turquesa.", 4],
  ["Cenote Azul", 60, 19200, "Poço de calcário com água azul profunda.", 4],
  ["Laguna Rosada", 62, 20400, "Lagoa rosada de sal, flamingos ao longe.", 4],
  ["Recife Raso", 64, 21700, "Recife raso de água transparente.", 4],
  ["Foz do Usumacinta", 66, 23100, "Foz de rio na selva com ruínas maias.", 4],
  ["Moinho do Vale", 66, 24700, "Rio com um velho moinho de pedra.", 5],
  ["Lago Alpino", 68, 26300, "Lago alpino entre rochas nevadas e abetos.", 5],
  ["Canal das Pontes", 70, 28000, "Canal tranquilo com ruínas de pontes de pedra.", 5],
  ["Fiorde Frio", 72, 29800, "Fiorde frio de margens musgosas.", 5],
  ["Delta do Danúbio", 74, 31700, "Delta de juncos com nenúfares e pelicanos.", 5],
  ["Margem do Nilo", 74, 33800, "Rio largo com papiros e palmeiras.", 6],
  ["Lago das Ciclídeas", 76, 36000, "Lago rochoso e claro de pedras coloridas.", 6],
  ["Delta do Okavango", 78, 38300, "Campos alagados com canais e nenúfares.", 6],
  ["Cataratas Rugientes", 80, 40800, "Rio enevoado perto de uma grande cachoeira.", 6],
  ["Lago Vitória", 82, 43400, "Lago imenso com canoas na areia.", 6],
  ["Ghats do Ganges", 82, 46300, "Escadarias de pedra no rio, com flores de calêndula.", 7],
  ["Lagoa dos Lótus", 84, 49300, "Lago coberto de lótus cor-de-rosa.", 7],
  ["Mangue de Sundarbans", 86, 52500, "Mangue denso de raízes lamacentas.", 7],
  ["Rio do Templo", 88, 55900, "Rio entre pedras de templos antigos.", 7],
  ["Arrozais Alagados", 90, 59500, "Arrozais alagados entre palmeiras.", 7],
  ["Riacho dos Bambus", 90, 63400, "Riacho em meio a um bambuzal denso.", 8],
  ["Lago das Carpas", 92, 67500, "Lago de jardim com lanternas de pedra.", 8],
  ["Garganta Nebulosa", 94, 71900, "Garganta cárstica enevoada.", 8],
  ["Rio Amarelo", 96, 76600, "Rio largo e barrento de margens de loess.", 8],
  ["Baía do Mekong", 98, 81600, "Delta com casas flutuantes de madeira.", 8],
  ["Billabong Dourado", 98, 86900, "Billabong tranquilo entre eucaliptos.", 9],
  ["Rio dos Crocodilos", 100, 92500, "Rio tropical com mangues e falésias vermelhas.", 9],
  ["Lago Kauri", 102, 98500, "Lago com kauris gigantes e samambaias.", 9],
  ["Recife de Coral", 104, 104900, "Lagoa de recife de coral turquesa.", 9],
  ["Gargantas de Arenito", 106, 111700, "Rio em garganta de arenito com poços fundos.", 9],
];
// Níveis bem espaçados (1.10): curva acelerada até 1.500 no último ponto. Início rápido, final de longo prazo.
const niceLv = (v) => (v < 50 ? Math.round(v) : v < 500 ? Math.round(v / 5) * 5 : Math.round(v / 50) * 50);
for (let i = 1, prev = 1; i < areas.length; i++) {
  const lv = Math.max(prev + (i < 10 ? 2 + i : 10), niceLv(1 + 1499 * Math.pow(i / (areas.length - 1), 2.2)));
  areas[i][1] = prev = Math.min(1500, lv);
}
// Regiões do mapa-múndi; áreas 0–4 e 5–9 são as duas regiões amazônicas originais.
export const regions = [
  { id: "amazon-1", name: "Amazônia · Rio Principal", base: "fishing-ground" },
  { id: "amazon-2", name: "Amazônia · Rios Distantes", base: "flood-ground" },
  { id: "r2", name: "Pantanal e Prata", base: "fishing-ground" },
  { id: "r3", name: "América do Norte", base: "stream-ground" },
  { id: "r4", name: "México e Caribe", base: "fishing-ground" },
  { id: "r5", name: "Europa", base: "stream-ground" },
  { id: "r6", name: "África", base: "channel-ground" },
  { id: "r7", name: "Sul da Ásia", base: "flood-ground" },
  { id: "r8", name: "Ásia Oriental", base: "stream-ground" },
  { id: "r9", name: "Oceania", base: "expedition-ground" },
];

// 1.4 PlanetFish IO: continente → país → ponto, com bioma. Índices alinhados a `areas`.
export const continents = [
  { id: "sa", name: "América do Sul", pin: [27, 60] },
  { id: "na", name: "América do Norte", pin: [15, 22] },
  { id: "ca", name: "América Central e Caribe", pin: [19, 36] },
  { id: "eu", name: "Europa", pin: [49, 26] },
  { id: "af", name: "África", pin: [53, 56] },
  { id: "as", name: "Ásia", pin: [76, 38] },
  { id: "oc", name: "Oceania", pin: [85, 69] },
];
const G = (c, country, flag, biome) => ({ continent: c, country, flag, biome });
export const geo = [
  G("sa", "Brasil", "🇧🇷", "Rio"), G("sa", "Brasil", "🇧🇷", "Lago de várzea"), G("sa", "Colômbia", "🇨🇴", "Igarapé"), G("sa", "Brasil", "🇧🇷", "Floresta alagada"), G("sa", "Brasil", "🇧🇷", "Canal fluvial"),
  G("sa", "Peru", "🇵🇪", "Cabeceira"), G("sa", "Brasil", "🇧🇷", "Igapó de água preta"), G("sa", "Brasil", "🇧🇷", "Encontro de rios"), G("sa", "Brasil", "🇧🇷", "Arquipélago fluvial"), G("sa", "Brasil", "🇧🇷", "Corredeira"),
  G("sa", "Brasil", "🇧🇷", "Pântano"), G("sa", "Brasil", "🇧🇷", "Corixo"), G("sa", "Argentina", "🇦🇷", "Cachoeira"), G("sa", "Uruguai", "🇺🇾", "Estuário"), G("sa", "Paraguai", "🇵🇾", "Lagoa"),
  G("na", "Canadá", "🇨🇦", "Lago de floresta"), G("na", "Estados Unidos", "🇺🇸", "Riacho de trutas"), G("na", "Estados Unidos", "🇺🇸", "Pântano de ciprestes"), G("na", "Canadá", "🇨🇦", "Corredeira"), G("na", "Estados Unidos", "🇺🇸", "Grande lago"),
  G("ca", "Cuba", "🇨🇺", "Mangue"), G("ca", "México", "🇲🇽", "Cenote"), G("ca", "México", "🇲🇽", "Laguna salina"), G("ca", "Belize", "🇧🇿", "Recife de coral"), G("ca", "México", "🇲🇽", "Foz de rio"),
  G("eu", "França", "🇫🇷", "Rio de planície"), G("eu", "Suíça", "🇨🇭", "Lago alpino"), G("eu", "Holanda", "🇳🇱", "Canal"), G("eu", "Noruega", "🇳🇴", "Fiorde"), G("eu", "Romênia", "🇷🇴", "Delta"),
  G("af", "Egito", "🇪🇬", "Grande rio"), G("af", "Malawi", "🇲🇼", "Lago de rift"), G("af", "Botsuana", "🇧🇼", "Delta interior"), G("af", "Zâmbia", "🇿🇲", "Cachoeira"), G("af", "Uganda", "🇺🇬", "Grande lago"),
  G("as", "Índia", "🇮🇳", "Rio sagrado"), G("as", "Sri Lanka", "🇱🇰", "Lagoa de lótus"), G("as", "Bangladesh", "🇧🇩", "Mangue"), G("as", "Tailândia", "🇹🇭", "Rio de templos"), G("as", "Tailândia", "🇹🇭", "Arrozal alagado"),
  G("as", "China", "🇨🇳", "Riacho de bambu"), G("as", "Japão", "🇯🇵", "Lago de jardim"), G("as", "China", "🇨🇳", "Garganta cárstica"), G("as", "China", "🇨🇳", "Grande rio"), G("as", "Vietnã", "🇻🇳", "Delta"),
  G("oc", "Austrália", "🇦🇺", "Billabong"), G("oc", "Austrália", "🇦🇺", "Rio tropical"), G("oc", "Nova Zelândia", "🇳🇿", "Lago de floresta"), G("oc", "Austrália", "🇦🇺", "Recife de coral"), G("oc", "Austrália", "🇦🇺", "Garganta"),
];
export const continentOf = (area) => continents.findIndex((c) => c.id === geo[area]?.continent);
export const regionOf = (area) => areas[area]?.[4] ?? (area < 5 ? 0 : 1);
export const AREA_MAX = areas.length - 1;
const raw = [
  ["Jaraqui", "Semaprochilodus insignis", 0, 1, 2],
  ["Curimatã", "Prochilodus nigricans", 0, 1, 3],
  ["Matrinxã", "Brycon amazonicus", 0, 2, 4],
  ["Acará-açu", "Astronotus ocellatus", 0, 1, 2],
  ["Piranha-vermelha", "Pygocentrus nattereri", 0, 2, 2],
  ["Tambaqui", "Colossoma macropomum", 1, 4, 20],
  ["Pirapitinga", "Piaractus brachypomus", 1, 3, 15],
  ["Tucunaré-açu", "Cichla temensis", 1, 4, 10],
  ["Aruanã", "Osteoglossum bicirrhosum", 1, 3, 6],
  ["Traíra", "Hoplias malabaricus", 1, 2, 4],
  ["Jacundá", "Crenicichla lenticulata", 2, 2, 1],
  ["Bicuda", "Boulengerella cuvieri", 2, 3, 6],
  ["Cachorro", "Hydrolycus scomberoides", 2, 4, 12],
  ["Pacu", "Mylossoma duriventre", 2, 2, 2],
  ["Aracu", "Leporinus friderici", 2, 2, 2],
  ["Pirarucu", "Arapaima gigas", 3, 5, 80],
  ["Tamoatá", "Callichthys callichthys", 3, 2, 1],
  ["Acará-disco", "Symphysodon aequifasciatus", 3, 3, 0.4],
  ["Apapá", "Pellona castelnaeana", 3, 3, 5],
  ["Jeju", "Hoplerythrinus unitaeniatus", 3, 2, 1],
  ["Pirarara", "Phractocephalus hemioliopterus", 4, 5, 50],
  ["Surubim", "Pseudoplatystoma punctifer", 4, 4, 25],
  ["Dourada", "Brachyplatystoma rousseauxii", 4, 5, 40],
  ["Barbado", "Pinirampus pirinampu", 4, 4, 12],
  ["Mapará", "Hypophthalmus marginatus", 4, 3, 3],
  ["Piraíba", "Brachyplatystoma filamentosum", 5, 5, 100],
  ["Jaú", "Zungaro zungaro", 5, 5, 60],
  ["Caparari", "Pseudoplatystoma tigrinum", 5, 4, 25],
  ["Jatuarana", "Brycon melanopterus", 5, 3, 4],
  ["Pacu-branco", "Mylossoma albiscopum", 5, 2, 2],
  ["Aruanã-preta", "Osteoglossum ferreirai", 6, 3, 5],
  ["Acará-bandeira", "Pterophyllum scalare", 6, 2, 0.1],
  ["Tucunaré-borboleta", "Cichla orinocensis", 6, 3, 4],
  ["Peixe-folha", "Monocirrhus polyacanthus", 6, 3, 0.1],
  ["Arraia-motoro", "Potamotrygon motoro", 6, 4, 15],
  ["Pescada-branca", "Plagioscion squamosissimus", 7, 3, 5],
  ["Piramutaba", "Brachyplatystoma vaillantii", 7, 3, 10],
  ["Sardinha", "Triportheus angulatus", 7, 1, 0.3],
  ["Branquinha", "Potamorhina latior", 7, 1, 0.5],
  ["Babão", "Brachyplatystoma platynemum", 7, 4, 15],
  ["Tucunaré-pinima", "Cichla pinima", 8, 4, 8],
  ["Poraquê", "Electrophorus electricus", 8, 4, 20],
  ["Jandiá", "Leiarius marmoratus", 8, 3, 10],
  ["Cuiú-cuiú", "Oxydoras niger", 8, 3, 12],
  ["Mandi", "Pimelodus blochii", 8, 1, 0.5],
  ["Acari-zebra", "Hypancistrus zebra", 9, 4, 0.1],
  ["Pacu-capivara", "Ossubtus xinguense", 9, 4, 1],
  ["Trairão", "Hoplias aimara", 9, 5, 40],
  ["Cachorra-facão", "Rhaphiodon vulpinus", 9, 2, 2],
  ["Tucunaré-do-xingu", "Cichla melaniae", 9, 4, 6],
];
const worldRows = worldFish.map(([name, scientific, area, rarity, max, gbif, family, lang]) => [name, scientific, area, rarity, max, gbif, family, lang]);
export const fish = [...raw, ...worldRows].map(([name, scientific, area, rarity, max, gbif, family, lang], id) => ({
  id,
  name,
  scientific,
  area,
  rarity,
  max,
  family: family || "",
  nameLang: lang || "pt",
  gbif: gbif || null,
  source: gbif
    ? "https://www.gbif.org/species/" + gbif
    : id === 27
      ? "https://www.gov.br/ibama/pt-br/phocadownload/biodiversidade/biodiversidade-aquatica/gestao-pesqueira/publicacoes/2009-guia-de-recordes-peixes-de-agua-doce-2009-parte2.pdf"
      : "https://www.fishbase.se/summary/" +
        scientific.replace(" ", "-") +
        ".html",
  numericStatus: "Parâmetros de simulação, não limites biológicos ou legais",
}));
export const FISH_MAX = fish.length - 1;
const areaPools = Array.from({length: areas.length}, () => []);
for (const item of fish) areaPools[item.area].push(item);
for (const pool of areaPools) Object.freeze(pool);
const EMPTY_POOL = Object.freeze([]);
export const fishAt = area => areaPools[area] || EMPTY_POOL;
export const recipes = [
  { id: "rod", name: "Vara", icon: "🎣", base: 65, mat: "madeira" },
  { id: "reel", name: "Molinete", icon: "⚙", base: 75, mat: "metal" },
  { id: "line", name: "Linha", icon: "〰", base: 55, mat: "fibra" },
  { id: "hook", name: "Anzol", icon: "🪝", base: 50, mat: "metal" },
  { id: "bait", name: "Isca", icon: "🪱", base: 45, mat: "fibra" },
];
// Equipamento 1–1000. O efeito na chance é o ORIGINAL e para no Nv 10 (decisão do dono): acima disso é só progressão/marcos.
export const GEAR_MAX = 1000, ESSENCE_EVERY = 10, ESSENCE_DROP = 0.001;
// Desde 09/12/2026 (dono): o mesmo teto de antes (+27,5% por item) agora se espalha pelos 1000 níveis: +0,0275% por nível.
// gearEff: só para a CHANCE de captura. gearGate: força usada em requisitos (técnicas, mapas, chefões), igual ao original.
export const gearGate = (n) => Math.min(10, n);
export const gearEff = (n) => Math.min(10, (10 * Math.max(0, Math.min(GEAR_MAX, n))) / GEAR_MAX);
// Custo para subir do nível n para n+1. Até 10: igual ao original.
export const gearCost = (r, n) => n < 10 ? { coins: r.base * n, mat: n * 2, essence: null, essQty: 0 } : {
  coins: Math.round(r.base * n * Math.pow(n / 10, 1.5)), mat: Math.round(n * 2 * Math.pow(n / 10, 0.5)),
  // Cada marco de 10 (10→11, 20→21, ...) pede 1 Essência de um mapa: o mapa do marco, em ordem; depois do 500 recomeça.
  essence: n % ESSENCE_EVERY === 0 ? (n / ESSENCE_EVERY - 1) % areas.length : null,
  // Quantas essências o marco pede: 1 até o 100, +1 a cada 100 níveis (máx. 10).
  essQty: n % ESSENCE_EVERY === 0 ? Math.min(10, 1 + Math.floor(n / 100)) : 0,
};
// Bônus de captura de UM item no nível n, em % de aumento na chance (fórmula do motor: 0,055 por ponto de força ÷ 5 itens × 2,5).
export const gearCatchPct = (n) => (gearEff(n) / 5) * 0.055 * 2.5 * 100;
export const buildings = [
  ["market", "Mercado da Rosa", "Vender e trocar"],
  ["workshop", "Oficina do Bento", "Equipar e fabricar"],
  ["guild", "Guilda", "Missões e torneios"],
  ["research", "Casa da Ciência", "Catálogo de espécies"],
  ["shipyard", "Estaleiro", "Construir seu barco"],
  ["home", "Minha casa", "Melhorias e descanso"],
];
