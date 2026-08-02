export function rolarDado(lados) {
    if (!Number.isInteger(lados) || lados <= 1) {
        throw new Error('O dado deve possuir um número inteiro de lados maior que 1.');
    }

    return Math.floor(Math.random() * lados) + 1;
}

export function rolarTeste(modificador = 0) {
    const dado = rolarDado(20);
    const modificadorNumerico = Number(modificador) || 0;

    return {
        dado,
        modificador: modificadorNumerico,
        total: dado + modificadorNumerico,
        critico: dado === 20,
        falhaCritica: dado === 1
    };
}

export function rolarDados(quantidade, lados) {
    if (!Number.isInteger(quantidade) || quantidade < 1) {
        throw new Error('A quantidade de dados deve ser um número inteiro maior que zero.');
    }

    const resultados = Array.from(
        { length: quantidade },
        () => rolarDado(lados)
    );

    return {
        resultados,
        somaDados: resultados.reduce((soma, resultado) => soma + resultado, 0)
    };
}
