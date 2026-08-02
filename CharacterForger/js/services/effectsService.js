import state from '../state.js';
import { carregarDados } from './dataService.js';

const tiposSuportados = new Set(['bonus_vida_fixa','bonus_vida_por_nivel','bonus_iniciativa','aumento_atributo','proficiencia_salvamento']);

export async function obterEfeitosAtivos() {
    const talentos = await carregarDados('../data/feats.json');
    const escolhas = state.character.feats?.choices || {};

    return talentos.filter(talento => state.character.feats?.selected?.includes(talento.id))
        .flatMap(talento => (talento.efeitos || []).map(efeito => ({
            ...efeito,
            escolha: efeito.requerEscolha ? escolhas[talento.id]?.atributo : undefined,
            sourceType: 'feat', sourceId: talento.id, sourceName: talento.nome
        })))
        .filter(efeito => tiposSuportados.has(efeito.tipo) &&
            (!efeito.requerEscolha || ['str','dex','con','int','wis','cha'].includes(efeito.escolha)) &&
            (efeito.valor === undefined || Number.isFinite(Number(efeito.valor))));
}

export async function obterEfeitosPorTipo(tipo) {
    return (await obterEfeitosAtivos()).filter(efeito => efeito.tipo === tipo);
}

export async function calcularBonusNumericoPorTipo(tipo) {
    return (await obterEfeitosPorTipo(tipo)).reduce((total, efeito) => total + Number(efeito.valor || 0), 0);
}
