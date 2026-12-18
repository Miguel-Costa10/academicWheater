# Academic Weather

## Identificação

- **Aluno:** Miguel Costa da Silva
- **Matrícula:** 01920299
- **Projeto:** Academic Weather – Dashboard de Clima

## 1. Descrição do projeto

O Academic Weather é uma aplicação web desenvolvida para consultar informações climáticas de cidades brasileiras.

O sistema permite pesquisar uma cidade, selecionar o resultado desejado e visualizar informações meteorológicas atualizadas, utilizando dados fornecidos pela API Open-Meteo.

O objetivo do projeto é aplicar conhecimentos de desenvolvimento frontend e backend, integração com APIs externas e comunicação por meio de requisições HTTP e JSON.

## 2. Tecnologias utilizadas

### Frontend
- React
- JavaScript
- HTML
- CSS
- Vite

### Backend
- Node.js
- Express
- CORS
- JavaScript

### API externa
- Open-Meteo (Geocoding e Forecast)

### Ferramentas
- Visual Studio Code
- Git e GitHub
- npm

## 3. Funcionalidades

- Pesquisa de cidades brasileiras disponíveis no sistema.
- Seleção da cidade desejada.
- Consulta de informações meteorológicas em tempo real.
- Exibição da temperatura atual.
- Exibição da sensação térmica.
- Exibição da umidade relativa do ar.
- Exibição da velocidade do vento.
- Descrição das condições climáticas.
- Exibição do horário de referência dos dados.

## 4. Estrutura do projeto

```text
academicWheater/
│
├── README.md
├── LICENSE
│
├── backend/
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
│
└── frontend/
    ├── .gitignore
    ├── package.json
    ├── package-lock.json
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── App.css
        ├── index.css
        └── main.jsx
```

## 5. Requisitos para execução

Para executar o projeto, é necessário ter:

- Node.js instalado.
- npm instalado.
- Git instalado.
- Navegador atualizado.
- Conexão com a internet.

## 6. Instalação e execução

### 6.1. Clonar o repositório

```bash
git clone https://github.com/Miguel-Costa10/academicWheater.git
```

Entre na pasta do projeto:

```bash
cd academicWheater
```

### 6.2. Executar o backend

Abra um terminal na pasta do projeto e execute:

```bash
cd backend
npm install
npm start
```

O backend ficará disponível em:

http://localhost:3000

### 6.3. Executar o frontend

Abra um segundo terminal na pasta principal do projeto e execute:

```bash
cd frontend
npm install
npm run dev
```

O frontend ficará disponível em:

http://localhost:5173

**Importante:** os dois servidores precisam permanecer em execução simultaneamente.

## 7. Documentação da API

O backend possui as seguintes rotas:

### GET /

Verifica se a API está funcionando.

Endereço:

```text
http://localhost:3000/
```

### GET /api/cidades

Realiza a pesquisa de cidades disponíveis no sistema.

Parâmetro:

- `nome`: nome da cidade desejada.

Exemplo:

```text
http://localhost:3000/api/cidades?nome=Recife
```

A resposta apresenta o nome da cidade, estado, país e coordenadas geográficas.

### GET /api/clima

Consulta as condições meteorológicas utilizando as coordenadas da cidade selecionada.

Parâmetros:

- `latitude`: latitude da cidade.
- `longitude`: longitude da cidade.

Exemplo:

```text
http://localhost:3000/api/clima?latitude=-8.05389&longitude=-34.88111
```

A resposta apresenta:

- Temperatura.
- Sensação térmica.
- Umidade relativa.
- Velocidade do vento.
- Código e descrição climática.
- Horário de referência.

## 8. Integração com a Open-Meteo

A aplicação utiliza a API Open-Meteo para obter informações meteorológicas.

O backend é responsável por realizar as requisições externas e organizar os dados recebidos.

O frontend consome exclusivamente as rotas disponibilizadas pelo próprio backend para apresentar as informações ao usuário.

Documentação oficial:

https://open-meteo.com/

## 9. Considerações finais

O desenvolvimento do Academic Weather possibilitou a aplicação prática de conceitos de desenvolvimento web, organização de projetos, integração entre frontend e backend e consumo de APIs externas.

O projeto foi desenvolvido com o objetivo de criar uma aplicação funcional, organizada e de fácil utilização.
