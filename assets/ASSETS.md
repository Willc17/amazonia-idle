# Proveniência e uso dos assets

## Arte da edição 0.4

Os seis PNGs em `assets/art/` foram gerados com a ferramenta image_gen integrada da OpenAI para este projeto, a partir dos prompts completos em ART_PROMPTS.md. Não foram extraídos de jogos, capturas, bancos de sprites ou artistas terceiros. A única imagem de referência foi o atlas de personagens criado nesta própria rodada, usado para manter o pescador consistente nas poses de pesca.

ASSET_MANIFEST.json registra nomes, dimensões, tamanho, hash SHA-256, ID do arquivo original gerado, transparência e dependência de referência. Os PNGs originais foram copiados sem alteração. src/art-regions.js descreve recortes de leitura no atlas; o renderer não precisa de PNGs recortados separados. As imagens são reutilizáveis como terrain plates e sprite atlases.

## Licenças

Não há licença de asset de terceiros incorporada a essas imagens. Os arquivos são entregues para uso neste projeto, sujeitos aos termos aplicáveis da ferramenta de geração. Nenhuma licença pública adicional (por exemplo CC0/CC-BY) foi atribuída pelo usuário; não se deve inventar uma atribuição ou garantia de exclusividade. Não existe declaração de aprovação artística pelo usuário.

Os ícones de src/icons.js e a marca em index.html foram desenhados em código nesta rodada, sem pacote de ícones externo. As fontes são fontes de sistema, sem arquivos de fontes redistribuídos. @napi-rs/canvas e FFmpeg foram usados como ferramentas locais opcionais para evidências; seus binários/código não estão incluídos na entrega. Consulte as licenças dessas ferramentas antes de redistribuí-las separadamente.

## Limites e transparência

A arte é estilizada, com direção de pixel art pictórica; não é ilustração científica validada. Há seis famílias de peixes para as 30 espécies do jogo, quatro bases de personagem e oito poses de pescador. Os seis ambientes compartilham uma base de terreno de pesca, com variações de luz, corrente, vegetação, rochas e vitórias-régias. Não afirmar que cada espécie/ambiente tem um atlas individual exclusivo.

As imagens em evidence/ são rasterizações do próprio Canvas, não screenshots de navegador. before-0.3 preserva imagens produzidas pelo código anterior; o comparativo é montagem dessas evidências com os renders atuais, sem geração sobre capturas.

## 0.6

Novo PNG `lake-bank.png` (13º asset): ComfyUI local do usuário, SDXL base 1.0 img2img sobre a faixa superior de fishing-ground (arte própria), sem arte de terceiros; parâmetros em ART_PROMPTS.md. Licença do modelo SDXL base: CreativeML Open RAIL++-M (permite uso comercial com restrições de uso). Antes: O lago usa em tempo de execução a faixa superior de fishing-ground (asset próprio) sobre lake-ground para alinhar a perspectiva.

## Ampliação 0.5

Mais seis PNGs originais gerados com image_gen integrada: lake-ground, stream-ground, flood-ground, channel-ground, expedition-ground e boats-atlas. Os terrenos usam apenas fishing-ground do próprio projeto como referência de estilo; barcos usam ribeirinha-atlas próprio. Nenhuma captura de jogo/terceiro foi usada. Agora são12PNG; cinco novos terrenos junto da margem original compõem seis ambientes. PNGs copiados sem alteração, hashes/fontes no manifesto. A descrição anterior de terreno compartilhado aplica-se somente à0.4.

Atlas barcos contém canoa, voadeira e lancha; não possui personagens embarcados animados em cada tipo. Áudio de audio.js é síntese original por código (sem amostras externas). Dados GBIF são snapshot de nomes/identificadores, links de origem preservados, sem textos biológicos copiados; consulte termos do provedor antes de redistribuir conjuntos maiores. Não atribuir licença pública ou exclusividade inventada à arte gerada.

##1.7.0 — última rodada

Nenhum asset raster novo foi gerado ou substituído. As mudanças de renderer usam os atlases existentes: feedback de novidade/recorde/dourado, nome limitado e redução de movimento. Renders em evidence/final-1.7.0 são fixtures derivadas dos assets locais; JPEGs browser/ são capturas do jogo próprio. Sem referências extraídas/ComfyUI nesta rodada.

O histórico abaixo não é uma auditoria completa de todos os PNG/JPEG adicionados até1.6: antes de redistribuir, reconciliar ASSET_MANIFEST/ART_PROMPTS/originais com todos assets atuais. Não inventar licença pública, exclusividade ou validação científica.373peixes semelhantes e poses dos moradores permanecem trabalhos de arte a revisar pelo dono.
