export default function () {
    return `
        <div class="combat-page">
            <section class="card">
                <div class="combat-header">
                    <div>
                        <span class="combat-eyebrow">Estatísticas do Personagem</span>
                        <h2>Combate</h2>
                        <p>Consulte os principais valores usados durante a sessão.</p>
                    </div>
                </div>

                <div id="combatStats" class="combat-stats-grid"></div>
                <section class="combat-attacks-section" aria-labelledby="combatAttacksTitle">
                    <h3 id="combatAttacksTitle">Ataques</h3>
                    <div id="combatAttacks" class="combat-attacks-grid"></div>
                </section>
            </section>
        </div>
    `;
}
