'use client';

import { useState, useCallback } from 'react';
import { getRarityColor, getTypeColor, getTypeLabel, getKeywordIcon, type CardDef, type CardInst, type Keyword } from '@/lib/chatclash-cards';
import type { GameState, GameAction } from '@/lib/chatclash-game';
import CardPreview from './CardPreview';

interface Props {
  state: GameState;
  dispatch: (action: GameAction) => void;
}

function hasKeyword(card: CardInst, kw: Keyword): boolean {
  if (card.status.silenced) return false;
  return card.keywords.includes(kw);
}

function hasTaunt(card: CardInst): boolean {
  return hasKeyword(card, 'taunt') && !card.status.stealthed;
}

export default function Board({ state, dispatch }: Props) {
  const [previewCard, setPreviewCard] = useState<CardDef | null>(null);
  const [previewPos, setPreviewPos] = useState({ x: 0, y: 0 });

  const showPreview = useCallback((card: CardDef, e: React.MouseEvent) => {
    setPreviewCard(card);
    setPreviewPos({
      x: Math.min(e.clientX + 16, window.innerWidth - 250),
      y: Math.min(e.clientY - 40, window.innerHeight - 320),
    });
  }, []);

  const hidePreview = useCallback(() => setPreviewCard(null), []);

  const { player, ai, turnOwner, turnPhase, turnNumber, aiThinking, selectedHandIdx, selectedBoardIdx, targetMode, phase } = state;

  function getHint(): string {
    if (turnOwner === 'ai') return 'El oponente esta pensando...';
    if (targetMode === 'attack') return 'Selecciona un objetivo enemigo o al heroe rival';
    if (targetMode === 'spell_enemy') return 'Selecciona un personaje enemigo como objetivo';
    if (targetMode === 'buff_ally') return 'Selecciona un personaje aliado para mejorar';
    const playable = player.hand.filter(c => c.cost <= player.energy).length;
    const canAtk = player.board.filter(c => c.canAttack && !c.status.frozen).length;
    if (playable > 0 && canAtk > 0) return `Puedes jugar ${playable} carta(s) o atacar con ${canAtk} personaje(s)`;
    if (playable > 0) return 'Haz clic en una carta con borde verde para jugarla';
    if (canAtk > 0) return 'Haz clic en un personaje con borde verde para atacar';
    return 'Pulsa Fin de Turno cuando estes listo';
  }

  const isPlaying = phase === 'playing' || phase === 'tutorial';

  return (
    <div
      className="cc-board"
      onContextMenu={e => {
        e.preventDefault();
        dispatch({ type: 'RESET_SELECTION' });
      }}
    >
      {previewCard && <CardPreview card={previewCard} x={previewPos.x} y={previewPos.y} />}

      <div className="cc-phase-bar">
        {(['draw', 'play', 'attack', 'end'] as const).map((p, i) => {
          const labels = ['Robar', 'Jugar', 'Atacar', 'Fin'];
          return (
            <span key={p} className={`cc-phase ${turnPhase === p ? 'active' : ''}`}>
              {labels[i]}
            </span>
          );
        })}
        <span className="cc-turn-num">Turno {turnNumber}</span>
      </div>

      <div className="cc-top-row">
        <div
          className={`cc-hero ${turnOwner === 'ai' ? 'active-turn' : ''} ${targetMode === 'attack' && turnOwner === 'player' ? 'targetable' : ''}`}
          onClick={() => {
            if (targetMode === 'attack' && turnOwner === 'player') {
              dispatch({ type: 'CLICK_ENEMY_HERO' });
            }
          }}
          style={{ cursor: targetMode === 'attack' && turnOwner === 'player' ? 'crosshair' : 'default' }}
          title={targetMode === 'attack' ? 'Atacar al heroe enemigo' : ''}
        >
          <div className="cc-hero-face">🤖</div>
          <div className="cc-hero-info">
            <span className="cc-hero-hp">❤️ {ai.hp}/{ai.maxHp}</span>
            <span className="cc-hero-energy">⚡ {ai.energy}/{ai.maxEnergy}</span>
            <span className="cc-hero-deck">📚 {ai.deck.length}</span>
          </div>
          {ai.skipNextTurn && <div className="cc-skip-badge">⏭️</div>}
        </div>
        <div className="cc-ai-hand" aria-hidden="true">
          {ai.hand.map((_, i) => (
            <div key={i} className="cc-ai-card-back" />
          ))}
        </div>
      </div>

      <div className="cc-field cc-field-ai">
        {ai.board.length === 0 && (
          <span style={{ color: '#475569', fontSize: '0.8rem' }}>Campo enemigo vacio</span>
        )}
        {ai.board.map((card, i) => (
          <BoardCard
            key={card.uid}
            card={card}
            isTargetable={(targetMode === 'attack' || targetMode === 'spell_enemy') && turnOwner === 'player' && !card.status.stealthed}
            isSelected={false}
            canAttack={false}
            onClick={() => dispatch({ type: 'CLICK_ENEMY_BOARD', idx: i })}
            onMouseEnter={e => showPreview(card, e)}
            onMouseLeave={hidePreview}
          />
        ))}
      </div>

      {aiThinking && (
        <div className="cc-ai-thinking">🤖 Oponente pensando...</div>
      )}

      {isPlaying && turnOwner === 'player' && (
        <div className="cc-hint">{getHint()}</div>
      )}

      <div className="cc-divider" />

      <div className="cc-field cc-field-player">
        {player.board.length === 0 && (
          <span style={{ color: '#475569', fontSize: '0.8rem' }}>Tu campo esta vacio — juega personajes</span>
        )}
        {player.board.map((card, i) => (
          <BoardCard
            key={card.uid}
            card={card}
            isTargetable={targetMode === 'buff_ally'}
            isSelected={selectedBoardIdx === i}
            canAttack={card.canAttack && !card.status.frozen && turnOwner === 'player' && isPlaying}
            onClick={() => dispatch({ type: 'CLICK_PLAYER_BOARD', idx: i })}
            onMouseEnter={e => showPreview(card, e)}
            onMouseLeave={hidePreview}
          />
        ))}
      </div>

      <div className="cc-bot-row">
        <div className={`cc-hero ${turnOwner === 'player' ? 'active-turn' : ''}`}>
          <div className="cc-hero-face">😎</div>
          <div className="cc-hero-info">
            <span className="cc-hero-hp">❤️ {player.hp}/{player.maxHp}</span>
            <span className="cc-hero-energy">⚡ {player.energy}/{player.maxEnergy}</span>
            <span className="cc-hero-deck">📚 {player.deck.length}</span>
          </div>
          {player.skipNextTurn && <div className="cc-skip-badge">⏭️</div>}
        </div>

        <button
          className="cc-end-turn"
          disabled={turnOwner !== 'player' || !isPlaying || phase === 'tutorial'}
          onClick={() => dispatch({ type: 'END_PLAYER_TURN' })}
        >
          Fin de Turno
        </button>
      </div>

      <div className="cc-hand">
        {player.hand.map((card, i) => (
          <HandCard
            key={card.uid}
            card={card}
            isPlayable={player.energy >= card.cost && turnOwner === 'player' && isPlaying}
            isSelected={selectedHandIdx === i}
            onClick={() => dispatch({ type: 'CLICK_HAND_CARD', idx: i })}
            onMouseEnter={e => showPreview(card, e)}
            onMouseLeave={hidePreview}
          />
        ))}
      </div>

      {(phase === 'won' || phase === 'lost') && (
        <div className="cc-gameover">
          <h2 className={phase === 'won' ? 'win-text' : 'lose-text'}>
            {phase === 'won' ? 'VICTORIA!' : 'DERROTA'}
          </h2>
          <p>
            {phase === 'won'
              ? 'Has ganado 15 monedas!'
              : 'Has ganado 3 monedas de consolacion.'}
          </p>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="cc-menu-btn primary" onClick={() => dispatch({ type: 'START_GAME' })}>
              Revancha
            </button>
            <button className="cc-menu-btn" onClick={() => dispatch({ type: 'GO_TO_MENU' })}>
              Menu
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

interface BoardCardProps {
  card: CardInst;
  isTargetable: boolean;
  isSelected: boolean;
  canAttack: boolean;
  onClick: () => void;
  onMouseEnter: (e: React.MouseEvent) => void;
  onMouseLeave: () => void;
}

function BoardCard({ card, isTargetable, isSelected, canAttack, onClick, onMouseEnter, onMouseLeave }: BoardCardProps) {
  const { status } = card;
  
  const classes = [
    'cc-bcard',
    canAttack ? 'can-attack' : '',
    isSelected ? 'selected' : '',
    isTargetable ? 'targetable' : '',
    hasTaunt(card) ? 'has-taunt' : '',
    status.frozen ? 'is-frozen' : '',
    status.stealthed ? 'is-stealthed' : '',
    status.divineShield ? 'has-divine-shield' : '',
    status.silenced ? 'is-silenced' : '',
  ].filter(Boolean).join(' ');

  const statusIcons: string[] = [];
  if (status.frozen) statusIcons.push('❄️');
  if (status.divineShield) statusIcons.push('✨');
  if (status.stealthed) statusIcons.push('👁️');
  if (status.silenced) statusIcons.push('🔇');
  
  const keywordIcons: string[] = [];
  if (!status.silenced) {
    if (card.keywords.includes('taunt')) keywordIcons.push('🛡️');
    if (card.keywords.includes('poisonous')) keywordIcons.push('☠️');
    if (card.keywords.includes('lifesteal')) keywordIcons.push('❤️‍🩹');
    if (card.keywords.includes('windfury')) keywordIcons.push('🌪️');
    if (card.keywords.includes('charge')) keywordIcons.push('⚡');
  }

  const atkClass = card.currentAtk > card.atk ? 'buffed' : card.currentAtk < card.atk ? 'debuffed' : '';
  const hpClass = card.currentHp > card.hp ? 'buffed' : card.currentHp < card.hp ? 'damaged' : '';

  return (
    <div
      className={classes}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {statusIcons.length > 0 && (
        <div className="cc-bcard-status">
          {statusIcons.map((icon, i) => (
            <span key={i} className="cc-status-icon">{icon}</span>
          ))}
        </div>
      )}
      
      <div className="cc-bcard-emoji">{card.emoji}</div>
      <div className="cc-bcard-name">{card.name}</div>
      
      {keywordIcons.length > 0 && (
        <div className="cc-bcard-keywords">
          {keywordIcons.map((icon, i) => (
            <span key={i} className="cc-keyword-icon">{icon}</span>
          ))}
        </div>
      )}
      
      <div className="cc-bcard-stats">
        <span className={`cc-bcard-stat cc-bcard-atk ${atkClass}`}>{card.currentAtk}</span>
        <span className={`cc-bcard-stat cc-bcard-def ${hpClass}`}>{card.currentHp}</span>
      </div>
      
      {card.justPlayed && !canAttack && !status.frozen && (
        <div className="cc-bcard-badge cc-bcard-sleep">💤</div>
      )}
    </div>
  );
}

interface HandCardProps {
  card: CardInst;
  isPlayable: boolean;
  isSelected: boolean;
  onClick: () => void;
  onMouseEnter: (e: React.MouseEvent) => void;
  onMouseLeave: () => void;
}

function HandCard({ card, isPlayable, isSelected, onClick, onMouseEnter, onMouseLeave }: HandCardProps) {
  const classes = [
    'cc-hcard',
    `rarity-${card.rarity}`,
    isPlayable ? 'playable' : '',
    isSelected ? 'selected' : '',
  ].filter(Boolean).join(' ');

  const keywordIcons = card.type === 'character' && card.keywords.length > 0
    ? card.keywords.map(k => getKeywordIcon(k)).join(' ')
    : null;

  return (
    <div
      className={classes}
      style={{ borderColor: getRarityColor(card.rarity), background: getTypeColor(card.type) }}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="cc-hcard-cost">{card.cost}</div>
      <div className="cc-hcard-name">{card.name}</div>
      <div className="cc-hcard-emoji">{card.emoji}</div>
      {keywordIcons && (
        <div className="cc-hcard-keywords">{keywordIcons}</div>
      )}
      <div className="cc-hcard-desc">{card.description}</div>
      {card.type === 'character' && (
        <div className="cc-hcard-stats">
          <span className="cc-bcard-stat cc-bcard-atk" style={{ width: 20, height: 20, fontSize: '0.65rem' }}>
            {card.atk}
          </span>
          <span className="cc-bcard-stat cc-bcard-def" style={{ width: 20, height: 20, fontSize: '0.65rem' }}>
            {card.hp}
          </span>
        </div>
      )}
      <div className="cc-hcard-type">{getTypeLabel(card.type)}</div>
    </div>
  );
}
