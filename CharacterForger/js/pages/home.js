export default function () {
    return `
        <div class="home-page">
            <section class="home-hero">
                <div>
                    <span class="home-eyebrow">Character Forge</span>
                    <h2 id="homeGreeting">Bem-vindo ao Character Forge</h2>
                    <p>Continue criando e evoluindo seu personagem.</p>
                </div>
                <div class="home-theme-control"><div><span class="home-theme-label">Aparência</span><strong id="themeName">Modo Noturno</strong></div><button type="button" id="themeToggle" class="theme-toggle" aria-label="Ativar modo claro" aria-pressed="false"><span class="theme-toggle-icon" aria-hidden="true"><i class="fa-solid fa-sun"></i></span><span id="themeToggleText">Usar modo claro</span></button></div>
            </section>

            <section class="home-section home-character-form" aria-labelledby="homeCharacterTitle">
                <h3 id="homeCharacterTitle">Personagem</h3>

                <div class="home-form-grid">
                    <div class="form-group">
                        <label for="characterName">Nome do Personagem</label>
                        <input type="text" id="characterName" autocomplete="name">
                    </div>

                    <div class="form-group">
                        <label for="characterLevel">Nível</label>
                        <input type="number" id="characterLevel" min="1" max="20" inputmode="numeric">
                    </div>
                </div>
            </section>

            <section class="home-section" aria-labelledby="homeSummaryTitle">
                <h3 id="homeSummaryTitle">Resumo do personagem</h3>

                <div class="home-summary-grid">
                    <article class="home-summary-card">
                        <span>Espécie</span>
                        <strong id="homeSpecies">Não definida</strong>
                    </article>

                    <article class="home-summary-card">
                        <span>Classe</span>
                        <strong id="homeClass">Não definida</strong>
                    </article>

                    <article class="home-summary-card">
                        <span>Background</span>
                        <strong id="homeBackground">Não definido</strong>
                    </article>

                    <article class="home-summary-card">
                        <span>Nível</span>
                        <strong id="homeLevel">1</strong>
                    </article>
                </div>
            </section>

            <section class="home-section home-progress" aria-labelledby="homeProgressTitle">
                <div class="home-progress-header">
                    <span id="homeProgressTitle">Progresso da criação</span>
                    <strong id="homeProgressText">0%</strong>
                </div>

                <div
                    class="home-progress-track"
                    role="progressbar"
                    aria-label="Progresso da criação do personagem"
                    aria-valuemin="0"
                    aria-valuemax="100"
                    aria-valuenow="0">
                    <div id="homeProgressBar" class="home-progress-bar"></div>
                </div>
            </section>

            <section class="home-section" aria-labelledby="homePendingTitle">
                <h3 id="homePendingTitle">Próximos passos</h3>
                <div id="homePendingList" class="home-pending-list"></div>
            </section>

            <section class="home-section" aria-labelledby="homeAttributesTitle">
                <h3 id="homeAttributesTitle">Atributos</h3>
                <div id="homeAttributes" class="home-attributes-grid"></div>
            </section>

            <section class="home-section" aria-labelledby="homeActionsTitle">
                <h3 id="homeActionsTitle">Continuar criação</h3>

                <div class="home-actions-grid">
                    ${criarAtalho('attributes', 'fa-dice-d20', 'Atributos', 'Distribua os pontos do personagem.')}
                    ${criarAtalho('skills', 'fa-list-check', 'Perícias', 'Consulte as perícias do personagem.')}
                    ${criarAtalho('species', 'fa-dragon', 'Espécie', 'Defina a origem do personagem.')}
                    ${criarAtalho('classes', 'fa-shield-halved', 'Classe', 'Escolha a classe do personagem.')}
                    ${criarAtalho('background', 'fa-book', 'Background', 'Defina a história do personagem.')}
                    ${criarAtalho('combat', 'fa-shield', 'Combate', 'Consulte as estatísticas de combate.')}
                    ${criarAtalho('summary', 'fa-scroll', 'Resumo', 'Revise o personagem completo.')}
                </div>
            </section>

            <section class="home-danger-zone" aria-labelledby="homeDangerTitle">
                <h3 id="homeDangerTitle">Zona de Perigo</h3>
                <p>Essa ação apagará todas as escolhas e reiniciará o personagem.</p>
                <button type="button" id="resetCharacter" class="danger-button">
                    <i class="fa-solid fa-trash-can" aria-hidden="true"></i>
                    Resetar Personagem
                </button>
            </section>
        </div>
    `;
}

function criarAtalho(pagina, icone, titulo, descricao) {
    return `
        <button type="button" class="home-action-card" data-page="${pagina}">
            <i class="fa-solid ${icone}" aria-hidden="true"></i>
            <span>${titulo}</span>
            <small>${descricao}</small>
        </button>
    `;
}
