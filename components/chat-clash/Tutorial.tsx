'use client';

import { TUTORIAL_STEPS, type GameAction } from '@/lib/chatclash-game';

interface Props {
  step: number;
  dispatch: (action: GameAction) => void;
}

export default function Tutorial({ step, dispatch }: Props) {
  const current = TUTORIAL_STEPS[step];

  return (
    <div className="cc-tutorial-overlay" onClick={() => dispatch({ type: 'ADVANCE_TUTORIAL' })}>
      <div className="cc-tutorial-box" onClick={e => e.stopPropagation()}>
        <h3>{current.title}</h3>
        <p>{current.text}</p>
        <div className="cc-tutorial-dots">
          {TUTORIAL_STEPS.map((_, i) => (
            <div key={i} className={`cc-tutorial-dot ${i === step ? 'active' : ''}`} />
          ))}
        </div>
        <button
          className="cc-menu-btn primary"
          onClick={() => dispatch({ type: 'ADVANCE_TUTORIAL' })}
        >
          {step < TUTORIAL_STEPS.length - 1 ? 'Siguiente →' : '¡Empezar!'}
        </button>
      </div>
    </div>
  );
}
