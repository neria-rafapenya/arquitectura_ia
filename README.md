# arquitectura_ia

MVP funcional de plataforma IA corporativa con:

- Chat IA con contexto documental
- Retrieval con OpenSearch (fallback local)
- Expedientes fake realistas
- OCR simulado
- PDFs fake (20 documentos)
- Integracion Bedrock (Claude) opcional
- Streaming SSE token a token en chat

## Stack

- Frontend: React + Vite + TypeScript + React Query + Axios + React Router
- Backend: NestJS + TypeScript + AWS SDK + OpenSearch client

## Estructura

- frontend: app visual (login fake, chat, expedientes, visor documental)
- backend: API REST para chat, retrieval y documentos
- data/fake-pdfs: PDFs fake para demo

## Ejecutar

1. Instalar dependencias:

	yarn install

2. Arrancar backend:

	yarn workspace backend start:dev

3. Arrancar frontend:

	yarn workspace frontend dev

4. Abrir:

	- Frontend: http://localhost:5173
	- Backend: http://localhost:3000/api

## Variables de entorno

- Frontend: ver frontend/.env.example
- Backend: ver backend/.env.example

Si no se configura Bedrock, el backend responde en modo demo local con contexto real de retrieval.

## Conectar Bedrock real

1. Copiar [backend/.env.example](backend/.env.example) a [backend/.env](backend/.env)
2. Ajustar al menos:

	USE_BEDROCK=true
	AWS_REGION=eu-west-1
	BEDROCK_MODEL_ID=anthropic.claude-3-haiku-20240307-v1:0

3. Proveer credenciales AWS por uno de estos metodos:

	- Variables AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY / AWS_SESSION_TOKEN
	- AWS_PROFILE con credenciales configuradas
	- Rol IAM (si aplica)

4. Probar invocacion real:

	yarn workspace backend bedrock:test

## SSE del chat

Endpoint SSE para streaming token a token:

- GET /api/chat/stream?question=...&demoToken=...

Eventos emitidos:

- token: fragmentos de respuesta
- done: payload final con answer y retrieval
- error: fallo en stream

## Despliegue en Railway

Este repo se despliega mejor como dos servicios separados en Railway:

- Servicio 1: backend (NestJS)
- Servicio 2: frontend (Vite preview)

### 1) Crear servicio backend

En Railway, crea un servicio desde este repositorio y usa:

- Root Directory: `/`
- Build Command:

	yarn install --frozen-lockfile && yarn workspace backend build

- Start Command:

	yarn workspace backend start:prod

Variables de entorno minimas en backend:

- `PORT` (Railway la inyecta automaticamente)
- `USE_BEDROCK=true` (o `false` para modo demo local)
- `AWS_REGION`
- `BEDROCK_MODEL_ID`
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `AWS_SESSION_TOKEN` (solo si aplica)

Si quieres mantener retrieval local, deja `OPENSEARCH_NODE` vacio.

### 2) Crear servicio frontend

En Railway, crea otro servicio desde el mismo repositorio y usa:

- Root Directory: `/`
- Build Command:

	yarn install --frozen-lockfile && yarn workspace frontend build

- Start Command:

	yarn workspace frontend preview --host 0.0.0.0 --port $PORT

Variables de entorno en frontend:

- `VITE_API_URL=https://<tu-backend-railway>/api`

Importante: `VITE_API_URL` se usa en build, asi que al cambiarla debes redeployar el frontend.

### 3) Verificacion rapida

1. Abrir frontend remoto
2. Hacer login fake con nombre
3. Enviar una pregunta en chat
4. Verificar respuesta SSE
5. Revisar logs en `backend/logs/access-log.txt`