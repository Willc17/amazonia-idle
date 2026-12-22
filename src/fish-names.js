// Nomes em inglês usados no jogo e na wiki: a lista gerada (GBIF) com correções à mão.
// Corrige nomes trocados e os que, em português, cobrem várias espécies (a lista gerada ficava com o da última).
import { fishEn as generated } from "./fish-en.js?v=2.0.0-13251ee6";
export const fishEn = { ...generated,
  "Acará-açu": "Oscar", "Piranha-vermelha": "Red-bellied Piranha", "Tambaqui": "Tambaqui", "Pirapitinga": "Red-bellied Pacu", "Tucunaré-açu": "Speckled Peacock Bass",
  "Aruanã": "Silver Arowana", "Aruanã-preta": "Black Arowana", "Traíra": "Wolf Fish", "Mapará": "Mapara Catfish", "Arraia-motoro": "Ocellate River Stingray", "Cuiú-cuiú": "Ripsaw Catfish",
  "Jaraqui": "Flagtail Prochilodus", "Jacundá": "Pike Cichlid", "Bicuda": "Pike Characin", "Pacu": "Pacu", "Aracu": "Headstander", "Sardinha": "Elongate Hatchetfish", "Branquinha": "Toothless Characin",
  "Acará": "Acara", "Pirambeba": "Pirambeba Piranha", "Lambari": "Tetra", "Bengalinha": "Pencilfish", "Peixe-lápis": "Striped Pencilfish", "Ituí": "Knifefish", "Arenque": "Herring", "Bagre": "Catfish",
  "Canivete": "Darter Characin", "Curimbatazinho": "Small Curimata", "Pacu peva": "Silver Dollar", "Abotoado": "Thorny Catfish", "Borboleta": "Butterfly Fish", "Bacalhau": "Cod", "Cavala": "Mackerel",
  "Corvina-branca": "Croaker", "Batata": "Parrotfish", "Caranha": "Snapper", "Acaraúna": "Surgeonfish", "Charéu": "Jack", "Enxada": "Marine Angelfish", "Cangulo": "Triggerfish", "Carapau": "Scad",
  "Baiacu": "Pufferfish", "Baiacu-caixão": "Boxfish", "Salema": "Salema", "Bindalo": "Wrasse", "Donzela": "Ling",
};
