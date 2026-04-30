# CyberStudy - React + Python Flask

Sistema completo para coleta de dados em pesquisa sobre Cybercondria e Tomada de Decisão.

## Tecnologias

- **Frontend**: React 18 + Vite + Tailwind CSS
- **Backend**: Python Flask + SQLAlchemy
- **Banco de Dados**: SQLite

## Instalação Rápida

### 1. Backend (Python)

```bash
cd backend
pip install -r requirements.txt
python app.py
```

O servidor estará disponível em: `http://localhost:5000`

### 2. Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

A aplicação estará disponível em: `http://localhost:3000`

## Estrutura do Projeto

```
cyberstudy-react-python/
├── backend/
│   ├── app.py              # Aplicação Flask com todas as rotas
│   ├── requirements.txt     # Dependências Python
│   └── cyberstudy.db       # Banco de dados (criado automaticamente)
├── frontend/
│   ├── src/
│   │   ├── components/     # Componentes reutilizáveis
│   │   ├── contexts/       # Context API para estado global
│   │   ├── hooks/          # Hooks customizados
│   │   ├── pages/          # Páginas do estudo
│   │   ├── App.jsx         # Componente raiz
│   │   ├── main.jsx        # Entrada da aplicação
│   │   └── index.css       # Estilos globais
│   ├── index.html          # HTML base
│   ├── vite.config.js      # Configuração Vite
│   ├── package.json        # Dependências Node
│   └── tailwind.config.js  # Configuração Tailwind
└── README.md
```

## Fluxo do Estudo

1. **Página Inicial** - Informações sobre o estudo
2. **Consentimento** - Termo de consentimento livre e esclarecido
3. **Dados Demográficos** - Informações básicas do participante
4. **Escalas Psicológicas** - BAI, CSS-12, GSE
5. **Iowa Gambling Task** - Teste de tomada de decisão (100 tentativas)
6. **Conclusão** - Agradecimento e resumo

## APIs Disponíveis

### Inicializar Sessão
```
POST /api/study/initialize-session
```

### Salvar Dados
```
POST /api/study/save-consent/<participant_id>
POST /api/study/save-sociodemographic/<participant_id>
POST /api/study/save-bai/<participant_id>
POST /api/study/save-css12/<participant_id>
POST /api/study/save-gse/<participant_id>
POST /api/study/save-igt/<participant_id>
POST /api/study/complete/<participant_id>
```

### Painel Administrativo
```
GET /api/admin/metrics
GET /api/admin/participants
GET /api/admin/export/<table_name>?format=json
GET /api/admin/export/<table_name>?format=csv
```

## Banco de Dados

As seguintes tabelas são criadas automaticamente:

- `participants` - Dados dos participantes e metadados de sessão
- `sociodemographic_data` - Dados sociodemográficos
- `bai_responses` - Respostas do BAI (Beck Anxiety Inventory)
- `css12_responses` - Respostas da CSS-12 (Cyberchondria Severity Scale)
- `gse_responses` - Respostas da GSE (General Self-Efficacy Scale)
- `igt_summary` - Resumo do IGT com nets
- `igt_trials` - Tentativas individuais do IGT

## Recursos

- ✅ Salvamento automático com localStorage
- ✅ Geolocalização por IP
- ✅ Detecção de dispositivo e navegador
- ✅ Painel administrativo com analytics
- ✅ Exportação de dados em JSON e CSV
- ✅ Design responsivo com Tailwind CSS
- ✅ Escalas psicológicas validadas
- ✅ Iowa Gambling Task com 100 tentativas
- ✅ Context API para gerenciamento de estado
- ✅ Hooks customizados para persistência

## Customização

### Alterar Porta do Backend

Edite `backend/app.py`:
```python
app.run(debug=True, host='0.0.0.0', port=5000)
```

### Alterar Porta do Frontend

Edite `frontend/vite.config.js`:
```javascript
server: {
  port: 3000,
  ...
}
```

### Usar PostgreSQL

Edite `backend/app.py`:
```python
app.config['SQLALCHEMY_DATABASE_URI'] = 'postgresql://user:password@localhost/cyberstudy'
```

## Desenvolvimento

### Frontend

- **Componentes**: Reutilizáveis e bem estruturados
- **Hooks**: `useStudy()` para acessar contexto global, `usePersistedState()` para persistência
- **Roteamento**: React Router v6
- **Estilos**: Tailwind CSS com classes customizadas

### Backend

- **Modelos**: SQLAlchemy ORM
- **APIs**: RESTful com Flask
- **Banco de Dados**: SQLite com suporte a PostgreSQL
- **Geolocalização**: IP-API para localização

## Deployment

### Frontend (Vercel, Netlify, etc.)

```bash
npm run build
# Fazer deploy da pasta dist/
```

### Backend (Heroku, Railway, etc.)

```bash
pip freeze > requirements.txt
git push heroku main
```

## Suporte

Para dúvidas ou problemas, consulte a documentação do protocolo de pesquisa.

## Licença

Este projeto é fornecido como é, para fins de pesquisa acadêmica.
