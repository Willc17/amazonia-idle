import { extraTranslations } from "./i18n-extra.js?v=2.0.0-f6fa7732";
import { exact, patterns } from "./i18n-exact.js?v=2.0.0-f6fa7732";
// Inglês: tradução da interface por dicionário aplicado ao DOM renderizado (textos, títulos e rótulos).
// Cobertura: interface principal, menus, painéis, avisos e nomes de peixes em inglês quando a base tem.
const KEY = "amazonia-idle-lang";
export let lang = (() => {
  try {
    return localStorage.getItem(KEY) || (navigator.language?.startsWith("pt") ? "pt" : "en");
  } catch {
    return "pt";
  }
})();
export function setLang(l) {
  lang = l === "en" ? "en" : "pt";
  try {
    localStorage.setItem(KEY, lang);
  } catch {}
  if (typeof document !== "undefined" && document.documentElement) document.documentElement.lang = lang === "en" ? "en" : "pt-BR";
}
const D = {
  "PESCA IDLE PELO MUNDO": "IDLE FISHING AROUND THE WORLD", "Jornada local": "Local journey", "Vila": "Village", "Pescar": "Fishing", "Mapa": "Map",
  "Mochila": "Bag", "Catálogo": "Catalog", "Atividades": "Activities", "Vender": "Sell", "Missões": "Quests",
  "SEU DIÁRIO DE VIAGEM": "YOUR TRAVEL LOG", "Pescador · nível": "Fisher · level", "próximo": "next", "Ouro": "Gold", "ouro": "gold",
  "Espécies": "Species", "Capturas": "Catches", "EM CAMPO": "IN THE FIELD", "nível": "level", "captura": "catch", "Vara": "Rod",
  "sem vara lendária": "no legendary rod", "Trocar de mapa": "Change map", "EQUIPAMENTO ATIVO": "ACTIVE GEAR", "Molinete": "Reel",
  "Linha": "Line", "Anzol": "Hook", "Isca": "Bait", "de iniciação": "(starter)", "de expedição": "(expedition)", "Nível": "Level",
  "madeira": "wood", "metal": "metal", "fibra": "fiber", "Conjunto equilibrado": "Gear balance", "Abrir oficina": "Open workshop",
  "AUTOMAÇÕES": "AUTOMATION", "● ATIVO": "● ACTIVE", "○ PARADO": "○ STOPPED", "Ⅱ Pausar pesca": "Ⅱ Pause fishing",
  "▶ Pescar automático": "▶ Auto fish", "Pesca livre": "Free fishing", "Destino das capturas": "Catch destination",
  "Guardar": "Keep", "Soltar": "Release", "Auto": "Auto", "Técnica": "Technique", "Espécie preferida": "Preferred species",
  "Qualquer": "Any", "Proteger espécie nova": "Protect new species", "Proteger recordes": "Protect records",
  "Proteger raros e nota S": "Protect rare & S grade", "Repor isca sozinho": "Auto-restock bait", "Coletar prêmios sozinho": "Auto-claim rewards",
  "Parar com mochila cheia": "Stop when bag is full", "Limites, orçamento e relatório →": "Limits, budget & report →",
  "CAPTURAS": "CATCHES", "nesta sessão": "this session", "mochila": "bag", "Ausência: até": "Offline: up to", "calculadas ao voltar.": "calculated on return.",
  "As próximas capturas aparecem aqui.": "Next catches show up here.", "Nenhuma captura ainda. Entre num mapa: a pesca começa sozinha.": "No catches yet. Enter a map: fishing starts by itself.",
  "Próximo evento:": "Next event:", "EVENTO": "EVENT", "Piracema": "Spawning run", "+50% XP de captura": "+50% catch XP",
  "Cheia dos Gigantes": "Giant Flood", "Exemplares 15% maiores": "15% bigger fish", "Lua de Fragmentos": "Fragment Moon", "Fragmentos ×2": "Fragments ×2",
  "Cardume em festa": "Schooling frenzy", "+6 pontos de chance de captura": "+6 catch chance points",
  "CAPTURA REGISTRADA": "CATCH LOGGED", "nota": "grade", "vendido": "sold", "solto": "released", "guardado": "kept", "escapou e sumiu na água": "got away",
  "SUBIU DE NÍVEL": "LEVEL UP", "Novos locais e técnicas podem ter sido liberados": "New spots and techniques may be unlocked",
  "MAPA-MÚNDI": "WORLD MAP", "Para onde vamos pescar?": "Where are we fishing?", "pontos abertos": "spots open", "espécies no mundo": "species worldwide",
  "NÍVEL RECOMENDADO": "RECOMMENDED LEVEL", "PEIXES DESTE PONTO": "FISH AT THIS SPOT", "Pescando aqui": "Fishing here", "Ir pescar aqui ▶": "Fish here ▶",
  "Desbloquear": "Unlock", "Requer nível": "Requires level", "Requer canoa (Estaleiro).": "Requires canoe (Shipyard).", "bloqueado": "locked",
  "● pescando aqui": "● fishing here", "pronto para abrir": "ready to unlock", "aberto": "open", "peixes": "fish", "até": "up to",
  "MAPA DA BACIA": "MAP", "MOCHILA": "BAG", "PEIXES": "FISH", "INVENTÁRIO": "INVENTORY", "CATÁLOGO": "CATALOG", "CASA DA CIÊNCIA": "SCIENCE HOUSE", "ATIVIDADES": "ACTIVITIES",
  "AUTOMAÇÃO AVANÇADA": "ADVANCED AUTOMATION", "RELATÓRIO": "REPORT", "MERCADO DA ROSA": "ROSA'S MARKET", "OFICINA DO BENTO": "BENTO'S WORKSHOP",
  "ASSOCIAÇÃO": "GUILD", "MINHA CASA": "MY HOUSE", "ESTALEIRO": "SHIPYARD",
  "BALCÃO DE VENDA": "SELL COUNTER", "Converter peixes em ouro": "Turn fish into gold", "à venda": "for sale",
  "Peixes protegidos (novos, recordes, raros, encomendas) não entram nas vendas em lote. Nota maior = mais ouro.": "Protected fish (new, records, rare, orders) are skipped by bulk sales. Higher grade = more gold.",
  "Vender notas D": "Sell D grades", "Vender até C": "Sell up to C", "Vender até B": "Sell up to B", "Vender tudo": "Sell all",
  "melhor": "best", "Mochila vazia. Pesque para ter o que vender.": "Bag is empty. Go fishing first.",
  "Loja da Rosa": "Rosa's shop", "Ceva ×10": "Chum ×10", "+8 pontos de chance.": "+8 chance points.", "Estoque": "Stock", "Comprar": "Buy",
  "Desativar": "Turn off", "Usar ceva": "Use chum", "Ração ×10": "Feed ×10", "+10 pontos e peixes maiores.": "+10 points and bigger fish.", "Você tem": "You have",
  "Equipamento": "Gear", "Cada nível melhora a força do conjunto: mais capturas e peixes maiores.": "Each level strengthens your gear: more catches, bigger fish.",
  "Melhorar": "Upgrade", "Máximo": "Max", "Bancada": "Workbench", "Fabricar": "Craft", "Melhorias permanentes": "Permanent upgrades",
  "Kit de expedição": "Expedition kit", "Necessário para expedições.": "Needed for expeditions.", "Peças de precisão": "Precision parts",
  "Para melhorias e barcos.": "For upgrades and boats.", "Preparar frutos": "Prepare fruit", "10 iscas · atrai frugívoros.": "10 baits · attracts fruit eaters.",
  "Preparar isca viva": "Prepare live bait", "10 iscas · atrai predadores.": "10 baits · attracts predators.",
  "Casa e cais": "House & dock", "Casa": "House", "Cais": "Dock", "+1h de ausência por nível.": "+1h offline per level.", "Ampliar": "Upgrade",
  "Estaleiro": "Shipyard", "Canoa ribeirinha": "River canoe", "Construir": "Build",
  "Atlas das águas": "Water atlas", "Ainda não registrada": "Not logged yet", "recorde": "record",
  "Encomendas da comunidade": "Community orders", "Expedições de campo": "Field expeditions", "Marcos da jornada": "Journey milestones",
  "Aceitar": "Accept", "Entregar": "Deliver", "Iniciar expedição": "Start expedition", "Receber": "Claim", "Recebido": "Claimed",
  "COPA SEMANAL · INDIVIDUAL LOCAL": "WEEKLY CUP · SOLO", "Preparar copa": "Prepare cup", "Pontos": "Points", "Tentativas restantes": "Attempts left",
  "Caixa de varas lendárias": "Legendary rod box", "fragmentos": "fragments", "Abrir caixa": "Open box", "Equipar": "Equip", "Equipada": "Equipped",
  "Santuário das Águas": "Water Sanctuary", "Comprar ingresso": "Buy ticket", "Preparar santuário": "Prepare sanctuary",
  "Salvar e opções": "Save & options", "Sobre e privacidade": "About & privacy", "Sugestões": "Feedback", "Ambiente": "Display", "Ampliar mundo": "Wider view",
  "Clique para caminhar · WASD / setas · E para visitar": "Click to walk · WASD / arrows · E to enter", "VILA RIBEIRINHA": "RIVERSIDE VILLAGE",
  "BACIA AMAZÔNICA": "AMAZON BASIN", "Aguardando o movimento": "Waiting for a bite", "Lançando a linha": "Casting", "Peixe na isca": "Fish on the bait",
  "Disputando a captura": "Fighting the fish", "Recolhendo": "Reeling in", "Fechar": "Close", "Versão nova disponível. Seu progresso está salvo.": "New version available. Your progress is saved.",
  "Recarregar agora": "Reload now", "Mercado da Rosa": "Rosa's Market", "Oficina do Bento": "Bento's Workshop", "Casa da Ciência": "Science House",
  "Minha casa": "My house", "Porto das Águas": "Water Port", "PRÓXIMO PASSO": "NEXT STEP", "Continuar": "Continue",
};
Object.assign(D, {"Maré de XP":"XP Tide"});
Object.assign(D, {"LENDÁRIOS": "LEGENDARIES", "Chefões de cada região": "Regional bosses", "Enfrentar": "Fight", "Lutando…": "Fighting…", "lendário": "legendary", "Mascote": "Pet", "Adotar": "Adopt", "Alimentar (subir nível)": "Feed (level up)", "Nível máximo": "Max level", "Boto-cor-de-rosa": "Pink river dolphin", "Ariranha": "Giant otter", "Tucano": "Toucan", "+4% XP por nível": "+4% XP per level", "+0,8 ponto de captura por nível": "+0.8 catch point per level", "+4% ouro por nível": "+4% gold per level", "Mascote adotado!": "Pet adopted!", "Seu mascote subiu de nível!": "Your pet leveled up!", "dourados": "golden", "Piracema": "Spawning run", "Peixes 20% maiores": "Fish 20% bigger", "Carnaval das Águas": "Water Carnival", "Festival de Parintins": "Parintins Festival", "Festa Junina do Porto": "June Festival", "Lendário (chefão)": "Legendary (boss)", "países": "countries", "pontos": "spots", "ponto": "spot", "América do Sul": "South America", "América Central e Caribe": "Central America & Caribbean", "Ásia": "Asia"});
Object.assign(D, {"MISSÕES DO DIA": "DAILY QUESTS", "renova em": "resets in", "Coletar": "Claim", "Conquistas": "Achievements", "CONQUISTAS": "ACHIEVEMENTS", "medalhas": "medals", "Cada medalha dá pérolas: bronze +3, prata +8, ouro +20.": "Each medal gives pearls: bronze +3, silver +8, gold +20.", "Completa": "Complete", "Pescador": "Fisher", "Colecionador": "Collector", "Peixe perfeito": "Perfect fish", "Comerciante": "Merchant", "Guardião do rio": "River guardian", "Cientista": "Scientist", "Explorador": "Explorer", "Volta ao mundo": "Around the world", "Veterano": "Veteran", "Curador": "Curator", "Decorador": "Decorator", "Capitão": "Captain", "Entregador": "Courier", "Desbravador": "Pathfinder", "Missão ainda não concluída.": "Quest not finished yet.", "Pesque": "Catch", "peixes": "fish", "Venda": "Sell", "Pegue": "Catch", "peixes nota A ou S": "A or S grade fish", "Solte ou estude": "Release or study", "Ganhe": "Earn", "de ouro vendendo": "gold by selling", "Registre": "Log", "espécie nova": "new species", "espécies novas": "new species", "Conquista": "Achievement", "CONQUISTA": "ACHIEVEMENT", "Bronze": "Bronze", "Prata": "Silver", "Ouro": "Gold"});
Object.assign(D, {"Peixe fresco vira ouro aqui no balcão!": "Fresh fish turns into gold at this counter!", "Traga madeira e metal que eu deixo tua vara afiada.": "Bring wood and metal and I'll sharpen your rod.", "As encomendas da comunidade estão no quadro.": "Community orders are on the board.", "Cada espécie estudada revela um pouco mais do rio.": "Every species studied reveals more of the river.", "Um bom casco leva a gente mais longe.": "A good hull takes us further.", "Balcão de venda": "Sell counter", "Iscas e materiais": "Bait & materials", "Pérolas": "Pearls", "Bancada · equipamento": "Workbench · gear", "Fabricação": "Crafting", "Melhorias": "Upgrades", "Quadro de missões": "Quest board", "Desafios do dia": "Daily challenges", "Aquários · catálogo": "Tanks · catalog", "Mesa de estudo": "Study desk", "Estudar espécimes": "Study specimens", "Canoa em construção": "Canoe in progress", "Ferramentas": "Tools"});
Object.assign(D, {"Decoração": "Decoration", "Rede colorida": "Colorful hammock", "Tapete trançado": "Woven rug", "Poltrona": "Armchair", "Aquário": "Aquarium", "Estante de livros": "Bookshelf", "Monstera": "Monstera", "Mapa emoldurado": "Framed map", "Suporte de varas": "Rod rack", "Baú de redes": "Net chest", "Vaso de flores": "Flower vase", "Colocar": "Place", "troféus": "trophies", "móveis": "furniture", "Pendure peixes pela Mochila (ícone de troféu). Clique numa placa para retirar. ★ = seu recorde da espécie.": "Hang fish from the Bag (trophy icon). Click a plaque to remove it. ★ = your species record.", "Móvel comprado e colocado na casa.": "Furniture bought and placed.", "Recursos insuficientes.": "Not enough resources."});
Object.assign(D, {"Loja de pérolas": "Pearl shop", "Pérolas vêm de subir de nível (+2), peixes nota S (+1), faixas da copa (+5/10/20) e marcos (+3).": "Pearls come from leveling up (+2), S-grade fish (+1), cup tiers (+5/10/20) and milestones (+3).", "Gema azul": "Blue gem", "EM BREVE · PIX": "COMING SOON · PIX", "Bônus de XP e atalhos. Chega com a versão online (contas e pagamento seguro). Nada é cobrado nesta versão.": "XP boosts and shortcuts. Arrives with the online version (accounts and secure payment). Nothing is charged in this version.", "gemas azuis": "blue gems", "Gema rosa": "Pink gem", "EM ESTUDO": "UNDER REVIEW", "Mercado de troca de peixes e itens entre jogadores. Depende de servidor, contas e análise jurídica antes de existir.": "Player-to-player fish and item market. Needs servers, accounts and legal review first.", "+50% XP por 1 hora": "+50% XP for 1 hour", "Pacote de XP instantâneo": "Instant XP pack", "Ingresso do Santuário": "Sanctuary ticket", "Espaço extra na mochila": "Extra bag space", "Pérolas (ganhas jogando)": "Pearls (earned in play)", "Gema azul (compre com Pix ou cartão)": "Blue gem (buy with Pix or card)", "Gema rosa (troca entre jogadores, em breve)": "Pink gem (player trading, coming soon)"});
Object.assign(D, {"Loja de gemas": "Gem shop", "você tem": "you have", "Gemas vêm de subir de nível (+2), peixes nota S (+1), faixas da copa (+5/10/20) e marcos (+3).": "Gems come from leveling up (+2), S-grade fish (+1), cup tiers (+5/10/20) and milestones (+3).", "Trocar": "Trade", "Gemas premium": "Premium gems", "EM BREVE": "COMING SOON", "Em breve": "Coming soon", "gemas premium": "premium gems", "Compra com dinheiro real chega com a versão online (contas e pagamento seguro). Nada é cobrado nesta versão.": "Real-money purchases arrive with the online version (accounts and secure payment). Nothing is charged in this version.", "3 fragmentos": "3 fragments", "Ração ×10": "Feed ×10", "2 peças": "2 parts", "Troca feita com gemas.": "Traded with gems.", "Gemas insuficientes.": "Not enough gems.", "Ouro": "Gold", "Gemas (ganhas jogando)": "Gems (earned in play)", "Gemas premium (loja em breve)": "Premium gems (shop coming soon)", "gema": "gem", "gemas": "gems", "💬 Sugestões": "💬 Feedback"});
Object.assign(D, {"Margem do Sol": "Sunny Bank", "Lago da Várzea": "Floodplain Lake", "Igarapé das Pedras": "Rocky Creek", "Floresta Inundada": "Flooded Forest", "Canal do Rio": "River Channel", "Afluentes Distantes": "Distant Tributaries", "Igapó do Rio Negro": "Rio Negro Igapó", "Encontro das Águas": "Meeting of Waters", "Arquipélago das Ilhas": "Island Archipelago", "Corredeiras do Xingu": "Xingu Rapids", "Amazônia · Rio Principal": "Amazon · Main River", "Amazônia · Rios Distantes": "Amazon · Distant Rivers", "Pantanal e Prata": "Pantanal & Plata", "América do Norte": "North America", "México e Caribe": "Mexico & Caribbean", "Europa": "Europe", "África": "Africa", "Sul da Ásia": "South Asia", "Ásia Oriental": "East Asia", "Oceania": "Oceania", "Baía do Pantanal": "Pantanal Bay", "Corixo das Garças": "Heron Channel", "Salto do Rio Paraná": "Paraná Falls", "Delta do Prata": "Plata Delta", "Lagoa dos Dourados": "Dorado Lagoon", "Lago dos Pinheiros": "Pine Lake", "Rio das Trutas": "Trout River", "Pântano dos Ciprestes": "Cypress Swamp", "Corredeira do Norte": "Northern Rapids", "Grandes Lagos": "Great Lakes", "Manguezal Turquesa": "Turquoise Mangrove", "Cenote Azul": "Blue Cenote", "Laguna Rosada": "Pink Lagoon", "Recife Raso": "Shallow Reef", "Foz do Usumacinta": "Usumacinta Mouth", "Moinho do Vale": "Valley Mill", "Lago Alpino": "Alpine Lake", "Canal das Pontes": "Bridge Canal", "Fiorde Frio": "Cold Fjord", "Delta do Danúbio": "Danube Delta", "Margem do Nilo": "Nile Bank", "Lago das Ciclídeas": "Cichlid Lake", "Delta do Okavango": "Okavango Delta", "Cataratas Rugientes": "Roaring Falls", "Lago Vitória": "Lake Victoria", "Ghats do Ganges": "Ganges Ghats", "Lagoa dos Lótus": "Lotus Pond", "Mangue de Sundarbans": "Sundarbans Mangrove", "Rio do Templo": "Temple River", "Arrozais Alagados": "Flooded Paddies", "Riacho dos Bambus": "Bamboo Creek", "Lago das Carpas": "Koi Lake", "Garganta Nebulosa": "Misty Gorge", "Rio Amarelo": "Yellow River", "Baía do Mekong": "Mekong Bay", "Billabong Dourado": "Golden Billabong", "Rio dos Crocodilos": "Crocodile River", "Lago Kauri": "Kauri Lake", "Recife de Coral": "Coral Reef", "Gargantas de Arenito": "Sandstone Gorges", "Boia ribeirinha": "River float", "Arremesso de superfície": "Surface cast", "Pesca de fundo": "Bottom fishing", "Amostragem científica": "Scientific sampling", "Isca natural": "Natural bait", "Ceva": "Chum", "Frutos": "Fruit", "Isca viva": "Live bait", "Ração de engorda": "Fattening feed", "Lançando a linha": "Casting the line", "Aguardando o movimento": "Waiting for a bite", "Peixe na isca": "Fish on the bait", "Disputando a captura": "Fighting the fish", "Recolhendo a linha": "Reeling in", "À ESPERA DO MOVIMENTO": "WAITING", "ARREMESSO": "CAST", "PEIXE NA LINHA": "FISH ON", "DISPUTA AUTOMÁTICA": "AUTO FIGHT", "CAPTURA CONCLUÍDA": "CAUGHT!", "O PEIXE ESCAPOU": "IT GOT AWAY", "O peixe escapou": "It got away", "A linha volta à água. A jornada continua.": "The line goes back in. The journey continues.", "Céu aberto": "Clear sky", "Brisa no rio": "River breeze", "Chuva passageira": "Passing rain", "Névoa da mata": "Forest mist", "PORTO DAS ÁGUAS · VILA VIVA": "WATER PORT · LIVING VILLAGE", "Visite os prédios ou siga pelo cais.": "Visit the buildings or head to the dock.", "O rio espera por você.": "The river awaits.", "Pesca livre": "Free fishing", "Encomendas": "Orders", "Pesquisa e soltura": "Research & release", "Expedição": "Expedition", "Desafios individuais": "Solo challenges", "Copa semanal": "Weekly cup"});
Object.assign(D, {
"Evento em andamento":"Active event", "Próximo evento":"Next event", "Termina em":"Ends in", "Começa em":"Starts in", "Evento sazonal":"Seasonal event", "Ver detalhes do evento":"View event details", "Serviços deste local":"Services at this location", "Interior":"Interior",
"Ver detalhes":"View details", "Buscar peixe":"Search fish", "Ordenar mochila":"Sort bag", "Filtrar região":"Filter region", "Nenhum peixe vendível":"No fish available to sell", "Desproteja este peixe para vender":"Unprotect this fish to sell", "Desproteja este peixe para soltar":"Unprotect this fish to release", "Este peixe está protegido. Desproteja para vender ou soltar.":"This fish is protected. Unprotect it to sell or release.", "protegido(s) não serão vendidos nem soltos":"protected fish will not be sold or released", "selecionados":"selected", "selecionado":"selected", "Selecionar todos do filtro":"Select all filtered fish", "valor vendível no filtro":"sale value in current filter", "Nenhum peixe com esses filtros.":"No fish match these filters.", "Clique num peixe para ver detalhes. Clique em vários para agir em lote.":"Select a fish to view details. Select several for bulk actions.", "Mais recentes":"Most recent", "Maior valor":"Highest value", "Mais pesados":"Heaviest", "Melhor nota":"Best grade", "Nome A–Z":"Name A–Z", "Todas as regiões":"All regions", "Protegidos":"Protected", "Livres":"Unprotected", "Desproteger":"Unprotect", "Proteger":"Protect", "Limpar":"Clear", "Todas":"All", "Todos":"All"
});
// Contas.
Object.assign(D, {"Entrar":"Log in", "Criar conta":"Create account", "E-mail ou usuário":"Email or username", "Senha":"Password", "Nome de usuário":"Username", "Data de nascimento":"Date of birth", "Confirmar senha":"Confirm password", "3 a 20: letras, números, _ .":"3–20: letters, numbers, _ .", "8+ com letras e números":"8+ with letters and numbers", "Li e aceito os":"I have read and accept the", "termos e a privacidade":"terms and privacy policy", "Contas a partir de":"Accounts from age", "anos; compras só para maiores de 18.":"; purchases only for 18+.", "Conectado como":"Logged in as", "anos":"years", "compras bloqueadas (menor de 18)":"purchases blocked (under 18)", "Complete seu perfil (uma vez só):":"Complete your profile (once):", "Nascimento":"Birth date", "Salvar perfil":"Save profile", "As senhas não conferem.":"Passwords don't match.", "E-mail inválido.":"Invalid email.", "Aceite os termos para criar a conta.":"Accept the terms to create an account.", "Informe a data de nascimento.":"Enter your date of birth.", "Conta na nuvem":"Cloud account", "Enviar para a nuvem":"Upload to cloud", "Baixar da nuvem":"Download from cloud", "Sair":"Log out"});
// Roteiro O01–O05 (prévia, destino, catálogo, novidades).
Object.assign(D, {
"Prévia:":"Preview:", "Prévia: sem parada prevista.":"Preview: no stop expected.", "por ciclo":"per cycle", "até":"up to", "tentativas/h":"attempts/h", "chance média":"average chance",
"Primeira parada provável:":"Likely first stop:", "Sem parada prevista: a rotina segue até você pausar ou o limite de ausência.":"No stop expected: the routine runs until you pause or the away limit.",
"Para quando a mochila lotar":"Stops when the bag is full", "vagas livres; vendas/solturas não ocupam":"free slots; sold/released fish take no space", "Mochila cheia: a rotina não começa até liberar espaço.":"Bag full: the routine won't start until you free space.",
"Mochila cheia: capturas não protegidas seguem o destino sem parar.":"Bag full: unprotected catches follow their destination without stopping.", "Para após":"Stops after", "tentativas restantes":"remaining attempts",
"rende":"lasts", "tentativas":"attempts", "em estoque":"in stock", "pacote(s) dentro do orçamento":"pack(s) within budget", "depois segue com isca natural grátis.":"then continues with free natural bait.", "pesca com isca natural grátis.":"fishes with free natural bait.",
"se tudo ocupar a vaga/tentativa":"if every attempt fills a slot", "no mínimo":"at least",
"Gasto máximo em iscas nesta sessão:":"Max bait spending this session:", "orçamento restante":"budget left", "O saldo não muda até a isca ser usada.":"Your balance doesn't change until bait is used.",
"De onde vêm os bônus":"Where bonuses come from", "Técnica":"Technique", "tempo":"time", "chance":"chance", "enquanto houver estoque":"while in stock", "sem bônus, sem custo":"no bonus, no cost", "Píer":"Pier", "Barco":"Boat", "ciclo mais curto":"shorter cycle", "por ciclo.":"per cycle.", "Loja":"Shop", "tamanho":"size", "ouro":"gold",
"Estimativa: sorte, espécie e proteções mudam o resultado. Não é promessa de capturas.":"Estimate: luck, species and protections change the result. Not a promise of catches.",
"Ausência limitada a":"Away time limited to", "Estoque, proteção e objetivos podem parar antes.":"Stock, protection and goals may stop earlier.",
"Sempre guardados:":"Always kept:", "espécies novas":"new species", "recordes":"records", "raros e nota S":"rare and S grade", "O resto é guardado.":"The rest is kept.", "O resto é vendido.":"The rest is sold.", "O resto é solto.":"The rest is released.", "O resto: comuns (◆◆) vendidos, demais soltos.":"The rest: common (◆◆) sold, others released.", "Modo pesquisa: o resto é solto.":"Research mode: the rest is released.", "Encomenda ativa: exemplares pedidos ficam guardados até completar.":"Active order: requested fish are kept until it's complete.",
"pesca manual guarda":"manual fishing keeps", "ausência sem plano vende":"away without plan sells", "reservado para a encomenda":"reserved for the order", "protegido: espécie nova":"protected: new species", "protegido: recorde":"protected: record", "protegido: raro ou nota S":"protected: rare or S grade", "modo pesquisa solta":"research mode releases", "Auto: comum vendido":"Auto: common sold", "Auto: incomum solto":"Auto: uncommon released", "mochila cheia: solto":"bag full: released",
"para encomenda":"for the order", "soltas por mochila cheia":"released because the bag was full", "(nenhuma protegida).":"(none protected).",
"Ausência além do limite:":"Away time beyond the limit:", "min não foram simulados (o limite de ausência cresce com melhorias).":"min were not simulated (the away limit grows with upgrades).",
"Abrir mochila":"Open bag", "Ajustar limites":"Adjust limits", "Ajustar orçamento":"Adjust budget", "Retomar":"Resume", "Ver encomenda":"View order", "Parou:":"Stopped:",
"Preparar →":"Prepare →", "Preparar plano para":"Prepare plan for", "espécie desconhecida de":"unknown species from", "está bloqueado: precisa de":"is locked: requires", "está bloqueado: desbloqueie no mapa.":"is locked: unlock it on the map.", "um barco":"a boat", "nível":"level",
"Pause a pesca automática para editar o plano.":"Pause auto fishing to edit the plan.", "Espécie sem ponto de pesca conhecido no jogo.":"Species has no known fishing spot in the game.",
"Rascunho do catálogo:":"Catalog draft:", "alvo":"target", "espécie ainda não registrada":"species not logged yet", "Nada foi aplicado: revise e salve o plano. A preferência aumenta a chance da espécie, não garante a captura.":"Nothing applied yet: review and save the plan. Preference raises the species' chance but doesn't guarantee a catch.", "← Voltar ao catálogo":"← Back to catalog", "Rascunho pronto. Revise e salve o plano.":"Draft ready. Review and save the plan.",
"capturas comuns":"common catches", "guardadas":"kept", "vendidas":"sold", "soltas":"released", "RECORDE":"RECORD", "DOURADO":"GOLDEN", "NOTA S":"S GRADE",
});
Object.assign(D, {"pescadores online":"anglers online", "pescador online":"angler online", "Entre para jogar online":"Log in to play online", "Jogar sem conta":"Play without an account", "Esqueci a senha":"Forgot password", "Excluir conta":"Delete account", "Criar nova senha":"Create new password"});
Object.assign(D, extraTranslations);
const KEYS = Object.keys(D).sort((a, b) => b.length - a.length);
const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const phrasePattern = new RegExp("(?<![\\p{L}\\p{N}_])(?:" + KEYS.map(escapeRegex).join("|") + ")(?![\\p{L}\\p{N}_])", "gu");
const cache = new Map();
let fishNamesEn = null;
// Frase inteira primeiro: igual, por padrão, ou por trechos separados por " · ".
function whole(t) {
  if (fishNamesEn?.has(t)) return fishNamesEn.get(t);
  if (Object.hasOwn(exact, t)) return exact[t];
  for (const [re, fn] of patterns) { const m = re.exec(t); if (m) return fn(m, tr); }
  return null;
}
function full(t) {
  const w = whole(t);
  if (w !== null) return w;
  if (D[t] !== undefined || !t.includes(" · ")) return null;
  const parts = t.split(" · ");
  return parts.some((p) => whole(p.trim()) !== null) ? parts.map((p) => whole(p.trim()) ?? tr(p)).join(" · ") : null;
}
function tr(text) {
  if (lang !== "en" || !text || !/[A-Za-zÀ-ú]/.test(text)) return text;
  if (cache.has(text)) return cache.get(text);
  const t = text.trim();
  const f = full(t);
  let out = f !== null ? text.replace(t, () => f) : D[t] !== undefined ? text.replace(t, D[t]) : text;
  if (out === text) out = text.replace(phrasePattern, match => D[match]);
  if (cache.size > 5000) cache.clear();
  cache.set(text, out);
  return out;
}
export function setFishNames(list) {
  fishNamesEn = list;
  cache.clear();
}
export function translateTree(root) {
  if (lang !== "en" || !root || typeof document === "undefined" || !document.createTreeWalker) return;
  const w = document.createTreeWalker(root, 4);
  let n;
  while ((n = w.nextNode())) {
    if (n.parentElement?.closest?.("[data-raw]")) continue; // texto escrito por jogador não é traduzido
    const v = n.nodeValue;
    const nv = fishNamesEn && fishNamesEn.has(v.trim()) ? v.replace(v.trim(), fishNamesEn.get(v.trim())) : tr(v);
    if (nv !== v) n.nodeValue = nv;
  }
  for (const el of [root, ...(root.querySelectorAll?.("[title],[aria-label],[placeholder]") || [])])
    for (const a of ["title", "aria-label", "placeholder"]) if (el.hasAttribute?.(a)) el.setAttribute(a, tr(el.getAttribute(a)));
}
export const t = tr;
