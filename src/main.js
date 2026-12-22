/**
 * ==============================================================================
 * 🧮 CALCULADORA DE RECEITAS - CÓDIGO-FONTE PRINCIPAL (src/main.js)
 * ==============================================================================
 * Este arquivo contém toda a lógica de funcionamento da calculadora:
 * 1. Seleção e manipulação de elementos da página (DOM).
 * 2. Adição e remoção dinâmica de novos ingredientes.
 * 3. Cálculos matemáticos de custo proporcional e preço de venda (30% CMV).
 * 4. Atualização em tempo real dos resultados na tela.
 * 5. Gerenciamento do menu de ajuda/informações.
 * ==============================================================================
 */

// ==============================================================================
// 1. SELEÇÃO DE ELEMENTOS DO DOM (Document Object Model)
// ==============================================================================
// Utilizamos document.getElementById() para capturar referências aos elementos do HTML
// que precisaremos manipular via código.

const containerIngredientes = document.getElementById('container-ingredientes');
const btnAdicionar = document.getElementById('btn-adicionar');
const resCustoTotal = document.getElementById('res-custo-total');
const resPrecoVenda = document.getElementById('res-preco-venda');

// Elementos do Menu de Informações
const btnMenu = document.getElementById('btn-menu');
const menuInfo = document.getElementById('menu-info');
const btnFecharMenu = document.getElementById('btn-fechar-menu');

// Contador para gerar IDs únicos para cada bloco de ingrediente adicionado
let contadorIngredientes = 0;


// ==============================================================================
// 2. FUNÇÕES UTILITÁRIAS E DE FORMATAÇÃO
// ==============================================================================

/**
 * Converte um número para a formatação de moeda brasileira (R$).
 * Exemplo: 12.5 vira "R$ 12,50"
 * @param {number} valor - Valor numérico a ser formatado.
 * @returns {string} Texto formatado em Reais.
 */
function formatarMoeda(valor) {
    // Se o valor não for um número válido ou for menor que zero, retorna R$ 0,00
    if (isNaN(valor) || valor < 0 || !isFinite(valor)) {
        return 'R$ 0,00';
    }
    
    // A API nativa Intl.NumberFormat formata o número de acordo com a moeda do Brasil
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(valor);
}

/**
 * Converte um texto de input para número flutuante (float), tratando vírgulas e pontos.
 * No Brasil é comum digitar "1,50" em vez de "1.50". Esta função trata isso.
 * @param {string} valorTexto - Texto vindo do campo de entrada.
 * @returns {number} Número pronto para cálculos.
 */
function converterParaNumero(valorTexto) {
    if (!valorTexto) return 0;
    // Substitui vírgula por ponto para o JavaScript entender como número decimal
    const textoFormatado = String(valorTexto).replace(',', '.');
    const numero = parseFloat(textoFormatado);
    return isNaN(numero) ? 0 : numero;
}


// ==============================================================================
// 3. LÓGICA DE CÁLCULO PRINCIPAL
// ==============================================================================

/**
 * Função responsável por ler todos os campos de todos os ingredientes na tela,
 * calcular os custos individuais, somar o custo total e calcular o preço de venda.
 */
function calcularReceita() {
    // Selecionamos todos os cards/blocos de ingredientes presentes na tela
    const blocosIngredientes = containerIngredientes.querySelectorAll('.elementos');
    
    let custoTotalReceita = 0;

    // Iteramos (percorremos) sobre cada bloco de ingrediente
    blocosIngredientes.forEach((bloco) => {
        // Capturamos os inputs dentro deste bloco específico
        const inputPesoComprado = bloco.querySelector('.input-peso-comprado');
        const inputPrecoPago = bloco.querySelector('.input-preco-pago');
        const inputPesoUsado = bloco.querySelector('.input-peso-usado');
        const badgeCustoItem = bloco.querySelector('.custo-item-valor');

        // Extraímos os valores numéricos digitados pelo usuário
        const pesoComprado = converterParaNumero(inputPesoComprado.value);
        const precoPago = converterParaNumero(inputPrecoPago.value);
        const pesoUsado = converterParaNumero(inputPesoUsado.value);

        let custoIngrediente = 0;

        // VALIDAÇÃO DE SEGURANÇA: Evitamos divisão por zero se pesoComprado for 0 ou inválido
        if (pesoComprado > 0 && precoPago >= 0 && pesoUsado >= 0) {
            // FÓRMULA DO CUSTO PROPORCIONAL: (Valor Pago / Peso Comprado) * Peso Usado
            custoIngrediente = (precoPago / pesoComprado) * pesoUsado;
        }

        // Atualiza a exibição do custo individual deste ingrediente específico
        if (badgeCustoItem) {
            badgeCustoItem.textContent = formatarMoeda(custoIngrediente);
        }

        // Somamos o custo deste ingrediente ao custo total acumulado da receita
        custoTotalReceita += custoIngrediente;
    });

    // FÓRMULA DO PREÇO DE VENDA IDEAL (Custo de Mercadoria Vendida - CMV = 30%):
    // Se Custo = 30% do Preço de Venda (Preço * 0.30 = Custo)
    // Logo: Preço de Venda = Custo / 0.30 (ou Custo / 3 * 10)
    let precoVendaIdeal = 0;
    if (custoTotalReceita > 0) {
        precoVendaIdeal = custoTotalReceita / 0.30;
    }

    // Atualizamos os elementos da tela com os resultados finais formatados
    resCustoTotal.textContent = formatarMoeda(custoTotalReceita);
    resPrecoVenda.textContent = formatarMoeda(precoVendaIdeal);
}


// ==============================================================================
// 4. CRIAÇÃO E MANIPULAÇÃO DINÂMICA DO DOM (Adicionar e Remover Ingredientes)
// ==============================================================================

/**
 * Cria dinamicamente um novo bloco HTML para inserção de um ingrediente.
 */
function adicionarNovoIngrediente() {
    contadorIngredientes++;

    // Criamos o elemento container do ingrediente com a classe 'elementos' (mantida do código original)
    const cardIngrediente = document.createElement('div');
    cardIngrediente.classList.add('elementos');
    cardIngrediente.setAttribute('data-id', contadorIngredientes);

    // Definimos o conteúdo HTML interno do bloco com inputs e botão de exclusão
    cardIngrediente.innerHTML = `
        <div class="card-header">
            <span class="ingrediente-numero">Ingrediente #${contadorIngredientes}</span>
            <button type="button" class="btn-remover" title="Remover este ingrediente">&times;</button>
        </div>
        
        <div class="campos-ingrediente">
            <div class="campo">
                <label>Nome do Ingrediente:</label>
                <input type="text" class="input-nome" placeholder="Ex: Farinha de Trigo">
            </div>

            <div class="campo">
                <label>Peso Comprado (g ou ml):</label>
                <input type="number" step="any" min="0" class="input-peso-comprado" placeholder="Ex: 1000">
            </div>

            <div class="campo">
                <label>Valor Pago (R$):</label>
                <input type="text" inputmode="decimal" class="input-preco-pago" placeholder="Ex: 5,50">
            </div>

            <div class="campo">
                <label>Peso Usado (g ou ml):</label>
                <input type="number" step="any" min="0" class="input-peso-usado" placeholder="Ex: 250">
            </div>
        </div>

        <div class="card-footer">
            <span>Custo deste ingrediente: <strong class="custo-item-valor">R$ 0,00</strong></span>
        </div>
    `;

    // ADICIONANDO ESCUTADORES DE EVENTOS NOS INPUTS DESTE NOVO BLOCO
    // Toda vez que o usuário digitar em qualquer um dos campos, o recálculo é disparado.
    const inputs = cardIngrediente.querySelectorAll('input');
    inputs.forEach(input => {
        input.addEventListener('input', calcularReceita);
    });

    // ESCUTADOR DE EVENTO PARA O BOTÃO REMOVER
    const btnRemover = cardIngrediente.querySelector('.btn-remover');
    btnRemover.addEventListener('click', () => {
        // Remove este card do DOM
        cardIngrediente.remove();
        // Recalcula o valor total da receita após a remoção
        calcularReceita();
        // Reorganiza a numeração dos ingredientes visíveis
        atualizarNumeracaoIngredientes();
    });

    // Adiciona o novo card dentro da div container no HTML
    containerIngredientes.appendChild(cardIngrediente);

    // Foca automaticamente no campo Nome do ingrediente recém criado
    const inputNome = cardIngrediente.querySelector('.input-nome');
    if (inputNome) {
        inputNome.focus();
    }
}

/**
 * Reorganiza os números dos ingredientes (Ingrediente #1, #2, #3...) quando um é removido.
 */
function atualizarNumeracaoIngredientes() {
    const todosOsCards = containerIngredientes.querySelectorAll('.elementos');
    todosOsCards.forEach((card, index) => {
        const spanNumero = card.querySelector('.ingrediente-numero');
        if (spanNumero) {
            spanNumero.textContent = `Ingrediente #${index + 1}`;
        }
    });
}


// ==============================================================================
// 5. GERENCIAMENTO DO MENU DE INFORMAÇÕES
// ==============================================================================

// Abre a janela modal do menu ao clicar no botão ☰
btnMenu.addEventListener('click', () => {
    menuInfo.classList.remove('escondido');
});

// Fecha a janela modal ao clicar no botão 'X'
btnFecharMenu.addEventListener('click', () => {
    menuInfo.classList.add('escondido');
});

// Fecha a janela modal ao clicar fora do conteúdo
menuInfo.addEventListener('click', (evento) => {
    if (evento.target === menuInfo) {
        menuInfo.classList.add('escondido');
    }
});


// ==============================================================================
// 6. INICIALIZAÇÃO DA APLICAÇÃO (Ao carregar a página)
// ==============================================================================

// Conecta o botão de adicionar (`+`) à função adicionarNovoIngrediente
btnAdicionar.addEventListener('click', () => {
    adicionarNovoIngrediente();
});

// Inicializamos criando automaticamente 1 bloco de ingrediente para o usuário começar a usar
adicionarNovoIngrediente();
