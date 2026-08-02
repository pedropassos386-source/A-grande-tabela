import { calcularModificador } from '../utils/modifier.js';
import state from '../state.js';

const atributosValidos = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

export function obterValoresDoAtributo(attributeId) {
    if (!atributosValidos.includes(attributeId)) {
        throw new Error(`Atributo inválido: ${attributeId}`);
    }

    const atributo = state.character.attributes[attributeId];
    const base = Number(atributo?.base ?? 8);
    const species = Number(atributo?.species ?? 0);
    const effects = 0;
    const total = base + species + effects;

    return { base, species, effects, total, modifier: calcularModificador(total), breakdown: [] };
}

export function normalizarNivel(nivel) {
    const nivelNumerico = Number.parseInt(nivel, 10) || 1;

    return Math.min(20, Math.max(1, nivelNumerico));
}

export function calcularMediaDadoVida(dadoVida) {
    const dado = Number(dadoVida);

    return Number.isFinite(dado) && dado > 0
        ? Math.floor(dado / 2) + 1
        : 0;
}

export function calcularClasseDeArmadura({
    modificadorDestreza = 0,
    armadura = null,
    escudo = null
} = {}) {
    const destreza = Number(modificadorDestreza) || 0;
    const possuiArmadura = armadura?.categoria === 'armadura' &&
        Number.isFinite(Number(armadura.caBase));
    const base = possuiArmadura ? Number(armadura.caBase) : 10;
    let bonusDestreza = destreza;

    if (possuiArmadura && !armadura.adicionaDestreza) {
        bonusDestreza = 0;
    } else if (possuiArmadura && armadura.limiteDestreza !== null &&
        armadura.limiteDestreza !== undefined) {
        bonusDestreza = Math.min(destreza, Number(armadura.limiteDestreza));
    }

    const bonusEscudo = escudo?.categoria === 'escudo'
        ? Number(escudo.bonusCa) || 0
        : 0;

    return {
        total: base + bonusDestreza + bonusEscudo,
        base,
        bonusDestreza,
        bonusEscudo,
        tipo: possuiArmadura ? armadura.tipoArmadura : 'sem_armadura'
    };
}

export function obterGanhoDeVidaDoNivel(classe, nivel, hpLevels = {}) {
    const dadoVida = Number(classe?.dadoVida);
    const mediaDadoVida = calcularMediaDadoVida(dadoVida);
    const registro = hpLevels?.[nivel];

    if (!Number.isFinite(dadoVida) || dadoVida <= 0 || nivel < 2) {
        return null;
    }

    if (registro?.confirmado === true &&
        registro.dadoVida !== dadoVida) {

        return {
            metodo: 'media',
            dado: mediaDadoVida,
            confirmado: false,
            pendente: true,
            incompativel: true,
            aviso: `Esta escolha foi feita usando d${registro.dadoVida} e não é válida para a Classe atual, que utiliza d${dadoVida}. Para trocar definitivamente o dado de vida usado, é necessário resetar o personagem.`
        };
    }

    if (registro?.confirmado === true &&
        registro.metodo === 'rolagem' &&
        registro.dadoVida === dadoVida &&
        Number.isInteger(registro.dado) &&
        registro.dado >= 1 && registro.dado <= dadoVida) {

        return {
            metodo: 'rolagem',
            dado: registro.dado,
            confirmado: true,
            pendente: false,
            incompativel: false,
            aviso: null
        };
    }

    if (registro?.confirmado === true && registro.metodo === 'media') {
        return {
            metodo: 'media',
            dado: mediaDadoVida,
            confirmado: true,
            pendente: false,
            incompativel: false,
            aviso: null
        };
    }

    if (registro?.confirmado === true) {
        return {
            metodo: 'media',
            dado: mediaDadoVida,
            confirmado: false,
            pendente: true,
            incompativel: true,
            aviso: 'A escolha salva não possui um resultado válido e não pode ser alterada sem resetar o personagem.'
        };
    }

    return {
        metodo: 'media',
        dado: mediaDadoVida,
        confirmado: false,
        pendente: true,
        incompativel: false,
        aviso: null
    };
}

export function calcularVidaMaxima(
    classe,
    nivel,
    constituicao,
    hpLevels = {}
) {
    const dadoVida = Number(classe?.dadoVida);

    if (!Number.isFinite(dadoVida) || dadoVida <= 0) {
        return null;
    }

    const nivelNormalizado = normalizarNivel(nivel);
    const modificadorConstituicao = calcularModificador(
        Number(constituicao) || 0
    );
    let vidaMaxima = dadoVida + modificadorConstituicao;

    for (let nivelAtual = 2; nivelAtual <= nivelNormalizado; nivelAtual++) {
        const ganho = obterGanhoDeVidaDoNivel(
            classe,
            nivelAtual,
            hpLevels
        );

        vidaMaxima += ganho.dado + modificadorConstituicao;
    }

    return Math.max(1, vidaMaxima);
}
