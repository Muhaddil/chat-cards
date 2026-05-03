'use client';

import { ALL_CARDS } from '@/lib/chatclash-cards';
import type { GameState, GameAction, Difficulty } from '@/lib/chatclash-game';

interface Props {
  state: GameState;
  dispatch: (action: GameAction) => void;
  onStartGame: () => void;
}

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: '😊 Fácil',
  normal: '⚔️ Normal',
  hard: '💀 Difícil',
};

const DIFFICULTY_DESCRIPTIONS: Record<Difficulty, string> = {
  easy: 'La IA juega al azar y comete errores.',
  normal: 'La IA usa estrategias básicas.',
  hard: 'La IA juega de forma óptima.',
};

export default function Menu({ state, dispatch, onStartGame }: Props) {
  return (
    <div className="cc-menu">
      <div>
        <h1 className="cc-logo">⚔️ Chat Clash ⚔️</h1>
        <p className="cc-subtitle">El juego de cartas de la comunidad de Oskar1up</p>
      </div>

      <div className="cc-menu-btns">
        <button className="cc-menu-btn primary" onClick={onStartGame}>
          ▶ Jugar vs IA
        </button>
        <button className="cc-menu-btn" onClick={() => {
          dispatch({ type: 'START_GAME' });
          dispatch({ type: 'ADVANCE_TUTORIAL' });
        }} style={{ display: 'none' }} />
        <button className="cc-menu-btn" onClick={() => dispatch({ type: 'SHOW_COLLECTION' })}>
          🃏 Colección
        </button>
        <button className="cc-menu-btn" onClick={() => dispatch({ type: 'SHOW_STORE' })}>
          🛒 Tienda
        </button>
      </div>

      <div className="cc-difficulty-section">
        <div className="cc-difficulty-label">Dificultad</div>
        <div className="cc-difficulty-tabs">
          {(['easy', 'normal', 'hard'] as Difficulty[]).map(d => (
            <button
              key={d}
              className={`cc-diff-btn ${state.difficulty === d ? 'active' : ''} diff-${d}`}
              onClick={() => dispatch({ type: 'SET_DIFFICULTY', difficulty: d })}
            >
              {DIFFICULTY_LABELS[d]}
            </button>
          ))}
        </div>
        <div className="cc-difficulty-desc">{DIFFICULTY_DESCRIPTIONS[state.difficulty]}</div>
      </div>

      <div className="cc-stats">
        <div className="cc-stat" style={{ color: '#f59e0b' }}>🪙 {state.coins}</div>
        <div className="cc-stat" style={{ color: '#22c55e' }}>🏆 {state.wins}</div>
        <div className="cc-stat" style={{ color: '#3b82f6' }}>🃏 {state.unlockedCards.length}/{ALL_CARDS.length}</div>
        <div className="cc-stat" style={{ color: '#94a3b8' }}>🎮 {state.gamesPlayed}</div>
      </div>

      <button
        className="cc-menu-btn"
        style={{ opacity: 0.4, fontSize: '0.75rem', padding: '0.4rem 0.8rem' }}
        onClick={() => {
          if (confirm('¿Reiniciar todo el progreso?')) {
            dispatch({ type: 'RESET_PROGRESS' });
          }
        }}
      >
        🗑 Reiniciar progreso
      </button>
    </div>
  );
}
