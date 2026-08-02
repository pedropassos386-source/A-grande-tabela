const valoresEmCobre = { cp: 1, sp: 10, ep: 50, gp: 100, pp: 1000 };
const ordemDeMoedas = ['pp', 'gp', 'ep', 'sp', 'cp'];
const siglas = { cp: 'PC', sp: 'PA', ep: 'PE', gp: 'PO', pp: 'PP' };

function inteiroNaoNegativo(valor) {
    return Math.max(0, Number.parseInt(valor, 10) || 0);
}

export function normalizarCarteira(currency = {}) {
    const totalCp = converterMoedasParaCobre(currency);

    return converterCobreParaMoedas(totalCp);
}

export function converterMoedasParaCobre(currency = {}) {
    return Object.entries(valoresEmCobre).reduce(
        (total, [moeda, valorEmCobre]) => total +
            inteiroNaoNegativo(currency[moeda]) * valorEmCobre,
        0
    );
}

export function converterCobreParaMoedas(totalCp) {
    let restante = inteiroNaoNegativo(totalCp);
    const moedas = { cp: 0, sp: 0, ep: 0, gp: 0, pp: 0 };

    for (const moeda of ordemDeMoedas) {
        moedas[moeda] = Math.floor(restante / valoresEmCobre[moeda]);
        restante %= valoresEmCobre[moeda];
    }

    return moedas;
}

export function calcularTotalDaCarteira(currency) {
    return converterMoedasParaCobre(currency);
}

export function podePagar(currency, precoCp) {
    return calcularTotalDaCarteira(currency) >= inteiroNaoNegativo(precoCp);
}

export function pagar(currency, precoCp) {
    const saldoAtual = converterMoedasParaCobre(currency);
    const preco = inteiroNaoNegativo(precoCp);

    if (saldoAtual < preco) {
        return { sucesso: false, currency: normalizarCarteira(currency) };
    }

    return {
        sucesso: true,
        currency: converterCobreParaMoedas(saldoAtual - preco)
    };
}

export function adicionarDinheiro(currency, valorCp) {
    Object.assign(currency, converterCobreParaMoedas(
        calcularTotalDaCarteira(currency) + inteiroNaoNegativo(valorCp)
    ));

    return currency;
}

export function formatarPreco(valorCp) {
    const moedas = converterCobreParaMoedas(valorCp);
    const partes = ordemDeMoedas
        .filter(moeda => moedas[moeda] > 0)
        .map(moeda => `${moedas[moeda]} ${siglas[moeda]}`);

    return partes.length ? partes.join(' e ') : 'Grátis';
}

export function formatarSaldo(valorCp) {
    const valor = inteiroNaoNegativo(valorCp);

    return valor === 0 ? '0 PC' : formatarPreco(valor);
}
