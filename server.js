const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
};

async function buscarClima(cidade) {
    const geoUrl =
        "https://geocoding-api.open-meteo.com/v1/search?count=1&language=pt&format=json&name=" +
        encodeURIComponent(cidade);
    const geoResp = await fetch(geoUrl);
    const geoData = await geoResp.json();

    if (!geoData.results || geoData.results.length === 0) {
        return { erro: 'cidade não encontrada' };
    }

    const local = geoData.results[0];
    const climaURL = `https://api.open-meteo.com/v1/forecast?latitude=${local.latitude}&longitude=${local.longitude}&current_weather=true`;
    const climaResp = await fetch(climaURL);
    const climaData = await climaResp.json();

    return {
        cidade: local.name,
        pais: local.country || "",
        temperatura: climaData.current_weather?.temperature,
        vento: climaData.current_weather?.windspeed,
        codigo: climaData.current_weather?.weathercode,
    };
}

const server = http.createServer(async (req, res) => {
    try {
        const url = new URL(req.url, `http://${req.headers.host}`);

        if (url.pathname === "/api/clima") {
            const cidade = url.searchParams.get("cidade");
            if (!cidade) {
                res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
                return res.end(JSON.stringify({ erro: "parâmetro 'cidade' é obrigatório" }));
            }

            const dados = await buscarClima(cidade);
            if (dados.erro) {
                res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
                return res.end(JSON.stringify(dados));
            }

            res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
            return res.end(JSON.stringify(dados));
        }

        const pathname = url.pathname === '/' ? '/index.html' : url.pathname;
        const filePath = path.join(PUBLIC_DIR, pathname);
        fs.readFile(filePath, (err, data) => {
            if (err) {
                res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
                return res.end('Arquivo não encontrado');
            }
            const ext = path.extname(filePath) || '.html';
            const contentType = MIME[ext] || 'application/octet-stream';
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(data);
        });
    } catch (e) {
        res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ erro: 'erro interno do servidor' }));
    }
});

server.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});