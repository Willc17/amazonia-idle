// Formatador único: criar um por chamada (toLocaleString) era o item mais caro de cada tela.
const nf = new Intl.NumberFormat("pt-BR");
export const num = (n) => nf.format(n);
