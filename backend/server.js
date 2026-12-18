
import express from "express";
import cors from "cors";

const app = express();
const PORTA = 3000;

app.use(cors());
app.use(express.json());

// Lista de cidades principais brasileiras.
const cidadesPrincipais = [
    { nome: "Recife", estado: "Pernambuco", latitude: -8.05389, longitude: -34.88111 },
    { nome: "Caruaru", estado: "Pernambuco", latitude: -8.28333, longitude: -35.97611 },
    { nome: "Salvador", estado: "Bahia", latitude: -12.9711, longitude: -38.5108 },
    { nome: "Fortaleza", estado: "Ceará", latitude: -3.71722, longitude: -38.54306 },
    { nome: "Natal", estado: "Rio Grande do Norte", latitude: -5.795, longitude: -35.2094 },
    { nome: "João Pessoa", estado: "Paraíba", latitude: -7.115, longitude: -34.8631 },
    { nome: "Maceió", estado: "Alagoas", latitude: -9.66583, longitude: -35.73528 },
    { nome: "Aracaju", estado: "Sergipe", latitude: -10.9111, longitude: -37.0717 },
    { nome: "Teresina", estado: "Piauí", latitude: -5.08917, longitude: -42.8019 },
    { nome: "São Luís", estado: "Maranhão", latitude: -2.53073, longitude: -44.3068 },
    { nome: "Belém", estado: "Pará", latitude: -1.45583, longitude: -48.5039 },
    { nome: "Manaus", estado: "Amazonas", latitude: -3.11903, longitude: -60.0217 },
    { nome: "Porto Velho", estado: "Rondônia", latitude: -8.76194, longitude: -63.9039 },
    { nome: "Rio Branco", estado: "Acre", latitude: -9.97528, longitude: -67.8243 },
    { nome: "Boa Vista", estado: "Roraima", latitude: 2.82384, longitude: -60.6753 },
    { nome: "Macapá", estado: "Amapá", latitude: 0.03889, longitude: -51.0664 },
    { nome: "Palmas", estado: "Tocantins", latitude: -10.184, longitude: -48.3336 },
    { nome: "Brasília", estado: "Distrito Federal", latitude: -15.7939, longitude: -47.8828 },
    { nome: "Goiânia", estado: "Goiás", latitude: -16.6864, longitude: -49.2643 },
    { nome: "Cuiabá", estado: "Mato Grosso", latitude: -15.601, longitude: -56.0974 },
    { nome: "Campo Grande", estado: "Mato Grosso do Sul", latitude: -20.4428, longitude: -54.6464 },
    { nome: "Belo Horizonte", estado: "Minas Gerais", latitude: -19.9167, longitude: -43.9345 },
    { nome: "São Paulo", estado: "São Paulo", latitude: -23.5505, longitude: -46.6333 },
    { nome: "Rio de Janeiro", estado: "Rio de Janeiro", latitude: -22.9068, longitude: -43.1729 },
    { nome: "Vitória", estado: "Espírito Santo", latitude: -20.3155, longitude: -40.3128 },
    { nome: "Curitiba", estado: "Paraná", latitude: -25.4284, longitude: -49.2733 },
    { nome: "Florianópolis", estado: "Santa Catarina", latitude: -27.5954, longitude: -48.548 },
    { nome: "Porto Alegre", estado: "Rio Grande do Sul", latitude: -30.0346, longitude: -51.2177 }
];

function normalizar(texto) {
    return texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

// Rota inicial
app.get("/", (req, res) => {
    res.json({
        mensagem: "API Academic Weather funcionando!"
    });
});

// Pesquisa de cidades
app.get("/api/cidades", async (req, res) => {
    try {
        const nome = req.query.nome?.trim();

        if (!nome || nome.length < 2) {
            return res.status(400).json({
                erro: "Informe o nome de uma cidade com pelo menos 2 caracteres."
            });
        }

        const nomeNormalizado = normalizar(nome);

        // Procura correspondência exata na lista principal.
        const cidadesConhecidas = cidadesPrincipais.filter(cidade =>
            normalizar(cidade.nome) === nomeNormalizado
        );

        // Se encontrar, retorna somente a cidade cadastrada.
        if (cidadesConhecidas.length > 0) {
            return res.json(
                cidadesConhecidas.map(cidade => ({
                    ...cidade,
                    pais: "Brasil"
                }))
            );
        }

        // Consulta a geocodificação do Open-Meteo.
        const url = new URL(
            "https://geocoding-api.open-meteo.com/v1/search"
        );

        url.searchParams.set("name", nome);
        url.searchParams.set("count", "20");
        url.searchParams.set("language", "pt");
        url.searchParams.set("format", "json");
        url.searchParams.set("countryCode", "BR");

        const resposta = await fetch(url);

        if (!resposta.ok) {
            throw new Error("Falha ao consultar a geocodificação.");
        }

        const dados = await resposta.json();

        const cidadesAPI = (dados.results || [])
            .filter(cidade =>
                cidade.country_code === "BR" &&
                cidade.latitude != null &&
                cidade.longitude != null &&
                (!cidade.feature_code || cidade.feature_code.startsWith("PPL"))
            )
            .map(cidade => ({
                nome: cidade.name,
                estado: cidade.admin1 || "Estado não informado",
                pais: "Brasil",
                latitude: cidade.latitude,
                longitude: cidade.longitude
            }));

        // Remove cidades duplicadas.
        const cidadesUnicas = [];

        for (const cidade of cidadesAPI) {
            const duplicada = cidadesUnicas.some(item =>
                normalizar(item.nome) === normalizar(cidade.nome) &&
                normalizar(item.estado) === normalizar(cidade.estado)
            );

            if (!duplicada) {
                cidadesUnicas.push(cidade);
            }
        }

        // Prioriza resultados com nome exatamente igual ao pesquisado.
        cidadesUnicas.sort((a, b) => {
            const aExata = normalizar(a.nome) === nomeNormalizado;
            const bExata = normalizar(b.nome) === nomeNormalizado;

            if (aExata !== bExata) {
                return aExata ? -1 : 1;
            }

            return 0;
        });

        return res.json(cidadesUnicas.slice(0, 10));

    } catch (erro) {
        console.error("Erro na busca de cidades:", erro);

        return res.status(502).json({
            erro: "Não foi possível pesquisar as cidades no momento."
        });
    }
});

// Descrições dos códigos climáticos.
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
    95: "Trovoada",
    96: "Trovoada com granizo leve",
    99: "Trovoada com granizo forte"
};

// Consulta do clima
app.get("/api/clima", async (req, res) => {
    try {
        const latitude = Number(req.query.latitude);
        const longitude = Number(req.query.longitude);

        if (
            !Number.isFinite(latitude) ||
            !Number.isFinite(longitude) ||
            latitude < -90 ||
            latitude > 90 ||
            longitude < -180 ||
            longitude > 180
        ) {
            return res.status(400).json({
                erro: "Latitude ou longitude inválida."
            });
        }

        const url = new URL(
            "https://api.open-meteo.com/v1/forecast"
        );

        url.searchParams.set("latitude", latitude);
        url.searchParams.set("longitude", longitude);
        url.searchParams.set(
            "current",
            "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day"
        );
        url.searchParams.set("timezone", "auto");

        const resposta = await fetch(url);

        if (!resposta.ok) {
            throw new Error("Falha ao consultar o serviço meteorológico.");
        }

        const dados = await resposta.json();

        if (!dados.current || !dados.current_units) {
            throw new Error("Resposta climática inválida.");
        }

        const clima = dados.current;
        const codigoClima = clima.weather_code;

        return res.json({
            temperatura: clima.temperature_2m,
            sensacaoTermica: clima.apparent_temperature,
            umidade: clima.relative_humidity_2m,
            vento: clima.wind_speed_10m,
            codigoClima,
            descricaoClima:
                descricoesClima[codigoClima] || "Condição desconhecida",
            duranteODia: clima.is_day,
            horario: clima.time,
            unidadeTemperatura: dados.current_units.temperature_2m,
            unidadeVento: dados.current_units.wind_speed_10m
        });

    } catch (erro) {
        console.error("Erro ao consultar clima:", erro);

        return res.status(502).json({
            erro: "Não foi possível consultar o clima no momento."
        });
    }
});

// Inicialização do servidor
app.listen(PORTA, () => {
    console.log(`Servidor rodando em http://localhost:${PORTA}`);
});
