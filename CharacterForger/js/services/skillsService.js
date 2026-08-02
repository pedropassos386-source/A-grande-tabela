import { carregarDados } from './dataService.js';
import state from '../state.js';
import { obterValoresDoAtributo } from './characterStatsService.js';

let skillsCache = null;

export async function carregarPericias() {
    if (!skillsCache) {
        skillsCache = await carregarDados('../data/skills.json');
    }

    return skillsCache;
}

export function encontrarPericiaPorId(id, skills = skillsCache || []) {
    return skills.find(skill => skill.id === id);
}

export function obterAtributoDaPericia(id, skills = skillsCache || []) {
    return encontrarPericiaPorId(id, skills)?.atributo ?? null;
}

export function obterModificadorDoAtributoDaPericia(
    id,
    skills = skillsCache || []
) {
    const atributo = obterAtributoDaPericia(id, skills);
    if (!atributo) {
        return null;
    }

    return obterValoresDoAtributo(atributo).modifier;
}

export function obterBonusDeProficiencia(nivel = state.character.level) {
    const nivelValido = Math.min(20, Math.max(1, Number(nivel) || 1));

    return 2 + Math.floor((nivelValido - 1) / 4);
}

export function possuiProficiencia(id) {
    return state.character.proficiencies?.skills?.includes(id) ?? false;
}

export function definirPericiasDaFonte(proficiencies, source, skills) {
    if (!proficiencies || typeof proficiencies !== 'object') {
        return [];
    }

    if (!proficiencies.sources ||
        typeof proficiencies.sources !== 'object') {
        proficiencies.sources = {};
    }

    if (!proficiencies.sources[source] ||
        typeof proficiencies.sources[source] !== 'object') {
        proficiencies.sources[source] = {};
    }

    proficiencies.sources[source].skills = Array.isArray(skills)
        ? [...new Set(skills)]
        : [];

    return reconstruirPericias(proficiencies);
}

export function obterPericiasDaFonte(proficiencies, source) {
    const skills = proficiencies?.sources?.[source]?.skills;

    return Array.isArray(skills) ? [...skills] : [];
}

export function periciaEFornecidaPelaFonte(
    proficiencies,
    source,
    skillId
) {
    return obterPericiasDaFonte(proficiencies, source)
        .includes(skillId);
}

export function validarPericiasDisponiveisDasClasses(classes, skills) {
    const skillsIds = new Set(skills.map(skill => skill.id));

    for (const classe of classes) {
        const pericias = classe.periciasDisponiveis;
        const quantidade = classe.quantidadePericias;

        if (!Array.isArray(pericias)) {
            throw new Error(
                `Classe sem perícias disponíveis: ${classe.id}`
            );
        }

        if (new Set(pericias).size !== pericias.length) {
            throw new Error(
                `Classe com perícias duplicadas: ${classe.id}`
            );
        }

        if (!Number.isInteger(quantidade) || quantidade < 1 ||
            quantidade > pericias.length) {
            throw new Error(
                `Quantidade de perícias inválida: ${classe.id}`
            );
        }

        for (const periciaId of pericias) {
            if (!skillsIds.has(periciaId)) {
                throw new Error(
                    `Perícia inexistente na classe ${classe.id}: ${periciaId}`
                );
            }
        }
    }

    return true;
}

export function calcularModificadorFinalDaPericia(
    id,
    skills = skillsCache || []
) {
    const modificadorDoAtributo =
        obterModificadorDoAtributoDaPericia(id, skills);

    if (modificadorDoAtributo === null) {
        return null;
    }

    return modificadorDoAtributo +
        (possuiProficiencia(id) ? obterBonusDeProficiencia() : 0);
}

export function reconstruirPericias(proficiencies) {
    if (!proficiencies?.sources) {
        return [];
    }

    const skills = [
        ...new Set(
            Object.values(proficiencies.sources)
                .flatMap(source => source.skills || [])
        )
    ];

    proficiencies.skills = skills;

    return skills;
}
