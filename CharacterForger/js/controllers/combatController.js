import state from '../state.js';
import { carregarDados } from '../services/dataService.js';
import { saveState } from '../services/storage.js';
import { rolarDado, rolarDados, rolarTeste } from '../services/diceService.js';
import { formatarDadosDano, obterEstatisticasDeAtaque } from '../services/attackService.js';
import { obterBonusDeProficiencia } from '../services/skillsService.js';
import {
    calcularMediaDadoVida,
    calcularClasseDeArmadura as calcularClasseDeArmaduraCentral,
    calcularVidaMaxima as calcularVidaMaximaDoPersonagem,
    normalizarNivel,
    obterGanhoDeVidaDoNivel
} from '../services/characterStatsService.js';
import { calcularModificador } from '../utils/modifier.js';
import { obterValoresDoAtributo } from '../services/characterStatsService.js';
import { possuiProficiênciaDeItem } from '../services/proficienciesService.js';

function obterTotalDoAtributo(atributo) {
    return obterValoresDoAtributo(atributo).total;
}

function formatarModificador(valor) {
    return valor >= 0 ? `+${valor}` : `${valor}`;
}

function obterClasseAtual(classes) {
    return classes.find(classe => classe.id === state.character.class);
}

function obterEspecieAtual(especies) {
    return especies.find(especie => especie.id === state.character.species);
}

function calcularVidaMaxima(classe) {
    return calcularVidaMaximaDoPersonagem(
        classe,
        state.character.level,
        obterTotalDoAtributo('con'),
        state.character.combat.hpLevels
    );
}

function obterEquipamentosDeDefesa(catalogo) {
    const equipados = (state.character.inventory?.items ?? [])
        .filter(entrada => entrada.equipped)
        .map(entrada => catalogo.find(item => item.id === entrada.itemId))
        .filter(Boolean);

    return {
        armadura: equipados.find(item => item.categoria === 'armadura' &&
            Number.isFinite(Number(item.caBase))) ?? null,
        escudo: equipados.find(item => item.categoria === 'escudo' &&
            Number.isFinite(Number(item.bonusCa))) ?? null
    };
}

function obterArmasEquipadas(catalogo) {
    return (state.character.inventory?.items ?? [])
        .filter(entrada => entrada.equipped)
        .map(entrada => ({ entrada, arma: catalogo.find(item => item.id === entrada.itemId) }))
        .filter(({ arma }) => arma?.categoria === 'arma' && arma.dano);
}

function obterAvisosDeProficiênciaDeDefesa(armadura, escudo) {
    return [armadura, escudo]
        .filter(item => item && !possuiProficiênciaDeItem(
            state.character.proficiencies,
            item
        ))
        .map(item => item.categoria === 'escudo'
            ? 'Você não possui proficiência com este escudo.'
            : 'Você não possui proficiência com esta armadura.');
}

function renderizarAtaques(armasEquipadas) {
    const container = document.getElementById('combatAttacks');
    container.innerHTML = armasEquipadas.length ? armasEquipadas.map(({ entrada, arma }) => {
        const estatisticas = obterEstatisticasDeAtaque(arma);
        const propriedades = arma.propriedades?.map(propriedade => propriedade.replace('_', ' ')).join(', ') || 'Nenhuma';
        const seletorVersatil = arma.versatil ? `<label>Modo de dano<select data-damage-mode><option value="normal">Uma mão — ${arma.dano.quantidade}d${arma.dano.dado}</option><option value="versatil">Duas mãos — ${arma.versatil.quantidade}d${arma.versatil.dado}</option></select></label>` : '';
        return `<article class="combat-attack-card" data-instance-id="${entrada.instanceId}"><div class="combat-attack-header"><h4>${arma.nome}</h4><span>${arma.tipoArma.replaceAll('_', ' ')}</span></div><div class="combat-attack-details"><span>Atributo: ${estatisticas.nomeAtributo}</span><span>Modificador do atributo: ${formatarModificador(estatisticas.modificador)}</span><span>Bônus de proficiência: ${formatarModificador(estatisticas.bonusDeProficiencia)}</span><span>Proficiência: ${estatisticas.proficiencia.possui ? 'Sim' : 'Não'}</span><span>Bônus de ataque: ${formatarModificador(estatisticas.bonusAtaque)}</span><span>Dano: ${formatarDadosDano(estatisticas.dano, estatisticas.modificador)}</span><span>Propriedades: ${propriedades}</span>${seletorVersatil}</div><div class="combat-attack-actions"><button type="button" class="attack-roll-button" data-action="attack" aria-label="Rolar ataque com ${arma.nome}">Rolar Ataque</button><button type="button" class="damage-roll-button" data-action="damage" aria-label="Rolar dano com ${arma.nome}">Rolar Dano</button></div><div class="attack-roll-result" aria-live="polite"></div><div class="damage-roll-result" aria-live="polite"></div></article>`;
    }).join('') : '<p class="combat-attack-empty">Equipe uma arma para disponibilizar ataques.</p>';
}

function configurarAtaques(armasEquipadas) {
    const container = document.getElementById('combatAttacks');
    container.onclick = event => {
        const botao = event.target.closest('button[data-action]'); if (!botao) return;
        const card = botao.closest('.combat-attack-card'); const registro = armasEquipadas.find(({ entrada }) => entrada.instanceId === card?.dataset.instanceId); if (!registro) return;
        const modo = card.querySelector('[data-damage-mode]')?.value || 'normal'; const estatisticas = obterEstatisticasDeAtaque(registro.arma, modo);
        if (botao.dataset.action === 'attack') { const resultado = rolarTeste(estatisticas.bonusAtaque); const area = card.querySelector('.attack-roll-result'); area.className = 'attack-roll-result'; if (resultado.critico) area.classList.add('natural-20'); if (resultado.falhaCritica) area.classList.add('natural-1'); area.innerHTML = `<strong>Resultado: ${resultado.total}</strong><span>1d20: ${resultado.dado} ${formatarModificador(resultado.modificador)}</span>${resultado.critico ? '<span>20 natural</span>' : resultado.falhaCritica ? '<span>1 natural</span>' : ''}`; }
        if (botao.dataset.action === 'damage') { const rolagem = rolarDados(estatisticas.dano.quantidade, estatisticas.dano.dado); const total = Math.max(0, rolagem.somaDados + estatisticas.modificador); card.querySelector('.damage-roll-result').innerHTML = `<strong>Dano: ${total} ${estatisticas.dano.tipo}</strong><span>${rolagem.resultados.join(' + ')} ${formatarModificador(estatisticas.modificador)}</span>`; }
    };
}

function calcularIniciativa() {
    return calcularModificador(obterTotalDoAtributo('dex'));
}

function ajustarVidaAtual(vidaMaxima) {
    if (vidaMaxima === null) {

        return;
    }

    const vidaAtual = state.character.combat.currentHp;

    if (vidaAtual === null || vidaAtual === undefined) {
        state.character.combat.currentHp = vidaMaxima;
        saveState();

        return;
    }

    if (Number(vidaAtual) > vidaMaxima) {
        state.character.combat.currentHp = vidaMaxima;
        saveState();
    }
}

function criarCard(titulo, conteudo, classe = '') {
    return `
        <article class="combat-stat-card ${classe}">
            <span class="combat-stat-label">${titulo}</span>
            ${conteudo}
        </article>
    `;
}

function criarSecaoVidaPorNivel(classe, nivel, modificadorConstituicao) {
    if (!classe || nivel < 2) {
        return '';
    }

    const niveis = [];

    for (let nivelAtual = 2; nivelAtual <= nivel; nivelAtual++) {
        const ganho = obterGanhoDeVidaDoNivel(
            classe,
            nivelAtual,
            state.character.combat.hpLevels
        );
        const detalhes = `
            <div class="combat-hp-level-details">
                <span>${ganho.metodo === 'rolagem' ? `Resultado do d${classe.dadoVida}:` : 'Valor médio:'} ${ganho.dado}</span>
                <span>Constituição: ${formatarModificador(modificadorConstituicao)}</span>
                <strong>Ganho total: ${ganho.dado + modificadorConstituicao}</strong>
            </div>
        `;

        niveis.push(`
            <article class="combat-hp-level-card ${ganho.confirmado ? 'combat-hp-confirmed' : ''} ${ganho.pendente ? 'combat-hp-pending' : ''}">
                <div class="combat-hp-level-header">
                    <h4>Nível ${nivelAtual}</h4>
                    <span>${ganho.incompativel
                        ? 'Escolha incompatível'
                        : (ganho.confirmado
                            ? `Método: ${ganho.metodo === 'rolagem' ? 'Rolagem' : 'Média'}`
                            : 'Escolha pendente')}</span>
                </div>
                ${ganho.incompativel
                    ? `<p class="combat-hp-warning">${ganho.aviso}</p>`
                    : ganho.confirmado
                        ? `${detalhes}<p class="combat-hp-confirmed-message">Escolha confirmada</p>`
                        : `
                            <div class="combat-hp-choice">
                                <p>Escolha como calcular a Vida deste nível.</p>
                                ${detalhes}
                                <div class="combat-hp-choice-actions">
                                    <button type="button" class="hp-level-roll-button" data-level="${nivelAtual}" aria-label="Rolar d${classe.dadoVida} no nível ${nivelAtual}">
                                        <i class="fa-solid fa-dice-d20" aria-hidden="true"></i>
                                        Rolar d${classe.dadoVida}
                                    </button>
                                    <button type="button" class="hp-level-average-button" data-level="${nivelAtual}" aria-label="Usar média ${ganho.dado} no nível ${nivelAtual}">
                                        Usar média: ${ganho.dado}
                                    </button>
                                </div>
                            </div>
                        `}
            </article>
        `);
    }

    return `
        <section class="combat-hp-levels" aria-labelledby="combatHpLevelsTitle">
            <h3 id="combatHpLevelsTitle">Vida por Nível</h3>
            <div class="combat-hp-level-list">${niveis.join('')}</div>
        </section>
    `;
}

function existemNiveisPendentes(classe, nivel) {
    if (!classe) {
        return false;
    }

    for (let nivelAtual = 2; nivelAtual <= nivel; nivelAtual++) {
        if (obterGanhoDeVidaDoNivel(
            classe,
            nivelAtual,
            state.character.combat.hpLevels
        ).pendente) {

            return true;
        }
    }

    return false;
}

function renderizarCombate(estatisticas) {
    const combatStats = document.getElementById('combatStats');
    const vidaIndefinida = estatisticas.vidaMaxima === null;
    const vidaAtual = vidaIndefinida
        ? ''
        : normalizarPontosDeVida(
            state.character.combat.currentHp
        );
    const possuiNiveisPendentes = existemNiveisPendentes(
        estatisticas.classe,
        estatisticas.nivel
    );
    const avisosDeDefesa = obterAvisosDeProficiênciaDeDefesa(
        estatisticas.armadura,
        estatisticas.escudo
    );

    combatStats.innerHTML = [
        criarCard('Vida', `
            <strong class="combat-stat-value">
                ${vidaIndefinida ? 'Não definida' : estatisticas.vidaMaxima}
            </strong>
            <span class="combat-hp-caption">Vida Máxima</span>
            ${possuiNiveisPendentes
                ? '<p class="combat-hp-warning">Existem níveis com escolha de Vida pendente. A média está sendo usada temporariamente.</p>'
                : ''}
            <label class="combat-hp-label" for="currentHp">Vida Atual</label>
            <div class="combat-hp-controls">
                <button type="button" id="decreaseHp" class="combat-hp-button" aria-label="Diminuir vida atual"${vidaIndefinida ? ' disabled' : ''}>-1</button>
                <input type="number" id="currentHp" class="combat-hp-input" min="0" value="${vidaAtual}"${vidaIndefinida ? ' disabled' : ''}>
                <button type="button" id="increaseHp" class="combat-hp-button" aria-label="Aumentar vida atual"${vidaIndefinida ? ' disabled' : ''}>+1</button>
            </div>
            <button type="button" id="restoreHp" class="combat-restore-button"${vidaIndefinida ? ' disabled' : ''}>Restaurar Vida</button>
        `, 'combat-stat-card-large'),
        criarCard('Classe de Armadura', `
            <strong class="combat-stat-value">${estatisticas.classeDeArmadura}</strong>
            <div class="combat-ca-details">
                <span>${estatisticas.armadura ? `${estatisticas.armadura.nome}: ${estatisticas.caDetalhada.base}` : `Base: ${estatisticas.caDetalhada.base}`}</span>
                ${!estatisticas.armadura || estatisticas.armadura.adicionaDestreza ? `<span>Destreza: ${formatarModificador(estatisticas.caDetalhada.bonusDestreza)}</span>` : ''}
                ${estatisticas.escudo ? `<span>${estatisticas.escudo.nome}: +${estatisticas.caDetalhada.bonusEscudo}</span>` : ''}
            </div>
            ${avisosDeDefesa.map(aviso => `
                <p class="combat-proficiency-warning">
                    <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
                    ${aviso}
                </p>
            `).join('')}
        `),
        criarCard('Iniciativa', `
            <strong class="combat-stat-value">${formatarModificador(estatisticas.iniciativa)}</strong>
            <button type="button" id="rollInitiative" class="combat-roll-button">Rolar Iniciativa</button>
            <div id="initiativeRollResult" class="combat-roll-result" aria-live="polite"></div>
        `),
        criarCard('Deslocamento', `
            <strong class="combat-stat-value">${estatisticas.deslocamento}</strong>
        `),
        criarCard('Bônus de Proficiência', `
            <strong class="combat-stat-value">${formatarModificador(estatisticas.bonusDeProficiencia)}</strong>
        `),
        criarCard('Pontos de Vida Temporários', `
            <label class="combat-hp-label" for="temporaryHp">PV Temporários</label>
            <input type="number" id="temporaryHp" class="combat-hp-input" min="0" value="${normalizarPontosDeVida(state.character.combat.temporaryHp)}">
        `),
        criarSecaoVidaPorNivel(
            estatisticas.classe,
            estatisticas.nivel,
            estatisticas.modificadorConstituicao
        )
    ].join('');
}

function normalizarPontosDeVida(valor, maximo = Infinity) {
    const pontosDeVida = Number.parseInt(valor, 10);
    const valorValido = Number.isNaN(pontosDeVida)
        ? 0
        : pontosDeVida;

    return Math.min(maximo, Math.max(0, valorValido));
}

function configurarControlesDeVida(vidaMaxima) {
    const diminuir = document.getElementById('decreaseHp');
    const aumentar = document.getElementById('increaseHp');
    const restaurar = document.getElementById('restoreHp');
    const vidaAtual = document.getElementById('currentHp');
    const vidaTemporaria = document.getElementById('temporaryHp');

    if (vidaMaxima !== null) {
        diminuir.addEventListener('click', () => {
            atualizarVidaAtual(
                normalizarPontosDeVida(
                    state.character.combat.currentHp,
                    vidaMaxima
                ) - 1,
                vidaMaxima,
                vidaAtual
            );
        });

        aumentar.addEventListener('click', () => {
            atualizarVidaAtual(
                normalizarPontosDeVida(
                    state.character.combat.currentHp,
                    vidaMaxima
                ) + 1,
                vidaMaxima,
                vidaAtual
            );
        });

        restaurar.addEventListener('click', () => {
            atualizarVidaAtual(vidaMaxima, vidaMaxima, vidaAtual);
        });

        vidaAtual.addEventListener('change', () => {
            atualizarVidaAtual(vidaAtual.value, vidaMaxima, vidaAtual);
        });
    }

    vidaTemporaria.addEventListener('change', () => {
        const valor = normalizarPontosDeVida(vidaTemporaria.value);

        state.character.combat.temporaryHp = valor;
        vidaTemporaria.value = valor;
        saveState();
    });
}

function atualizarVidaAtual(valor, vidaMaxima, campo) {
    const vidaAtual = normalizarPontosDeVida(valor, vidaMaxima);

    state.character.combat.currentHp = vidaAtual;
    campo.value = vidaAtual;
    saveState();
}

function configurarRolagemDeIniciativa(modificador) {
    const botao = document.getElementById('rollInitiative');

    botao.addEventListener('click', () => {
        const resultado = rolarTeste(modificador);
        const areaResultado = document.getElementById('initiativeRollResult');

        areaResultado.className = 'combat-roll-result';

        if (resultado.critico) {
            areaResultado.classList.add('natural-20');
        }

        if (resultado.falhaCritica) {
            areaResultado.classList.add('natural-1');
        }

        areaResultado.innerHTML = `
            <strong class="combat-roll-total">Resultado: ${resultado.total}</strong>
            <span class="combat-roll-details">1d20: ${resultado.dado} ${formatarModificador(resultado.modificador)}</span>
            ${resultado.critico
                ? '<span class="combat-roll-natural">20 natural</span>'
                : (resultado.falhaCritica
                    ? '<span class="combat-roll-natural">1 natural</span>'
                    : '')}
        `;
    });
}

function configurarNiveisDeVida(classe) {
    if (!classe) {
        return;
    }

    document.querySelectorAll('.hp-level-roll-button').forEach(botao => {
        botao.addEventListener('click', () => {
            const nivel = Number.parseInt(botao.dataset.level, 10);

            if (state.character.combat.hpLevels[nivel]?.confirmado) {
                return;
            }

            if (!window.confirm(
                `Você deseja rolar o dado de vida para o nível ${nivel}?\n\nEssa escolha será permanente e só poderá ser apagada ao resetar o personagem.`
            )) {

                return;
            }

            state.character.combat.hpLevels[nivel] = {
                metodo: 'rolagem',
                dado: rolarDado(classe.dadoVida),
                dadoVida: classe.dadoVida,
                confirmado: true
            };
            saveState();
            initCombat();
        });
    });

    document.querySelectorAll('.hp-level-average-button').forEach(botao => {
        botao.addEventListener('click', () => {
            const nivel = Number.parseInt(botao.dataset.level, 10);

            if (state.character.combat.hpLevels[nivel]?.confirmado) {
                return;
            }

            if (!window.confirm(
                `Você deseja usar a média fixa para o nível ${nivel}?\n\nEssa escolha será permanente e só poderá ser apagada ao resetar o personagem.`
            )) {

                return;
            }

            state.character.combat.hpLevels[nivel] = {
                metodo: 'media',
                dado: calcularMediaDadoVida(classe.dadoVida),
                dadoVida: classe.dadoVida,
                confirmado: true
            };
            saveState();
            initCombat();
        });
    });
}

export async function initCombat() {
    const combatStats = document.getElementById('combatStats');

    if (!combatStats) {
        console.error('Área de estatísticas de combate não encontrada.');
        return;
    }

    const [classes, especies, itens] = await Promise.all([
        carregarDados('../data/classes.json'),
        carregarDados('../data/species.json'),
        carregarDados('../data/items.json')
    ]);
    const classe = obterClasseAtual(classes);
    const especie = obterEspecieAtual(especies);
    const vidaMaxima = calcularVidaMaxima(classe);
    const iniciativa = calcularIniciativa();
    const nivel = normalizarNivel(state.character.level);
    const modificadorConstituicao = calcularModificador(
        obterTotalDoAtributo('con')
    );
    const equipamentosDeDefesa = obterEquipamentosDeDefesa(itens);
    const armasEquipadas = obterArmasEquipadas(itens);
    const caDetalhada = calcularClasseDeArmaduraCentral({
        modificadorDestreza: iniciativa,
        ...equipamentosDeDefesa
    });

    ajustarVidaAtual(vidaMaxima);

    renderizarCombate({
        vidaMaxima,
        classe,
        nivel,
        modificadorConstituicao,
        classeDeArmadura: caDetalhada.total,
        caDetalhada,
        ...equipamentosDeDefesa,
        iniciativa,
        deslocamento: especie?.deslocamento ?? 'Não definido',
        bonusDeProficiencia: obterBonusDeProficiencia()
    });
    configurarControlesDeVida(vidaMaxima);
    configurarRolagemDeIniciativa(iniciativa);
    configurarNiveisDeVida(classe);
    renderizarAtaques(armasEquipadas);
    configurarAtaques(armasEquipadas);
}
