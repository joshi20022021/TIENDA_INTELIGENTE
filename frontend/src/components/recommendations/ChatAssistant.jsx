import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useRecommendations } from '../../hooks/useRecommendations';
import RecommendationPanel from './RecommendationPanel';

const QUICK_SUGGESTIONS = [
  { icon: '💻', text: 'Laptop para programar' },
  { icon: '🏋️', text: 'Equipo para gimnasio en casa' },
  { icon: '📷', text: 'Cámara para YouTube' },
  { icon: '🪑', text: 'Accesorios para oficina' },
  { icon: '🎸', text: 'Guitarra para principiante' },
];

let messageIdCounter = 0;
function nextId() {
  messageIdCounter += 1;
  return messageIdCounter;
}

function formatTime(date) {
  return date.toLocaleTimeString('es-GT', { hour: '2-digit', minute: '2-digit' });
}

/**
 * Indicador animado de "escribiendo" mostrado mientras el agente
 * procesa la solicitud (puede tardar varios segundos si el
 * proveedor activo es un modelo de IA como Ollama).
 */
function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-2 py-1" aria-label="El asistente está escribiendo">
      <span className="w-2 h-2 rounded-full bg-gray-400 dark:bg-gray-500 animate-bounce [animation-delay:-0.3s]" />
      <span className="w-2 h-2 rounded-full bg-gray-400 dark:bg-gray-500 animate-bounce [animation-delay:-0.15s]" />
      <span className="w-2 h-2 rounded-full bg-gray-400 dark:bg-gray-500 animate-bounce" />
    </div>
  );
}

/**
 * Interfaz de chat para interactuar con el agente de
 * recomendaciones. Mantiene el historial de la conversacion en
 * memoria (se reinicia al recargar la pagina) y delega toda la
 * logica de negocio al backend a traves de useRecommendations.
 */
function ChatAssistant() {
  const [searchParams] = useSearchParams();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const { ask, isLoading } = useRecommendations();
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const hasAutoSent = useRef(false);

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const userMessage = { id: nextId(), role: 'user', text: trimmed, time: new Date() };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');

    try {
      const recommendation = await ask(trimmed);
      setMessages((prev) => [
        ...prev,
        { id: nextId(), role: 'assistant', recommendation, time: new Date() },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { id: nextId(), role: 'assistant', error: err.message, time: new Date() },
      ]);
    }
  };

  // Si se llega a /asistente?q=..., se envia automaticamente ese
  // mensaje (usado por el buscador global u otros enlaces internos).
  useEffect(() => {
    const initialQuery = searchParams.get('q');
    if (initialQuery && !hasAutoSent.current) {
      hasAutoSent.current = true;
      sendMessage(initialQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleNewConversation = () => {
    setMessages([]);
    setInput('');
    inputRef.current?.focus();
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] max-h-[800px] bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
      {/* Header del chat */}
      <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-gray-100 dark:border-gray-700 shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-lg shrink-0">
            🤖
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-500 border-2 border-white dark:border-gray-800" />
          </div>
          <div>
            <p className="font-semibold text-gray-900 dark:text-white text-sm">
              Asistente Inteligente
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500">
              {isLoading ? 'Escribiendo...' : 'En línea'}
            </p>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={handleNewConversation}
            className="text-xs font-medium px-3 py-1.5 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-700 dark:hover:text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors whitespace-nowrap"
          >
            + Nueva conversación
          </button>
        )}
      </div>

      {/* Historial de mensajes */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-gray-50/50 dark:bg-gray-900/30">
        {messages.length === 0 && (
          <div className="text-center py-10 animate-fade-in">
            <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-3xl shadow-lg shadow-primary-500/20">
              🤖
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white mt-4">
              ¡Hola! Soy tu asistente de compras
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1.5 max-w-sm mx-auto">
              Cuéntame qué necesitas, tu presupuesto o el uso que le darás, y
              te recomendaré los mejores productos del catálogo.
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-end gap-2.5 ${
              msg.role === 'user' ? 'justify-end' : 'justify-start'
            } animate-fade-in`}
          >
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-sm shrink-0">
                🤖
              </div>
            )}

            <div className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} max-w-[85%] sm:max-w-[75%]`}>
              {msg.role === 'user' ? (
                <div className="bg-primary-600 text-white px-4 py-2.5 rounded-2xl rounded-br-md text-sm shadow-sm">
                  {msg.text}
                </div>
              ) : msg.error ? (
                <div className="bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 px-4 py-2.5 rounded-2xl rounded-bl-md text-sm border border-red-100 dark:border-red-900/50">
                  ⚠️ {msg.error}
                </div>
              ) : (
                <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 px-4 py-4 rounded-2xl rounded-bl-md shadow-sm w-full">
                  <RecommendationPanel recommendation={msg.recommendation} />
                </div>
              )}
              <span className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 px-1">
                {formatTime(msg.time)}
              </span>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-end gap-2.5 justify-start animate-fade-in">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-sm shrink-0">
              🤖
            </div>
            <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl rounded-bl-md shadow-sm">
              <TypingIndicator />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Sugerencias rapidas */}
      {messages.length === 0 && (
        <div className="px-4 sm:px-6 pb-3 pt-1 flex flex-wrap gap-2 shrink-0">
          {QUICK_SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion.text}
              type="button"
              onClick={() => sendMessage(suggestion.text)}
              className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-primary-50 hover:border-primary-200 hover:text-primary-700 dark:hover:bg-primary-900/30 dark:hover:border-primary-800 dark:hover:text-primary-300 transition-colors"
            >
              <span aria-hidden="true">{suggestion.icon}</span>
              {suggestion.text}
            </button>
          ))}
        </div>
      )}

      {/* Campo de entrada */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 p-3 sm:p-4 border-t border-gray-100 dark:border-gray-700 shrink-0 bg-white dark:bg-gray-800"
      >
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Escribe tu necesidad, presupuesto o duda..."
          maxLength={500}
          aria-label="Escribe tu mensaje para el asistente"
          disabled={isLoading}
          className="flex-1 px-4 py-2.5 rounded-full border border-gray-200 bg-gray-50 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 focus:bg-white dark:bg-gray-900 dark:border-gray-700 dark:text-white dark:placeholder-gray-500 disabled:opacity-60 transition-colors"
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          aria-label="Enviar mensaje"
          className="w-10 h-10 flex items-center justify-center shrink-0 rounded-full bg-primary-600 text-white hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed dark:disabled:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="w-5 h-5 rotate-90"
            aria-hidden="true"
          >
            <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
          </svg>
        </button>
      </form>
    </div>
  );
}

export default ChatAssistant;
