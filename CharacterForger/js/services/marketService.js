import state from '../state.js';
import {
    adicionarDinheiro,
    calcularTotalDaCarteira,
    formatarPreco,
    pagar
} from './currencyService.js';
import {
    adicionarItem,
    encontrarItemDoCatalogo,
    removerItem
} from './inventoryService.js';

let catalogo = [];
let comerciantes = [];

function mercado() { return state.character.market; }
function idTransacao() { return globalThis.crypto?.randomUUID?.() ?? `transacao-${Date.now()}-${Math.random().toString(36).slice(2)}`; }
function quantidadeValida(quantidade) { return Math.max(1, Math.floor(Number(quantidade) || 0)); }
function precoBase(item) { return Math.max(0, Number.parseInt(item?.precoBaseCp ?? item?.precoCp, 10) || 0); }

export function comercianteVendeItem(item, merchant = obterComercianteAtual()) {
    if (!item || !merchant) return false;
    const categorias = merchant.categoriasVenda || merchant.categorias || [];

    return categorias.includes(item.categoria) &&
        (!Array.isArray(item.comerciantes) || item.comerciantes.includes(merchant.id));
}

export function comercianteCompraItem(item, merchant = obterComercianteAtual()) {
    if (!item || !merchant) return false;
    const categorias = merchant.categoriasCompra || merchant.categorias || [];

    return categorias.includes(item.categoria);
}

export function definirDadosDoMercado(itens, dadosComerciantes) {
    catalogo = Array.isArray(itens) ? itens : [];
    comerciantes = Array.isArray(dadosComerciantes) ? dadosComerciantes : [];
    if (!comerciantes.some(item => item.id === mercado().selectedMerchant)) {
        mercado().selectedMerchant = 'mercado_geral';
    }
    inicializarEstoque();
}

export function obterComercianteAtual() {
    return comerciantes.find(item => item.id === mercado().selectedMerchant) || comerciantes[0];
}

export function obterPrecoDeCompra(item, merchant = obterComercianteAtual()) {
    const markup = Number(merchant?.markupCompra);
    return Math.round(precoBase(item) * (Number.isFinite(markup) ? markup : 1));
}

export function obterPrecoDeVenda(item, merchant = obterComercianteAtual()) {
    const multiplicador = Number(merchant?.multiplicadorVenda);
    return Math.floor(precoBase(item) * Math.min(1,
        Number.isFinite(multiplicador) ? multiplicador : 0.5));
}

export function obterEstoque(comercianteId = mercado().selectedMerchant, itemId) {
    const estoque = mercado().stock[comercianteId] || {};
    return itemId ? (estoque[itemId] ?? null) : estoque;
}

export function alterarEstoque(comercianteId, itemId, quantidade) {
    if (!mercado().stock[comercianteId]) mercado().stock[comercianteId] = {};
    mercado().stock[comercianteId][itemId] = quantidade === null
        ? null
        : Math.max(0, Math.floor(Number(quantidade) || 0));
}

function inicializarEstoque() {
    for (const comerciante of comerciantes) {
        if (!mercado().stock[comerciante.id]) {
            mercado().stock[comerciante.id] = {};
            for (const item of catalogo.filter(item => item.comerciantes?.includes(comerciante.id))) {
                mercado().stock[comerciante.id][item.id] = item.estoqueInicial ?? null;
            }
        }
    }
}

export function adicionarAoCarrinho(itemId, quantity) {
    const item = catalogo.find(item => item.id === itemId);
    const quantidade = quantidadeValida(quantity);
    const estoque = obterEstoque(undefined, itemId);
    if (!comercianteVendeItem(item) || (estoque !== null && estoque < quantidade)) return false;
    const existente = mercado().cart.find(itemCarrinho => itemCarrinho.itemId === itemId);
    const total = quantidade + (existente?.quantity || 0);
    if (estoque !== null && total > estoque) return false;
    if (existente) existente.quantity = total;
    else mercado().cart.push({ itemId, quantity: quantidade, unitPriceCp: obterPrecoDeCompra(item) });
    return true;
}

export function alterarQuantidadeDoCarrinho(itemId, quantity) {
    if (Number(quantity) < 1) return removerDoCarrinho(itemId);
    const entrada = mercado().cart.find(item => item.itemId === itemId);
    const estoque = obterEstoque(undefined, itemId);
    if (!entrada || (estoque !== null && Number(quantity) > estoque)) return false;
    entrada.quantity = quantidadeValida(quantity);
    entrada.unitPriceCp = obterPrecoDeCompra(catalogo.find(item => item.id === itemId));
    return true;
}

export function removerDoCarrinho(itemId) { mercado().cart = mercado().cart.filter(item => item.itemId !== itemId); return true; }
export function calcularTotalDoCarrinho() { return mercado().cart.reduce((total, entrada) => total + entrada.quantity * obterPrecoDeCompra(catalogo.find(item => item.id === entrada.itemId)), 0); }

export function validarCompra() {
    const merchant = obterComercianteAtual();
    if (!merchant || !mercado().cart.length) return { valido: false, mensagem: 'O carrinho está vazio.' };
    for (const entrada of mercado().cart) {
        const item = catalogo.find(item => item.id === entrada.itemId);
        const estoque = obterEstoque(undefined, entrada.itemId);
        if (!comercianteVendeItem(item, merchant)) return { valido: false, mensagem: 'Este comerciante não vende este item.' };
        if (estoque !== null && estoque < entrada.quantity) return { valido: false, mensagem: 'Estoque insuficiente.' };
    }
    const totalCp = calcularTotalDoCarrinho();
    return calcularTotalDaCarteira(state.character.inventory.currency) >= totalCp ? { valido: true, totalCp } : { valido: false, mensagem: 'Moedas insuficientes.', faltamCp: totalCp - calcularTotalDaCarteira(state.character.inventory.currency) };
}

export function registrarTransacao(dados) {
    const merchant = obterComercianteAtual();
    mercado().transactionHistory.unshift({ id: idTransacao(), timestamp: new Date().toISOString(), merchantId: merchant?.id || 'desconhecido', merchantName: merchant?.nome || 'Comerciante desconhecido', resultingBalanceCp: calcularTotalDaCarteira(state.character.inventory.currency), ...dados });
    mercado().transactionHistory = mercado().transactionHistory.slice(0, 200);
}

export function finalizarCompra() {
    const validacao = validarCompra();
    if (!validacao.valido) {
        return { sucesso: false, mensagem: validacao.mensagem, ...validacao };
    }

    const pagamento = pagar(
        state.character.inventory.currency,
        validacao.totalCp
    );

    if (!pagamento.sucesso) {
        return { sucesso: false, mensagem: 'Moedas insuficientes.' };
    }

    state.character.inventory.currency = pagamento.currency;

    if (!Array.isArray(state.character.inventory.properties)) {
        state.character.inventory.properties = [];
    }

    const transacoes = [];
    for (const entrada of mercado().cart) {
        const item = catalogo.find(item => item.id === entrada.itemId); const totalPriceCp = entrada.quantity * obterPrecoDeCompra(item); const estoque = obterEstoque(undefined, item.id);
        if (item.tipoCompra !== 'servico') {
            if (item.carregavel === false) state.character.inventory.properties.push({ instanceId: idTransacao(), itemId: item.id, quantity: entrada.quantity });
            else adicionarItem(item.id, entrada.quantity * (item.unidadesPorCompra || 1));
        }
        if (estoque !== null) alterarEstoque(mercado().selectedMerchant, item.id, estoque - entrada.quantity);
        const transacao = { type: 'purchase', purchaseKind: item.tipoCompra === 'servico' ? 'service' : 'item', itemId: item.id, itemName: item.nome, quantity: entrada.quantity, unitPriceCp: obterPrecoDeCompra(item), totalPriceCp };
        registrarTransacao(transacao);
        transacoes.push(transacao);
    }
    mercado().cart = [];
    return {
        sucesso: true,
        valido: true,
        totalCp: validacao.totalCp,
        transacoes,
        mensagem: `Compra concluída: ${formatarPreco(validacao.totalCp)}`
    };
}

export function venderItem(instanceId, quantidade) {
    const entrada = state.character.inventory.items.find(item => item.instanceId === instanceId); const item = encontrarItemDoCatalogo(entrada?.itemId);
    const quantidadeVenda = quantidadeValida(quantidade);
    if (!entrada || !item?.vendavel || quantidadeVenda > entrada.quantity) return { sucesso: false, mensagem: 'Este item não pode ser vendido.' };
    if (!comercianteCompraItem(item)) return { sucesso: false, mensagem: 'Este comerciante não compra este tipo de item.' };
    if (quantidadeVenda === entrada.quantity) removerItem(instanceId); else entrada.quantity -= quantidadeVenda;
    const totalPriceCp = obterPrecoDeVenda(item); adicionarDinheiro(state.character.inventory.currency, totalPriceCp * quantidadeVenda);
    const estoque = obterEstoque(undefined, item.id); if (estoque !== null) alterarEstoque(mercado().selectedMerchant, item.id, estoque + quantidadeVenda);
    registrarTransacao({ type: 'sale', itemId: item.id, itemName: item.nome, quantity: quantidadeVenda, unitPriceCp: totalPriceCp, totalPriceCp: totalPriceCp * quantidadeVenda });
    return { sucesso: true, mensagem: 'Venda realizada com sucesso.', valorRecebidoCp: totalPriceCp * quantidadeVenda };
}

export function calcularResumoDoHistorico() {
    return mercado().transactionHistory.reduce((resumo, transacao) => {
        const total = Math.max(0, Number.parseInt(transacao.totalPriceCp, 10) || 0);
        if (transacao.type === 'sale') { resumo.recebido += total; resumo.vendas++; }
        else { resumo.gasto += total; resumo.compras++; }
        return resumo;
    }, { gasto: 0, recebido: 0, compras: 0, vendas: 0 });
}
