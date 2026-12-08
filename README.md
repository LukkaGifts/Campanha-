# Lukka Awards 2026 · Votação

Página de votação dos 10 melhores desenvolvimentos da Lukka em 2026.
Funciona sem login: os votos são gravados numa planilha Google por meio de um Google Apps Script.

## Arquivos

| Arquivo | Para quê |
|---|---|
| `index.html` | A página de votação |
| `img/` | Fotos dos 10 produtos |
| `apps-script.gs` | Código que grava os votos numa planilha Google |

## Configuração

1. **Planilha:** no Google Drive, crie uma Planilha Google e abra **Extensões › Apps Script**. Cole o conteúdo de `apps-script.gs` e salve.
2. **Publicar o script:** **Implantar › Nova implantação › App da Web**, com "Executar como: Eu" e "Quem pode acessar: Qualquer pessoa". Autorize e copie a URL (`https://script.google.com/macros/s/.../exec`).
3. **Conectar a página:** em `index.html`, troque `COLE_AQUI_A_URL_DO_APPS_SCRIPT` pela URL copiada e faça o commit.
4. **Publicar a página:** em **Settings › Pages**, escolha *Deploy from a branch*, branch `main`, pasta `/ (root)`. O link fica em `https://lukkagifts.github.io/campanha-/`.

## Resultado

- Cada voto vira uma linha na aba **Votos** da planilha, com data e hora.
- Quem vota vê o ranking ao vivo depois de votar.
- Para ver o resultado sem votar, abra o link com `?resultado=1` no final.

## Um voto por pessoa

Sem login, o controle é por aparelho: o mesmo celular ou navegador não vota duas vezes.
Quem trocar de aparelho ou limpar o navegador consegue votar de novo.
