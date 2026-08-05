import { useState } from 'react';
import { formatCurrency } from '../../utils/currency';
import RecommendationCard from './RecommendationCard';
import { useCart } from '../../hooks/useCart';

/**
 * Encabezado de seccion reutilizable dentro del panel (Principales,
 * Alternativas, Complementarios), con icono y contador.
 */
function SectionHeader({ icon, title, count }) {
  return (
    <div className="flex items-center gap-1.5 mb-2">
      <span aria-hidden="true">{icon}</span>
      <h4 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
        {title}
      </h4>
      <span className="text-xs text-gray-400 dark:text-gray-500">({count})</span>
    </div>
  );
}

/**
 * Presenta la respuesta completa del agente: mensaje explicativo,
 * productos principales, alternativos y complementarios, y el total
 * estimado. Se usa dentro de cada respuesta del chat.
 */
function RecommendationPanel({ recommendation }) {
  const {
    message,
    detectedCategory,
    mainRecommendations = [],
    alternativeRecommendations = [],
    complementaryRecommendations = [],
    budget,
  } = recommendation;

  const hasResults = mainRecommendations.length > 0;
  const { addToCart } = useCart();

  // "Ver otra opcion" intercambia las recomendaciones principales
  // mostradas por las alternativas que el backend ya calculo en la
  // misma respuesta, sin necesidad de otra llamada al agente.
  const [showingAlternatives, setShowingAlternatives] = useState(false);
  const canSwap = alternativeRecommendations.length > 0;

  const displayedMain = showingAlternatives ? alternativeRecommendations : mainRecommendations;
  const displayedAlternativeLabel = showingAlternatives ? mainRecommendations : alternativeRecommendations;
  const displayedTotal = displayedMain.reduce((sum, p) => sum + p.price, 0);
  const overBudget = budget?.max && displayedTotal > budget.max;

  const handleAddAllMain = () => {
    displayedMain
      .filter((product) => product.stock > 0)
      .forEach((product) => addToCart(product, 1));
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {detectedCategory && (
          <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300">
            📂 {detectedCategory}
          </span>
        )}
        <p className="text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
          {message}
        </p>
      </div>

      {hasResults && (
        <>
          <div>
            <div className="flex items-center justify-between mb-2">
              <SectionHeader
                icon="⭐"
                title={showingAlternatives ? 'Otras opciones' : 'Recomendaciones principales'}
                count={displayedMain.length}
              />
              {displayedMain.length > 1 && (
                <button
                  type="button"
                  onClick={handleAddAllMain}
                  className="text-xs font-medium text-primary-600 dark:text-primary-400 hover:underline focus:outline-none whitespace-nowrap"
                >
                  Agregar todo
                </button>
              )}
            </div>
            <div className="space-y-2">
              {displayedMain.map((product) => (
                <RecommendationCard key={product.id} product={product} highlight />
              ))}
            </div>

            {canSwap && (
              <button
                type="button"
                onClick={() => setShowingAlternatives((prev) => !prev)}
                className="mt-2 flex items-center gap-1.5 text-xs font-medium text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 focus:outline-none"
              >
                🔄 {showingAlternatives ? 'Ver recomendaciones principales' : 'Ver otra opción'}
              </button>
            )}
          </div>

          <div
            className={`flex items-center justify-between text-sm px-3.5 py-2.5 rounded-xl border ${
              overBudget
                ? 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-900/20 dark:border-amber-900/50 dark:text-amber-300'
                : 'bg-primary-50 border-primary-100 text-primary-700 dark:bg-primary-900/20 dark:border-primary-900/50 dark:text-primary-300'
            }`}
          >
            <span className="flex items-center gap-1.5">
              {overBudget ? '⚠️' : '💰'} Total estimado
            </span>
            <span className="font-bold">{formatCurrency(displayedTotal)}</span>
          </div>

          {displayedAlternativeLabel.length > 0 && (
            <div>
              <SectionHeader
                icon="🔁"
                title={showingAlternatives ? 'Recomendaciones principales' : 'Alternativas'}
                count={displayedAlternativeLabel.length}
              />
              <div className="space-y-2">
                {displayedAlternativeLabel.map((product) => (
                  <RecommendationCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          )}

          {complementaryRecommendations.length > 0 && (
            <div>
              <SectionHeader icon="➕" title="Productos complementarios" count={complementaryRecommendations.length} />
              <div className="space-y-2">
                {complementaryRecommendations.map((product) => (
                  <RecommendationCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default RecommendationPanel;
