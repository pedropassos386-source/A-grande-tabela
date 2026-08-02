import state from '../state.js';
import { resetState, saveState } from '../services/storage.js';
import { carregarDados } from '../services/dataService.js';
import { calcularModificador } from '../utils/modifier.js';
import { obterValoresDoAtributo } from '../services/characterStatsService.js';
import { alternarTema, obterTemaAtual } from '../services/themeService.js';

const atributos = [
    { id: 'str', nome: 'FOR' },
    { id: 'dex', nome: 'DES' },
    { id: 'con', nome: 'CON' },
    { id: 'int', nome: 'INT' },
    { id: 'wis', nome: 'SAB' },
    { id: 'cha', nome: 'CAR' }
];

export async function initHome() {
    const elementos = obterElementos();

    if (!elementos) {
        console.error('Elementos da Home não encontrados.');
        return;
    }

    const [especies, classes, backgrounds] = await Promise.all([
        carregarDados('../data/species.json'),
        carregarDados('../data/classes.json'),
        carregarDados('../data/backgrounds.json')
    ]);
    const catalogos = { especies, classes, backgrounds };

    restaurarCampos(elementos);
    atualizarHome(elementos, catalogos);
    configurarCampos(elementos, catalogos);
    configurarAtalhos();
    configurarResetDoPersonagem();
    configurarControleDeTema();
}

function configurarControleDeTema() {
    const botao = document.getElementById('themeToggle');

    if (!botao) return;

    const atualizar = () => {
        const claro = obterTemaAtual() === 'light';
        document.getElementById('themeName').textContent = claro ? 'Modo Claro' : 'Modo Noturno';
        document.getElementById('themeToggleText').textContent = claro ? 'Usar modo noturno' : 'Usar modo claro';
        botao.setAttribute('aria-label', claro ? 'Ativar modo noturno' : 'Ativar modo claro');
        botao.setAttribute('aria-pressed', String(claro));
        botao.dataset.theme = claro ? 'light' : 'dark';
        botao.querySelector('i').className = `fa-solid ${claro ? 'fa-moon' : 'fa-sun'}`;
    };

    botao.onclick = () => alternarTema();
    window.addEventListener('themechange', atualizar);
    atualizar();
}

function obterElementos() {
    const elementos = {
        nome: document.getElementById('characterName'),
        nivel: document.getElementById('characterLevel'),
        saudacao: document.getElementById('homeGreeting'),
        especie: document.getElementById('homeSpecies'),
        classe: document.getElementById('homeClass'),
        background: document.getElementById('homeBackground'),
        nivelResumo: document.getElementById('homeLevel'),
        textoProgresso: document.getElementById('homeProgressText'),
        barraProgresso: document.getElementById('homeProgressBar'),
        trilhaProgresso: document.querySelector('.home-progress-track'),
        pendencias: document.getElementById('homePendingList'),
        atributos: document.getElementById('homeAttributes')
    };

    return Object.values(elementos).every(Boolean) ? elementos : null;
}

function restaurarCampos(elementos) {
    const nivel = normalizarNivel(state.character.level);

    elementos.nome.value = state.character.name || '';
    elementos.nivel.value = nivel;

    if (state.character.level !== nivel) {
        state.character.level = nivel;
        saveState();
    }
}

function configurarCampos(elementos, catalogos) {
    elementos.nome.addEventListener('input', () => {
        state.character.name = elementos.nome.value;
        saveState();
        atualizarHome(elementos, catalogos);
    });

    elementos.nivel.addEventListener('input', () => {
        const nivel = normalizarNivel(elementos.nivel.value);

        state.character.level = nivel;
        elementos.nivel.value = nivel;
        saveState();
        atualizarHome(elementos, catalogos);
    });
}

function normalizarNivel(valor) {
    const nivel = Number.parseInt(valor, 10);

    if (Number.isNaN(nivel)) {
        return 1;
    }

    return Math.min(20, Math.max(1, nivel));
}

function atualizarHome(elementos, catalogos) {
    atualizarSaudacao(elementos.saudacao);
    atualizarResumo(elementos, catalogos);
    atualizarProgresso(elementos, catalogos.classes);
    atualizarPendencias(elementos.pendencias, catalogos.classes);
    atualizarAtributos(elementos.atributos);
}

function atualizarSaudacao(elemento) {
    const nome = state.character.name.trim();

    elemento.textContent = nome
        ? `Bem-vindo, ${nome}`
        : 'Bem-vindo ao Character Forge';
}

function atualizarResumo(elementos, catalogos) {
    elementos.especie.textContent = obterNomeDoCatalogo(
        catalogos.especies,
        state.character.species,
        'Não definida'
    );
    elementos.classe.textContent = obterNomeDoCatalogo(
        catalogos.classes,
        state.character.class,
        'Não definida'
    );
    elementos.background.textContent = obterNomeDoCatalogo(
        catalogos.backgrounds,
        state.character.background,
        'Não definido'
    );
    elementos.nivelResumo.textContent = normalizarNivel(state.character.level);
}

function obterNomeDoCatalogo(catalogo, id, padrao) {
    return catalogo.find(item => item.id === id)?.nome ?? padrao;
}

function obterConclusoes(classes) {
    const classe = classes.find(item => item.id === state.character.class);
    const periciasDaClasse =
        state.character.proficiencies?.sources?.class?.skills ?? [];

    return {
        nome: Boolean(state.character.name.trim()),
        especie: Boolean(state.character.species),
        classe: Boolean(classe),
        background: Boolean(state.character.background),
        atributos: Object.values(state.character.attributes)
            .some(atributo => Number(atributo.base ?? 8) !== 8),
        periciasDaClasse: Boolean(classe) &&
            periciasDaClasse.length >= classe.quantidadePericias
    };
}

function atualizarProgresso(elementos, classes) {
    const conclusoes = obterConclusoes(classes);
    const total = Object.keys(conclusoes).length;
    const concluidos = Object.values(conclusoes)
        .filter(Boolean)
        .length;
    const percentual = Math.round((concluidos / total) * 100);

    elementos.textoProgresso.textContent = `${percentual}%`;
    elementos.barraProgresso.style.width = `${percentual}%`;
    elementos.trilhaProgresso.setAttribute('aria-valuenow', percentual);
}

function atualizarPendencias(elemento, classes) {
    const conclusoes = obterConclusoes(classes);
    const mensagens = [];

    if (!conclusoes.nome) {
        mensagens.push('Defina o nome do personagem.');
    }

    if (!conclusoes.especie) {
        mensagens.push('Escolha uma Espécie.');
    }

    if (!conclusoes.classe) {
        mensagens.push('Escolha uma Classe.');
    }

    if (!conclusoes.background) {
        mensagens.push('Escolha um Background.');
    }

    if (!conclusoes.atributos) {
        mensagens.push('Distribua seus Atributos.');
    }

    if (conclusoes.classe && !conclusoes.periciasDaClasse) {
        mensagens.push('Escolha as Perícias da Classe.');
    }

    elemento.innerHTML = mensagens.length
        ? mensagens.map(mensagem => `
            <div class="home-pending-item">
                <i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i>
                <span>${mensagem}</span>
            </div>
        `).join('')
        : `
            <p class="home-ready-message">
                <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
                Seu personagem está pronto para a aventura.
            </p>
        `;
}

function atualizarAtributos(elemento) {
    elemento.innerHTML = atributos.map(atributo => {
        const { total, modifier: modificador } = obterValoresDoAtributo(atributo.id);

        return `
            <article class="home-attribute-mini-card">
                <span>${atributo.nome}</span>
                <strong>${total}</strong>
                <small>${formatarModificador(modificador)}</small>
            </article>
        `;
    }).join('');
}

function formatarModificador(modificador) {
    return modificador >= 0 ? `+${modificador}` : `${modificador}`;
}

function configurarAtalhos() {
    document.querySelectorAll('.home-action-card').forEach(atalho => {
        atalho.addEventListener('click', () => {
            const itemDoMenu = document.querySelector(
                `.sidebar li[data-page="${atalho.dataset.page}"]`
            );

            if (itemDoMenu) {
                itemDoMenu.click();
            }
        });
    });
}

function configurarResetDoPersonagem() {
    const botao = document.getElementById('resetCharacter');

    if (!botao) {
        return;
    }

    botao.addEventListener('click', () => {
        if (!window.confirm(
            'Tem certeza de que deseja resetar o personagem?\n\nTodas as escolhas serão apagadas.'
        )) {

            return;
        }

        if (!window.confirm(
            'Esta ação não pode ser desfeita.\n\nDeseja realmente continuar?'
        )) {

            return;
        }

        resetState();
        window.location.reload();
    });
}
