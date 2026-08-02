export async function carregarDados(caminho) {
    const url = new URL(caminho, import.meta.url);
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Erro ao carregar dados: ${caminho}`);
    }

    return await response.json();
}
