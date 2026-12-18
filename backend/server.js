
import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

// Lista de cidades brasileiras com estados e coordenadas corretas
const cidades = [
    { nome: "Recife", estado: "Pernambuco", pais: "Brasil", latitude: -8.05389, longitude: -34.88111 },
    { nome: "Salvador", estado: "Bahia", pais: "Brasil", latitude: -12.9714, longitude: -38.5014 },
    { nome: "Fortaleza", estado: "Ceará", pais: "Brasil", latitude: -3.71722, longitude: -38.5431 },
    { nome: "São Paulo", estado: "São Paulo", pais: "Brasil", latitude: -23.5505, longitude: -46.6333 },
    { nome: "Rio de Janeiro", estado: "Rio de Janeiro", pais: "Brasil", latitude: -22.9068, longitude: -43.1729 },
    { nome: "João Pessoa", estado: "Paraíba", pais: "Brasil", latitude: -7.1195, longitude: -34.845 },
    { nome: "Natal", estado: "Rio Grande do Norte", pais: "Brasil", latitude: -5.79448, longitude: -35.211 },
    { nome: "Maceió", estado: "Alagoas", pais: "Brasil", latitude: -9.66599, longitude: -35.735 },
    { nome: "Aracaju", estado: "Sergipe", pais: "Brasil", latitude: -10.9472, longitude: -37.0731 },
    { nome: "Teresina", estado: "Piauí", pais: "Brasil", latitude: -5.08921, longitude: -42.8016 },
    { nome: "São Luís", estado: "Maranhão", pais: "Brasil", latitude: -2.53073, longitude: -44.3068 },
    { nome: "Belém", estado: "Pará", pais: "Brasil", latitude: -1.45583, longitude: -48.5039 },
    { nome: "Manaus", estado: "Amazonas", pais: "Brasil", latitude: -3.11903, longitude: -60.0217 },
    { nome: "Porto Velho", estado: "Rondônia", pais: "Brasil", latitude: -8.76116, longitude: -63.9004 },
    { nome: "Rio Branco", estado: "Acre", pais: "Brasil", latitude: -9.97538, longitude: -67.8249 },
    { nome: "Macapá", estado: "Amapá", pais: "Brasil", latitude: 0.03493, longitude: -51.0694 },
    { nome: "Boa Vista", estado: "Roraima", pais: "Brasil", latitude: 2.82384, longitude: -60.6753 },
    { nome: "Palmas", estado: "Tocantins", pais: "Brasil", latitude: -10.2491, longitude: -48.3243 },
    { nome: "Brasília", estado: "Distrito Federal", pais: "Brasil", latitude: -15.7939, longitude: -47.8828 },
    { nome: "Goiânia", estado: "Goiás", pais: "Brasil", latitude: -16.6869, longitude: -49.2648 },
    { nome: "Cuiabá", estado: "Mato Grosso", pais: "Brasil", latitude: -15.6014, longitude: -56.0979 },
    { nome: "Campo Grande", estado: "Mato Grosso do Sul", pais: "Brasil", latitude: -20.4697, longitude: -54.6201 },
    { nome: "Belo Horizonte", estado: "Minas Gerais", pais: "Brasil", latitude: -19.9167, longitude: -43.9345 },
    { nome: "Vitória", estado: "Espírito Santo", pais: "Brasil", latitude: -20.3155, longitude: -40.3128 },
    { nome: "Curitiba", estado: "Paraná", pais: "Brasil", latitude: -25.4284, longitude: -49.2733 },
    { nome: "Florianópolis", estado: "Santa Catarina", pais: "Brasil", latitude: -27.5954, longitude: -48.548 },
    { nome: "Porto Alegre", estado: "Rio Grande do Sul", pais: "Brasil", latitude: -30.0346, longitude: -51.2177 },
];

const descricoesClima = {
    0: "Céu limpo",
    1: "Predominantemente limpo",
    2: "Parcialmente nublado",
    3: "Nublado",
    45: "Neblina",
    48: "Neblina com geada",
    51: "Chuvisco leve",
    53: "Chuvisco moderado",
    55: "Chuvisco intenso",
    56: "Chuvisco congelante leve",
    57: "Chuvisco congelante intenso",
    61: "Chuva leve",
    63: "Chuva moderada",
    65: "Chuva forte",
    66: "Chuva congelante leve",
    67: "Chuva congelante forte",
    71: "Neve leve",
    73: "Neve moderada",
    75: "Neve forte",
    77: "Grãos de neve",
    80: "Pancadas de chuva leves",
    81: "Pancadas de chuva moderadas",
    82: "Pancadas de chuva fortes",
    85: "Pancadas de neve leves",
    86: "Pancadas de neve fortes",
    95: "Trovoadas",
    96: "Trovoadas com granizo leve",
    99: "Trovoadas com granizo forte",
};

function normalizar(texto) {
    return texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

app.get("/", (req, res) => {
    res.json({ mensagem: "Academic Weather API funcionando!" });
});

// Busca cidades na lista brasileira
app.get("/api/cidades", (req, res) => {
    const nome = req.query.nome;

    if (!nome || nome.trim().length < 2) {
        return res.status(400).json({
            erro: "Digite pelo menos duas letras para buscar uma cidade.",
        });
    }

    const termo = normalizar(nome);

    const resultados = cidades.filter((cidade) =>
        normalizar(cidade.nome).includes(termo)
    );

    res.json(resultados);
});

// Consulta clima pelas coordenadas da cidade selecionada
app.get("/api/clima", async (req, res) => {
    try {
        const latitude = Number(req.query.latitude);
        const longitude = Number(req.query.longitude);

        if (
            req.query.latitude === undefined ||
            req.query.longitude === undefined ||
            !Number.isFinite(latitude) ||
            !Number.isFinite(longitude) ||
            latitude < -90 ||
            latitude > 90 ||
            longitude < -180 ||
            longitude > 180
        ) {
            return res.status(400).json({
                erro: "Informe coordenadas válidas para consultar o clima.",
            });
        }

        const url = new URL("https://api.open-meteo.com/v1/forecast");
        url.searchParams.set("latitude", latitude);
        url.searchParams.set("longitude", longitude);
        url.searchParams.set(
            "current",
            "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day"
        );
        url.searchParams.set("timezone", "auto");

        const resposta = await fetch(url);

        if (!resposta.ok) {
            throw new Error("Falha ao consultar o serviço de clima.");
        }

        const dados = await resposta.json();

        if (!dados.current || !dados.current_units) {
            throw new Error("Resposta de clima inválida.");
        }

        const atual = dados.current;

        res.json({
            temperatura: atual.temperature_2m,
            sensacaoTermica: atual.apparent_temperature,
            umidade: atual.relative_humidity_2m,
            vento: atual.wind_speed_10m,
            codigoClima: atual.weather_code,
            descricaoClima:
                descricoesClima[atual.weather_code] || "Condição desconhecida",
            duranteODia: atual.is_day,
            horario: atual.time,
            unidadeTemperatura: dados.current_units.temperature_2m,
            unidadeVento: dados.current_units.wind_speed_10m,
        });
    } catch (erro) {
        console.error("Erro ao consultar clima:", erro);
        res.status(500).json({
            erro: "Não foi possível consultar o clima.",
        });
    }
});

const PORTA = 3000;

app.listen(PORTA, () => {
    console.log(`Academic Weather rodando em http://localhost:${PORTA}`);
});
