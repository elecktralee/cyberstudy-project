# CyberStudy

Plataforma para coleta de dados em pesquisa sobre Cybercondria e Tomada de Decisão.

## Stack

- **Frontend**: React 18 + Vite + Tailwind CSS (em `frontend/`)
- **Backend**: Python Flask + SQLAlchemy (em `backend/`)
- **Banco**: SQLite (`backend/cyberstudy.db`, criado automaticamente)

## Replit environment

- Frontend roda em `0.0.0.0:5000` (porta padrão do preview do Replit) via Vite.
- Backend roda em `0.0.0.0:8000`. As chamadas `/api/*` do frontend são repassadas pelo proxy do Vite.
- `vite.config.js` usa `allowedHosts: true` para permitir o iframe do preview.

## Workflows

- `Start application`: `cd frontend && npm run dev` (webview, porta 5000).
- `Backend`: `python backend/app.py` (console, porta 8000).

## Estrutura do frontend

- `src/pages/Home.jsx` — página inicial / consentimento informado resumido.
- `src/pages/Consent.jsx` — termo de consentimento livre e esclarecido (TCLE).
- `src/pages/Demographics.jsx` — formulário sociodemográfico.
- `src/pages/Scales.jsx` — escalas BAI, CSS-12 e GSE em sequência.
- `src/pages/IGT.jsx` — Iowa Gambling Task (100 tentativas, baralhos A/B/C/D).
- `src/pages/Completion.jsx` — confirmação de conclusão e limpeza do `localStorage`.
- `src/pages/AdminDashboard.jsx` — painel administrativo (`/admin`) com métricas e exportação JSON/CSV.
- `src/contexts/StudyContext.jsx` — contexto global (participantId, saveData).
- `src/hooks/usePersistedState.js` — hook de persistência em localStorage.
- `src/components/ProgressBar.jsx` — barra de progresso entre etapas.

## API (Flask)

- `POST /api/study/initialize-session`
- `POST /api/study/save-consent/<participant_id>`
- `POST /api/study/save-sociodemographic/<participant_id>`
- `POST /api/study/save-bai/<participant_id>`
- `POST /api/study/save-css12/<participant_id>`
- `POST /api/study/save-gse/<participant_id>`
- `POST /api/study/save-igt/<participant_id>`
- `POST /api/study/complete/<participant_id>`
- `GET  /api/admin/metrics`
- `GET  /api/admin/participants`
- `GET  /api/admin/export/<table_name>?format=json|csv`

## Notas

- O endereço público (`$REPLIT_DEV_DOMAIN`) sempre passa pelo proxy do Vite no 5000.
- A geolocalização por IP usa `ip-api.com`; em ambientes sem IP público válido, os campos retornam vazios — não é um erro.
