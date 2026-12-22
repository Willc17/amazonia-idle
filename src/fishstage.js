// Palco ilustrado do peixe (por elemento), ícones dos atributos e a nota explicada em figuras. Só desenho.
import * as C from "./companions.js?v=2.0.0-f6fa7732";

export const STAT_IC = ["❤️", "🦷", "🛡️", "👁️", "🫧", "💨"];
export const stageArt = (id) => `background-image:url('assets/art/ficha/${C.ELEMENTS[C.fishElement(id)].id}.webp')`;
export const statName = (i) => `<span class="st-n"><i aria-hidden="true">${STAT_IC[i]}</i><b>${C.STATS[i]}</b></span>`;
// Gene 1–31 como cinco gotas: cheio = nasceu ótimo naquele atributo.
export const geneDots = (g) => `<span class="gene-dots" title="Gene ${g}/31">${[1, 2, 3, 4, 5].map((i) => `<i class="${g >= i * 6.2 - 3.1 ? "on" : ""}"></i>`).join("")}</span>`;
// O que o peixe trouxe do nascimento: três figuras que somam a nota.
export function bornCard(idt) {
  const sum = idt.genes.reduce((x, y) => x + y, 0);
  const it = [["🧬", "Genes", `${sum}<em>/186</em>`, sum / 186], ["💧", "Pureza", `<span>${C.PURITY[idt.purity].name}</span>`, (idt.purity + 1) / C.PURITY.length], ["✦", "Qualidade", `${(idt.quality * 100).toFixed(0)}%`, idt.quality]];
  return `<div class="born"><div class="born-art" title="A nota é definida no nascimento e compara só com a mesma espécie"><b>Nasceu assim</b></div>${it.map(([ic, n, v, p]) => `<div class="born-i"><i>${ic}</i><small>${n}</small><b>${v}</b><span class="q-bar"><i style="width:${Math.max(4, Math.min(100, p * 100))}%"></i></span></div>`).join("")}</div>`;
}
