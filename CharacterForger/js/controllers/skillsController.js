import {
    carregarPericias,
    obterModificadorDoAtributoDaPericia,
    obterBonusDeProficiencia,
    possuiProficiencia,
    calcularModificadorFinalDaPericia
} from '../services/skillsService.js';
import { rolarTeste } from '../services/diceService.js';
import state from '../state.js';

const nomesAtributos = {
    str: 'Força',
    dex: 'Destreza',
    con: 'Constituição',
    int: 'Inteligência',
    wis: 'Sabedoria',
    cha: 'Carisma'
};

export async function initSkills() {
    const lista = document.getElementById('skillsList');
    const busca = document.getElementById('skillsSearch');
    const filtros = document.querySelectorAll('.skills-filter');

    if (!lista || !busca || !filtros.length) {
        return;
    }

    const skills = await carregarPericias();
    const resultados = new Map();
    let filtroAtivo = 'all';

    atualizarResumo(skills);

    function renderizarPericias() {
        const termoBusca = normalizarTexto(busca.value);
        const periciasFiltradas = skills.filter(skill => {
            const correspondeBusca = normalizarTexto(skill.nome)
                .includes(termoBusca);
            const proficiente = possuiProficiencia(skill.id);
            const correspondeFiltro = filtroAtivo === 'all' ||
                (filtroAtivo === 'proficient' && proficiente) ||
                (filtroAtivo === 'not-proficient' && !proficiente);

            return correspondeBusca && correspondeFiltro;
        });

        if (!periciasFiltradas.length) {
            lista.innerHTML =
                '<p class="skills-empty">Nenhuma perícia encontrada.</p>';

            return;
        }

        lista.innerHTML = periciasFiltradas.map(skill =>
            criarCardDePericia(skill, skills, resultados.get(skill.id))
        ).join('');
    }

    busca.addEventListener('input', renderizarPericias);

    filtros.forEach(botao => {
        botao.addEventListener('click', () => {
            filtroAtivo = botao.dataset.filter;

            filtros.forEach(item => {
                item.classList.toggle('active', item === botao);
            });

            renderizarPericias();
        });
    });

    lista.addEventListener('click', event => {
        const botao = event.target.closest('.skill-roll-button');

        if (!botao) {
            return;
        }

        const skill = skills.find(item =>
            item.id === botao.dataset.skillId
        );

        if (!skill) {
            return;
        }

        const modificador = calcularModificadorFinalDaPericia(
            skill.id,
            skills
        );
        const resultado = rolarTeste(modificador);

        resultados.set(skill.id, resultado);
        exibirResultadoDaRolagem(botao, skill.id, resultado);
    });

    renderizarPericias();
}

function atualizarResumo(skills) {
    const bonus = obterBonusDeProficiencia();
    const proficiencias = new Set(
        state.character.proficiencies?.skills || []
    );
    const quantidade = skills.filter(skill =>
        proficiencias.has(skill.id)
    ).length;

    document.getElementById('proficiencyBonus').textContent =
        formatarModificador(bonus);
    document.getElementById('proficientSkillsCount').textContent = quantidade;
}

function criarCardDePericia(skill, skills, resultado) {
    const modificadorAtributo =
        obterModificadorDoAtributoDaPericia(skill.id, skills);
    const bonusDeProficiencia = obterBonusDeProficiencia();
    const proficiente = possuiProficiencia(skill.id);
    const modificadorFinal =
        calcularModificadorFinalDaPericia(skill.id, skills);
    const origens = obterOrigensDaPericia(skill.id);

    return `
        <article class="skill-card${proficiente ? ' proficiente' : ''}">
            <div>
                <h3>${skill.nome}</h3>
                <p>Atributo: ${nomesAtributos[skill.atributo]}</p>
                <div class="skill-calculation">
                    <span>Modificador do atributo: ${formatarModificador(modificadorAtributo)}</span>
                    <span>Bônus de proficiência: ${formatarModificador(proficiente ? bonusDeProficiencia : 0)}</span>
                </div>
                <p class="skill-origin">Origem: ${origens.join(' e ') || 'Nenhuma'}</p>
            </div>

            <div class="skill-result" title="Modificador do atributo: ${formatarModificador(modificadorAtributo)}. Bônus de proficiência: ${formatarModificador(bonusDeProficiencia)}.">
                <strong>Modificador final: ${formatarModificador(modificadorFinal)}</strong>
                <span>${proficiente ? '✓ Proficiente' : 'Não proficiente'}</span>
            </div>

            <button
                type="button"
                class="skill-roll-button"
                data-skill-id="${skill.id}"
                aria-label="Rolar teste de ${skill.nome}">
                <i class="fa-solid fa-dice-d20"></i>
                Rolar
            </button>

            <div
                class="skill-roll-result"
                data-roll-result="${skill.id}"
                aria-live="polite">${formatarResultadoDaRolagem(resultado)}</div>
        </article>
    `;
}

function exibirResultadoDaRolagem(botao, skillId, resultado) {
    const card = botao.closest('.skill-card');
    const areaResultado = card.querySelector(
        `[data-roll-result="${skillId}"]`
    );

    areaResultado.className = 'skill-roll-result';

    if (resultado.critico) {
        areaResultado.classList.add('natural-20');
    }

    if (resultado.falhaCritica) {
        areaResultado.classList.add('natural-1');
    }

    areaResultado.innerHTML = formatarResultadoDaRolagem(resultado);
}

function formatarResultadoDaRolagem(resultado) {
    if (!resultado) {
        return '';
    }

    const indicacaoNatural = resultado.critico
        ? '<span class="skill-roll-natural">20 natural</span>'
        : (resultado.falhaCritica
            ? '<span class="skill-roll-natural">1 natural</span>'
            : '');

    return `
        <strong class="skill-roll-total">Resultado: ${resultado.total}</strong>
        <span class="skill-roll-details">1d20: ${resultado.dado} ${formatarOperacaoDoModificador(resultado.modificador)}</span>
        ${indicacaoNatural}
    `;
}

function obterOrigensDaPericia(skillId) {
    const sources = state.character.proficiencies?.sources || {};

    return Object.entries(sources)
        .filter(([, source]) => Array.isArray(source?.skills) &&
            source.skills.includes(skillId))
        .map(([source]) => formatarNomeDaFonte(source));
}

function formatarNomeDaFonte(source) {
    const nomes = {
        background: 'Background',
        class: 'Classe',
        legacy: 'Legado'
    };

    if (nomes[source]) {
        return nomes[source];
    }

    return source
        .replace(/[_-]+/g, ' ')
        .replace(/\b\w/g, letra => letra.toUpperCase());
}

function normalizarTexto(texto) {
    return texto
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
}

function formatarModificador(modificador) {
    return modificador >= 0 ? `+${modificador}` : modificador;
}

function formatarOperacaoDoModificador(modificador) {
    return modificador >= 0
        ? `+ ${modificador}`
        : `- ${Math.abs(modificador)}`;
}
