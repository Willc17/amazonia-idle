// Pontos de pesca com todas as espécies registradas na Fishpedia.
import { fish, areas } from "./data.js?v=2.0.0-03a89e73";
const NEED = areas.map((_, i) => fish.filter((f) => f.area === i).map((f) => f.id));
export const finishedSpots = (s) => NEED.flatMap((ids, i) => (ids.length && ids.every((id) => s.records[id]) ? [i] : []));
