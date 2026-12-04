export const areas = [
  ["Margem do Sol", 1, 0, "Águas tranquilas, o início da jornada."],
  ["Lago da Várzea", 3, 100, "Um espelho de água entre vitórias-régias."],
  ["Igarapé das Pedras", 5, 250, "Sombras frescas e correnteza cristalina."],
  ["Floresta Inundada", 8, 500, "A floresta também é rio."],
  ["Canal do Rio", 11, 900, "Corrente forte e grandes encontros."],
  ["Afluentes Distantes", 15, 1600, "Uma jornada longa, além do horizonte."],
];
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
];
export const fish = raw.map(([name, scientific, area, rarity, max], id) => ({
  id,
  name,
  scientific,
  area,
  rarity,
  max,
  source:
    id === 27
      ? "https://www.gov.br/ibama/pt-br/phocadownload/biodiversidade/biodiversidade-aquatica/gestao-pesqueira/publicacoes/2009-guia-de-recordes-peixes-de-agua-doce-2009-parte2.pdf"
      : "https://www.fishbase.se/summary/" +
        scientific.replace(" ", "-") +
        ".html",
  numericStatus: "Parâmetros de simulação, não limites biológicos ou legais",
}));
export const recipes = [
  { id: "rod", name: "Vara", icon: "🎣", base: 65, mat: "madeira" },
  { id: "reel", name: "Molinete", icon: "⚙", base: 75, mat: "metal" },
  { id: "line", name: "Linha", icon: "〰", base: 55, mat: "fibra" },
  { id: "hook", name: "Anzol", icon: "🪝", base: 50, mat: "metal" },
  { id: "bait", name: "Isca", icon: "🪱", base: 45, mat: "fibra" },
];
export const buildings = [
  ["market", "Mercado da Rosa", "Vender e trocar"],
  ["workshop", "Oficina do Bento", "Equipar e fabricar"],
  ["guild", "Associação", "Missões e torneios"],
  ["research", "Casa da Ciência", "Catálogo de espécies"],
  ["shipyard", "Estaleiro", "Construir seu barco"],
  ["home", "Minha casa", "Melhorias e descanso"],
];
