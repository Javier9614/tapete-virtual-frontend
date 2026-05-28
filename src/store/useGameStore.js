import { create } from 'zustand';

// ── Cartas de demo con imágenes reales de Scryfall ──────────────────────────
const demoCards = {
  atraxa: {
    id: 'atraxa',
    name: 'Atraxa, Praetors\' Voice',
    imageUrl: 'https://cards.scryfall.io/normal/front/d/0/d0a2177a-de30-4d33-a3dc-c0a7696f7c30.jpg',
  },
  lightningBolt: {
    id: 'lightning-bolt',
    name: 'Lightning Bolt',
    imageUrl: 'https://cards.scryfall.io/normal/front/f/2/f29ba16f-c8fb-42fe-aabf-87089cb214a7.jpg',
  },
  swordToPlowshares: {
    id: 'sword-to-plowshares',
    name: 'Swords to Plowshares',
    imageUrl: 'https://cards.scryfall.io/normal/front/3/e/3e6d8dab-b334-4de2-9156-50566aca7a2a.jpg',
  },
  sol: {
    id: 'sol-ring',
    name: 'Sol Ring',
    imageUrl: 'https://cards.scryfall.io/normal/front/4/7/475a6c2a-d5b5-4f08-b664-d5bd02c3d94b.jpg',
  },
  edgar: {
    id: 'edgar-markov',
    name: 'Edgar Markov',
    imageUrl: 'https://cards.scryfall.io/normal/front/0/7/07a5e3a0-67c9-45d4-900b-ea0bcc7547d5.jpg',
  },
  swamp: {
    id: 'swamp',
    name: 'Swamp',
    imageUrl: 'https://cards.scryfall.io/normal/front/6/8/689c9b3b-6e55-4d3b-99e0-c7640c70d5c3.jpg',
  },
  urDragon: {
    id: 'ur-dragon',
    name: 'The Ur-Dragon',
    imageUrl: 'https://cards.scryfall.io/normal/front/c/e/ce49ebb2-4e82-4ad9-ab72-17e0d1c8f7bf.jpg',
  },
  nekusar: {
    id: 'nekusar',
    name: 'Nekusar, the Mindrazer',
    imageUrl: 'https://cards.scryfall.io/normal/front/5/6/56571920-0a5f-4e0f-a04a-e7baaecc5ae9.jpg',
  },
  plains: {
    id: 'plains',
    name: 'Plains',
    imageUrl: 'https://cards.scryfall.io/normal/front/5/b/5b74e553-8583-4a00-be14-d2c5e5b37af7.jpg',
  },
  forest: {
    id: 'forest',
    name: 'Forest',
    imageUrl: 'https://cards.scryfall.io/normal/front/a/e/aea83e65-eb48-4b4f-87a5-8a83de5c3b29.jpg',
  },
};

// ── Estado inicial de los 4 jugadores demo ──────────────────────────────────
const makeCard = (base, overrides = {}) => ({
  ...base,
  instanceId: `${base.id}-${Math.random().toString(36).slice(2, 7)}`,
  tapped: false,
  counters: {},
  ...overrides,
});

const initialPlayers = [
  {
    id: 'javi',
    name: 'Javi',
    life: 40,
    poison: 0,
    commanderDamage: { edgar: 0, urDragon: 0, nekusar: 0 },
    commanderTax: 0,
    commander: makeCard(demoCards.atraxa),
    library: [
      makeCard(demoCards.plains),
      makeCard(demoCards.forest),
      makeCard(demoCards.sol),
      makeCard(demoCards.swamp),
    ],
    hand: [
      makeCard(demoCards.lightningBolt),
      makeCard(demoCards.swordToPlowshares),
    ],
    battlefield: [
      makeCard(demoCards.sol, { counters: { plus: 1 } }),
    ],
    graveyard: [],
    exile: [],
  },
  {
    id: 'carlos',
    name: 'Carlos',
    life: 35,
    poison: 0,
    commanderDamage: { atraxa: 5, urDragon: 0, nekusar: 0 },
    commanderTax: 0,
    commander: makeCard(demoCards.edgar),
    library: [makeCard(demoCards.plains)],
    hand: [makeCard(demoCards.plains), makeCard(demoCards.swamp)],
    battlefield: [
      makeCard(demoCards.swamp, { tapped: true }),
    ],
    graveyard: [makeCard(demoCards.lightningBolt)],
    exile: [],
  },
  {
    id: 'marta',
    name: 'Marta',
    life: 40,
    poison: 2,
    commanderDamage: { atraxa: 0, edgar: 0, nekusar: 0 },
    commanderTax: 2,
    commander: makeCard(demoCards.urDragon),
    library: [makeCard(demoCards.forest), makeCard(demoCards.plains)],
    hand: [],
    battlefield: [],
    graveyard: [],
    exile: [makeCard(demoCards.swordToPlowshares)],
  },
  {
    id: 'rober',
    name: 'Rober',
    life: 28,
    poison: 2,
    commanderDamage: { atraxa: 0, edgar: 0, urDragon: 0 },
    commanderTax: 4,
    commander: makeCard(demoCards.nekusar),
    library: [makeCard(demoCards.swamp)],
    hand: [makeCard(demoCards.plains)],
    battlefield: [
      makeCard(demoCards.plains),
      makeCard(demoCards.forest, { counters: { plus: 2, flying: 1 } }),
    ],
    graveyard: [],
    exile: [],
  },
];

// ── Store ────────────────────────────────────────────────────────────────────
const useGameStore = create((set, get) => ({
  myId: 'javi',
  players: initialPlayers,
  // historial: [{ playerId, action, snapshot }]
  history: [],
  // log: [{ id, playerId, playerName, text, ts }]
  log: [],
  tapete: 'green', // 'green' | 'stone' | 'blue' | 'red'

  // ── Utilidades internas ──────────────────────────────────────────────────
  _snapshot() {
    return JSON.parse(JSON.stringify(get().players));
  },
  _push(playerId, actionText, snapshot) {
    const entry = { playerId, snapshot };
    set(s => ({ history: [...s.history, entry] }));
    get()._log(playerId, actionText);
  },
  _log(playerId, text) {
    const player = get().players.find(p => p.id === playerId);
    const name = player?.name ?? playerId;
    const entry = {
      id: Date.now() + Math.random(),
      playerId,
      playerName: name,
      text,
      ts: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
    };
    set(s => ({ log: [entry, ...s.log].slice(0, 100) }));
  },
  _updatePlayer(playerId, updater) {
    set(s => ({
      players: s.players.map(p => p.id === playerId ? updater(p) : p),
    }));
  },

  // ── Deshacer ─────────────────────────────────────────────────────────────
  canUndo() {
    const { history, myId } = get();
    if (history.length === 0) return false;
    const last = history[history.length - 1];
    return last.playerId === myId;
  },
  undo() {
    const { history, myId } = get();
    if (!get().canUndo()) return;
    const prev = history[history.length - 2];
    const target = history[history.length - 1];
    const restoredPlayers = target.snapshot;
    get()._log(myId, 'deshizo su última acción');
    set(s => ({
      players: restoredPlayers,
      history: s.history.slice(0, -1),
    }));
  },

  // ── Tapete ────────────────────────────────────────────────────────────────
  setTapete(theme) {
    set({ tapete: theme });
  },

  // ── Inicializar juego ─────────────────────────────────────────────────────
  initGame(players, myId) {
    set({ players, myId, history: [], log: [] });
  },

  // ── Vida ──────────────────────────────────────────────────────────────────
  changeLife(playerId, delta) {
    const snap = get()._snapshot();
    get()._updatePlayer(playerId, p => ({ ...p, life: p.life + delta }));
    const name = get().players.find(p => p.id === playerId)?.name;
    const newLife = get().players.find(p => p.id === playerId)?.life;
    get()._push(playerId, `bajó a ${newLife} de vida`, snap);
  },

  // ── Veneno ────────────────────────────────────────────────────────────────
  changePoison(playerId, delta) {
    const snap = get()._snapshot();
    get()._updatePlayer(playerId, p => ({ ...p, poison: Math.max(0, p.poison + delta) }));
    const newPoison = get().players.find(p => p.id === playerId)?.poison;
    get()._push(playerId, `tiene ${newPoison} contadores de veneno`, snap);
  },

  // ── Daño de comandante ───────────────────────────────────────────────────
  changeCommanderDamage(playerId, fromCmdId, delta) {
    const snap = get()._snapshot();
    get()._updatePlayer(playerId, p => ({
      ...p,
      commanderDamage: {
        ...p.commanderDamage,
        [fromCmdId]: Math.max(0, (p.commanderDamage[fromCmdId] ?? 0) + delta),
      },
    }));
    get()._push(playerId, `recibió daño de comandante de ${fromCmdId}`, snap);
  },

  // ── Impuesto de comandante ───────────────────────────────────────────────
  changeCommanderTax(playerId, delta) {
    const snap = get()._snapshot();
    get()._updatePlayer(playerId, p => ({
      ...p,
      commanderTax: Math.max(0, p.commanderTax + delta),
    }));
    get()._push(playerId, `actualizó el impuesto de comandante`, snap);
  },

  // ── Mover carta ───────────────────────────────────────────────────────────
  moveCard(playerId, instanceId, fromZone, toZone) {
    const snap = get()._snapshot();
    const player = get().players.find(p => p.id === playerId);
    const card = player?.[fromZone]?.find(c => c.instanceId === instanceId);
    if (!card) return;
    const cardName = card.name;

    get()._updatePlayer(playerId, p => ({
      ...p,
      [fromZone]: p[fromZone].filter(c => c.instanceId !== instanceId),
      [toZone]: [...(p[toZone] ?? []), { ...card, tapped: false }],
    }));

    const zoneNames = {
      battlefield: 'campo de batalla',
      hand: 'mano',
      graveyard: 'cementerio',
      exile: 'exilio',
      library: 'biblioteca',
    };
    get()._push(playerId, `movió ${cardName} a ${zoneNames[toZone] ?? toZone}`, snap);
  },

  // ── Tap / Untap ───────────────────────────────────────────────────────────
  toggleTap(playerId, instanceId) {
    const snap = get()._snapshot();
    let cardName = '';
    let tapped = false;
    get()._updatePlayer(playerId, p => ({
      ...p,
      battlefield: p.battlefield.map(c => {
        if (c.instanceId !== instanceId) return c;
        cardName = c.name;
        tapped = !c.tapped;
        return { ...c, tapped };
      }),
    }));
    get()._push(playerId, `${tapped ? 'giró' : 'enderezó'} ${cardName}`, snap);
  },

  // ── Untap all ─────────────────────────────────────────────────────────────
  untapAll(playerId) {
    const snap = get()._snapshot();
    get()._updatePlayer(playerId, p => ({
      ...p,
      battlefield: p.battlefield.map(c => ({ ...c, tapped: false })),
    }));
    get()._push(playerId, 'enderezó todas sus cartas', snap);
  },

  // ── Contadores de carta ───────────────────────────────────────────────────
  changeCounter(playerId, instanceId, type, amount) {
    const snap = get()._snapshot();
    let cardName = '';
    get()._updatePlayer(playerId, p => ({
      ...p,
      battlefield: p.battlefield.map(c => {
        if (c.instanceId !== instanceId) return c;
        cardName = c.name;
        const current = c.counters[type] ?? 0;
        const next = current + amount;
        const counters = { ...c.counters };
        if (next <= 0) {
          delete counters[type];
        } else {
          counters[type] = next;
        }
        return { ...c, counters };
      }),
    }));
    if (amount !== 0) {
      get()._push(playerId, `cambió contador ${type} en ${cardName}`, snap);
    }
  },

  // ── Robar carta ───────────────────────────────────────────────────────────
  drawCard(playerId) {
    const snap = get()._snapshot();
    const player = get().players.find(p => p.id === playerId);
    if (!player?.library?.length) return;
    const drawn = player.library[0];
    get()._updatePlayer(playerId, p => ({
      ...p,
      library: p.library.slice(1),
      hand: [...p.hand, drawn],
    }));
    get()._push(playerId, `robó una carta`, snap);
  },
}));

export default useGameStore;
