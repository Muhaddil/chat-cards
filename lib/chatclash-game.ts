import {
  ALL_CARDS,
  TOKEN_BOT,
  createCardInstance,
  createDefaultStatus,
  needsEnemyTarget,
  needsAllyTarget,
  type CardDef,
  type CardInst,
  type PlayerState,
  type Rarity,
  type EffectType,
  type Keyword,
  type StatusEffects,
} from './chatclash-cards';

export type GamePhase = 'menu' | 'tutorial' | 'playing' | 'won' | 'lost' | 'collection' | 'store';
export type TurnPhase = 'draw' | 'play' | 'attack' | 'end';
export type TargetMode = 'none' | 'spell_enemy' | 'buff_ally' | 'attack';
export type Difficulty = 'easy' | 'normal' | 'hard';

export interface GameNotification {
  id: number;
  text: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'action';
  icon: string;
  duration: number;
}

export type AiPlanAction =
  | { type: 'play_char'; uid: string }
  | { type: 'play_spell'; uid: string; targetUid?: string }
  | { type: 'play_buff'; uid: string; targetUid: string }
  | { type: 'attack'; attackerUid: string; defenderUid: string | null };

export interface GameState {
  phase: GamePhase;
  prevMenuPhase: GamePhase;
  turnOwner: 'player' | 'ai';
  turnPhase: TurnPhase;
  turnNumber: number;
  aiThinking: boolean;
  player: PlayerState;
  ai: PlayerState;
  selectedHandIdx: number | null;
  selectedBoardIdx: number | null;
  targetMode: TargetMode;
  pendingSpellUid: string | null;
  unlockedCards: string[];
  coins: number;
  wins: number;
  gamesPlayed: number;
  tutorialStep: number;
  tutorialActive: boolean;
  boosterResult: CardDef | null;
  difficulty: Difficulty;
  notifications: GameNotification[];
}

export type GameAction =
  | { type: 'LOAD_PROGRESS'; data: Partial<GameState> }
  | { type: 'START_GAME' }
  | { type: 'ADVANCE_TUTORIAL' }
  | { type: 'GO_TO_MENU' }
  | { type: 'SHOW_STORE' }
  | { type: 'SHOW_COLLECTION' }
  | { type: 'SET_DIFFICULTY'; difficulty: Difficulty }
  | { type: 'CLICK_HAND_CARD'; idx: number }
  | { type: 'CLICK_PLAYER_BOARD'; idx: number }
  | { type: 'CLICK_ENEMY_BOARD'; idx: number }
  | { type: 'CLICK_ENEMY_HERO' }
  | { type: 'RESET_SELECTION' }
  | { type: 'END_PLAYER_TURN' }
  | { type: 'BEGIN_TURN'; who: 'player' | 'ai' }
  | { type: 'BEGIN_PLAY_PHASE' }
  | { type: 'AI_SET_THINKING'; value: boolean }
  | { type: 'AI_EXECUTE_MOVE'; move: AiPlanAction }
  | { type: 'BUY_BOOSTER' }
  | { type: 'CLEAR_BOOSTER_RESULT' }
  | { type: 'RESET_PROGRESS' }
  | { type: 'ADD_NOTIFICATION'; notification: GameNotification }
  | { type: 'REMOVE_NOTIFICATION'; id: number };

export const TUTORIAL_STEPS = [
  { title: 'Bienvenido a Chat Clash!', text: 'Un juego de cartas donde los personajes del chat de Twitch luchan entre si. Vamos a aprender las reglas basicas.', highlight: '' },
  { title: 'Energia', text: 'Cada turno recibes energia. Empieza en 1 y sube cada turno (max. 10). La necesitas para jugar cartas.', highlight: 'energy' },
  { title: 'Tu Mano', text: 'Abajo ves tus cartas. Las que brillan con borde verde se pueden jugar. Haz clic en una!', highlight: 'hand' },
  { title: 'Tipos de Cartas', text: 'Personajes: se colocan en el campo con ATK y HP. Hechizos: efecto inmediato. Mejoras: potencian a un personaje tuyo.', highlight: 'hand' },
  { title: 'Invocar Personajes', text: 'Los personajes recien jugados tienen "mareo de invocacion". No pueden atacar hasta tu siguiente turno (excepto con Carga).', highlight: 'player-board' },
  { title: 'Fase de Ataque', text: 'Los personajes con borde verde pueden atacar. Haz clic en uno tuyo, luego elige un enemigo o al heroe rival.', highlight: 'player-board' },
  { title: 'Habilidades Especiales', text: 'Provocar: deben atacarlo primero. Veneno: mata al instante. Escudo Divino: ignora el primer dano. Robar Vida: cura a tu heroe.', highlight: 'ai-board' },
  { title: 'Fin del Turno', text: 'Cuando termines, pulsa "Fin de Turno". La IA jugara su turno automaticamente.', highlight: 'end-turn' },
  { title: 'Victoria', text: 'Reduce la vida del heroe enemigo a 0 para ganar. Ganas monedas para comprar sobres y desbloquear cartas!', highlight: '' },
  { title: 'Listo para jugar!', text: 'Ya conoces las reglas. Buena suerte en tu primera partida!', highlight: '' },
];

const STARTING_UNLOCKED = ['c1', 'c2', 'c3', 'c10', 'c11', 'c12', 'c15', 's1', 's2', 's8', 'b2'];
let _notifId = 0;

function emptyPlayerState(): PlayerState {
  return { hp: 30, maxHp: 30, energy: 0, maxEnergy: 0, deck: [], hand: [], board: [], skipNextTurn: false };
}

export function initialGameState(): GameState {
  return {
    phase: 'menu',
    prevMenuPhase: 'menu',
    turnOwner: 'player',
    turnPhase: 'draw',
    turnNumber: 0,
    aiThinking: false,
    player: emptyPlayerState(),
    ai: emptyPlayerState(),
    selectedHandIdx: null,
    selectedBoardIdx: null,
    targetMode: 'none',
    pendingSpellUid: null,
    unlockedCards: [...STARTING_UNLOCKED],
    coins: 0,
    wins: 0,
    gamesPlayed: 0,
    tutorialStep: 0,
    tutorialActive: false,
    boosterResult: null,
    difficulty: 'normal',
    notifications: [],
  };
}

function mkNotif(text: string, type: GameNotification['type'] = 'info', duration = 3000): GameNotification {
  const icons: Record<string, string> = { info: '💬', success: '✅', warning: '⚠️', error: '❌', action: '⚡' };
  return { id: _notifId++, text, type, icon: icons[type], duration };
}

function addNotif(state: GameState, text: string, type: GameNotification['type'] = 'info', duration = 3000): GameState {
  const n = mkNotif(text, type, duration);
  const notifs = [...state.notifications, n];
  return { ...state, notifications: notifs.length > 6 ? notifs.slice(-6) : notifs };
}

function makeDeck(isAi: boolean, unlockedCards: string[], difficulty: Difficulty): CardInst[] {
  let pool = isAi ? ALL_CARDS : ALL_CARDS.filter(c => unlockedCards.includes(c.id));
  
  if (isAi && difficulty === 'hard') {
    const goodCards = pool.filter(c => c.rarity !== 'common' || c.keywords.length > 0);
    if (goodCards.length >= 10) {
      pool = [...goodCards, ...pool.filter(c => c.rarity === 'common').slice(0, 5)];
    }
  }
  
  const deck: CardInst[] = [];
  for (let i = 0; i < 20; i++) {
    deck.push(createCardInstance(pool[Math.floor(Math.random() * pool.length)], isAi ? 'ai' : 'pl', i));
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function drawCard(state: GameState, who: 'player' | 'ai'): GameState {
  const s = who === 'player' ? { ...state.player } : { ...state.ai };
  if (s.deck.length === 0) {
    s.hp -= 2;
    const msg = who === 'player' ? 'Tu mazo esta vacio! Pierdes 2 de vida.' : 'El mazo del oponente esta vacio.';
    const next = who === 'player' ? { ...state, player: s } : { ...state, ai: s };
    return addNotif(checkGameEnd(next), msg, 'warning');
  }
  if (s.hand.length >= 10) {
    s.deck = s.deck.slice(0, -1);
    const msg = who === 'player' ? 'Mano llena, la carta se quema.' : '';
    const next = who === 'player' ? { ...state, player: s } : { ...state, ai: s };
    return msg ? addNotif(next, msg, 'warning') : next;
  }
  const deck = [...s.deck];
  const card = deck.pop()!;
  s.deck = deck;
  s.hand = [...s.hand, card];
  return who === 'player' ? { ...state, player: s } : { ...state, ai: s };
}

function resetSelection(state: GameState): GameState {
  return { ...state, selectedHandIdx: null, selectedBoardIdx: null, targetMode: 'none', pendingSpellUid: null };
}

function checkGameEnd(state: GameState): GameState {
  if (state.player.hp <= 0) {
    const coins = state.coins + 3;
    const gamesPlayed = state.gamesPlayed + 1;
    return { ...state, phase: 'lost', coins, gamesPlayed };
  }
  if (state.ai.hp <= 0) {
    const coins = state.coins + 15;
    const wins = state.wins + 1;
    const gamesPlayed = state.gamesPlayed + 1;
    return { ...state, phase: 'won', coins, wins, gamesPlayed };
  }
  return state;
}

function hasKeyword(card: CardInst, kw: Keyword): boolean {
  if (card.status.silenced) return false;
  return card.keywords.includes(kw);
}

function canBeTargeted(card: CardInst): boolean {
  return !card.status.stealthed;
}

function hasTaunt(card: CardInst): boolean {
  return hasKeyword(card, 'taunt') && canBeTargeted(card);
}

interface DamageResult {
  state: PlayerState;
  died: string | null;
  damageDealt: number;
  attackerDied?: boolean;
}

function damageMinion(
  boardState: PlayerState, 
  idx: number, 
  amount: number,
  attacker?: CardInst
): DamageResult {
  if (idx >= boardState.board.length) return { state: boardState, died: null, damageDealt: 0 };
  
  const board = [...boardState.board];
  const target = { ...board[idx], status: { ...board[idx].status } };
  let actualDamage = amount;
  let died: string | null = null;
  let attackerDied = false;

  if (target.status.divineShield && amount > 0) {
    target.status.divineShield = false;
    actualDamage = 0;
  } else {
    target.currentHp -= amount;
  }

  if (attacker && hasKeyword(attacker, 'poisonous') && amount > 0 && !target.status.divineShield) {
    target.currentHp = 0;
  }

  if (attacker && hasKeyword(target, 'poisonous') && target.currentAtk > 0) {
    attackerDied = true;
  }

  if (target.currentHp <= 0) {
    board.splice(idx, 1);
    died = target.name;
  } else {
    board[idx] = target;
  }

  return { state: { ...boardState, board }, died, damageDealt: actualDamage, attackerDied };
}

function applySpellEffect(
  state: GameState,
  effect: EffectType,
  isAi: boolean,
  targetIdx: number | null
): GameState {
  let s = state;
  const meKey = isAi ? 'ai' : 'player';
  const oppKey = isAi ? 'player' : 'ai';

  switch (effect) {
    case 'draw_1':
      s = drawCard(s, meKey);
      break;
    case 'draw_2':
      s = drawCard(drawCard(s, meKey), meKey);
      break;
    case 'damage_2':
    case 'damage_3': {
      if (targetIdx !== null) {
        const dmg = effect === 'damage_2' ? 2 : 3;
        const result = damageMinion(s[oppKey], targetIdx, dmg);
        s = { ...s, [oppKey]: result.state };
        if (result.died) s = addNotif(s, `${result.died} ha sido destruido.`, 'info', 2000);
      }
      break;
    }
    case 'damage_all_1':
    case 'damage_all_2': {
      const dmg = effect === 'damage_all_1' ? 1 : 2;
      let oppState = { ...s[oppKey] };
      for (let i = oppState.board.length - 1; i >= 0; i--) {
        const r = damageMinion(oppState, i, dmg);
        oppState = r.state;
        if (r.died) s = addNotif(s, `${r.died} ha sido destruido.`, 'info', 2000);
      }
      s = { ...s, [oppKey]: oppState };
      break;
    }
    case 'destroy_enemy':
      if (targetIdx !== null) {
        const result = damageMinion(s[oppKey], targetIdx, 999);
        s = { ...s, [oppKey]: result.state };
        if (result.died) s = addNotif(s, `${result.died} ha sido destruido.`, 'info', 2000);
      }
      break;
    case 'destroy_damaged':
      if (targetIdx !== null) {
        const target = s[oppKey].board[targetIdx];
        if (target && target.currentHp < target.hp) {
          const result = damageMinion(s[oppKey], targetIdx, 999);
          s = { ...s, [oppKey]: result.state };
          if (result.died) s = addNotif(s, `${result.died} ejecutado!`, 'info', 2000);
        }
      }
      break;
    case 'buff_all_1_1': {
      const meState = { ...s[meKey] };
      meState.board = meState.board.map(c => ({ ...c, currentAtk: c.currentAtk + 1, currentHp: c.currentHp + 1 }));
      s = { ...s, [meKey]: meState };
      break;
    }
    case 'heal_hero_3':
    case 'heal_hero_5': {
      const heal = effect === 'heal_hero_3' ? 3 : 5;
      const meState = { ...s[meKey] };
      meState.hp = Math.min(meState.hp + heal, meState.maxHp);
      s = { ...s, [meKey]: meState };
      break;
    }
    case 'heal_all_2': {
      const meState = { ...s[meKey] };
      meState.board = meState.board.map(c => ({
        ...c,
        currentHp: Math.min(c.currentHp + 2, c.hp)
      }));
      s = { ...s, [meKey]: meState };
      break;
    }
    case 'damage_5_hero':
    case 'damage_3_hero': {
      const dmg = effect === 'damage_5_hero' ? 5 : 3;
      const oppState = { ...s[oppKey] };
      oppState.hp = Math.max(0, oppState.hp - dmg);
      s = { ...s, [oppKey]: oppState };
      break;
    }
    case 'freeze_enemy': {
      if (targetIdx !== null && s[oppKey].board[targetIdx]) {
        const oppState = { ...s[oppKey] };
        const board = [...oppState.board];
        board[targetIdx] = { 
          ...board[targetIdx], 
          status: { ...board[targetIdx].status, frozen: true },
          canAttack: false 
        };
        oppState.board = board;
        s = { ...s, [oppKey]: oppState };
        s = addNotif(s, `${board[targetIdx].name} congelado!`, 'info', 2000);
      }
      break;
    }
    case 'freeze_all': {
      const oppState = { ...s[oppKey] };
      oppState.board = oppState.board.map(c => ({
        ...c,
        status: { ...c.status, frozen: true },
        canAttack: false
      }));
      s = { ...s, [oppKey]: oppState };
      s = addNotif(s, 'Todos los enemigos congelados!', 'info', 2000);
      break;
    }
    case 'silence_enemy': {
      if (targetIdx !== null && s[oppKey].board[targetIdx]) {
        const oppState = { ...s[oppKey] };
        const board = [...oppState.board];
        const target = board[targetIdx];
        board[targetIdx] = {
          ...target,
          status: {
            ...createDefaultStatus(),
            silenced: true
          }
        };
        oppState.board = board;
        s = { ...s, [oppKey]: oppState };
        s = addNotif(s, `${target.name} silenciado!`, 'info', 2000);
      }
      break;
    }
    case 'skip_turn': {
      const oppState = { ...s[oppKey], skipNextTurn: true };
      s = { ...s, [oppKey]: oppState };
      s = addNotif(s, 'El oponente perdera su proximo turno!', 'success', 3000);
      break;
    }
    case 'return_hand': {
      if (targetIdx !== null && s[oppKey].board[targetIdx]) {
        const oppState = { ...s[oppKey] };
        const board = [...oppState.board];
        const [returned] = board.splice(targetIdx, 1);
        const baseCard: CardInst = {
          ...returned,
          currentHp: returned.hp,
          currentAtk: returned.atk,
          canAttack: false,
          justPlayed: false,
          status: createDefaultStatus()
        };
        if (oppState.hand.length < 10) {
          oppState.hand = [...oppState.hand, baseCard];
        }
        oppState.board = board;
        s = { ...s, [oppKey]: oppState };
        s = addNotif(s, `${returned.name} devuelto a la mano!`, 'info', 2000);
      }
      break;
    }
    case 'summon_tokens': {
      const meState = { ...s[meKey] };
      const board = [...meState.board];
      for (let i = 0; i < 3 && board.length < 5; i++) {
        const token = createCardInstance(TOKEN_BOT, meKey === 'ai' ? 'ai' : 'pl', Date.now() + i);
        token.canAttack = false;
        token.justPlayed = true;
        board.push(token);
      }
      meState.board = board;
      s = { ...s, [meKey]: meState };
      s = addNotif(s, 'Bots invocados!', 'action', 2000);
      break;
    }
    case 'random_damage_3': {
      let remaining = 3;
      const oppState = { ...s[oppKey] };
      while (remaining > 0 && oppState.board.length > 0) {
        const randIdx = Math.floor(Math.random() * oppState.board.length);
        const result = damageMinion(oppState, randIdx, 1);
        if (result.died) s = addNotif(s, `${result.died} destruido!`, 'info', 2000);
        Object.assign(oppState, result.state);
        remaining--;
      }
      s = { ...s, [oppKey]: oppState };
      break;
    }
    case 'buff_random_3_3': {
      const meState = { ...s[meKey] };
      if (meState.board.length > 0) {
        const board = [...meState.board];
        const randIdx = Math.floor(Math.random() * board.length);
        board[randIdx] = {
          ...board[randIdx],
          currentAtk: board[randIdx].currentAtk + 3,
          currentHp: board[randIdx].currentHp + 3
        };
        meState.board = board;
        s = { ...s, [meKey]: meState };
        s = addNotif(s, `${board[randIdx].name} recibe +3/+3!`, 'success', 2000);
      }
      break;
    }
    case 'damage_lowest_3': {
      const oppState = { ...s[oppKey] };
      if (oppState.board.length > 0) {
        const lowestIdx = oppState.board.reduce((minIdx, c, i, arr) => 
          c.currentHp < arr[minIdx].currentHp ? i : minIdx, 0);
        const result = damageMinion(oppState, lowestIdx, 3);
        s = { ...s, [oppKey]: result.state };
        if (result.died) s = addNotif(s, `${result.died} destruido!`, 'info', 2000);
      }
      break;
    }
    case 'give_divine_shield': {
      if (targetIdx !== null && s[meKey].board[targetIdx]) {
        const meState = { ...s[meKey] };
        const board = [...meState.board];
        board[targetIdx] = {
          ...board[targetIdx],
          status: { ...board[targetIdx].status, divineShield: true }
        };
        meState.board = board;
        s = { ...s, [meKey]: meState };
        s = addNotif(s, `${board[targetIdx].name} obtiene Escudo Divino!`, 'success', 2000);
      }
      break;
    }
    case 'give_charge': {
      if (targetIdx !== null && s[meKey].board[targetIdx]) {
        const meState = { ...s[meKey] };
        const board = [...meState.board];
        board[targetIdx] = {
          ...board[targetIdx],
          canAttack: true,
          justPlayed: false
        };
        meState.board = board;
        s = { ...s, [meKey]: meState };
        s = addNotif(s, `${board[targetIdx].name} puede atacar ahora!`, 'success', 2000);
      }
      break;
    }
  }
  return checkGameEnd(s);
}

function applyBuffEffect(card: CardInst, effect: EffectType): CardInst {
  if (effect === 'buff_2_2') return { ...card, currentAtk: card.currentAtk + 2, currentHp: card.currentHp + 2 };
  if (effect === 'buff_3_1') return { ...card, currentAtk: card.currentAtk + 3, currentHp: card.currentHp + 1 };
  if (effect === 'buff_random_3_3') return { ...card, currentAtk: card.currentAtk + 3, currentHp: card.currentHp + 3 };
  return card;
}

function playFromHand(
  state: GameState,
  handIdx: number,
  isAi: boolean,
  targetIdx: number | null = null
): GameState {
  const meKey = isAi ? 'ai' : 'player';
  const s = { ...state[meKey] };
  if (s.energy < s.hand[handIdx]?.cost) return state;

  const hand = [...s.hand];
  const card = { ...hand[handIdx] };
  hand.splice(handIdx, 1);
  s.hand = hand;
  s.energy -= card.cost;

  const who = isAi ? 'Oponente' : 'Tu';
  let next = { ...state, [meKey]: s };

  if (card.type === 'character') {
    const newCard: CardInst = { 
      ...card, 
      canAttack: hasKeyword(card, 'charge'), 
      justPlayed: !hasKeyword(card, 'charge'),
      status: { ...card.status }
    };
    if (card.keywords.includes('stealth') && !card.status.silenced) {
      newCard.status.stealthed = true;
    }
    const board = [...next[meKey].board, newCard];
    next = { ...next, [meKey]: { ...next[meKey], board } };
    next = addNotif(next, `${who} invoca a ${card.emoji} ${card.name}`, 'action');
    
    if (card.effectType !== 'none') {
      next = applySpellEffect(next, card.effectType, isAi, null);
    }
  } else if (card.type === 'spell') {
    next = applySpellEffect(next, card.effectType, isAi, targetIdx);
    next = addNotif(next, `${who} lanza ${card.emoji} ${card.name}`, 'action');
  } else if (card.type === 'buff') {
    if (targetIdx !== null) {
      const board = [...next[meKey].board];
      if (targetIdx < board.length) {
        board[targetIdx] = applyBuffEffect(board[targetIdx], card.effectType);
        next = { ...next, [meKey]: { ...next[meKey], board } };
        next = addNotif(next, `${who} usa ${card.emoji} ${card.name} sobre ${board[targetIdx].name}`, 'action');
      }
    }
  }

  return resetSelection(checkGameEnd(next));
}

function doAttack(state: GameState, atkIdx: number, defIdx: number | null, isAi: boolean): GameState {
  const meKey = isAi ? 'ai' : 'player';
  const oppKey = isAi ? 'player' : 'ai';
  
  const atkBoard = [...state[meKey].board];
  if (atkIdx >= atkBoard.length) return state;
  
  let attacker = { ...atkBoard[atkIdx], status: { ...atkBoard[atkIdx].status } };
  
  if (attacker.status.frozen) {
    return addNotif(state, `${attacker.name} esta congelado!`, 'warning');
  }
  
  if (hasKeyword(attacker, 'windfury')) {
    attacker.status.attacksRemaining = (attacker.status.attacksRemaining || 2) - 1;
    if (attacker.status.attacksRemaining <= 0) {
      attacker.canAttack = false;
    }
  } else {
    attacker.canAttack = false;
  }
  
  if (attacker.status.stealthed) {
    attacker.status.stealthed = false;
  }
  
  atkBoard[atkIdx] = attacker;
  let next: GameState = { ...state, [meKey]: { ...state[meKey], board: atkBoard } };

  if (defIdx === null) {
    const oppState = { ...next[oppKey] };
    oppState.hp = Math.max(0, oppState.hp - attacker.currentAtk);
    next = { ...next, [oppKey]: oppState };
    next = addNotif(next, `${attacker.emoji} ${attacker.name} golpea al heroe por ${attacker.currentAtk} dano!`, 'error');
    
    if (hasKeyword(attacker, 'lifesteal')) {
      const meState = { ...next[meKey] };
      const healAmount = attacker.currentAtk;
      meState.hp = Math.min(meState.hp + healAmount, meState.maxHp);
      next = { ...next, [meKey]: meState };
      next = addNotif(next, `Robar Vida: +${healAmount} HP!`, 'success', 2000);
    }
  } else {
    const defBoard = [...next[oppKey].board];
    if (defIdx >= defBoard.length) return state;
    const defender = defBoard[defIdx];
    next = addNotif(next, `${attacker.emoji} ${attacker.name} vs ${defender.emoji} ${defender.name}`, 'action');

    const atkDmg = attacker.currentAtk;
    const defDmg = defender.currentAtk;

    const defResult = damageMinion(next[oppKey], defIdx, atkDmg, attacker);
    next = { ...next, [oppKey]: defResult.state };
    if (defResult.died) next = addNotif(next, `${defResult.died} ha sido destruido.`, 'info', 2000);

    if (hasKeyword(attacker, 'lifesteal') && defResult.damageDealt > 0) {
      const meState = { ...next[meKey] };
      meState.hp = Math.min(meState.hp + defResult.damageDealt, meState.maxHp);
      next = { ...next, [meKey]: meState };
      next = addNotif(next, `Robar Vida: +${defResult.damageDealt} HP!`, 'success', 2000);
    }

    const atkStateAfter = next[meKey];
    const newAtkIdx = atkStateAfter.board.findIndex(c => c.uid === attacker.uid);
    if (newAtkIdx !== -1) {
      if (defResult.attackerDied) {
        const atkResult = damageMinion(atkStateAfter, newAtkIdx, 999);
        next = { ...next, [meKey]: atkResult.state };
        if (atkResult.died) next = addNotif(next, `${atkResult.died} envenenado!`, 'info', 2000);
      } else {
        const atkResult = damageMinion(atkStateAfter, newAtkIdx, defDmg);
        next = { ...next, [meKey]: atkResult.state };
        if (atkResult.died) next = addNotif(next, `${atkResult.died} ha sido destruido.`, 'info', 2000);
      }
    }
  }

  return resetSelection(checkGameEnd(next));
}

function beginTurn(state: GameState, who: 'player' | 'ai'): GameState {
  const s = who === 'player' ? { ...state.player } : { ...state.ai };
  const turnNumber = who === 'player' ? state.turnNumber + 1 : state.turnNumber;

  if (s.skipNextTurn) {
    s.skipNextTurn = false;
    const next: GameState = {
      ...state,
      ...(who === 'player' ? { player: s } : { ai: s }),
    };
    const skipMsg = who === 'player' ? 'Tu turno ha sido saltado!' : 'El turno del oponente fue saltado!';
    const notified = addNotif(next, skipMsg, 'warning', 3000);
    return beginTurn(notified, who === 'player' ? 'ai' : 'player');
  }

  if (s.maxEnergy < 10) s.maxEnergy++;
  s.energy = s.maxEnergy;

  s.board = s.board.map(c => {
    const unfrozen = c.status.frozen ? { ...c.status, frozen: false } : c.status;
    const attacksRemaining = hasKeyword(c, 'windfury') ? 2 : 1;
    return { 
      ...c, 
      canAttack: !c.justPlayed, 
      justPlayed: false,
      status: { ...unfrozen, attacksRemaining }
    };
  });

  let next: GameState = {
    ...state,
    turnOwner: who,
    turnNumber,
    turnPhase: 'draw',
    aiThinking: who === 'ai',
    ...(who === 'player' ? { player: s } : { ai: s }),
  };

  next = drawCard(next, who);
  next = resetSelection(next);

  if (who === 'player') {
    next = addNotif(next, `Tu turno — Turno ${turnNumber} — Energia: ${s.energy}`, 'action');
  } else {
    next = addNotif(next, 'Turno del oponente...', 'info', 2000);
  }

  return next;
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {

    case 'LOAD_PROGRESS':
      return { ...state, ...action.data };

    case 'START_GAME': {
      const hasSeen = typeof localStorage !== 'undefined' && localStorage.getItem('chatclash_v4');
      const withTutorial = !hasSeen;
      const player = emptyPlayerState();
      const ai = emptyPlayerState();
      player.deck = makeDeck(false, state.unlockedCards, state.difficulty);
      ai.deck = makeDeck(true, state.unlockedCards, state.difficulty);

      let next: GameState = {
        ...state,
        phase: withTutorial ? 'tutorial' : 'playing',
        turnOwner: 'player',
        turnPhase: 'draw',
        turnNumber: 0,
        aiThinking: false,
        player,
        ai,
        tutorialActive: withTutorial,
        tutorialStep: 0,
        notifications: [],
        selectedHandIdx: null,
        selectedBoardIdx: null,
        targetMode: 'none',
        pendingSpellUid: null,
      };

      for (let i = 0; i < 4; i++) {
        next = drawCard(next, 'player');
        next = drawCard(next, 'ai');
      }

      next = addNotif(next, 'La partida ha comenzado!', 'success');
      return beginTurn(next, 'player');
    }

    case 'ADVANCE_TUTORIAL': {
      if (state.tutorialStep < TUTORIAL_STEPS.length - 1) {
        return { ...state, tutorialStep: state.tutorialStep + 1 };
      }
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('chatclash_v4', 'seen');
      }
      return { ...state, tutorialActive: false, phase: 'playing' };
    }

    case 'GO_TO_MENU':
      return resetSelection({ ...state, phase: 'menu', aiThinking: false });

    case 'SHOW_STORE':
      return { ...state, phase: 'store' };

    case 'SHOW_COLLECTION':
      return { ...state, phase: 'collection' };

    case 'SET_DIFFICULTY':
      return { ...state, difficulty: action.difficulty };

    case 'RESET_SELECTION':
      return resetSelection(state);

    case 'BEGIN_TURN':
      return beginTurn(state, action.who);

    case 'BEGIN_PLAY_PHASE':
      return { ...state, turnPhase: 'play' };

    case 'END_PLAYER_TURN': {
      if (state.turnOwner !== 'player' || state.phase !== 'playing') return state;
      return beginTurn(state, 'ai');
    }

    case 'AI_SET_THINKING':
      return { ...state, aiThinking: action.value };

    case 'AI_EXECUTE_MOVE': {
      if (state.phase !== 'playing') return state;
      const move = action.move;

      if (move.type === 'play_char') {
        const idx = state.ai.hand.findIndex(c => c.uid === move.uid);
        if (idx === -1 || state.ai.board.length >= 5) return state;
        if (state.ai.energy < state.ai.hand[idx].cost) return state;
        return playFromHand(state, idx, true, null);
      }

      if (move.type === 'play_spell') {
        const idx = state.ai.hand.findIndex(c => c.uid === move.uid);
        if (idx === -1) return state;
        if (state.ai.energy < state.ai.hand[idx].cost) return state;
        let targetIdx: number | null = null;
        if (move.targetUid) {
          targetIdx = state.player.board.findIndex(c => c.uid === move.targetUid);
          if (targetIdx === -1) return state;
        }
        return playFromHand(state, idx, true, targetIdx);
      }

      if (move.type === 'play_buff') {
        const idx = state.ai.hand.findIndex(c => c.uid === move.uid);
        if (idx === -1) return state;
        if (state.ai.energy < state.ai.hand[idx].cost) return state;
        const targetIdx = state.ai.board.findIndex(c => c.uid === move.targetUid);
        if (targetIdx === -1) return state;
        return playFromHand(state, idx, true, targetIdx);
      }

      if (move.type === 'attack') {
        const atkIdx = state.ai.board.findIndex(c => c.uid === move.attackerUid);
        if (atkIdx === -1) return state;
        const attacker = state.ai.board[atkIdx];
        if (!attacker.canAttack || attacker.status.frozen) return state;
        
        let defIdx: number | null = null;
        if (move.defenderUid !== null) {
          defIdx = state.player.board.findIndex(c => c.uid === move.defenderUid);
          if (defIdx === -1) defIdx = null;
        }
        
        const playerTaunts = state.player.board.filter(c => hasTaunt(c));
        if (playerTaunts.length > 0) {
          if (defIdx !== null && !hasTaunt(state.player.board[defIdx])) {
            const tauntIdx = state.player.board.findIndex(c => hasTaunt(c));
            defIdx = tauntIdx !== -1 ? tauntIdx : null;
          }
          if (defIdx === null) {
            const tauntIdx = state.player.board.findIndex(c => hasTaunt(c));
            if (tauntIdx !== -1) defIdx = tauntIdx;
          }
        }
        return doAttack(state, atkIdx, defIdx, true);
      }

      return state;
    }

    case 'CLICK_HAND_CARD': {
      if (state.turnOwner !== 'player' || state.phase !== 'playing') return state;
      const card = state.player.hand[action.idx];
      if (!card) return state;

      if (state.player.energy < card.cost) {
        return addNotif(state, `Necesitas ${card.cost} energia (tienes ${state.player.energy})`, 'warning');
      }

      if (state.selectedHandIdx === action.idx) return resetSelection(state);
      let next = resetSelection(state);

      if (card.type === 'character') {
        if (state.player.board.length >= 5) {
          return addNotif(state, 'Campo lleno (max. 5 personajes).', 'warning');
        }
        return playFromHand(next, action.idx, false, null);
      }

      if (card.type === 'spell') {
        if (needsEnemyTarget(card.effectType)) {
          const targetable = state.ai.board.filter(c => canBeTargeted(c));
          if (targetable.length === 0) {
            return addNotif(state, 'No hay objetivos enemigos validos.', 'warning');
          }
          if (card.effectType === 'destroy_damaged') {
            const damaged = targetable.filter(c => c.currentHp < c.hp);
            if (damaged.length === 0) {
              return addNotif(state, 'No hay enemigos danados para ejecutar.', 'warning');
            }
          }
          next = { ...next, selectedHandIdx: action.idx, targetMode: 'spell_enemy', pendingSpellUid: card.uid };
          return addNotif(next, 'Selecciona un personaje enemigo como objetivo.', 'action');
        }
        if (needsAllyTarget(card.effectType)) {
          if (state.player.board.length === 0) {
            return addNotif(state, 'Necesitas un personaje en el campo.', 'warning');
          }
          next = { ...next, selectedHandIdx: action.idx, targetMode: 'buff_ally', pendingSpellUid: card.uid };
          return addNotif(next, 'Selecciona un personaje aliado.', 'action');
        }
        return playFromHand(next, action.idx, false, null);
      }

      if (card.type === 'buff') {
        if (state.player.board.length === 0) {
          return addNotif(state, 'Necesitas un personaje en el campo.', 'warning');
        }
        next = { ...next, selectedHandIdx: action.idx, targetMode: 'buff_ally', pendingSpellUid: card.uid };
        return addNotif(next, 'Selecciona un personaje aliado para mejorar.', 'action');
      }

      return next;
    }

    case 'CLICK_PLAYER_BOARD': {
      if (state.turnOwner !== 'player' || state.phase !== 'playing') return state;

      if ((state.targetMode === 'buff_ally') && state.selectedHandIdx !== null) {
        return playFromHand(state, state.selectedHandIdx, false, action.idx);
      }

      const card = state.player.board[action.idx];
      if (!card) return state;

      if (card.status.frozen) {
        return addNotif(state, `${card.name} esta congelado!`, 'warning');
      }

      if (!card.canAttack) {
        const msg = card.justPlayed ? 'Acaba de entrar — no puede atacar aun.' : 'Ya ataco este turno.';
        return addNotif(state, msg, 'warning');
      }

      if (state.selectedBoardIdx === action.idx) return resetSelection(state);

      let next = resetSelection(state);
      next = { ...next, selectedBoardIdx: action.idx, targetMode: 'attack' };
      return addNotif(next, 'Elige un objetivo enemigo o al heroe rival.', 'action');
    }

    case 'CLICK_ENEMY_BOARD': {
      if (state.turnOwner !== 'player' || state.phase !== 'playing') return state;
      const target = state.ai.board[action.idx];
      if (!target) return state;

      if (target.status.stealthed) {
        return addNotif(state, `${target.name} tiene Sigilo!`, 'warning');
      }

      if (state.targetMode === 'attack' && state.selectedBoardIdx !== null) {
        const playerTaunts = state.ai.board.filter(c => hasTaunt(c));
        if (playerTaunts.length > 0 && !hasTaunt(target)) {
          return addNotif(state, 'Debes atacar al personaje con Provocar primero.', 'warning');
        }
        return doAttack(state, state.selectedBoardIdx, action.idx, false);
      }

      if (state.targetMode === 'spell_enemy' && state.selectedHandIdx !== null) {
        const card = state.player.hand[state.selectedHandIdx];
        if (card?.effectType === 'destroy_damaged' && target.currentHp >= target.hp) {
          return addNotif(state, 'Solo puedes ejecutar enemigos danados.', 'warning');
        }
        return playFromHand(state, state.selectedHandIdx, false, action.idx);
      }

      return state;
    }

    case 'CLICK_ENEMY_HERO': {
      if (state.turnOwner !== 'player' || state.phase !== 'playing') return state;
      if (state.targetMode !== 'attack' || state.selectedBoardIdx === null) return state;

      const playerTaunts = state.ai.board.filter(c => hasTaunt(c));
      if (playerTaunts.length > 0) {
        return addNotif(state, 'Debes atacar al personaje con Provocar primero.', 'warning');
      }
      return doAttack(state, state.selectedBoardIdx, null, false);
    }

    case 'BUY_BOOSTER': {
      if (state.coins < 20) {
        return addNotif(state, 'Necesitas 20 monedas.', 'warning');
      }
      const locked = ALL_CARDS.filter(c => !state.unlockedCards.includes(c.id));
      if (locked.length === 0) {
        return addNotif(state, 'Ya tienes todas las cartas!', 'success');
      }
      const rnd = Math.random();
      let rarity: Rarity = rnd > 0.88 ? 'legendary' : rnd > 0.55 ? 'rare' : 'common';
      let pool = locked.filter(c => c.rarity === rarity);
      if (pool.length === 0) pool = locked;
      const card = pool[Math.floor(Math.random() * pool.length)];
      const next: GameState = {
        ...state,
        coins: state.coins - 20,
        unlockedCards: [...state.unlockedCards, card.id],
        boosterResult: card,
      };
      return addNotif(next, `Carta desbloqueada: ${card.emoji} ${card.name} (${rarity})!`, 'success', 4000);
    }

    case 'CLEAR_BOOSTER_RESULT':
      return { ...state, boosterResult: null };

    case 'RESET_PROGRESS':
      return {
        ...initialGameState(),
        phase: 'menu',
        notifications: [mkNotif('Progreso reiniciado.', 'info')],
      };

    case 'ADD_NOTIFICATION': {
      const notifs = [...state.notifications, action.notification];
      return { ...state, notifications: notifs.length > 6 ? notifs.slice(-6) : notifs };
    }

    case 'REMOVE_NOTIFICATION':
      return { ...state, notifications: state.notifications.filter(n => n.id !== action.id) };

    default:
      return state;
  }
}

interface AiContext {
  state: GameState;
  myHand: CardInst[];
  myBoard: CardInst[];
  oppBoard: CardInst[];
  myHp: number;
  oppHp: number;
  myEnergy: number;
  difficulty: Difficulty;
}

function threatScore(card: CardInst): number {
  let score = card.currentAtk * 2 + card.currentHp;
  if (hasKeyword(card, 'taunt')) score += 5;
  if (hasKeyword(card, 'poisonous')) score += 15;
  if (hasKeyword(card, 'lifesteal')) score += 8;
  if (hasKeyword(card, 'divine_shield')) score += 6;
  if (hasKeyword(card, 'windfury')) score += card.currentAtk * 2;
  if (hasKeyword(card, 'stealth')) score += 4;
  return score;
}

function boardDamage(board: CardInst[]): number {
  return board.reduce((sum, c) => {
    if (!c.canAttack || c.justPlayed || c.status.frozen) return sum;
    const attacks = hasKeyword(c, 'windfury') ? 2 : 1;
    return sum + c.currentAtk * attacks;
  }, 0);
}

function canLethal(ctx: AiContext): boolean {
  const totalDmg = boardDamage(ctx.myBoard);
  const oppTaunts = ctx.oppBoard.filter(c => hasTaunt(c));
  if (oppTaunts.length > 0) {
    const tauntHp = oppTaunts.reduce((sum, t) => sum + t.currentHp, 0);
    return totalDmg - tauntHp >= ctx.oppHp;
  }
  return totalDmg >= ctx.oppHp;
}

function scorePlay(card: CardInst, ctx: AiContext): number {
  let score = 0;
  
  if (card.type === 'character') {
    score = card.atk * 2 + card.hp;
    if (card.keywords.includes('charge')) score += card.atk * 1.5;
    if (card.keywords.includes('taunt') && ctx.myHp < 15) score += 10;
    if (card.keywords.includes('poisonous')) score += 8;
    if (card.keywords.includes('divine_shield')) score += 5;
    if (card.keywords.includes('lifesteal') && ctx.myHp < 20) score += 8;
    if (card.keywords.includes('windfury')) score += card.atk * 2;
    if (card.effectType === 'freeze_all' && ctx.oppBoard.length >= 2) score += 15;
    score += (10 - card.cost) * 0.5;
  } else if (card.type === 'spell') {
    if (card.effectType === 'destroy_enemy' && ctx.oppBoard.length > 0) {
      const biggestThreat = Math.max(...ctx.oppBoard.filter(c => canBeTargeted(c)).map(c => threatScore(c)));
      score = biggestThreat + 5;
    }
    if (card.effectType === 'damage_all_2' && ctx.oppBoard.length >= 2) score = ctx.oppBoard.length * 8;
    if (card.effectType === 'freeze_all' && ctx.oppBoard.length >= 2) score = ctx.oppBoard.length * 6;
    if (card.effectType === 'skip_turn') score = 20;
    if (card.effectType === 'damage_5_hero' && ctx.oppHp <= 10) score = 25;
    if (card.effectType.includes('draw')) score = 8;
    if (card.effectType === 'heal_hero_5' && ctx.myHp < 15) score = 12;
    if (card.effectType === 'summon_tokens' && ctx.myBoard.length <= 2) score = 10;
  } else if (card.type === 'buff' && ctx.myBoard.length > 0) {
    score = 8;
    const bestMinion = Math.max(...ctx.myBoard.map(c => c.currentAtk));
    score += bestMinion;
  }
  
  return score;
}

function findBestRemovalTarget(ctx: AiContext, effect: EffectType): CardInst | null {
  const targetable = ctx.oppBoard.filter(c => canBeTargeted(c));
  if (targetable.length === 0) return null;
  
  if (effect === 'destroy_damaged') {
    const damaged = targetable.filter(c => c.currentHp < c.hp);
    if (damaged.length === 0) return null;
    return damaged.reduce((best, c) => threatScore(c) > threatScore(best) ? c : best);
  }
  
  const sorted = [...targetable].sort((a, b) => threatScore(b) - threatScore(a));
  return sorted[0];
}

function findBestAttackTarget(attacker: CardInst, ctx: AiContext): string | null {
  const oppTaunts = ctx.oppBoard.filter(c => hasTaunt(c));
  
  if (oppTaunts.length > 0) {
    const killable = oppTaunts.filter(t => t.currentHp <= attacker.currentAtk);
    if (killable.length > 0) {
      return killable.reduce((best, t) => threatScore(t) > threatScore(best) ? t : best).uid;
    }
    return oppTaunts.reduce((best, t) => threatScore(t) > threatScore(best) ? t : best).uid;
  }
  
  if (ctx.oppHp <= attacker.currentAtk) {
    return null;
  }
  
  const targetable = ctx.oppBoard.filter(c => canBeTargeted(c));
  const killable = targetable.filter(t => t.currentHp <= attacker.currentAtk);
  
  if (killable.length > 0) {
    const best = killable.reduce((b, t) => threatScore(t) > threatScore(b) ? t : b);
    if (attacker.currentHp > best.currentAtk || threatScore(best) >= threatScore(attacker)) {
      return best.uid;
    }
  }
  
  if (ctx.oppHp <= boardDamage(ctx.myBoard) * 1.5) {
    return null;
  }
  
  if (targetable.length > 0) {
    const biggest = targetable.reduce((b, t) => threatScore(t) > threatScore(b) ? t : b);
    if (attacker.currentHp > biggest.currentAtk || hasKeyword(attacker, 'divine_shield')) {
      return biggest.uid;
    }
  }
  
  return null;
}

export function planAiTurn(state: GameState): AiPlanAction[] {
  const plan: AiPlanAction[] = [];
  const sim: GameState = JSON.parse(JSON.stringify(state));
  const diff = state.difficulty;

  const ctx: AiContext = {
    state: sim,
    myHand: sim.ai.hand,
    myBoard: sim.ai.board,
    oppBoard: sim.player.board,
    myHp: sim.ai.hp,
    oppHp: sim.player.hp,
    myEnergy: sim.ai.energy,
    difficulty: diff,
  };

  if (diff === 'easy') {
    const affordable = sim.ai.hand.filter(c => c.cost <= sim.ai.energy);
    for (const card of affordable) {
      if (Math.random() < 0.4) continue;
      
      if (card.type === 'character' && sim.ai.board.length < 5) {
        plan.push({ type: 'play_char', uid: card.uid });
        sim.ai.energy -= card.cost;
        sim.ai.hand = sim.ai.hand.filter(c => c.uid !== card.uid);
        const newCard = { ...card, justPlayed: true, canAttack: false };
        sim.ai.board.push(newCard);
      } else if (card.type === 'spell' && !needsEnemyTarget(card.effectType) && !needsAllyTarget(card.effectType)) {
        plan.push({ type: 'play_spell', uid: card.uid });
        sim.ai.energy -= card.cost;
        sim.ai.hand = sim.ai.hand.filter(c => c.uid !== card.uid);
      }
    }
    
    for (const minion of sim.ai.board) {
      if (!minion.canAttack || minion.justPlayed || minion.status.frozen) continue;
      if (Math.random() < 0.3) continue;
      
      const oppTaunts = sim.player.board.filter(c => hasTaunt(c));
      let defenderUid: string | null = null;
      
      if (oppTaunts.length > 0) {
        defenderUid = oppTaunts[Math.floor(Math.random() * oppTaunts.length)].uid;
      } else if (sim.player.board.length > 0 && Math.random() < 0.5) {
        defenderUid = sim.player.board[Math.floor(Math.random() * sim.player.board.length)].uid;
      }
      
      plan.push({ type: 'attack', attackerUid: minion.uid, defenderUid });
      minion.canAttack = false;
    }
    
    return plan;
  }

  
  if (canLethal(ctx)) {
    for (const minion of sim.ai.board) {
      if (!minion.canAttack || minion.justPlayed || minion.status.frozen) continue;
      
      const oppTaunts = sim.player.board.filter(c => hasTaunt(c));
      let defenderUid: string | null = null;
      
      if (oppTaunts.length > 0) {
        const taunt = oppTaunts.find(t => t.currentHp <= minion.currentAtk) || oppTaunts[0];
        defenderUid = taunt.uid;
        const tidx = sim.player.board.findIndex(c => c.uid === taunt.uid);
        if (tidx !== -1 && taunt.currentHp <= minion.currentAtk) {
          sim.player.board.splice(tidx, 1);
        }
      }
      
      plan.push({ type: 'attack', attackerUid: minion.uid, defenderUid });
      minion.canAttack = false;
    }
    return plan;
  }

  const affordable = sim.ai.hand.filter(c => c.cost <= sim.ai.energy);
  const scoredPlays = affordable.map(card => ({ card, score: scorePlay(card, ctx) }));
  scoredPlays.sort((a, b) => b.score - a.score);

  for (const { card } of scoredPlays) {
    if (card.cost > sim.ai.energy) continue;

    if (card.type === 'character' && sim.ai.board.length < 5) {
      plan.push({ type: 'play_char', uid: card.uid });
      sim.ai.energy -= card.cost;
      const idx = sim.ai.hand.findIndex(c => c.uid === card.uid);
      if (idx !== -1) sim.ai.hand.splice(idx, 1);
      const newCard = { ...card, justPlayed: !card.keywords.includes('charge'), canAttack: card.keywords.includes('charge') };
      sim.ai.board.push(newCard);
      
      ctx.myBoard = sim.ai.board;
      ctx.myEnergy = sim.ai.energy;
    } else if (card.type === 'spell') {
      if (needsEnemyTarget(card.effectType)) {
        const target = findBestRemovalTarget(ctx, card.effectType);
        if (target) {
          plan.push({ type: 'play_spell', uid: card.uid, targetUid: target.uid });
          sim.ai.energy -= card.cost;
          const idx = sim.ai.hand.findIndex(c => c.uid === card.uid);
          if (idx !== -1) sim.ai.hand.splice(idx, 1);
          const tidx = sim.player.board.findIndex(c => c.uid === target.uid);
          if (tidx !== -1) {
            if (card.effectType === 'destroy_enemy' || card.effectType === 'destroy_damaged') {
              sim.player.board.splice(tidx, 1);
            } else {
              const dmg = card.effectType === 'damage_2' ? 2 : 3;
              sim.player.board[tidx].currentHp -= dmg;
              if (sim.player.board[tidx].currentHp <= 0) {
                sim.player.board.splice(tidx, 1);
              }
            }
          }
          ctx.oppBoard = sim.player.board;
          ctx.myEnergy = sim.ai.energy;
        }
      } else if (needsAllyTarget(card.effectType)) {
        if (sim.ai.board.length > 0) {
          const best = sim.ai.board.reduce((b, c) => c.currentAtk > b.currentAtk ? c : b);
          plan.push({ type: 'play_spell', uid: card.uid, targetUid: best.uid });
          sim.ai.energy -= card.cost;
          const idx = sim.ai.hand.findIndex(c => c.uid === card.uid);
          if (idx !== -1) sim.ai.hand.splice(idx, 1);
        }
      } else {
        plan.push({ type: 'play_spell', uid: card.uid });
        sim.ai.energy -= card.cost;
        const idx = sim.ai.hand.findIndex(c => c.uid === card.uid);
        if (idx !== -1) sim.ai.hand.splice(idx, 1);
        
        if (card.effectType === 'freeze_all') {
          sim.player.board.forEach(c => { c.status.frozen = true; c.canAttack = false; });
        } else if (card.effectType === 'damage_all_2') {
          sim.player.board = sim.player.board.filter(c => {
            c.currentHp -= 2;
            return c.currentHp > 0;
          });
        } else if (card.effectType === 'summon_tokens') {
          for (let i = 0; i < 3 && sim.ai.board.length < 5; i++) {
            const token = createCardInstance(TOKEN_BOT, 'ai', Date.now() + i);
            token.justPlayed = true;
            token.canAttack = false;
            sim.ai.board.push(token);
          }
        }
        ctx.oppBoard = sim.player.board;
        ctx.myBoard = sim.ai.board;
        ctx.myEnergy = sim.ai.energy;
      }
    } else if (card.type === 'buff' && sim.ai.board.length > 0) {
      const attackers = sim.ai.board.filter(c => c.canAttack && !c.status.frozen);
      const target = attackers.length > 0
        ? attackers.reduce((b, c) => c.currentAtk > b.currentAtk ? c : b)
        : sim.ai.board.reduce((b, c) => c.currentAtk > b.currentAtk ? c : b);
      
      plan.push({ type: 'play_buff', uid: card.uid, targetUid: target.uid });
      sim.ai.energy -= card.cost;
      const idx = sim.ai.hand.findIndex(c => c.uid === card.uid);
      if (idx !== -1) sim.ai.hand.splice(idx, 1);
      
      const tidx = sim.ai.board.findIndex(c => c.uid === target.uid);
      if (tidx !== -1) {
        if (card.effectType === 'buff_2_2') {
          sim.ai.board[tidx].currentAtk += 2;
          sim.ai.board[tidx].currentHp += 2;
        } else if (card.effectType === 'buff_3_1') {
          sim.ai.board[tidx].currentAtk += 3;
          sim.ai.board[tidx].currentHp += 1;
        }
      }
      ctx.myBoard = sim.ai.board;
      ctx.myEnergy = sim.ai.energy;
    }
  }

  const attackers = [...sim.ai.board].sort((a, b) => b.currentAtk - a.currentAtk);
  
  for (const minion of attackers) {
    const actualMinion = sim.ai.board.find(c => c.uid === minion.uid);
    if (!actualMinion || !actualMinion.canAttack || actualMinion.justPlayed || actualMinion.status.frozen) continue;

    ctx.oppBoard = sim.player.board;
    ctx.oppHp = sim.player.hp;
    
    const defenderUid = diff === 'hard' 
      ? findBestAttackTarget(actualMinion, ctx)
      : (sim.player.board.length > 0 && Math.random() > 0.3
          ? sim.player.board[Math.floor(Math.random() * sim.player.board.length)].uid
          : null);
    
    plan.push({ type: 'attack', attackerUid: minion.uid, defenderUid });
    
    if (defenderUid === null) {
      sim.player.hp -= actualMinion.currentAtk;
    } else {
      const defIdx = sim.player.board.findIndex(c => c.uid === defenderUid);
      if (defIdx !== -1) {
        sim.player.board[defIdx].currentHp -= actualMinion.currentAtk;
        if (sim.player.board[defIdx].currentHp <= 0) {
          sim.player.board.splice(defIdx, 1);
        }
      }
    }
    actualMinion.canAttack = false;
    
    if (hasKeyword(actualMinion, 'windfury') && actualMinion.status.attacksRemaining > 1) {
      actualMinion.status.attacksRemaining--;
      actualMinion.canAttack = true;
      
      ctx.oppBoard = sim.player.board;
      const secondTarget = diff === 'hard'
        ? findBestAttackTarget(actualMinion, ctx)
        : null;
      
      plan.push({ type: 'attack', attackerUid: minion.uid, defenderUid: secondTarget });
      
      if (secondTarget === null) {
        sim.player.hp -= actualMinion.currentAtk;
      } else {
        const defIdx = sim.player.board.findIndex(c => c.uid === secondTarget);
        if (defIdx !== -1) {
          sim.player.board[defIdx].currentHp -= actualMinion.currentAtk;
          if (sim.player.board[defIdx].currentHp <= 0) {
            sim.player.board.splice(defIdx, 1);
          }
        }
      }
      actualMinion.canAttack = false;
    }
  }

  return plan;
}

export function loadProgress(): Partial<GameState> | null {
  try {
    const d = JSON.parse(localStorage.getItem('chatclash_v4') || '{}');
    if (!d.unlockedCards) return null;
    return {
      unlockedCards: d.unlockedCards || [...STARTING_UNLOCKED],
      coins: typeof d.coins === 'number' ? d.coins : 0,
      wins: typeof d.wins === 'number' ? d.wins : 0,
      gamesPlayed: typeof d.gamesPlayed === 'number' ? d.gamesPlayed : 0,
      difficulty: d.difficulty || 'normal',
    };
  } catch {
    return null;
  }
}

export function saveProgress(state: GameState): void {
  try {
    localStorage.setItem('chatclash_v4', JSON.stringify({
      unlockedCards: state.unlockedCards,
      coins: state.coins,
      wins: state.wins,
      gamesPlayed: state.gamesPlayed,
      difficulty: state.difficulty,
    }));
  } catch {
    // ignore
  }
}
