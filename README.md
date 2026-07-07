# 🎬 Qual filme eu vejo hoje?

Um site simples (HTML + CSS + JS puro, sem frameworks) que mostra os
filmes mais populares de um ano escolhido pelo usuário — com visual
inspirado em cinema antigo: letreiro de marquise, contador de rolo de
filme e cartões em formato de ingresso.

O projeto nasceu a partir da ideia de um artigo que fazia **web
scraping** no IMDb (usando Python + BeautifulSoup) para listar os
top 50 filmes de cada ano. Em vez de raspar o HTML do IMDb — o que
esbarra nos termos de uso do site e nem funcionaria direto no
navegador por causa do CORS — este site consome a **API pública e
legal do [TMDB](https://www.themoviedb.org/)**, que já devolve os
dados prontos em JSON.

## 🖼️ Estrutura do projeto

```
qual-filme-eu-vejo/
├── index.html   → o "esqueleto": estrutura da página
├── style.css    → a "roupa": cores, tipografia, layout, animações
├── script.js    → o "cérebro": busca os dados e atualiza a tela
└── README.md    → este arquivo
```

Cada arquivo tem uma responsabilidade clara — isso é a base da
separação **estrutura / apresentação / comportamento**, um dos
primeiros princípios que todo front-end aprende.

## ▶️ Como rodar

1. Crie uma conta gratuita em [themoviedb.org](https://www.themoviedb.org/)
   e gere uma **API Key (v3 auth)** em Configurações → API.
2. Abra `index.html` no navegador (duplo clique já funciona, não
   precisa de servidor).
3. Cole sua chave no campo indicado e clique em **Salvar**.
4. Escolha um ano no contador e clique em **"Ver os melhores de..."**.

Quer publicar de graça? É só subir esta pasta para um repositório no
GitHub e ativar o **GitHub Pages** — perfeito pra colocar no seu
portfólio junto com o Memories Box e o site de filmes com TMDB que
você já tem.

## 🧠 O que eu apliquei e aprendi

### JavaScript
- **`fetch` + `async/await`**: como pedir dados para uma API sem
  travar o resto da página, e como "esperar" a resposta chegar antes
  de continuar o código.
- **Promises na prática**: entender que `fetch` não devolve a
  resposta na hora — ele devolve uma *promessa* de resposta.
- **Tratamento de erro com `try/catch/finally`**: cobrir os casos
  reais que dão errado (chave inválida, sem internet, ano sem
  resultados) e mostrar uma mensagem clara em vez de a página quebrar
  em silêncio.
- **Manipulação do DOM**: criar elementos com
  `document.createElement`, montar HTML dinamicamente e usar
  `DocumentFragment` para inserir vários elementos de uma vez só
  (mais rápido do que um por um).
- **`localStorage`**: guardar a chave da API no navegador do usuário,
  para ele não precisar colar de novo toda vez que abrir o site.
- **Construção de URLs com `URLSearchParams`**: montar a query da API
  de forma organizada, sem concatenar strings na mão.

### CSS
- **Variáveis (`:root` + `--nome`)**: centralizar a paleta de cores
  em um só lugar, para poder trocar o tema inteiro mudando poucas
  linhas.
- **Grid responsivo** com `repeat(auto-fill, minmax(...))`: os
  cartões se reorganizam sozinhos conforme o tamanho da tela, sem
  media queries complicadas.
- **Pseudo-elementos (`::before` / `::after`)**: usados para desenhar
  os "furos" do ingresso e a linha picotada, sem precisar de nenhuma
  imagem.
- **Acessibilidade básica**: `prefers-reduced-motion` (respeita quem
  prefere menos animação) e `:focus-visible` (contorno visível pra
  quem navega pelo teclado).

### Conceito / boas práticas
- **API pública vs. web scraping**: por que consumir uma API feita
  pra isso é mais confiável, mais rápido e mais respeitoso do que
  raspar HTML de um site que não autorizou isso — o próprio artigo
  original já alertava sobre isso.
- **Separação de responsabilidades**: HTML só estrutura, CSS só
  estiliza, JS só se comporta — facilita muito debugar depois.

## 🔮 Possíveis próximos passos

- Adicionar um campo de busca por nome de filme.
- Salvar filmes "favoritos" (dá pra usar o mesmo `localStorage`).
- Trocar o pôster por um modal com sinopse ao clicar no cartão.
- Adicionar paginação para ver além dos 20 primeiros resultados.

---
Inspirado no artigo *"Which movie should I watch? Scraping Top 50
Movies on IMDb using BeautifulSoup, Python"*, de Nishant Sahoo —
reconstruído aqui como um site real usando a API do TMDB.
