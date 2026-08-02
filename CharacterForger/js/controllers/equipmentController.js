import state from '../state.js';
import { carregarDados } from '../services/dataService.js';
import { saveState } from '../services/storage.js';
import { calcularTotalDaCarteira, formatarPreco, formatarSaldo, normalizarCarteira } from '../services/currencyService.js';
import { definirCatalogoItens, desequiparItem, equiparItem, encontrarItemDoCatalogo, obterItensDaMochila, obterItensEquipados } from '../services/inventoryService.js';
import { adicionarAoCarrinho, alterarQuantidadeDoCarrinho, calcularResumoDoHistorico, calcularTotalDoCarrinho, comercianteCompraItem, definirDadosDoMercado, finalizarCompra, obterComercianteAtual, obterEstoque, obterPrecoDeCompra, obterPrecoDeVenda, removerDoCarrinho, venderItem } from '../services/marketService.js';

let catalogo = []; let comerciantes = [];
let limiteHistorico = 50;
const normalizarTexto = texto => String(texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const peso = valor => `${Number(valor || 0).toLocaleString('pt-BR')} lb`;

export async function initEquipment() {
    [catalogo, comerciantes] = await Promise.all([carregarDados('../data/items.json'), carregarDados('../data/merchants.json')]);
    definirCatalogoItens(catalogo); definirDadosDoMercado(catalogo, comerciantes); preencherControles(); configurarEventos(); atualizarInterface(); document.getElementById('marketCart').onclick = finalizarCompraDoCarrinho; document.getElementById('backpackItems').onclick = venderDoInventario; document.getElementById('equippedItems').onclick = venderDoInventario; saveState();
}

function preencherControles() {
    document.getElementById('merchantSelect').innerHTML = comerciantes.map(item => `<option value="${item.id}">${item.nome}</option>`).join('');
    document.getElementById('merchantSelect').value = state.character.market.selectedMerchant;
    document.getElementById('equipmentCategoryFilter').innerHTML += [...new Set(catalogo.map(item => item.categoria))].sort().map(categoria => `<option value="${categoria}">${categoria.replaceAll('_', ' ')}</option>`).join('');
}

function atualizarInterface() { renderizarResumo(); renderizarCatalogo(); renderizarCarrinho(); renderizarItens('backpackItems', obterItensDaMochila(), 'Sua mochila está vazia.'); renderizarItens('equippedItems', obterItensEquipados(), 'Nenhum item equipado.'); renderizarCarteira(); renderizarPropriedades(); renderizarHistorico(); }
function renderizarResumo() { const mochila = [...obterItensDaMochila(), ...obterItensEquipados()]; const merchant = obterComercianteAtual(); document.getElementById('merchantName').textContent = merchant?.nome || 'Comerciante não definido'; document.getElementById('merchantDescription').textContent = merchant?.descricao || 'Sem descrição disponível.'; document.getElementById('merchantSpecialties').innerHTML = (merchant?.especialidades || ['Mercadorias variadas']).map(item => `<span class="merchant-specialty-chip">${item}</span>`).join(''); document.getElementById('marketBalance').textContent = formatarSaldo(calcularTotalDaCarteira(state.character.inventory.currency)); document.getElementById('inventoryItemCount').textContent = mochila.reduce((t, i) => t + i.quantity, 0); document.getElementById('equippedItemCount').textContent = obterItensEquipados().length; document.getElementById('cartItemCount').textContent = state.character.market.cart.length; }
function renderizarCatalogo() { const busca = normalizarTexto(document.getElementById('equipmentSearch').value); const categoria = document.getElementById('equipmentCategoryFilter').value; const min = Number(document.getElementById('marketMinPrice').value || 0); const max = Number(document.getElementById('marketMaxPrice').value || Infinity); const merchant = obterComercianteAtual(); const ordem = document.getElementById('marketSort').value; const itens = catalogo.filter(item => item.comerciantes?.includes(merchant.id) && (!categoria || item.categoria === categoria) && normalizarTexto(`${item.nome} ${item.descricao}`).includes(busca) && obterPrecoDeCompra(item) >= min && obterPrecoDeCompra(item) <= max).sort((a,b) => { const fator = ordem.endsWith('-desc') ? -1 : 1; const campo = ordem.replace('-desc',''); return campo === 'nome' ? fator * a.nome.localeCompare(b.nome) : fator * (campo === 'preco' ? obterPrecoDeCompra(a)-obterPrecoDeCompra(b) : Number(a.peso)-Number(b.peso)); }); document.getElementById('equipmentCatalog').innerHTML = itens.length ? itens.map(item => { const estoque = obterEstoque(undefined,item.id); return `<article class="market-item-card"><span>${item.categoria.replaceAll('_',' ')}</span><h4>${item.nome}</h4><p>${item.descricao}</p><small>${peso(item.peso)} · ${item.disponibilidade}</small><strong class="market-item-price">${formatarPreco(obterPrecoDeCompra(item))}</strong><small class="market-item-stock">${estoque === null ? 'Estoque ilimitado' : `Estoque: ${estoque}`}</small><label>Quantidade<input type="number" min="1" value="1" data-quantity-for="${item.id}"></label><button type="button" data-action="cart-add" data-item-id="${item.id}"${estoque === 0 ? ' disabled' : ''}>Adicionar ao Carrinho</button></article>`; }).join('') : '<p class="market-empty">Nenhum item encontrado.</p>'; }
function renderizarCarrinho() { const cart = state.character.market.cart; const total = calcularTotalDoCarrinho(); const saldoAposCompra = Math.max(0, calcularTotalDaCarteira(state.character.inventory.currency) - total); document.getElementById('marketCart').innerHTML = `<h3>Carrinho</h3>${cart.length ? cart.map(entrada => { const item = catalogo.find(item => item.id === entrada.itemId); const unitario = obterPrecoDeCompra(item); return `<div class="market-cart-item"><strong>${item.nome}</strong><span>${formatarPreco(unitario)} cada</span><div><button data-action="cart-quantity" data-item-id="${item.id}" data-delta="-1">−</button> ${entrada.quantity} <button data-action="cart-quantity" data-item-id="${item.id}" data-delta="1">+</button><button data-action="cart-remove" data-item-id="${item.id}">Remover</button></div><span>${formatarPreco(unitario * entrada.quantity)}</span></div>`; }).join('') : '<p class="market-empty">Carrinho vazio.</p>'}<div class="market-cart-summary">${cart.length ? `<strong>Total: ${formatarPreco(total)}</strong><span>Saldo após compra: ${formatarSaldo(saldoAposCompra)}</span>` : ''}<button type="button" id="checkoutButton" class="market-purchase-button" data-action="purchase"${cart.length ? '' : ' disabled'}>Finalizar Compra</button></div>`; }
function renderizarItens(id, entradas, vazio) { document.getElementById(id).innerHTML = entradas.length ? entradas.map(entrada => { const item = encontrarItemDoCatalogo(entrada.itemId); if (!item) return ''; const aceita = comercianteCompraItem(item); const preco = obterPrecoDeVenda(item); const quantidade = item.empilhavel ? `<label class="market-sale-quantity">Quantidade para venda<input type="number" min="1" max="${entrada.quantity}" value="1" data-sale-quantity="${entrada.instanceId}"></label>` : '<span>Quantidade para venda: 1</span>'; const motivo = !item.vendavel ? 'Este item não pode ser vendido.' : !aceita ? 'Este comerciante não compra este tipo de item.' : preco === 0 ? 'Este item não possui valor de revenda neste comerciante.' : ''; return `<article class="inventory-item-card ${entrada.equipped ? 'inventory-item-equipped' : ''}"><h4>${item.nome}</h4><p>Quantidade: ${entrada.quantity} · Peso: ${peso(item.peso * entrada.quantity)}</p><div class="market-sale-controls"><span class="market-sale-price">Venda unitária: ${formatarSaldo(preco)}</span>${quantidade}<span class="market-sale-total">Total recebido: ${formatarSaldo(preco)}</span>${motivo ? `<span class="market-sale-disabled">${motivo}</span>` : ''}<button class="market-sale-button" data-sale-instance-id="${entrada.instanceId}"${motivo ? ' disabled title="' + motivo + '"' : ''}>Vender</button></div><div class="inventory-item-actions">${item.equipavel ? `<button data-action="${entrada.equipped ? 'unequip' : 'equip'}" data-instance-id="${entrada.instanceId}">${entrada.equipped ? 'Desequipar' : 'Equipar'}</button>` : ''}</div></article>`; }).join('') : `<p class="market-empty">${vazio}</p>`; }
function renderizarCarteira() { const currency = state.character.inventory.currency; document.getElementById('marketWallet').innerHTML = `<h3>Carteira</h3><div class="market-wallet-grid">${[['pp','PP — Peças de Platina'],['gp','PO — Peças de Ouro'],['ep','PE — Peças de Electro'],['sp','PA — Peças de Prata'],['cp','PC — Peças de Cobre']].map(([id,nome]) => `<label class="market-wallet-field">${nome}<input data-currency="${id}" type="number" min="0" step="1" value="${currency[id]}"></label>`).join('')}</div><p>Valor total: <strong>${formatarSaldo(calcularTotalDaCarteira(currency))}</strong> (${calcularTotalDaCarteira(currency)} PC)</p>`; }
function renderizarPropriedades() { const propriedades = state.character.inventory.properties || []; document.getElementById('marketProperties').innerHTML = propriedades.length ? propriedades.map(entrada => `<article class="inventory-item-card"><h4>${encontrarItemDoCatalogo(entrada.itemId)?.nome || entrada.itemId}</h4><p>Quantidade: ${entrada.quantity}</p></article>`).join('') : '<p class="market-empty">Nenhuma propriedade adquirida.</p>'; }
function renderizarHistorico() { const historico = state.character.market.transactionHistory; const resumo = calcularResumoDoHistorico(); const liquido = resumo.recebido - resumo.gasto; document.getElementById('marketHistory').innerHTML = `<div class="market-history-toolbar"><label>Buscar<input id="transactionSearch" type="search"></label><label>Tipo<select id="transactionTypeFilter"><option value="all">Todas</option><option value="purchase">Compras</option><option value="sale">Vendas</option></select></label><label>Ordenar<select id="transactionSort"><option value="recent">Mais recentes</option><option value="old">Mais antigas</option><option value="high">Maior valor</option><option value="low">Menor valor</option></select></label><button type="button" id="clearTransactionHistory" data-action="history-clear">Limpar Histórico</button></div><div id="transactionHistorySummary" class="market-history-summary"><span>Total gasto: ${formatarSaldo(resumo.gasto)}</span><span>Total recebido: ${formatarSaldo(resumo.recebido)}</span><span>Saldo líquido: ${liquido > 0 ? '+' : liquido < 0 ? '-' : ''}${formatarSaldo(Math.abs(liquido))}</span><span>Compras: ${resumo.compras} · Vendas: ${resumo.vendas}</span></div><div id="transactionHistoryList" class="market-history-list"></div><button type="button" id="loadMoreTransactions" class="market-history-load-more">Mostrar mais</button>`; atualizarListaHistorico(); ['transactionSearch','transactionTypeFilter','transactionSort'].forEach(id => document.getElementById(id).oninput = () => { limiteHistorico=50; atualizarListaHistorico(); }); document.getElementById('loadMoreTransactions').onclick = () => { limiteHistorico += 50; atualizarListaHistorico(); }; }

function atualizarListaHistorico() { const busca = normalizarTexto(document.getElementById('transactionSearch')?.value); const tipo = document.getElementById('transactionTypeFilter')?.value || 'all'; const ordem = document.getElementById('transactionSort')?.value || 'recent'; const itens = state.character.market.transactionHistory.filter(item => (tipo === 'all' || item.type === tipo) && normalizarTexto(`${item.itemName} ${item.merchantName}`).includes(busca)).sort((a,b) => ordem === 'old' ? new Date(a.timestamp)-new Date(b.timestamp) : ordem === 'high' ? b.totalPriceCp-a.totalPriceCp : ordem === 'low' ? a.totalPriceCp-b.totalPriceCp : new Date(b.timestamp)-new Date(a.timestamp)); document.getElementById('transactionHistoryList').innerHTML = itens.slice(0,limiteHistorico).map(item => `<article class="market-history-item market-history-${item.type}"><strong>${item.type === 'purchase' ? 'Compra' : 'Venda'} — ${item.itemName} × ${item.quantity}</strong><span>Unitário: ${formatarPreco(item.unitPriceCp)} · Total: ${formatarPreco(item.totalPriceCp)}</span><span>Comerciante: ${item.merchantName}</span><span class="market-history-balance">Saldo após: ${item.resultingBalanceCp === null ? 'Não registrado' : formatarSaldo(item.resultingBalanceCp)}</span><small>${new Date(item.timestamp).toLocaleString('pt-BR')}</small></article>`).join('') || '<p class="market-empty">Nenhuma transação.</p>'; const botao=document.getElementById('loadMoreTransactions'); botao.hidden=itens.length<=limiteHistorico; }
function mensagem(texto, tipo = 'success') { const area = document.getElementById('marketMessage'); area.textContent = texto; area.className = `market-${tipo}`; }
function finalizarCompraDoCarrinho(event) {
    const botao = event.target.closest('#checkoutButton');

    if (!botao) {
        return;
    }

    event.preventDefault();
    event.stopPropagation();

    if (!window.confirm('Finalizar esta compra?')) {
        return;
    }

    try {
        const resultado = finalizarCompra();

        if (!resultado.sucesso) {
            mensagem(resultado.mensagem || 'Não foi possível concluir a compra.', 'error');
            return;
        }

        saveState();
        atualizarInterface();
        mensagem(resultado.mensagem, 'success');
    } catch (erro) {
        console.error('Erro ao finalizar compra:', erro);
        mensagem('Não foi possível concluir a compra.', 'error');
    }
}
function venderDoInventario(event) {
    const botao = event.target.closest('button[data-sale-instance-id]');

    if (!botao) {
        return;
    }

    event.preventDefault();
    event.stopPropagation();

    const instanceId = botao.dataset.saleInstanceId;
    const entrada = state.character.inventory.items.find(item =>
        item.instanceId === instanceId
    );
    const item = encontrarItemDoCatalogo(entrada?.itemId);
    const campoQuantidade = document.querySelector(
        `[data-sale-quantity="${instanceId}"]`
    );
    const quantidade = campoQuantidade ? campoQuantidade.value : 1;
    const quantidadeNormalizada = Math.max(
        1,
        Number.parseInt(quantidade, 10) || 0
    );
    const valorTotal = obterPrecoDeVenda(item) * quantidadeNormalizada;

    if (!entrada || !item || quantidadeNormalizada > entrada.quantity) {
        mensagem('Quantidade inválida.', 'error');
        return;
    }

    if (entrada.equipped && !window.confirm(
        'Este item está equipado.\n\nDeseja desequipá-lo e vendê-lo?'
    )) {
        return;
    }

    if (!window.confirm(
        `Vender ${quantidadeNormalizada} ${item.nome} por ${formatarSaldo(valorTotal)} ao ${obterComercianteAtual().nome}?`
    )) {
        return;
    }

    if (entrada.equipped) {
        desequiparItem(instanceId);
    }

    const resultado = venderItem(instanceId, quantidadeNormalizada);

    if (!resultado.sucesso) {
        mensagem(resultado.mensagem, 'error');
        return;
    }

    saveState();
    atualizarInterface();
    mensagem(resultado.mensagem, 'success');
}
function configurarEventos() { document.querySelector('.inventory-dashboard').onclick = event => { const botao = event.target.closest('button[data-action]'); if (!botao) return; const { action, itemId, instanceId } = botao.dataset; if (action === 'cart-add') { const quantidade = document.querySelector(`[data-quantity-for="${itemId}"]`).value; const adicionado = adicionarAoCarrinho(itemId, quantidade); mensagem(adicionado ? 'Item adicionado ao carrinho.' : 'Quantidade indisponível.', adicionado ? 'success' : 'error'); } if (action === 'cart-quantity') alterarQuantidadeDoCarrinho(itemId, (state.character.market.cart.find(i=>i.itemId===itemId)?.quantity || 0) + Number(botao.dataset.delta)); if (action === 'cart-remove') removerDoCarrinho(itemId); if (action === 'purchase') { if (!window.confirm('Finalizar esta compra?')) return; const resultado = finalizarCompra(); mensagem(resultado.mensagem || 'Compra concluída.', resultado.valido ? 'success' : 'error'); } if (action === 'equip') { const resultado=equiparItem(instanceId); if(!resultado.sucesso) mensagem(resultado.mensagem,'error'); } if (action === 'unequip') desequiparItem(instanceId); if (action === 'sell') { const entrada=state.character.inventory.items.find(i=>i.instanceId===instanceId); if (entrada.equipped && !window.confirm('Este item está equipado. Deseja vendê-lo mesmo assim?')) return; if (entrada.equipped) desequiparItem(instanceId); const quantidade=entrada.quantity > 1 ? window.prompt('Quantidade para vender:', '1') : 1; const resultado=venderItem(instanceId,quantidade); mensagem(resultado.sucesso ? 'Item vendido.' : resultado.mensagem,resultado.sucesso?'success':'error'); } if (action === 'history-clear' && window.confirm('Limpar somente o histórico de transações?')) { state.character.market.transactionHistory=[]; mensagem('Histórico limpo.'); } saveState(); atualizarInterface(); }; document.querySelectorAll('.market-tab').forEach(tab => tab.onclick=()=>{ document.querySelectorAll('.market-tab').forEach(item=>{item.classList.toggle('active',item===tab);item.setAttribute('aria-selected',item===tab);}); document.querySelectorAll('.market-panel').forEach(panel=>panel.hidden=panel.dataset.panel!==tab.dataset.tab); }); document.getElementById('merchantSelect').onchange=event=>{state.character.market.selectedMerchant=event.target.value; state.character.market.cart=[]; saveState(); atualizarInterface();}; ['equipmentSearch','equipmentCategoryFilter','marketMinPrice','marketMaxPrice','marketSort'].forEach(id=>document.getElementById(id).oninput=renderizarCatalogo); document.getElementById('equipmentCategoryFilter').onchange=renderizarCatalogo; document.getElementById('marketSort').onchange=renderizarCatalogo; document.getElementById('marketWallet').onchange=event=>{const moeda=event.target.dataset.currency;if(!moeda)return; state.character.inventory.currency[moeda]=Math.max(0,Math.floor(Number(event.target.value)||0)); state.character.inventory.currency=normalizarCarteira(state.character.inventory.currency); saveState(); atualizarInterface();}; }
