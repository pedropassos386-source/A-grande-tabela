const CHAVE_TEMA = 'characterForgeTheme';
const TEMAS_VALIDOS = ['dark', 'light'];

function normalizarTema(tema) {
    return TEMAS_VALIDOS.includes(tema) ? tema : 'dark';
}

export function obterTemaSalvo() {
    return normalizarTema(localStorage.getItem(CHAVE_TEMA));
}

export function obterTemaAtual() {
    return normalizarTema(document.documentElement.dataset.theme);
}

export function aplicarTema(tema) {
    const temaNormalizado = normalizarTema(tema);

    document.documentElement.dataset.theme = temaNormalizado;
    localStorage.setItem(CHAVE_TEMA, temaNormalizado);
    window.dispatchEvent(new CustomEvent('themechange', {
        detail: { theme: temaNormalizado }
    }));

    return temaNormalizado;
}

export function alternarTema() {
    return aplicarTema(obterTemaAtual() === 'dark' ? 'light' : 'dark');
}

export function inicializarTema() {
    document.documentElement.dataset.theme = obterTemaSalvo();
}
