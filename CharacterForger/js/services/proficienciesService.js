export function garantirEstruturasDeBeneficios(character) {
    if (!character.proficiencies ||
        typeof character.proficiencies !== 'object') {

        character.proficiencies = {};
    }

    const proficiencies = character.proficiencies;

    for (const key of ['skills', 'tools', 'weapons', 'armors']) {
        if (!Array.isArray(proficiencies[key])) {
            proficiencies[key] = [];
        }
    }

    if (!proficiencies.sources ||
        typeof proficiencies.sources !== 'object') {

        proficiencies.sources = {};
    }

    for (const source of ['background', 'class', 'legacy']) {
        if (!proficiencies.sources[source] ||
            typeof proficiencies.sources[source] !== 'object') {

            proficiencies.sources[source] = {};
        }

        for (const key of ['skills', 'tools', 'weapons', 'armors']) {
            if (!Array.isArray(proficiencies.sources[source][key])) {
                proficiencies.sources[source][key] = [];
            }
        }
    }

    if (Array.isArray(character.languages)) {
        character.languages = {
            all: [],
            sources: {
                legacy: [...new Set(character.languages)]
            }
        };
    }

    if (!character.languages ||
        typeof character.languages !== 'object') {

        character.languages = {};
    }

    const languages = character.languages;

    if (!Array.isArray(languages.all)) {
        languages.all = [];
    }

    if (!languages.sources || typeof languages.sources !== 'object') {
        languages.sources = {};
    }

    for (const source of ['background', 'species', 'class']) {
        if (!Array.isArray(languages.sources[source])) {
            languages.sources[source] = [];
        }
    }

    return { proficiencies, languages };
}

export function definirProficiênciasDeCombateDaFonte(proficiencies, fonte, tipo, valores) {
    if (!proficiencies || typeof proficiencies !== 'object' ||
        !['weapons', 'armors'].includes(tipo)) {

        return [];
    }

    if (!proficiencies.sources || typeof proficiencies.sources !== 'object') {
        proficiencies.sources = {};
    }

    if (!proficiencies.sources[fonte] ||
        typeof proficiencies.sources[fonte] !== 'object') {

        proficiencies.sources[fonte] = {};
    }

    proficiencies.sources[fonte][tipo] = Array.isArray(valores)
        ? [...new Set(valores)]
        : [];

    return reconstruirProficiênciasDeCombate(proficiencies, tipo);
}

export function possuiProficiênciaDeItem(proficiencies, item) {
    if (!item || !['arma', 'armadura', 'escudo'].includes(item.categoria)) {
        return false;
    }

    const tipo = item.categoria === 'arma' ? 'weapons' : 'armors';
    const lista = proficiencies?.[tipo] || [];
    return lista.includes(item?.grupoProficiencia) || lista.includes(item?.id);
}

export function obterArmasDaFonte(proficiencies, fonte) {
    const armas = proficiencies?.sources?.[fonte]?.weapons;

    return Array.isArray(armas) ? [...armas] : [];
}

export function definirArmasDaFonte(proficiencies, fonte, armas) {
    return definirProficiênciasDeCombateDaFonte(
        proficiencies,
        fonte,
        'weapons',
        armas
    );
}

export function obterArmadurasDaFonte(proficiencies, fonte) {
    const armaduras = proficiencies?.sources?.[fonte]?.armors;

    return Array.isArray(armaduras) ? [...armaduras] : [];
}

export function definirArmadurasDaFonte(proficiencies, fonte, armaduras) {
    return definirProficiênciasDeCombateDaFonte(
        proficiencies,
        fonte,
        'armors',
        armaduras
    );
}

export function reconstruirArmas(proficiencies) {
    return reconstruirProficiênciasDeCombate(proficiencies, 'weapons');
}

export function reconstruirArmaduras(proficiencies) {
    return reconstruirProficiênciasDeCombate(proficiencies, 'armors');
}

function reconstruirProficiênciasDeCombate(proficiencies, tipo) {
    if (!proficiencies?.sources) {
        return [];
    }

    proficiencies[tipo] = [
        ...new Set(
            Object.values(proficiencies.sources)
                .flatMap(origem => origem[tipo] || [])
        )
    ];

    return proficiencies[tipo];
}

export function definirFerramentasDaFonte(proficiencies, source, tools) {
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

    proficiencies.sources[source].tools = Array.isArray(tools)
        ? [...new Set(tools)]
        : [];

    return reconstruirFerramentas(proficiencies);
}

export function obterFerramentasDaFonte(proficiencies, source) {
    const tools = proficiencies?.sources?.[source]?.tools;

    return Array.isArray(tools) ? [...tools] : [];
}

export function reconstruirFerramentas(proficiencies) {
    if (!proficiencies?.sources) {
        return [];
    }

    proficiencies.tools = [
        ...new Set(
            Object.values(proficiencies.sources)
                .flatMap(source => source.tools || [])
        )
    ];

    return proficiencies.tools;
}

export function definirIdiomasDaFonte(languages, source, idiomas) {
    if (!languages || typeof languages !== 'object') {
        return [];
    }

    if (!languages.sources || typeof languages.sources !== 'object') {
        languages.sources = {};
    }

    languages.sources[source] = Array.isArray(idiomas)
        ? [...new Set(idiomas)]
        : [];

    return reconstruirIdiomas(languages);
}

export function obterIdiomasDaFonte(languages, source) {
    const idiomas = languages?.sources?.[source];

    return Array.isArray(idiomas) ? [...idiomas] : [];
}

export function reconstruirIdiomas(languages) {
    if (!languages?.sources) {
        return [];
    }

    languages.all = [
        ...new Set(Object.values(languages.sources).flat())
    ];

    return languages.all;
}
