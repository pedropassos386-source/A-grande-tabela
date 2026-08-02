export default function () {
    return `
        <div class="market-page">
            <section class="inventory-dashboard card">
                <section class="equipment-hero"><div class="equipment-hero-title"><span class="equipment-eyebrow">Mercado e Inventário</span><h2>Equipamentos e Mercado</h2><p>Compre, venda e organize os itens do personagem.</p></div></section>
                <section class="merchant-overview"><div class="merchant-overview-main"><div class="merchant-icon"><i class="fa-solid fa-toolbox" aria-hidden="true"></i></div><div><span class="merchant-label">Comerciante atual</span><h3 id="merchantName">Comerciante</h3><p id="merchantDescription"></p></div></div><div class="merchant-specialties"><span class="merchant-label">Especialidades</span><div id="merchantSpecialties" class="merchant-specialties-list"></div></div></section>
                <section class="inventory-overview-grid"><article class="inventory-overview-card"><div class="inventory-overview-icon"><i class="fa-solid fa-coins" aria-hidden="true"></i></div><div><span>Saldo</span><strong id="marketBalance">0 PC</strong></div></article><article class="inventory-overview-card"><div class="inventory-overview-icon"><i class="fa-solid fa-backpack" aria-hidden="true"></i></div><div><span>Mochila</span><strong id="inventoryItemCount">0</strong></div></article><article class="inventory-overview-card"><div class="inventory-overview-icon"><i class="fa-solid fa-shield-halved" aria-hidden="true"></i></div><div><span>Equipados</span><strong id="equippedItemCount">0</strong></div></article><article class="inventory-overview-card"><div class="inventory-overview-icon"><i class="fa-solid fa-cart-shopping" aria-hidden="true"></i></div><div><span>Carrinho</span><strong id="cartItemCount">0</strong></div></article></section>
                <div class="market-tabs" role="tablist" aria-label="Seções de equipamentos">
                    ${['mercado:Mercado','mochila:Mochila','equipados:Equipados','carteira:Carteira','propriedades:Propriedades','historico:Histórico'].map((tab, indice) => { const [id, nome] = tab.split(':'); return `<button type="button" class="market-tab${indice === 0 ? ' active' : ''}" data-tab="${id}" role="tab" aria-selected="${indice === 0}">${nome}</button>`; }).join('')}
                </div>
                <div id="marketMessage" aria-live="polite"></div>
                <section class="market-panel" data-panel="mercado">
                    <div class="market-toolbar">
                        <label class="market-merchant" for="merchantSelect">Comerciante<select id="merchantSelect"></select></label>
                        <label>Buscar<input id="equipmentSearch" type="search" placeholder="Buscar item"></label>
                        <label>Categoria<select id="equipmentCategoryFilter"><option value="">Todas</option></select></label>
                        <label>Preço mínimo (PC)<input id="marketMinPrice" type="number" min="0"></label>
                        <label>Preço máximo (PC)<input id="marketMaxPrice" type="number" min="0"></label>
                        <label>Ordenar<select id="marketSort"><option value="nome">Nome A–Z</option><option value="nome-desc">Nome Z–A</option><option value="preco">Menor preço</option><option value="preco-desc">Maior preço</option><option value="peso">Menor peso</option><option value="peso-desc">Maior peso</option></select></label>
                    </div>
                    <div class="market-layout"><div id="equipmentCatalog" class="market-catalog"></div><aside id="marketCart" class="market-cart"></aside></div>
                </section>
                <section class="market-panel" data-panel="mochila" hidden><div id="backpackItems" class="inventory-grid"></div></section>
                <section class="market-panel" data-panel="equipados" hidden><div id="equippedItems" class="inventory-grid"></div></section>
                <section class="market-panel" data-panel="carteira" hidden><div id="marketWallet" class="market-wallet"></div></section>
                <section class="market-panel" data-panel="propriedades" hidden><div id="marketProperties" class="market-properties"></div></section>
                <section class="market-panel" data-panel="historico" hidden><div id="marketHistory" class="market-history"></div></section>
            </section>
        </div>
    `;
}
