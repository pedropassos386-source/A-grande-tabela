import state from '../state.js';
import { obterBonusDeProficiencia } from './skillsService.js';
import { obterValoresDoAtributo } from './characterStatsService.js';
import { possuiProficiênciaDeItem } from './proficienciesService.js';

const nomesAtributos = { str: 'Força', dex: 'Destreza' };
function modificadorDoAtributo(atributo) { return obterValoresDoAtributo(atributo).modifier; }
export function obterAtributoDaArma(arma) { const str = modificadorDoAtributo('str'); const dex = modificadorDoAtributo('dex'); if (arma.propriedades?.includes('acuidade')) return dex > str ? 'dex' : 'str'; return arma.atributoAtaque === 'dex' ? 'dex' : 'str'; }
export function verificarProficienciaComArma(arma) { const proficiente = possuiProficiênciaDeItem(state.character.proficiencies, arma); return { definida: true, proficiente, possui: proficiente }; }
export function obterEstatisticasDeAtaque(arma, modo = 'normal') { const atributo = obterAtributoDaArma(arma); const modificador = modificadorDoAtributo(atributo); const proficiencia = verificarProficienciaComArma(arma); const bonusDeProficiencia = proficiencia.possui ? obterBonusDeProficiencia() : 0; const dano = modo === 'versatil' && arma.versatil ? { ...arma.versatil, tipo: arma.dano.tipo } : arma.dano; return { atributo, nomeAtributo: nomesAtributos[atributo], modificador, proficiencia, bonusDeProficiencia, bonusAtaque: modificador + bonusDeProficiencia, dano }; }
export function formatarDadosDano(dano, modificador) { return `${dano.quantidade}d${dano.dado} ${modificador >= 0 ? '+' : '-'} ${Math.abs(modificador)} ${dano.tipo}`; }
