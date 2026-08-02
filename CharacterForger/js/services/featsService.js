import state from '../state.js';

const fontesPadrao = ['class', 'background', 'species', 'manual', 'legacy'];
const categoriasValidas = ['combat','magic','defense','exploration','social','utility','attribute','armor','weapon'];

export function normalizarEstruturaDeTalentos(character = state.character) {
    if (Array.isArray(character.feats)) character.feats = { selected: [], sources: { legacy: character.feats } };
    if (!character.feats || typeof character.feats !== 'object') character.feats = {};
    const feats = character.feats;
    if (!feats.sources || typeof feats.sources !== 'object') feats.sources = {};
    for (const fonte of fontesPadrao) if (!Array.isArray(feats.sources[fonte])) feats.sources[fonte] = [];
    feats.manualLimit = Math.max(0, Number.parseInt(feats.manualLimit,10) || 1);
    if (!feats.choices || typeof feats.choices !== 'object') feats.choices = {};
    return reconstruirTalentosSelecionados(feats);
}
export function reconstruirTalentosSelecionados(feats = state.character.feats) { feats.selected=[...new Set(Object.values(feats.sources).flatMap(lista=>Array.isArray(lista)?lista:[]))]; return feats.selected; }
export function obterTalentosDaFonte(fonte) { return [...(state.character.feats?.sources?.[fonte] || [])]; }
export function definirTalentosDaFonte(fonte, talentos) { normalizarEstruturaDeTalentos(); state.character.feats.sources[fonte]=[...new Set(talentos || [])]; return reconstruirTalentosSelecionados(); }
export function validarCatalogoDeTalentos(talentos) { const ids=new Set(), nomes=new Set(); for(const talento of talentos){if(!/^[a-z0-9_]+$/.test(talento.id)||ids.has(talento.id)||nomes.has(talento.nome.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase())||!talento.nome||!talento.descricao||!Array.isArray(talento.beneficios)||!talento.categorias.every(c=>categoriasValidas.includes(c))) throw new Error(`Talento inválido: ${talento.id}`);ids.add(talento.id);nomes.add(talento.nome.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase());} }
export function verificarRequisitosDoTalento(talento) { const requisitos=[]; const dados=talento.requisitos || {}; for(const requisito of dados.atributos || []){const valor=state.character.attributes[requisito.atributo];requisitos.push({nome:`${requisito.atributo.toUpperCase()} ${requisito.minimo}`,atendido:Number(valor?.base||0)+Number(valor?.species||0)>=requisito.minimo,verificacaoManual:false});} for(const requisito of dados.proficiencias || []) requisitos.push({nome:`Proficiência: ${requisito.id}`,atendido:(state.character.proficiencies?.[requisito.tipo]||[]).includes(requisito.id),verificacaoManual:false}); if(dados.nivelMinimo) requisitos.push({nome:`Nível ${dados.nivelMinimo}`,atendido:Number(state.character.level)>=dados.nivelMinimo,verificacaoManual:false}); return {atendido:requisitos.every(r=>r.atendido),requisitos}; }
export function podeSelecionarTalento(talento, catalogo) { normalizarEstruturaDeTalentos(); if(!catalogo.some(item=>item.id===talento.id)) return {sucesso:false,mensagem:'Talento não encontrado.'}; if(state.character.feats.selected.includes(talento.id)) return {sucesso:false,mensagem:'Talento já selecionado.'}; if(state.character.feats.sources.manual.length>=state.character.feats.manualLimit)return {sucesso:false,mensagem:'Limite manual de talentos atingido.'}; const resultado=verificarRequisitosDoTalento(talento);return resultado.atendido?{sucesso:true}:{sucesso:false,mensagem:'Requisitos não atendidos.',...resultado}; }
export function selecionarTalentoManual(talento,catalogo){const resultado=podeSelecionarTalento(talento,catalogo);if(!resultado.sucesso)return resultado;state.character.feats.sources.manual.push(talento.id);reconstruirTalentosSelecionados();return {sucesso:true};}
export function removerTalentoManual(id){normalizarEstruturaDeTalentos();if(!state.character.feats.sources.manual.includes(id))return false;state.character.feats.sources.manual=state.character.feats.sources.manual.filter(item=>item!==id);reconstruirTalentosSelecionados();return true;}
export function obterFontesDoTalento(id){normalizarEstruturaDeTalentos();return Object.entries(state.character.feats.sources).filter(([,lista])=>lista.includes(id)).map(([fonte])=>fonte);}
