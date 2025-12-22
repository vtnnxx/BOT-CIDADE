module.exports = function gerarCodiguin(tamanho = 20) {
    const caracteres = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let resultado = "";

    for (let i = 0; i < tamanho; i++) {
        resultado += caracteres.charAt(
            Math.floor(Math.random() * caracteres.length)
        );
    }

    return resultado;
};