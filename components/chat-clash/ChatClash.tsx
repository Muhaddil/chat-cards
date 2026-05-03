'use client';

import { useReducer, useEffect, useRef, useCallback } from 'react';
import {
  gameReducer,
  initialGameState,
  planAiTurn,
  loadProgress,
  saveProgress,
  type GameState,
} from '@/lib/chatclash-game';
import Notifications from './Notifications';
import Menu from './Menu';
import Board from './Board';
import Store from './Store';
import Collection from './Collection';
import Tutorial from './Tutorial';

export default function ChatClash() {
  const [state, dispatch] = useReducer(gameReducer, undefined, initialGameState);
  const aiTimeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const aiPlanningRef = useRef(false);

  useEffect(() => {
    const saved = loadProgress();
    if (saved) {
      dispatch({ type: 'LOAD_PROGRESS', data: saved });
    }
  }, []);

  useEffect(() => {
    if (state.phase === 'won' || state.phase === 'lost' || state.phase === 'menu') {
      saveProgress(state);
    }
  }, [state.phase, state.coins, state.wins, state.gamesPlayed, state.unlockedCards]);

  useEffect(() => {
    if (state.phase !== 'playing' || state.turnOwner !== 'ai' || aiPlanningRef.current) return;
    aiPlanningRef.current = true;

    aiTimeoutsRef.current.forEach(clearTimeout);
    aiTimeoutsRef.current = [];

    const plan = planAiTurn(state);

    let delay = 1200;

    plan.forEach(move => {
      const t = setTimeout(() => {
        if (aiPlanningRef.current) {
          dispatch({ type: 'AI_EXECUTE_MOVE', move });
        }
      }, delay);
      aiTimeoutsRef.current.push(t);
      delay += 850;
    });

    const endT = setTimeout(() => {
      aiPlanningRef.current = false;
      dispatch({ type: 'BEGIN_TURN', who: 'player' });
    }, delay + 400);
    aiTimeoutsRef.current.push(endT);

    return () => {
    };
  }, [state.turnOwner, state.phase]);

  useEffect(() => {
    if (state.turnOwner === 'player') {
      aiPlanningRef.current = false;
    }
  }, [state.turnOwner]);

  useEffect(() => {
    if (state.turnPhase === 'draw' && state.turnOwner === 'player' && state.phase === 'playing') {
      const t = setTimeout(() => {
        dispatch({ type: 'BEGIN_PLAY_PHASE' });
      }, 500);
      return () => clearTimeout(t);
    }
  }, [state.turnPhase, state.turnOwner, state.phase]);

  useEffect(() => {
    return () => {
      aiTimeoutsRef.current.forEach(clearTimeout);
    };
  }, []);

  const handleRemoveNotification = useCallback((id: number) => {
    dispatch({ type: 'REMOVE_NOTIFICATION', id });
  }, []);

  const handleStartGame = useCallback(() => {
    aiTimeoutsRef.current.forEach(clearTimeout);
    aiTimeoutsRef.current = [];
    aiPlanningRef.current = false;
    dispatch({ type: 'START_GAME' });
  }, []);

  const { phase, tutorialActive, tutorialStep } = state;

  const showBoard = phase === 'playing' || phase === 'won' || phase === 'lost' || phase === 'tutorial';

  return (
    <div className="cc-root">
      <Notifications
        notifications={state.notifications}
        onRemove={handleRemoveNotification}
      />

      {tutorialActive && phase === 'tutorial' && (
        <Tutorial step={tutorialStep} dispatch={dispatch} />
      )}

      {phase === 'menu' && (
        <Menu state={state} dispatch={dispatch} onStartGame={handleStartGame} />
      )}

      {phase === 'store' && (
        <Store state={state} dispatch={dispatch} />
      )}

      {phase === 'collection' && (
        <Collection state={state} dispatch={dispatch} />
      )}

      {showBoard && (
        <Board state={state} dispatch={dispatch} />
      )}
    </div>
  );
}
