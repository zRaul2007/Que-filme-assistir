/* ============================================================
   QUAL FILME EU VEJO HOJE? — script.js
   ------------------------------------------------------------
   Analogia geral: se o HTML é o "esqueleto" da página e o CSS
   é a "roupa", este arquivo é o "cérebro". Ele:
     1) escuta cliques (os "estímulos"),
     2) vai buscar informação lá fora (na API do TMDB),
     3) e manda o HTML se atualizar com o resultado.

   Por que TMDB e não IMDb como no artigo original?
   O artigo fazia "web scraping" (ler o HTML do IMDb na unha).
   Isso tem dois problemas: (a) viola os termos de uso do IMDb,
   e (b) um navegador comum nem consegue fazer isso em outro
   site por causa de uma trava de segurança chamada CORS.
   O TMDB resolve os dois problemas: é uma API pública, feita
   de propósito pra ser consultada, e devolve dados de filme
   (título, nota, pôster, ano) em formato JSON prontinho.
   ============================================================ */

// -------- "Atalhos" para elementos do HTML --------
// document.getElementById é como dar um crachá com nome pra cada
// elemento, pra você poder chamá-lo pelo nome depois.
const apiKeyInput   = document.getElementById('api-key');
const saveKeyBtn    = document.getElementById('save-key-btn');
const keyStatus     = document.getElementById('key-status');

const yearMinusBtn  = document.getElementById('year-minus');
const yearPlusBtn   = document.getElementById('year-plus');
const yearDisplay   = document.getElementById('year-display');
const searchYearLbl = document.getElementById('search-year-label');

const searchBtn     = document.getElementById('search-btn');
const statusMessage = document.getElementById('status-message');
const resultsGrid   = document.getElementById('results-grid');

// -------- "Memória" do site (variáveis de estado) --------
// currentYear guarda o ano escolhido no momento. Começa em 2018
// (o mesmo ano de exemplo do artigo original) só por afeto.
let currentYear = 2018;
const MIN_YEAR = 1900;
const MAX_YEAR = new Date().getFullYear();

// A chave da API funciona como a senha do wi-fi: sem ela, o TMDB
// não te deixa entrar. Guardamos no localStorage, que é uma
// "gaveta" dentro do próprio navegador — o que você guarda ali
// continua lá mesmo se você fechar a aba e voltar amanhã.
const STORAGE_KEY = 'tmdb_api_key';

/**
 * initApiKey
 * Ao abrir a página, olha se já existe uma chave guardada na
 * gaveta (localStorage). Se tiver, já deixa tudo pronto pra usar.
 */
function initApiKey() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    apiKeyInput.value = saved;
    setKeyStatus('Chave carregada da última visita. ✔', 'ok');
  }
}

/** Atualiza a mensagem pequena embaixo do campo de chave. */
function setKeyStatus(text, kind) {
  keyStatus.textContent = text;
  keyStatus.className = 'hint' + (kind ? ` hint--${kind}` : '');
}

// Quando clicar em "Salvar", guarda a chave na gaveta do navegador.
saveKeyBtn.addEventListener('click', () => {
  const key = apiKeyInput.value.trim();
  if (!key) {
    setKeyStatus('Cole uma chave antes de salvar.', 'error');
    return;
  }
  localStorage.setItem(STORAGE_KEY, key);
  setKeyStatus('Chave salva neste navegador. ✔', 'ok');
});

// -------- O "contador de rolo de filme" (seletor de ano) --------

/** Redesenha o número do ano na tela, respeitando os limites. */
function renderYear() {
  yearDisplay.textContent = currentYear;
  searchYearLbl.textContent = currentYear;
}

yearMinusBtn.addEventListener('click', () => {
  if (currentYear > MIN_YEAR) currentYear--;
  renderYear();
});

yearPlusBtn.addEventListener('click', () => {
  if (currentYear < MAX_YEAR) currentYear++;
  renderYear();
});

renderYear(); // desenha o ano inicial assim que a página carrega

// -------- Buscando os filmes --------

/**
 * buscarFilmesDoAno
 * Analogia: é como mandar um funcionário até o arquivo do TMDB
 * com um bilhete escrito "me dê os filmes mais populares deste
 * ano, por favor" — e esperar ele voltar com a resposta.
 *
 * "async function" quer dizer: essa função vai demorar um
 * pouco (porque depende da internet), então ela devolve uma
 * "promessa" (Promise) em vez da resposta na hora. O "await"
 * é a palavra que diz "espera aqui até a promessa se cumprir".
 */
async function buscarFilmesDoAno(ano, apiKey) {
  // Montamos o endereço (URL) que vamos visitar.
  // - sort_by=popularity.desc  → do mais popular pro menos popular
  // - primary_release_year     → filtra pelo ano escolhido
  // - vote_count.gte=50        → ignora filmes obscuros com poucos votos
  const url = new URL('https://api.themoviedb.org/3/discover/movie');
  url.searchParams.set('api_key', apiKey);
  url.searchParams.set('language', 'pt-BR');
  url.searchParams.set('sort_by', 'popularity.desc');
  url.searchParams.set('primary_release_year', ano);
  url.searchParams.set('vote_count.gte', '50');
  url.searchParams.set('page', '1');

  // fetch() é a função que de fato "sai de casa" e faz o pedido
  // pela internet. O "await" pausa esta função (só ela, não o
  // site inteiro) até a resposta chegar.
  const resposta = await fetch(url);

  // Se o TMDB respondeu com um erro (ex: chave inválida),
  // avisamos com uma mensagem clara em vez de travar em silêncio.
  if (!resposta.ok) {
    if (resposta.status === 401) {
      throw new Error('Chave da API inválida ou ausente.');
    }
    throw new Error(`O TMDB respondeu com erro (${resposta.status}).`);
  }

  // A resposta chega em formato de texto/JSON. .json() destrincha
  // esse texto e transforma num objeto JavaScript de verdade,
  // como desembrulhar uma encomenda.
  const dados = await resposta.json();
  return dados.results || [];
}

/**
 * criarCartaoDeFilme
 * Recebe os dados de UM filme e devolve um pedacinho de HTML
 * (um "ingresso") pronto para ser colado na tela.
 */
function criarCartaoDeFilme(filme) {
  const ano = filme.release_date ? filme.release_date.slice(0, 4) : '—';
  const nota = filme.vote_average ? filme.vote_average.toFixed(1) : '—';

  // O TMDB guarda só o "caminho" do pôster; precisamos completar
  // com o endereço da CDN de imagens deles.
  const posterUrl = filme.poster_path
    ? `https://image.tmdb.org/t/p/w342${filme.poster_path}`
    : 'https://placehold.co/342x513/18181b/9a958a?text=Sem+p%C3%B4ster';

  // Criamos o elemento na "memória" primeiro, e só depois
  // penduramos ele na página — isso evita que o navegador fique
  // redesenhando a tela repetidas vezes à toa.
  const ticket = document.createElement('article');
  ticket.className = 'ticket';
  ticket.innerHTML = `
    <img class="ticket__poster" src="${posterUrl}" alt="Pôster de ${filme.title}" loading="lazy">
    <div class="ticket__perforation"></div>
    <div class="ticket__body">
      <h3 class="ticket__title">${filme.title}</h3>
      <div class="ticket__meta">
        <span>${ano}</span>
        <span class="ticket__rating">★ ${nota}</span>
      </div>
    </div>
  `;
  return ticket;
}

/**
 * renderizarResultados
 * Limpa a grade de resultados e coloca um cartão para cada
 * filme recebido. Se a lista vier vazia, mostra um aviso.
 */
function renderizarResultados(filmes) {
  resultsGrid.innerHTML = ''; // limpa a "prateleira" antes de reabastecer

  if (filmes.length === 0) {
    statusMessage.textContent = 'Nenhum filme encontrado para esse ano.';
    statusMessage.style.display = 'block';
    return;
  }

  statusMessage.style.display = 'none';

  // Um "fragmento" é como uma bandeja: colocamos todos os
  // cartões nela primeiro, e só grudamos a bandeja inteira na
  // página de uma vez (mais rápido do que grudar um por um).
  const fragmento = document.createDocumentFragment();
  filmes.forEach(filme => fragmento.appendChild(criarCartaoDeFilme(filme)));
  resultsGrid.appendChild(fragmento);
}

/**
 * onSearchClick
 * A função que roda quando o botão principal é clicado.
 * Ela orquestra tudo: pega a chave, chama a busca, e decide
 * o que mostrar na tela em cada etapa (carregando / erro / ok).
 */
async function onSearchClick() {
  const apiKey = apiKeyInput.value.trim();

  if (!apiKey) {
    setKeyStatus('Cole sua chave da API antes de buscar.', 'error');
    apiKeyInput.focus();
    return;
  }

  // Feedback visual: avisa que o "funcionário" foi buscar a info.
  resultsGrid.innerHTML = '';
  statusMessage.style.display = 'block';
  statusMessage.textContent = `Buscando os filmes de ${currentYear}...`;
  searchBtn.disabled = true;

  try {
    const filmes = await buscarFilmesDoAno(currentYear, apiKey);
    renderizarResultados(filmes);
  } catch (erro) {
    // Se algo deu errado (chave errada, sem internet, etc.),
    // mostramos a mensagem em vez de deixar a página quebrada.
    statusMessage.style.display = 'block';
    statusMessage.textContent = `Deu ruim: ${erro.message}`;
  } finally {
    searchBtn.disabled = false;
  }
}

searchBtn.addEventListener('click', onSearchClick);

// -------- Ponto de partida --------
// Assim que o script carrega, já verificamos se existe uma
// chave salva de uma visita anterior.
initApiKey();
