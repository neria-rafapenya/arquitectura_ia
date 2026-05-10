import { useEffect, useMemo, useState } from "react";
import {
  Link,
  Navigate,
  Route,
  Routes,
  useNavigate,
  useParams,
} from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import "./App.css";

type DocumentItem = {
  id: string;
  title: string;
  expediente: string;
  category: "juridico" | "rrhh" | "contratacion" | "subvenciones";
  date: string;
  fileName: string;
  sourceType: "pdf" | "ocr";
  status: string;
  content: string;
  metadata: Record<string, string | number>;
};

type ChatChunk = {
  documentId: string;
  title: string;
  expediente: string;
  score: number;
  chunk: string;
};

type ChatResponse = {
  conversationId: string;
  answer: string;
  documentsUsed: Array<{
    id: string;
    title: string;
    expediente: string;
    score: number;
  }>;
  retrievalMetadata: {
    chunks: ChatChunk[];
    chunkCount: number;
    strategy: string;
  };
};

type ChatMessage = {
  role: "user" | "assistant";
  text: string;
};

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";

function getDemoToken() {
  return localStorage.getItem("demoToken");
}

function setDemoToken(token: string) {
  localStorage.setItem("demoToken", token);
}

function clearDemoToken() {
  localStorage.removeItem("demoToken");
}

function apiClient() {
  return axios.create({
    baseURL: API_BASE,
    headers: {
      "x-demo-token": getDemoToken() ?? "",
    },
  });
}

function LoginPage({ onLogin }: { onLogin: () => void }) {
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isHumanReady, setIsHumanReady] = useState(false);
  const [windowStart, setWindowStart] = useState(() => Date.now());
  const [attemptCount, setAttemptCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = window.setTimeout(() => setIsHumanReady(true), 1500);
    return () => window.clearTimeout(timer);
  }, []);

  const now = Date.now();
  const inWindow = now - windowStart < 60_000;
  const attemptsInCurrentWindow = inWindow ? attemptCount : 0;
  const isRateLimited = attemptsInCurrentWindow >= 5;
  const isNameValid = name.trim().length > 0;
  const canSubmit = isNameValid && isHumanReady && !isRateLimited;

  const registerAttempt = () => {
    const currentNow = Date.now();

    if (currentNow - windowStart >= 60_000) {
      setWindowStart(currentNow);
      setAttemptCount(1);
      return;
    }

    setAttemptCount((prev) => prev + 1);
  };

  return (
    <main className="login-page">
      <section className="login-card">
        <p className="chip">Demo Corporativa IA</p>
        <h1>Arquitectura IA Enterprise con AWS - Neria Assistant</h1>
        <p>
          Acceso simplificado para demo. Introduce tu nombre para activar el
          token fake de sesión.
        </p>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Nombre de usuario"
        />

        <input
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hp-input"
          placeholder="No rellenar"
        />

        <button
          type="button"
          disabled={!canSubmit}
          onClick={() => {
            setLoginError("");
            registerAttempt();

            if (website.trim().length > 0) {
              setLoginError("Acceso bloqueado.");
              return;
            }

            if (!isHumanReady) {
              setLoginError("Espera un instante antes de entrar.");
              return;
            }

            if (isRateLimited) {
              setLoginError("Demasiados intentos. Espera 1 minuto.");
              return;
            }

            const cleanName = name.trim();
            if (!cleanName) return;
            setDemoToken(
              `token-${cleanName.toLowerCase().replace(/\s+/g, "-")}`,
            );
            onLogin();
            navigate("/chat");
          }}
        >
          Entrar al chat IA
        </button>

        {!isHumanReady && (
          <p className="login-note">Verificando acceso... espera un segundo.</p>
        )}

        {isRateLimited && (
          <p className="login-error">Demasiados intentos. Espera 1 minuto.</p>
        )}

        {loginError && <p className="login-error">{loginError}</p>}
      </section>
    </main>
  );
}

function ChatPage() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversationId, setConversationId] = useState<string | undefined>(
    undefined,
  );
  const [lastResponse, setLastResponse] = useState<ChatResponse | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);

  const startStream = (text: string) => {
    const token = getDemoToken() ?? "";
    const assistantIndex = messages.length + 1;
    setMessages((prev) => [
      ...prev,
      { role: "user", text },
      { role: "assistant", text: "" },
    ]);

    const streamUrl = new URL(`${API_BASE}/chat/stream`);
    streamUrl.searchParams.set("question", text);
    streamUrl.searchParams.set("demoToken", token);
    if (conversationId) {
      streamUrl.searchParams.set("conversationId", conversationId);
    }

    setIsStreaming(true);
    const eventSource = new EventSource(streamUrl.toString());

    eventSource.addEventListener("token", (event) => {
      const payload = JSON.parse((event as MessageEvent).data) as {
        token: string;
      };
      setMessages((prev) =>
        prev.map((msg, index) =>
          index === assistantIndex
            ? { ...msg, text: `${msg.text}${payload.token}` }
            : msg,
        ),
      );
    });

    eventSource.addEventListener("done", (event) => {
      const payload = JSON.parse((event as MessageEvent).data) as ChatResponse;
      setConversationId(payload.conversationId);
      setLastResponse(payload);
      setIsStreaming(false);
      eventSource.close();
    });

    eventSource.addEventListener("error", () => {
      setIsStreaming(false);
      eventSource.close();
    });
  };

  return (
    <section className="page-grid">
      <div className="chat-panel">
        <header className="panel-header">
          <h2>Chat IA corporativo</h2>
          <p>Pregunta por expedientes, incidencias y estados de subvención.</p>
        </header>

        <div className="message-list">
          {messages.length === 0 && (
            <div className="empty-state">
              <p>Ejemplos:</p>
              <ul>
                <li>Resume el expediente 2024-15</li>
                <li>¿Cuál es el estado de la subvención 2024-33?</li>
                <li>¿Qué incidencias tiene contratación 2024-08?</li>
              </ul>
            </div>
          )}

          {messages.map((message, index) => (
            <article
              key={`${message.role}-${index}`}
              className={`msg msg-${message.role}`}
            >
              <span>{message.role === "user" ? "Usuario" : "IA"}</span>
              <p>{message.text}</p>
            </article>
          ))}

          {isStreaming && (
            <div className="loader">Generando respuesta con contexto...</div>
          )}
        </div>

        <form
          className="composer"
          onSubmit={(event) => {
            event.preventDefault();
            const text = question.trim();
            if (!text) return;
            setQuestion("");
            startStream(text);
          }}
        >
          <textarea
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Escribe tu pregunta sobre expedientes o documentos..."
          />
          <button type="submit" disabled={isStreaming}>
            Enviar
          </button>
        </form>
      </div>

      <aside className="retrieval-panel">
        <h3>Retrieval</h3>
        <p>Documentos utilizados por la respuesta actual.</p>

        {!lastResponse && (
          <p className="hint">Aún no hay recuperación documental.</p>
        )}

        {lastResponse?.documentsUsed.map((doc) => (
          <div key={doc.id} className="doc-card">
            <strong>{doc.title}</strong>
            <span>Expediente {doc.expediente}</span>
            <small>Score: {doc.score}</small>
            <Link to={`/documents/${doc.id}`}>Ver documento</Link>
          </div>
        ))}
      </aside>
    </section>
  );
}

function ExpedientesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["documents"],
    queryFn: async () => {
      const { data } = await apiClient().get<DocumentItem[]>("/documents");
      return data;
    },
  });

  const grouped = useMemo(() => {
    const docs = data ?? [];
    return docs.reduce<Record<string, DocumentItem[]>>((acc, doc) => {
      acc[doc.expediente] = acc[doc.expediente]
        ? [...acc[doc.expediente], doc]
        : [doc];
      return acc;
    }, {});
  }, [data]);

  if (isLoading) {
    return <p>Cargando expedientes...</p>;
  }

  return (
    <section className="expedientes-page">
      <h2>Expedientes fake corporativos</h2>
      <div className="exp-grid">
        {Object.entries(grouped).map(([expediente, docs]) => (
          <article key={expediente} className="exp-card">
            <h3>Expediente {expediente}</h3>
            <p>{docs[0]?.category.toUpperCase()}</p>
            <ul>
              {docs.slice(0, 4).map((doc) => (
                <li key={doc.id}>
                  <Link to={`/documents/${doc.id}`}>{doc.title}</Link>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

function DocumentacionPage() {
  return (
    <section className="doc-page">
      <header className="doc-header">
        <h2>Documentación - Neria IA MVP</h2>
        <p>Guía completa de la demo corporativa</p>
      </header>

      <div className="doc-content">
        <article>
          <h3>¿Qué es esta demo?</h3>
          <p>
            Neria IA es un{" "}
            <strong>prototipo de Plataforma IA Corporativa</strong> que
            demuestra un pipeline RAG (Retrieval-Augmented Generation) completo:
          </p>
          <ul>
            <li>
              <strong>Chat IA:</strong> Conversación en tiempo real con el
              modelo Claude Sonnet 4.6 vía AWS Bedrock
            </li>
            <li>
              <strong>Retrieval Local:</strong> Búsqueda de documentos
              corporativos por keywords (simulamos OpenSearch)
            </li>
            <li>
              <strong>Expedientes:</strong> Base de datos mock de documentos
              clasificados por categoría (jurídico, RRHH, contratación,
              subvenciones)
            </li>
            <li>
              <strong>Visor de PDFs:</strong> Visualización de documentos con
              contenido extraído simulado (en realidad debe hacer OCR)
            </li>
            <li>
              <strong>Streaming Token-a-Token:</strong> Respuestas en tiempo
              real, token por token desde el modelo
            </li>
          </ul>
        </article>

        <article>
          <h3>Cómo funciona el flujo RAG</h3>
          <ol>
            <li>
              <strong>Usuario hace pregunta:</strong> "Resume el expediente
              2024-15" o "Cuál es el estado de la subvención 2024-33?"
            </li>
            <li>
              <strong>El backend busca documentos:</strong> El Retrieval local
              normaliza la pregunta, busca por keywords en el dataset mock de 20
              expedientes.
            </li>
            <li>
              <strong>Crea prompt contextualizado:</strong> Construye un prompt
              con los 4 documentos relevantes recuperado.
            </li>
            <li>
              <strong>Invoca Bedrock:</strong> Envía el prompt a AWS Bedrock
              (conecta a Claude Sonnet 4.6)
            </li>
            <li>
              <strong>Streaming de respuesta:</strong> Bedrock devuelve tokens
              en tiempo real vía Server-Sent Events (SSE)
            </li>
            <li>
              <strong>Renderizado en vivo:</strong> Frontend muestra los tokens
              acumulados en tiempo real en el chat
            </li>
            <li>
              <strong>Panel retrieval:</strong> Muestra los documentos usados
              con scores de relevancia.
            </li>
          </ol>
        </article>

        <article>
          <h3>Stack Tecnológico para esta demo</h3>
          <div className="tech-grid">
            <div className="tech-item">
              <strong>Frontend</strong>
              <p>React 19 + Vite + TypeScript + React Query + EventSource</p>
            </div>
            <div className="tech-item">
              <strong>Backend</strong>
              <p>NestJS 11 + TypeScript + AWS SDK v3 (Bedrock Runtime)</p>
            </div>
            <div className="tech-item">
              <strong>IA Provider</strong>
              <p>
                AWS Bedrock - Claude Sonnet 4
                (eu.anthropic.claude-sonnet-4-20250514-v1:0)
              </p>
            </div>
            <div className="tech-item">
              <strong>Retrieval</strong>
              <p>Keyword-based local search simulando OpenSearch.</p>
            </div>
            <div className="tech-item">
              <strong>Auth</strong>
              <p>Token-based fake</p>
            </div>
            <div className="tech-item">
              <strong>Data</strong>
              <p>20 documentos corporativos + 20 PDFs generados con pdfkit</p>
            </div>
          </div>
        </article>

        <article>
          <h3>Cómo usar la demo</h3>
          <ol>
            <li>
              <strong>Hacer preguntas en el Chat:</strong>
              <ul>
                <li>"Resume el expediente 2024-15"</li>
                <li>"¿Cuál es el estado de la subvención 2024-33?"</li>
                <li>"¿Qué incidencias tiene contratación 2024-08?"</li>
                <li>"Busca documentos sobre RRHH"</li>
              </ul>
            </li>
            <li>
              <strong>Ver retrieval:</strong> Panel derecho muestra los
              documentos recuperados con scores.
            </li>
            <li>
              <strong>Explorar expedientes:</strong> Navega a "Expedientes" para
              ver todos organizados por categoría.
            </li>
            <li>
              <strong>Ver PDFs:</strong> Haz click en cualquier documento para
              ver el PDF embebido.
            </li>
          </ol>
        </article>

        <article>
          <h3>Datos de la Demo</h3>
          <ul>
            <li>
              <strong>20 Expedientes Fake:</strong> Distribuidos en 4 categorías
              <ul>
                <li>
                  Jurídico: Demandas, resoluciones cautelares, notificaciones
                </li>
                <li>RRHH: Contratos, solicitudes, resoluciones</li>
                <li>Contratación: Órdenes de compra, facturas, cotizaciones</li>
                <li>Subvenciones: Solicitudes, resoluciones, reportes</li>
              </ul>
            </li>
            <li>
              <strong>20 PDFs Generados:</strong> Documentos con headers
              institucionales, tablas, fechas, montos
            </li>
            <li>
              <strong>Retrieval Local:</strong> Búsqueda por keywords en título,
              contenido y expediente con scoring
            </li>
          </ul>
        </article>

        <article>
          <h3>Características Clave</h3>
          <ul>
            <li>Streaming real token-a-token desde Bedrock</li>
            <li>
              Retrieval local con fallback simulamos OpenSearch (sin conexión
              real)
            </li>
            <li>
              Contexto corporativo en prompts (referencias a expedientes,
              normativas)
            </li>
            <li>Visor de PDFs embebido con contenido extraído</li>
            <li>
              Monorepo con Yarn workspaces (frontend + backend independientes)
            </li>
            <li>Auth fake simplificada para demo</li>
            <li>Logging en backend para debugging</li>
          </ul>
        </article>

        <article>
          <h3>Desarrollo</h3>
          <ul>
            <li>Persistencia de conversaciones (localStorage)</li>
            <li>Multi-tenant real</li>
            <li>OpenSearch real (actualmente local fallback)</li>
            <li>SSO/IAM complejo (token fake)</li>
            <li>OCR real (OCR simulado)</li>
            <li>Observabilidad enterprise</li>
            <li>CI/CD y Kubernetes (demo)</li>
          </ul>
        </article>

        <article>
          <h3>FAQs - Funcionamiento</h3>

          <div className="faq-item">
            <strong>Por qué tarda un poco en responder?</strong>
            <p>
              El backend hace retrieval local (busca en los 20 documentos fake),
              construye el prompt y lo envía a AWS Bedrock. La latencia inicial
              es 1 o 2 segundos por la comunicación con AWS. Luego los tokens
              llegan casi en vivo.
            </p>
          </div>

          <div className="faq-item">
            <strong>Cómo funciona el retrieval local?</strong>
            <p>
              Normaliza la pregunta en palabras clave, busca coincidencias en el
              título, contenido y expediente de los 20 documentos. Si el
              expediente coincide exacto aplica el criterio. Devuelve el top 4
              más relevantes.
            </p>
          </div>

          <div className="faq-item">
            <strong>Usa realmente Bedrock o es simulado?</strong>
            <p>
              Es real. Se conecta a AWS Bedrock con el modelo Claude Sonnet 4.6.
              Si la conexión falla, tiene fallback local (genera respuesta
              genérica) pero como apoyo a la demo, en produccion daría error o
              rspuesta neutra.
            </p>
          </div>

          <div className="faq-item">
            <strong>Los PDFs son reales o fake?</strong>
            <p>
              Son PDFs generados fake con contenido simulado (headers, tablas,
              fechas, montos). Los nombres y metadatos coinciden con los
              expedientes de la base de datos.
            </p>
          </div>

          <div className="faq-item">
            <strong>Puedo hacer preguntas en cualquier idioma?</strong>
            <p>
              Técnicamente sí, pero la demo está optimizada para español. El
              retrieval busca keywords en español, y Bedrock responderá en el
              idioma que uses, pero sin contexto optimizado. Obvio en producción
              sí se podría.
            </p>
          </div>

          <div className="faq-item">
            <strong>Las respuestas son siempre igual?</strong>
            <p>
              No, Bedrock como modelo de lenguajegenera respuestas diferentes
              cada vez. Si haces la misma pregunta 2 veces, tendrás redacciones
              diferentes pero con el mismo contenido de documentos.
            </p>
          </div>

          <div className="faq-item">
            <strong>Puedo cambiar los documentos?</strong>
            <p>
              En esta demo no, los 20 documentos están hardcodeados en
              fake-documents.data.ts del backend.
            </p>
          </div>

          <div className="faq-item">
            <strong>Dónde se guardan las conversaciones?</strong>
            <p>
              En Demo se guardan en localStorage del navegador. Si limpias datos
              del navegador o cierras sesión, las conversaciones se pierden. No
              hay persistencia en base de datos.
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}

function DocumentViewerPage() {
  const { id } = useParams<{ id: string }>();

  const { data, isLoading } = useQuery({
    queryKey: ["document", id],
    enabled: !!id,
    queryFn: async () => {
      const { data } = await apiClient().get<DocumentItem>(`/documents/${id}`);
      return data;
    },
  });

  if (isLoading) {
    return <p>Cargando documento...</p>;
  }

  if (!data) {
    return <p>Documento no encontrado.</p>;
  }

  return (
    <section className="viewer-page">
      <header>
        <h2>{data.title}</h2>
        <p>
          Expediente {data.expediente} · {data.fileName} ·{" "}
          {data.sourceType.toUpperCase()}
        </p>
      </header>

      <div className="viewer-content">
        <h3>PDF fake</h3>
        <iframe
          title={`pdf-${data.id}`}
          src={`${API_BASE}/documents/${data.id}/file`}
          className="pdf-frame"
        />

        <h3>Contenido extraído</h3>
        <p>{data.content}</p>
      </div>

      <div className="meta-grid">
        {Object.entries(data.metadata).map(([key, value]) => (
          <div key={key}>
            <span>{key}</span>
            <strong>{String(value)}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

function Shell({ onLogout }: { onLogout: () => void }) {
  const navigate = useNavigate();

  return (
    <div className="shell">
      <aside className="sidebar">
        <h1>Neria IA</h1>
        <nav>
          <Link to="/chat">Chat</Link>
          <Link to="/expedientes">Expedientes</Link>
          <Link to="/documentacion">Documentación</Link>
        </nav>
        <section className="sidebar-info">
          <h3>INFO</h3>
          <p>
            En esta demo aun no usamos OpenSearch, se usa fallback local contra
            el dataset fake en fake-documents.data.ts.
          </p>
          <p>Con esos chunks se crea el prompt en prompts.service.ts.</p>
          <p>
            Ese prompt se envia a Bedrock (modelo Claude) y responde con resumen
            y referencias.
          </p>
        </section>
        <button
          type="button"
          className="logout"
          onClick={() => {
            clearDemoToken();
            onLogout();
            navigate("/login");
          }}
        >
          Cerrar sesión
        </button>
      </aside>

      <main className="content">
        <Routes>
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/expedientes" element={<ExpedientesPage />} />
          <Route path="/documentacion" element={<DocumentacionPage />} />
          <Route path="/documents/:id" element={<DocumentViewerPage />} />
          <Route path="*" element={<Navigate to="/chat" replace />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  const [authenticated, setAuthenticated] = useState(Boolean(getDemoToken()));

  return (
    <Routes>
      <Route
        path="/login"
        element={<LoginPage onLogin={() => setAuthenticated(true)} />}
      />
      <Route
        path="*"
        element={
          authenticated ? (
            <Shell onLogout={() => setAuthenticated(false)} />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
    </Routes>
  );
}

export default App;
