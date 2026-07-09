const form = document.getElementById('form');
const inputCidade = document.getElementById('cidade');
const resultado = document.getElementById('resultado');

const DESCRICOES = {
    "0": "Céu limpo",
    "1": "Poucas nuvens",
    "2": "Parcialmente nublado",
    "3": "Nublado",
    "45": "Neblina",
    "48": "Neblina com geada",
    "51": "Garoa leve",
    "61": "Chuva fraca",
    "63": "Chuva moderada",
    "65": "Pancadas de chuva",
    "71": "Neve fraca",
    "80": "Tempestade de chuva",
    "95": "Tempestade de raios",
};

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const cidade = inputCidade.value.trim();
    if (!cidade) return;

    resultado.innerHTML = '<p>carregando...</p>';

    try {
        const resp = await fetch(`/api/clima?cidade=${encodeURIComponent(cidade)}`);
        const dados = await resp.json();

        if (dados.erro) {
            resultado.innerHTML = `<p class="erro">${dados.erro}</p>`;
            return;
        }

        const descricao = DESCRICOES[dados.codigo] || "Condição desconhecida";
        resultado.innerHTML = `
            <div class="local">${dados.cidade}, ${dados.pais}</div>
            <div class="temp">${dados.temperatura}°C</div>
            <div class="detalhe">${descricao}</div>
            <div class="detalhe">Vento: ${dados.vento} km/h</div>
        `;
    } catch (err) {
        resultado.innerHTML = '<p class="erro">Erro ao buscar o clima. Tente novamente.</p>';
        console.error(err);
    }
});