'use client';

import { ALL_CARDS, getRarityColor, getRarityLabel, getTypeLabel } from '@/lib/chatclash-cards';
import type { GameState, GameAction } from '@/lib/chatclash-game';

interface Props {
  state: GameState;
  dispatch: (action: GameAction) => void;
}

export default function Collection({ state, dispatch }: Props) {
  return (
    <div className="cc-collection">
      <div className="cc-coll-back">
        <button className="cc-menu-btn" onClick={() => dispatch({ type: 'GO_TO_MENU' })}>
          ← Volver al Menú
        </button>
      </div>
      <h2>🃏 Tu Colección ({state.unlockedCards.length}/{ALL_CARDS.length})</h2>
      <div className="cc-coll-grid">
        {ALL_CARDS.map(card => {
          const unlocked = state.unlockedCards.includes(card.id);
          return (
            <div
              key={card.id}
              className={`cc-coll-card ${unlocked ? '' : 'locked'}`}
              style={{ borderColor: getRarityColor(card.rarity) }}
            >
              <div
                className="cc-coll-card-rarity"
                style={{ background: getRarityColor(card.rarity) }}
              />
              <div className="cc-coll-card-emoji">{unlocked ? card.emoji : '❓'}</div>
              <div className="cc-coll-card-name">{unlocked ? card.name : '???'}</div>
              <div className="cc-coll-card-type" style={{ color: getRarityColor(card.rarity) }}>
                {getTypeLabel(card.type)} · {getRarityLabel(card.rarity)} · {card.cost}⚡
              </div>
              <div className="cc-coll-card-desc">
                {unlocked ? card.description : 'Carta bloqueada'}
              </div>
              {card.type === 'character' && unlocked && (
                <div className="cc-coll-card-stats">
                  <span style={{ color: '#f59e0b' }}>⚔️{card.atk}</span>
                  <span style={{ color: '#ef4444' }}>❤️{card.hp}</span>
                </div>
              )}
              {!unlocked && <div className="cc-coll-card-lock">🔒</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
