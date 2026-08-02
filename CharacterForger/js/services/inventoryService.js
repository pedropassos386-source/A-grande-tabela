import state from '../state.js';
import { obterValoresDoAtributo } from './characterStatsService.js';

let catalogo = [];
let sequencia = 0;

export function definirCatalogoItens(itens) { catalogo = Array.isArray(itens) ? itens : []; }
export function encontrarItemDoCatalogo(itemId) { return catalogo.find(item => item.id === itemId); }
function criarInstanceId() { return globalThis.crypto?.randomUUID?.() ?? `item-${Date.now().toString(36)}-${++sequencia}-${Math.random().toString(36).slice(2)}`; }
function quantidadeValida(quantidade) { return Math.max(1, Number.parseInt(quantidade, 10) || 1); }
function itens() { return state.character.inventory.items; }

export function adicionarItem(itemId, quantidade = 1) {
    const item = encontrarItemDoCatalogo(itemId);
    if (!item) return false;
    const existente = item.empilhavel && itens().find(entrada => entrada.itemId === itemId && !entrada.equipped);
    if (existente) existente.quantity += quantidadeValida(quantidade);
    else itens().push({ instanceId: criarInstanceId(), itemId, quantity: quantidadeValida(quantidade), equipped: false });
    return true;
}
export function removerItem(instanceId) { const indice = itens().findIndex(item => item.instanceId === instanceId); if (indice < 0) return false; itens().splice(indice, 1); return true; }
export function alterarQuantidade(instanceId, quantidade) { const entrada = itens().find(item => item.instanceId === instanceId); const item = entrada && encontrarItemDoCatalogo(entrada.itemId); if (!entrada || !item?.empilhavel) return false; entrada.quantity = quantidadeValida(quantidade); return true; }
export function equiparItem(instanceId) {
    const entrada = itens().find(item => item.instanceId === instanceId); const item = entrada && encontrarItemDoCatalogo(entrada.itemId);
    if (!entrada || !item?.equipavel) return { sucesso: false, mensagem: 'Este item não pode ser equipado.' };
    const equipados = itens().filter(itemInventario => itemInventario.equipped);
    if (item.categoria === 'arma' && equipados.filter(itemInventario => encontrarItemDoCatalogo(itemInventario.itemId)?.categoria === 'arma').length >= 2) return { sucesso: false, mensagem: 'Só é permitido equipar até duas armas.' };
    if (item.categoria === 'armadura' || item.categoria === 'escudo') equipados.forEach(itemInventario => { if (encontrarItemDoCatalogo(itemInventario.itemId)?.categoria === item.categoria) itemInventario.equipped = false; });
    entrada.equipped = true; return { sucesso: true };
}
export function desequiparItem(instanceId) { const entrada = itens().find(item => item.instanceId === instanceId); if (!entrada) return false; entrada.equipped = false; return true; }
export function obterItensDaMochila() { return itens().filter(item => !item.equipped); }
export function obterItensEquipados() { return itens().filter(item => item.equipped); }
export function calcularPesoCarregado() { return itens().reduce((total, entrada) => total + (Number(encontrarItemDoCatalogo(entrada.itemId)?.peso) || 0) * entrada.quantity, 0); }
export function calcularCapacidadeDeCarga() { return obterValoresDoAtributo('str').total * 15; }
