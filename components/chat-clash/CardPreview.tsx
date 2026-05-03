'use client';

import { getRarityColor, getRarityLabel, getTypeLabel, type CardDef } from '@/lib/chatclash-cards';

interface Props {
  card: CardDef;
  x: number;
  y: number;
}

export default function CardPreview({ card, x, y }: Props) {
  return (
    <div
      className="cc-preview"
      style={{ left: x, top: y }}
    >
      <div className="cc-preview-emoji">{card.emoji}</div>
      <h4>{card.name}</h4>
      <div className="cc-preview-type" style={{ color: getRarityColor(card.rarity) }}>
        {getTypeLabel(card.type)} · {getRarityLabel(card.rarity)} · {card.cost}⚡
      </div>
      <div className="cc-preview-desc">{card.description}</div>
      <div className="cc-preview-flavor">{card.flavorText}</div>
      {card.type === 'character' && (
        <div className="cc-preview-stats">
          <span style={{ color: '#f59e0b' }}>⚔️ {card.atk}</span>
          <span style={{ color: '#ef4444' }}>❤️ {card.hp}</span>
        </div>
      )}
    </div>
  );
}
