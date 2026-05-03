'use client';

import { getRarityColor, getRarityLabel, getTypeLabel } from '@/lib/chatclash-cards';
import type { GameState, GameAction } from '@/lib/chatclash-game';

interface Props {
  state: GameState;
  dispatch: (action: GameAction) => void;
}

export default function Store({ state, dispatch }: Props) {
  return (
    <div className="cc-store">
      <div className="cc-store-header">
        <button className="cc-menu-btn" onClick={() => dispatch({ type: 'GO_TO_MENU' })}>
          ← Volver
        </button>
        <h2 className="cc-store-title">🛒 Tienda de Sobres</h2>
        <div className="cc-store-coins">🪙 {state.coins} monedas</div>
      </div>

      <div className="cc-store-body">
        <div
          className="cc-booster"
          onClick={() => dispatch({ type: 'BUY_BOOSTER' })}
          role="button"
          tabIndex={0}
          onKeyDown={e => e.key === 'Enter' && dispatch({ type: 'BUY_BOOSTER' })}
          aria-label="Comprar Sobre Clásico por 20 monedas"
        >
          <div className="cc-booster-emoji">📦</div>
          <h3>Sobre Clásico</h3>
          <p>Contiene 1 carta aleatoria.<br />Mayor gasto = mejor rareza.</p>
          <button
            className="cc-booster-buy-btn"
            disabled={state.coins < 20}
            onClick={e => {
              e.stopPropagation();
              dispatch({ type: 'BUY_BOOSTER' });
            }}
          >
            Comprar — 20 🪙
          </button>
        </div>

        {state.boosterResult && (
          <div
            className="cc-reveal"
            style={{ borderColor: getRarityColor(state.boosterResult.rarity) }}
          >
            <div className="cc-reveal-badge" style={{ background: getRarityColor(state.boosterResult.rarity) }}>
              {getRarityLabel(state.boosterResult.rarity).toUpperCase()}
            </div>
            <div className="cc-reveal-emoji">{state.boosterResult.emoji}</div>
            <h3 style={{ color: getRarityColor(state.boosterResult.rarity) }}>
              {state.boosterResult.name}
            </h3>
            <p className="cc-reveal-type">
              {getTypeLabel(state.boosterResult.type)} · {state.boosterResult.cost}⚡
            </p>
            <p className="cc-reveal-desc">{state.boosterResult.description}</p>
            <p className="cc-reveal-flavor">{state.boosterResult.flavorText}</p>
            <button
              className="cc-menu-btn"
              onClick={() => dispatch({ type: 'CLEAR_BOOSTER_RESULT' })}
              style={{ marginTop: '0.75rem' }}
            >
              Cerrar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
