import state from '../state.js';
import { saveState } from '../services/storage.js';
import { carregarDados } from '../services/dataService.js';
import {
    carregarPericias,
    encontrarPericiaPorId,
    definirPericiasDaFonte
} from '../services/skillsService.js';
import {
    garantirEstruturasDeBeneficios,
    definirFerramentasDaFonte,
    definirIdiomasDaFonte
} from '../services/proficienciesService.js';

export async function initBackground() {
    const select = document.getElementById('backgroundSelect');
    const [backgrounds, skills, tools, languages] = await Promise.all([
        carregarDados('../data/backgrounds.json'),
        carregarPericias(),
        carregarDados('../data/tools.json'),
        carregarDados('../data/languages.json')
    ]);

    backgrounds.forEach(background => {
        const option = document.createElement('option');

        option.value = background.id;
        option.textContent = background.nome;

        select.appendChild(option);
    });

    if (state.character.background) {
        select.value = state.character.background;
        const background = backgrounds.find(item =>
            item.id === state.character.background
        );

        atualizarBeneficiosBackground(background, languages);
        saveState();
        mostrarBackground(
            state.character.background,
            backgrounds,
            skills,
            tools,
            languages
        );
    }

    select.addEventListener('change', () => {
        state.character.background = select.value || null;

        const background = backgrounds.find(item =>
            item.id === state.character.background
        );

        atualizarBeneficiosBackground(background, languages);

        saveState();

        mostrarBackground(
            state.character.background,
            backgrounds,
            skills,
            tools,
            languages
        );
    });
}

function atualizarBeneficiosBackground(background, languagesCatalog) {
    const { proficiencies, languages } = garantirEstruturasDeBeneficios(
        state.character
    );

    definirPericiasDaFonte(
        proficiencies,
        'background',
        background ? background.pericias : []
    );

    definirFerramentasDaFonte(
        proficiencies,
        'background',
        background ? background.ferramentas : []
    );

    const idiomasAplicaveis = background
        ? background.idiomas.filter(idioma => {
            const language = languagesCatalog.find(item =>
                item.id === idioma
            );

            return !language?.escolha;
        })
        : [];

    definirIdiomasDaFonte(languages, 'background', idiomasAplicaveis);
}

function mostrarBackground(id, backgrounds, skills, tools, languages) {
    const info = document.getElementById('backgroundInfo');
    const background = backgrounds.find(item => item.id === id);

    if (!background) {
        info.innerHTML = '<p>Selecione um background para ver os detalhes.</p>';

        return;
    }

    info.innerHTML = `
        <h3>${background.nome}</h3>

        <p><strong>Descrição:</strong> ${background.descricao}</p>

        <h4>Perícias</h4>
        <ul>
            ${background.pericias.map(pericia => {
                const skill = encontrarPericiaPorId(pericia, skills);

                return `<li>${skill ? skill.nome : pericia}</li>`;
            }).join('')}
        </ul>

        <h4>Ferramentas</h4>
        <ul>
            ${background.ferramentas.length
                ? background.ferramentas.map(ferramenta => {
                    const tool = tools.find(item => item.id === ferramenta);

                    return `<li>${tool ? tool.nome : ferramenta}</li>`;
                }).join('')
                : '<li>Nenhuma</li>'}
        </ul>

        <h4>Idiomas</h4>
        <ul>
            ${background.idiomas.length
                ? background.idiomas.map(idioma => {
                    const language = languages.find(item => item.id === idioma);

                    return `<li>${language ? language.nome : idioma}</li>`;
                }).join('')
                : '<li>Nenhum</li>'}
        </ul>

        <p><strong>Talento:</strong> ${background.talento}</p>
    `;
}
