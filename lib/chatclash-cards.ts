export type CardType = 'character' | 'spell' | 'buff';
export type Rarity = 'common' | 'rare' | 'legendary';

export type Keyword =
  | 'taunt'        // Enemies must attack this first
  | 'charge'       // Can attack immediately when played
  | 'divine_shield' // Ignores the first damage taken
  | 'poisonous'    // Kills any character it damages
  | 'lifesteal'    // Heals your hero for damage dealt
  | 'stealth'      // Cannot be targeted until it attacks
  | 'windfury';    // Can attack twice per turn

export type EffectType =
  | 'none'
  | 'draw_1'
  | 'draw_2'
  | 'damage_2'
  | 'damage_3'
  | 'damage_all_1'
  | 'damage_all_2'
  | 'destroy_enemy'
  | 'buff_all_1_1'
  | 'buff_2_2'
  | 'buff_3_1'
  | 'heal_hero_3'
  | 'heal_hero_5'
  | 'damage_5_hero'
  | 'damage_3_hero'
  | 'freeze_enemy'      // Target cannot attack next turn
  | 'freeze_all'        // Freeze all enemy characters
  | 'silence_enemy'     // Remove all keywords and effects
  | 'skip_turn'         // Enemy skips their next turn
  | 'copy_enemy'        // Create a copy of enemy character
  | 'return_hand'       // Return a character to hand
  | 'steal_card'        // Steal a card from enemy hand
  | 'summon_tokens'     // Summon 1/1 tokens
  | 'random_damage_3'   // Deal 3 damage split randomly
  | 'buff_random_3_3'   // Give random ally +3/+3
  | 'damage_lowest_3'   // Deal 3 damage to lowest HP enemy
  | 'heal_all_2'        // Heal all friendly characters for 2
  | 'give_divine_shield' // Give a character divine shield
  | 'give_charge'       // Give a character charge
  | 'destroy_damaged';  // Destroy a damaged enemy

export interface CardDef {
  id: string;
  name: string;
  type: CardType;
  cost: number;
  atk: number;
  hp: number;
  emoji: string;
  rarity: Rarity;
  effectType: EffectType;
  keywords: Keyword[];
  description: string;
  flavorText: string;
}

export interface StatusEffects {
  frozen: boolean;
  silenced: boolean;
  divineShield: boolean;
  stealthed: boolean;
  attacksRemaining: number;
  poisoned: boolean;
}

export interface CardInst extends CardDef {
  uid: string;
  canAttack: boolean;
  currentHp: number;
  currentAtk: number;
  justPlayed: boolean;
  status: StatusEffects;
}

export interface PlayerState {
  hp: number;
  maxHp: number;
  energy: number;
  maxEnergy: number;
  deck: CardInst[];
  hand: CardInst[];
  board: CardInst[];
  skipNextTurn: boolean;
}

// --- BASE DE DATOS DE TARJETAS ---
export const ALL_CARDS: CardDef[] = [
  // === PERSONAJES BÁSICOS ===
  { id: 'c1', type: 'character', cost: 1, atk: 2, hp: 1, name: 'El Spammer', emoji: '⌨️', rarity: 'common', effectType: 'none', keywords: [], description: 'Rapido pero fragil.', flavorText: '"KEKW KEKW KEKW KEKW"' },
  { id: 'c2', type: 'character', cost: 2, atk: 3, hp: 2, name: 'Troll de Chat', emoji: '👺', rarity: 'common', effectType: 'none', keywords: [], description: 'Ataca con comentarios toxicos.', flavorText: '"Alguien dijo drama?"' },
  { id: 'c3', type: 'character', cost: 2, atk: 1, hp: 4, name: 'El Lurker', emoji: '👀', rarity: 'common', effectType: 'none', keywords: ['taunt'], description: 'Provocar. Los enemigos deben atacarlo primero.', flavorText: '"Llevo 3 anos viendo, nunca he escrito."' },
  { id: 'c4', type: 'character', cost: 3, atk: 3, hp: 4, name: 'El Mod', emoji: '🛡️', rarity: 'rare', effectType: 'none', keywords: [], description: 'Mantiene el orden en el chat.', flavorText: '"Timeout para ti!"' },
  { id: 'c5', type: 'character', cost: 3, atk: 4, hp: 1, name: 'Copypasta', emoji: '📋', rarity: 'common', effectType: 'none', keywords: [], description: 'Pega fuerte, pero se muere facil.', flavorText: '"Se repite una y otra vez."' },
  { id: 'c6', type: 'character', cost: 4, atk: 4, hp: 4, name: 'El VIP', emoji: '💎', rarity: 'rare', effectType: 'none', keywords: [], description: 'Buen equilibrio entre ataque y vida.', flavorText: '"Soy sub de nivel 3, me respetas."' },
  { id: 'c7', type: 'character', cost: 4, atk: 5, hp: 2, name: 'Stream Sniper', emoji: '🎯', rarity: 'rare', effectType: 'none', keywords: ['stealth'], description: 'Sigilo. No puede ser objetivo hasta que ataque.', flavorText: '"Siempre sabe donde estas."' },
  { id: 'c8', type: 'character', cost: 5, atk: 5, hp: 5, name: 'Host', emoji: '📺', rarity: 'rare', effectType: 'none', keywords: [], description: 'Trae a toda su comunidad.', flavorText: '"Raid de 500 viewers!"' },
  { id: 'c9', type: 'character', cost: 7, atk: 7, hp: 7, name: 'Oskar1up', emoji: '👑', rarity: 'legendary', effectType: 'none', keywords: [], description: 'El streamer supremo. Inevitable.', flavorText: '"El jefe final del chat."' },
  { id: 'c10', type: 'character', cost: 1, atk: 1, hp: 2, name: 'El Noob', emoji: '🐣', rarity: 'common', effectType: 'none', keywords: [], description: 'Debil pero barato.', flavorText: '"Como se juega esto?"' },
  { id: 'c11', type: 'character', cost: 3, atk: 2, hp: 5, name: 'El Sub', emoji: '⭐', rarity: 'common', effectType: 'none', keywords: ['taunt'], description: 'Provocar. Tanque leal del canal.', flavorText: '"Llevo 24 meses suscrito."' },
  { id: 'c22', type: 'character', cost: 7, atk: 10, hp: 4, name: 'Muhaddil', emoji: '⚔️', rarity: 'legendary', effectType: 'none', keywords: [], description: 'El que siempre lleva la contraria. Pero lleva razón.', flavorText: '"Eso es una mierda."' },
  { id: 'c23', type: 'character', cost: 2, atk: 2, hp: 2, name: 'Geodatan', emoji: '🤡', rarity: 'common', effectType: 'none', keywords: [], description: 'No destaca en nada.', flavorText: '"Bueno… yo me reí."' },
  { id: 'c24', type: 'character', cost: 4, atk: 4, hp: 3, name: 'Bit_0', emoji: '💻', rarity: 'rare', effectType: 'none', keywords: [], description: 'Siempre tiene la razon.', flavorText: '"Fuente: creeme, soy informatico."' },
  { id: 'c25', type: 'character', cost: 3, atk: 3, hp: 4, name: 'NiKazos88', emoji: '🟣', rarity: 'common', effectType: 'none', keywords: ['taunt'], description: 'Provocar. Siempre esta apoyando.', flavorText: '"Aqui desde el dia 1."' },
  { id: 'c26', type: 'character', cost: 5, atk: 4, hp: 5, name: 'MoonWatcher75', emoji: '🌙', rarity: 'rare', effectType: 'none', keywords: [], description: 'Figura clave de la RSS.', flavorText: '"Todo bajo control."' },

  // === CARACTERES DE PALABRAS CLAVE ===
  { id: 'c12', type: 'character', cost: 2, atk: 1, hp: 1, name: 'Serpiente Toxica', emoji: '🐍', rarity: 'rare', effectType: 'none', keywords: ['poisonous'], description: 'Veneno. Mata cualquier personaje que dane.', flavorText: '"Un mordisco y adios."' },
  { id: 'c13', type: 'character', cost: 3, atk: 2, hp: 3, name: 'Caballero Dorado', emoji: '🏅', rarity: 'rare', effectType: 'none', keywords: ['divine_shield'], description: 'Escudo Divino. Ignora el primer dano.', flavorText: '"Invulnerable... una vez."' },
  { id: 'c14', type: 'character', cost: 4, atk: 4, hp: 3, name: 'Vampiro de Bits', emoji: '🧛', rarity: 'rare', effectType: 'none', keywords: ['lifesteal'], description: 'Robar Vida. Cura a tu heroe por el dano infligido.', flavorText: '"Tus bits son mios."' },
  { id: 'c15', type: 'character', cost: 3, atk: 3, hp: 2, name: 'Rusher', emoji: '💨', rarity: 'common', effectType: 'none', keywords: ['charge'], description: 'Carga. Puede atacar inmediatamente.', flavorText: '"Sin tiempo que perder!"' },
  { id: 'c16', type: 'character', cost: 5, atk: 4, hp: 4, name: 'Guerrero del Viento', emoji: '🌪️', rarity: 'rare', effectType: 'none', keywords: ['windfury'], description: 'Furia del Viento. Puede atacar dos veces.', flavorText: '"Doble combo!"' },
  { id: 'c17', type: 'character', cost: 4, atk: 2, hp: 4, name: 'Guardian Sagrado', emoji: '⛪', rarity: 'rare', effectType: 'none', keywords: ['taunt', 'divine_shield'], description: 'Provocar. Escudo Divino.', flavorText: '"No pasaran... dos veces."' },
  { id: 'c18', type: 'character', cost: 6, atk: 5, hp: 5, name: 'Asesino Nocturno', emoji: '🗡️', rarity: 'legendary', effectType: 'none', keywords: ['stealth', 'poisonous'], description: 'Sigilo. Veneno. Mortal y silencioso.', flavorText: '"Nunca lo veras venir."' },
  { id: 'c19', type: 'character', cost: 5, atk: 3, hp: 6, name: 'Vampiro Lord', emoji: '🦇', rarity: 'legendary', effectType: 'none', keywords: ['lifesteal', 'taunt'], description: 'Provocar. Robar Vida. El tanque definitivo.', flavorText: '"Tu vida me pertenece."' },
  { id: 'c20', type: 'character', cost: 8, atk: 6, hp: 8, name: 'Dragon de Hielo', emoji: '🐉', rarity: 'legendary', effectType: 'freeze_all', keywords: [], description: 'Grito de guerra: Congela a todos los enemigos.', flavorText: '"El invierno ha llegado."' },
  { id: 'c21', type: 'character', cost: 6, atk: 6, hp: 4, name: 'Berserker', emoji: '🪓', rarity: 'rare', effectType: 'none', keywords: ['charge', 'windfury'], description: 'Carga. Furia del Viento. Entrada devastadora.', flavorText: '"AAAAAAAAHHHH!"' },

  // === HECHIZOS BÁSICOS ===
  { id: 's1', type: 'spell', cost: 1, atk: 0, hp: 0, name: 'Sub Prime', emoji: '📦', rarity: 'common', effectType: 'draw_1', keywords: [], description: 'Roba 1 carta de tu mazo.', flavorText: '"Gracias Amazon."' },
  { id: 's2', type: 'spell', cost: 2, atk: 0, hp: 0, name: 'Timeout', emoji: '⏱️', rarity: 'common', effectType: 'damage_2', keywords: [], description: 'Inflige 2 de dano a un personaje enemigo.', flavorText: '"Silenciado por 600 segundos."' },
  { id: 's3', type: 'spell', cost: 3, atk: 0, hp: 0, name: 'Hype Train', emoji: '🚂', rarity: 'rare', effectType: 'buff_all_1_1', keywords: [], description: '+1/+1 a todos tus personajes en el campo.', flavorText: '"Todos a bordo!"' },
  { id: 's4', type: 'spell', cost: 4, atk: 0, hp: 0, name: 'Ban', emoji: '🔨', rarity: 'rare', effectType: 'destroy_enemy', keywords: [], description: 'Destruye un personaje enemigo.', flavorText: '"Permanentemente."' },
  { id: 's5', type: 'spell', cost: 5, atk: 0, hp: 0, name: 'Raid', emoji: '⚔️', rarity: 'legendary', effectType: 'damage_5_hero', keywords: [], description: 'Inflige 5 de dano al heroe enemigo.', flavorText: '"Llego la caballeria!"' },
  { id: 's6', type: 'spell', cost: 2, atk: 0, hp: 0, name: 'Clip', emoji: '🎬', rarity: 'common', effectType: 'draw_2', keywords: [], description: 'Roba 2 cartas de tu mazo.', flavorText: '"Clipea eso!"' },
  { id: 's7', type: 'spell', cost: 3, atk: 0, hp: 0, name: 'Donacion', emoji: '💸', rarity: 'rare', effectType: 'heal_hero_5', keywords: [], description: 'Recupera 5 de vida.', flavorText: '"Toma 5 dolares, que comas."' },

  // === HECHIZOS ===
  { id: 's8', type: 'spell', cost: 2, atk: 0, hp: 0, name: 'Escarcha', emoji: '❄️', rarity: 'common', effectType: 'freeze_enemy', keywords: [], description: 'Congela un personaje enemigo. No puede atacar el proximo turno.', flavorText: '"Quieto parao."' },
  { id: 's9', type: 'spell', cost: 5, atk: 0, hp: 0, name: 'Ventisca', emoji: '🌨️', rarity: 'rare', effectType: 'freeze_all', keywords: [], description: 'Congela a TODOS los personajes enemigos.', flavorText: '"Nadie se mueve."' },
  { id: 's10', type: 'spell', cost: 3, atk: 0, hp: 0, name: 'Silencio', emoji: '🤫', rarity: 'rare', effectType: 'silence_enemy', keywords: [], description: 'Silencia un personaje. Elimina todas sus habilidades.', flavorText: '"Shhhhh..."' },
  { id: 's11', type: 'spell', cost: 8, atk: 0, hp: 0, name: 'Saltar Turno', emoji: '⏭️', rarity: 'legendary', effectType: 'skip_turn', keywords: [], description: 'El enemigo salta su proximo turno completamente.', flavorText: '"Nope, hoy no juegas."' },
  { id: 's12', type: 'spell', cost: 4, atk: 0, hp: 0, name: 'Devolver', emoji: '↩️', rarity: 'rare', effectType: 'return_hand', keywords: [], description: 'Devuelve un personaje enemigo a la mano de su dueno.', flavorText: '"Vuelve cuando seas mas fuerte."' },
  { id: 's13', type: 'spell', cost: 3, atk: 0, hp: 0, name: 'Torrente', emoji: '🌊', rarity: 'common', effectType: 'damage_all_2', keywords: [], description: 'Inflige 2 de dano a TODOS los personajes enemigos.', flavorText: '"La marea esta alta."' },
  { id: 's14', type: 'spell', cost: 2, atk: 0, hp: 0, name: 'Ejecutar', emoji: '💀', rarity: 'rare', effectType: 'destroy_damaged', keywords: [], description: 'Destruye un personaje enemigo que este danado.', flavorText: '"Rematar al herido."' },
  { id: 's15', type: 'spell', cost: 3, atk: 0, hp: 0, name: 'Bendicion', emoji: '✨', rarity: 'rare', effectType: 'give_divine_shield', keywords: [], description: 'Otorga Escudo Divino a un personaje aliado.', flavorText: '"Que la luz te proteja."' },
  { id: 's16', type: 'spell', cost: 2, atk: 0, hp: 0, name: 'Velocidad', emoji: '⚡', rarity: 'common', effectType: 'give_charge', keywords: [], description: 'Otorga Carga a un personaje aliado. Puede atacar ya.', flavorText: '"Rapido, rapido!"' },
  { id: 's17', type: 'spell', cost: 4, atk: 0, hp: 0, name: 'Invocar Bots', emoji: '🤖', rarity: 'rare', effectType: 'summon_tokens', keywords: [], description: 'Invoca tres Bots 1/1.', flavorText: '"Beep boop, somos muchos."' },
  { id: 's18', type: 'spell', cost: 2, atk: 0, hp: 0, name: 'Curacion Masiva', emoji: '💚', rarity: 'common', effectType: 'heal_all_2', keywords: [], description: 'Cura 2 de vida a todos tus personajes.', flavorText: '"Salud para todos."' },

  // === BUFFOS ===
  { id: 'b1', type: 'buff', cost: 2, atk: 0, hp: 0, name: 'Emote Exclusivo', emoji: '😎', rarity: 'rare', effectType: 'buff_2_2', keywords: [], description: 'Otorga +2/+2 a un personaje aliado.', flavorText: '"Solo para subs nivel 2."' },
  { id: 'b2', type: 'buff', cost: 1, atk: 0, hp: 0, name: 'Follow', emoji: '🔔', rarity: 'common', effectType: 'buff_3_1', keywords: [], description: 'Otorga +3/+1 a un personaje aliado.', flavorText: '"Activa la campanita."' },
  { id: 'b3', type: 'buff', cost: 3, atk: 0, hp: 0, name: 'Megabuff', emoji: '💪', rarity: 'rare', effectType: 'buff_random_3_3', keywords: [], description: 'Otorga +3/+3 a un personaje aliado aleatorio.', flavorText: '"A tope!"' },
];

export const TOKEN_BOT: CardDef = {
  id: 'token_bot', type: 'character', cost: 0, atk: 1, hp: 1, name: 'Bot', emoji: '🤖', rarity: 'common', effectType: 'none', keywords: [], description: 'Un bot basico.', flavorText: '"Beep boop."'
};

export function getRarityLabel(r: Rarity): string {
  return r === 'legendary' ? 'Legendaria' : r === 'rare' ? 'Rara' : 'Comun';
}
export function getRarityColor(r: Rarity): string {
  return r === 'legendary' ? '#f59e0b' : r === 'rare' ? '#3b82f6' : '#6b7280';
}
export function getTypeLabel(t: CardType): string {
  return t === 'character' ? 'Personaje' : t === 'spell' ? 'Hechizo' : 'Mejora';
}
export function getTypeColor(t: CardType): string {
  return t === 'character' ? '#1e293b' : t === 'spell' ? '#581c87' : '#14532d';
}

export function getKeywordLabel(k: Keyword): string {
  const labels: Record<Keyword, string> = {
    taunt: 'Provocar',
    charge: 'Carga',
    divine_shield: 'Escudo Divino',
    poisonous: 'Veneno',
    lifesteal: 'Robar Vida',
    stealth: 'Sigilo',
    windfury: 'Vendaval'
  };
  return labels[k];
}

export function getKeywordIcon(k: Keyword): string {
  const icons: Record<Keyword, string> = {
    taunt: '🛡️',
    charge: '⚡',
    divine_shield: '✨',
    poisonous: '☠️',
    lifesteal: '❤️‍🩹',
    stealth: '👁️',
    windfury: '🌪️'
  };
  return icons[k];
}

export function needsEnemyTarget(e: EffectType): boolean {
  return ['damage_2', 'damage_3', 'destroy_enemy', 'freeze_enemy', 'silence_enemy', 'return_hand', 'destroy_damaged', 'copy_enemy'].includes(e);
}
export function needsAllyTarget(e: EffectType): boolean {
  return ['buff_2_2', 'buff_3_1', 'give_divine_shield', 'give_charge'].includes(e);
}

export function createDefaultStatus(): StatusEffects {
  return {
    frozen: false,
    silenced: false,
    divineShield: false,
    stealthed: false,
    attacksRemaining: 1,
    poisoned: false
  };
}

export function createCardInstance(def: CardDef, prefix: string, idx: number): CardInst {
  const status = createDefaultStatus();
  if (def.keywords.includes('divine_shield')) status.divineShield = true;
  if (def.keywords.includes('stealth')) status.stealthed = true;
  if (def.keywords.includes('windfury')) status.attacksRemaining = 2;

  return {
    ...def,
    uid: `${prefix}_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
    currentHp: def.hp,
    currentAtk: def.atk,
    canAttack: def.keywords.includes('charge'),
    justPlayed: true,
    status
  };
}
