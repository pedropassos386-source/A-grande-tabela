export default function () {
    return `
        <div class="card">

            <h2>Perícias</h2>

            <p class="subtitle">
                Consulte os modificadores e as proficiências do personagem.
            </p>

            <div class="skills-summary">
                <div class="skills-summary-item">
                    <span>Bônus de Proficiência</span>
                    <strong id="proficiencyBonus">+2</strong>
                </div>

                <div class="skills-summary-item">
                    <span>Perícias Proficientes</span>
                    <strong id="proficientSkillsCount">0</strong>
                </div>
            </div>

            <div class="skills-toolbar">
                <div>
                    <label for="skillsSearch">Buscar perícia</label>
                    <input
                        type="search"
                        id="skillsSearch"
                        placeholder="Ex.: Atletismo">
                </div>

                <div
                    class="skills-filters"
                    role="group"
                    aria-label="Filtrar perícias">
                    <button
                        type="button"
                        class="skills-filter active"
                        data-filter="all">
                        Todas
                    </button>

                    <button
                        type="button"
                        class="skills-filter"
                        data-filter="proficient">
                        Proficientes
                    </button>

                    <button
                        type="button"
                        class="skills-filter"
                        data-filter="not-proficient">
                        Não proficientes
                    </button>
                </div>
            </div>

            <div id="skillsList" class="skills-list"></div>

        </div>
    `;
}
