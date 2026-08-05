import ChatAssistant from '../components/recommendations/ChatAssistant';

/**
 * Pagina del asistente de recomendaciones. Todo el estado y la
 * logica de conversacion viven en ChatAssistant.
 */
function AssistantPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <ChatAssistant />
    </div>
  );
}

export default AssistantPage;
