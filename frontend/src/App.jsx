
import { useState } from "react";
import "./App.css";

function App() {
  const [cidade, setCidade] = useState("");
  const [cidades, setCidades] = useState([]);
  const [cidadeSelecionada, setCidadeSelecionada] = useState("");
  const [clima, setClima] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  async function buscarCidades(event) {
    event.preventDefault();

    if (!cidade.trim()) {
      setErro("Digite o nome de uma cidade.");
      return;
    }

    setCarregando(true);
    setErro("");
    setClima(null);
    setCidades([]);
    setCidadeSelecionada("");

    try {
      const resposta = await fetch(
        `http://localhost:3000/api/cidades?nome=${encodeURIComponent(cidade)}`
      );

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.erro || "Não foi possível buscar as cidades.");
      }

      if (!Array.isArray(dados) || dados.length === 0) {
        throw new Error("Nenhuma cidade encontrada. Tente outro nome.");
      }

      setCidades(dados);
    } catch (error) {
      setErro(error.message || "Erro ao buscar cidades.");
    } finally {
      setCarregando(false);
    }
  }

  async function consultarClima() {
    if (cidadeSelecionada === "") {
      setErro("Selecione uma cidade antes de consultar o clima.");
      return;
    }

    const cidadeEscolhida = cidades[Number(cidadeSelecionada)];

    setCarregando(true);
    setErro("");
    setClima(null);

    try {
      const resposta = await fetch(
        `http://localhost:3000/api/clima?latitude=${cidadeEscolhida.latitude}&longitude=${cidadeEscolhida.longitude}`
      );

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.erro || "Não foi possível consultar o clima.");
      }

      setClima(dados);
    } catch (error) {
      setErro(error.message || "Erro ao consultar o clima.");
    } finally {
      setCarregando(false);
    }
  }

  function obterIcone(codigo) {
    if (codigo === 0) return "☀️";
    if ([1, 2].includes(codigo)) return "🌤️";
    if (codigo === 3) return "☁️";
    if ([45, 48].includes(codigo)) return "🌫️";
    if ([51, 53, 55, 56, 57].includes(codigo)) return "🌦️";
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(codigo)) return "🌧️";
    if ([71, 73, 75, 77, 85, 86].includes(codigo)) return "❄️";
    if ([95, 96, 99].includes(codigo)) return "⛈️";
    return "🌡️";
  }

  return (
    <div className="app">
      <header className="header">
        <div className="logo">
          <span className="logo-icon">☀</span>
          <span>Academic <span className="logo-highlight">Weather</span></span>
        </div>
        <span className="header-tag">PREVISÃO DO TEMPO</span>
      </header>

      <main className="main">
        <section className="intro">
          <span className="eyebrow">CLIMA EM TEMPO REAL</span>
          <h1>Descubra o clima da sua cidade.</h1>
          <p>Pesquise uma cidade e consulte as condições climáticas atuais.</p>
        </section>

        <section className="search-section">
          <form className="search-form" onSubmit={buscarCidades}>
            <input
              type="text"
              value={cidade}
              onChange={(event) => setCidade(event.target.value)}
              placeholder="Digite o nome da cidade..."
            />
            <button type="submit" disabled={carregando}>
              {carregando ? "Buscando..." : "Buscar cidade"}
            </button>
          </form>

          {cidades.length > 0 && (
            <div className="city-selection">
              <label htmlFor="cidade">Selecione a cidade correta:</label>
              <select
                id="cidade"
                value={cidadeSelecionada}
                onChange={(event) => {
                  setCidadeSelecionada(event.target.value);
                  setClima(null);
                  setErro("");
                }}
              >
                <option value="">Escolha uma opção</option>
                {cidades.map((item, index) => (
                  <option key={`${item.latitude}-${item.longitude}-${index}`} value={index}>
                    {item.nome} — {item.estado}, {item.pais}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={consultarClima}
                disabled={carregando || cidadeSelecionada === ""}
              >
                {carregando ? "Consultando..." : "Consultar clima"}
              </button>
            </div>
          )}

          {erro && <p className="error-message">{erro}</p>}
        </section>

        {clima && (
          <section className="weather-section">
            <div className="weather-heading">
              <div>
                <span className="eyebrow">RESULTADO DA CONSULTA</span>
                <h2>
                  {cidades[Number(cidadeSelecionada)].nome}
                </h2>
                <p>
                  {cidades[Number(cidadeSelecionada)].estado},{" "}
                  {cidades[Number(cidadeSelecionada)].pais}
                </p>
              </div>
              <div className="weather-status">
                <span>{obterIcone(clima.codigoClima)}</span>
                <p>{clima.descricaoClima}</p>
              </div>
            </div>

            <div className="weather-grid">
              <div className="weather-card temperature-card">
                <span>Temperatura atual</span>
                <strong>{clima.temperatura} {clima.unidadeTemperatura}</strong>
              </div>

              <div className="weather-card">
                <span>Sensação térmica</span>
                <strong>{clima.sensacaoTermica} {clima.unidadeTemperatura}</strong>
              </div>

              <div className="weather-card">
                <span>Umidade relativa</span>
                <strong>{clima.umidade}%</strong>
              </div>

              <div className="weather-card">
                <span>Velocidade do vento</span>
                <strong>{clima.vento} {clima.unidadeVento}</strong>
              </div>
            </div>

            <p className="weather-time">
              Horário de referência: {clima.horario}
            </p>
          </section>
        )}
      </main>

      <footer className="footer">
        <p>Academic Weather — Projeto acadêmico de consulta climática.</p>
      </footer>
    </div>
  );
}

export default App;
