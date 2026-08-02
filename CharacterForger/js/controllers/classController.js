import state from '../state.js';
import { saveState } from '../services/storage.js';
import { carregarDados } from '../services/dataService.js';
import {
    carregarPericias,
    encontrarPericiaPorId,
    definirPericiasDaFonte,
    obterPericiasDaFonte,
    validarPericiasDisponiveisDasClasses
} from '../services/skillsService.js';
import {
    definirArmasDaFonte,
    definirArmadurasDaFonte
} from '../services/proficienciesService.js';


export async function initClasses(){
    const select = document.getElementById('classSelect');
    const [classesData, skills] = await Promise.all([
        carregarDados('../data/classes.json'),
        carregarPericias()
    ]);

    validarPericiasDisponiveisDasClasses(classesData, skills);

    classesData.forEach(classe=>{

        const option = document.createElement('option');

        option.value = classe.id;

        option.textContent = classe.nome;

        select.appendChild(option);

    });

    if(state.character.class){

        select.value = state.character.class;

        const classe = classesData.find(item =>
            item.id === state.character.class
        );

        definirArmasDaFonte(
            state.character.proficiencies,
            'class',
            classe?.proficienciasArmas || []
        );
        definirArmadurasDaFonte(
            state.character.proficiencies,
            'class',
            classe?.proficienciasArmaduras || []
        );

        showClass(state.character.class, classesData);
        mostrarPericiasDaClasse(classe, skills);

    }

    select.addEventListener('change',()=>{

        state.character.class = select.value;

        const classeSelecionada = classesData.find(item => item.id === select.value);
        definirArmasDaFonte(state.character.proficiencies, 'class', classeSelecionada?.proficienciasArmas || []);
        definirArmadurasDaFonte(state.character.proficiencies, 'class', classeSelecionada?.proficienciasArmaduras || []);

        definirPericiasDaFonte(
            state.character.proficiencies,
            'class',
            []
        );

        saveState();

        showClass(select.value, classesData);

        const classe = classesData.find(item => item.id === select.value);

        mostrarPericiasDaClasse(classe, skills);

    });

}

function mostrarPericiasDaClasse(classe, skills) {
    const section = document.getElementById('classSkills');
    const options = document.getElementById('classSkillsOptions');

    if (!classe) {
        section.hidden = true;
        options.innerHTML = '';

        return;
    }

    const escolhas = normalizarEscolhasDaClasse(classe, skills);

    section.hidden = false;
    options.innerHTML = classe.periciasDisponiveis.map(id => {
        const pericia = encontrarPericiaPorId(id, skills);
        const marcada = escolhas.includes(id);

        return `
            <label class="class-skill-option">
                <input type="checkbox" value="${id}"${marcada ? ' checked' : ''}>
                <span>${pericia.nome}</span>
            </label>
        `;
    }).join('');

    options.querySelectorAll('input').forEach(input => {
        input.addEventListener('change', () => {
            const selecionadas = obterEscolhasSelecionadas(options);

            if (!validarEscolhasDaClasse(selecionadas, classe, skills)) {
                input.checked = false;
                atualizarEstadoDasOpcoes(options, classe.quantidadePericias);

                return;
            }

            definirPericiasDaFonte(
                state.character.proficiencies,
                'class',
                selecionadas
            );

            saveState();
            atualizarEstadoDasOpcoes(options, classe.quantidadePericias);
        });
    });

    atualizarEstadoDasOpcoes(options, classe.quantidadePericias);
}

function normalizarEscolhasDaClasse(classe, skills) {
    const escolhasAtuais = obterPericiasDaFonte(
        state.character.proficiencies,
        'class'
    );

    const escolhasValidas = escolhasAtuais.filter(id =>
        classe.periciasDisponiveis.includes(id) &&
        encontrarPericiaPorId(id, skills)
    );

    const escolhas = [...new Set(escolhasValidas)]
        .slice(0, classe.quantidadePericias);

    if (escolhas.length !== escolhasAtuais.length ||
        escolhas.some((id, index) => id !== escolhasAtuais[index])) {

        definirPericiasDaFonte(
            state.character.proficiencies,
            'class',
            escolhas
        );

        saveState();
    }

    return escolhas;
}

function obterEscolhasSelecionadas(options) {
    return [...options.querySelectorAll('input:checked')]
        .map(input => input.value);
}

function validarEscolhasDaClasse(escolhas, classe, skills) {
    return escolhas.length <= classe.quantidadePericias &&
        new Set(escolhas).size === escolhas.length &&
        escolhas.every(id =>
            classe.periciasDisponiveis.includes(id) &&
            encontrarPericiaPorId(id, skills)
        );
}

function atualizarEstadoDasOpcoes(options, quantidadePericias) {
    const escolhas = obterEscolhasSelecionadas(options);
    const atingiuLimite = escolhas.length >= quantidadePericias;

    options.querySelectorAll('input').forEach(input => {
        input.disabled = atingiuLimite && !input.checked;
    });

    document.getElementById('classSkillsCounter').textContent =
        `${escolhas.length} / ${quantidadePericias} escolhidas`;
}

function showClass(id, classesData){

    const info = document.getElementById('classInfo');

    const classe = classesData.find(c=>c.id===id);

    if(!classe){

        info.innerHTML = '<p>Selecione uma classe para ver os detalhes.</p>';

        return;

    }

    const con = state.character.attributes.con.base +
                state.character.attributes.con.species;

    const modCon = Math.floor((con - 10) / 2);

    const vidaInicial = classe.dadoVida + modCon;

    info.innerHTML = `

        <h3>${classe.nome}</h3>

        <p><strong>Descrição:</strong> ${classe.descricao}</p>

        <p><strong>Dado de Vida:</strong> d${classe.dadoVida}</p>

        <p><strong>Vida Inicial:</strong> ${vidaInicial}</p>

        <h4>Proficiências</h4>

        <ul>
            ${classe.profiencias.map(p=>`<li>${p}</li>`).join('')}
        </ul>

        <h4>Perícias Disponíveis</h4>

        <ul>
            ${classe.pericias.map(p=>`<li>${p}</li>`).join('')}
        </ul>

    `;

}
