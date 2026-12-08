// Pacotes de Fundador: APOIO ao desenvolvimento, pago fora do jogo (Pix/link do provedor escolhido pelo dono).
// Nada é concedido no save local: benefícios são entregues no lançamento oficial, pela lista de apoiadores
// que o dono mantém no provedor de pagamento. Sem cripto, sem RMT, sem saque, sem vantagem na beta.
// Para ativar, o dono preenche SUPPORT_LINKS com os links de pagamento (ex.: Mercado Pago/PagBank com Pix).
// Links de TESTE (Stripe área restrita). Trocar pelos links reais antes do lançamento da beta.
export const SUPPORT_LINKS = { semente: "https://buy.stripe.com/5kQ28qgHxaAN3HNdp68Zq00", raiz: "https://buy.stripe.com/28E7sK62TeR33HN84M8Zq01", guardiao: "https://buy.stripe.com/eVq28qgHxbER6TZ98Q8Zq02" }; // links reais (Stripe, 08/12/2026)

export const founderTiers = [
  {
    id: "semente",
    name: "Fundador Semente",
    price: "R$ 19,90",
    perks: ["Selo de Fundador no perfil", "Nome nos créditos do lançamento", "Cor exclusiva de canoa"],
  },
  {
    id: "raiz",
    name: "Fundador Raiz",
    price: "R$ 49,90",
    perks: ["Tudo do Semente", "Traje de pescador fundador", "Moldura dourada no Fishdex", "Acesso antecipado às novas regiões"],
  },
  {
    id: "guardiao",
    name: "Guardião da Floresta",
    price: "R$ 99,90",
    perks: ["Tudo do Raiz", "Barco cosmético exclusivo", "Sugerir o nome de um NPC ou ponto de pesca", "Canal de feedback direto com o dev"],
  },
];

export const supportTerms = [
  "É um apoio ao desenvolvimento, não uma compra de itens na beta.",
  "Os benefícios são cosméticos/reconhecimento e chegam no lançamento oficial.",
  "Não há venda de moeda, saque, troca por dinheiro ou criptomoeda.",
  "Use o mesmo e-mail do pagamento para vincular sua conta no lançamento.",
];

export const supportUrl = (id) => {
  const u = SUPPORT_LINKS[id] || "";
  return /^https:\/\//.test(u) ? u : "";
};
