// LobbyPage — crear partida, unirse con código, sala de espera
import { useState, useMemo, useEffect, useRef } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import useAuthStore from '../store/useAuthStore'
import useGameStore from '../store/useGameStore'
import * as deckService from '../services/deck.service'

// ── Utilidades ────────────────────────────────────────────────────────────────

function parseDeck(text) {
  return text.split('\n')
    .map(l => l.trim())
    .filter(l => l && !l.startsWith('//') && !l.startsWith('#'))
    .map(l => {
      const match = l.match(/^(\d+)x?\s+(.+)$/)
      return match ? { qty: parseInt(match[1]), name: match[2].trim() } : null
    })
    .filter(Boolean)
}

function generateCode() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  const digits  = '0123456789'
  const l = () => letters[Math.floor(Math.random() * letters.length)]
  const d = () => digits[Math.floor(Math.random() * digits.length)]
  return `${l()}${l()}-${d()}${d()}${d()}${d()}`
}

function scryfallUrl(name) {
  return `https://api.scryfall.com/cards/named?fuzzy=${encodeURIComponent(name)}&format=image&version=normal`
}

function makeCard(cardName) {
  return {
    instanceId: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    id: cardName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
    name: cardName,
    imageUrl: scryfallUrl(cardName),
    tapped: false,
    counters: {},
  }
}

const FORMAT_LIFE = { commander: 40, modern: 20, standard: 20, custom: 40 }
const FORMAT_PLAYERS = { commander: 4, modern: 2, standard: 2, custom: 4 }

// Comandantes demo para los slots de oponentes vacíos
const DEMO_OPPONENTS = [
  { id: 'p2', name: 'Jugador 2', commanderName: 'Edgar Markov' },
  { id: 'p3', name: 'Jugador 3', commanderName: 'The Ur-Dragon' },
  { id: 'p4', name: 'Jugador 4', commanderName: 'Nekusar, the Mindrazer' },
]

function buildPlayer({ id, name, life, parsedCards, commanderName, opponentIds }) {
  const commander = commanderName ? makeCard(commanderName) : null

  const allCards = parsedCards
    .filter(c => c.name !== commanderName)
    .flatMap(c => Array.from({ length: c.qty }, () => makeCard(c.name)))

  const shuffled = [...allCards].sort(() => Math.random() - 0.5)
  const hand = shuffled.slice(0, 7)
  const library = shuffled.slice(7)

  const commanderDamage = {}
  opponentIds.forEach(oppId => { commanderDamage[oppId] = 0 })

  return {
    id, name, life, poison: 0,
    commanderTax: 0,
    commanderDamage,
    commander,
    hand, library,
    battlefield: [],
    graveyard: [],
    exile: [],
  }
}

function buildPlaceholder({ id, name, commanderName, life, myId, otherIds }) {
  const commander = commanderName ? makeCard(commanderName) : null
  const demoCards = ['Swamp', 'Mountain', 'Island', 'Plains', 'Forest']
  const library = Array.from({ length: 30 }, (_, i) =>
    makeCard(demoCards[i % demoCards.length])
  )
  const hand = Array.from({ length: 5 }, (_, i) =>
    makeCard(demoCards[i % demoCards.length])
  )
  const commanderDamage = {}
  ;[myId, ...otherIds].forEach(oppId => { commanderDamage[oppId] = 0 })

  return {
    id, name, life, poison: 0,
    commanderTax: 0,
    commanderDamage,
    commander,
    hand, library,
    battlefield: [],
    graveyard: [],
    exile: [],
  }
}

// ── Bloque de mazo (shared entre crear y unirse) ──────────────────────────────
function DeckBlock({ deckText, setDeckText, commander, setCommander, savedDecks, isCommander }) {
  const fileRef = useRef(null)

  const parsedCards = useMemo(() => parseDeck(deckText), [deckText])
  const uniqueNames = useMemo(
    () => [...new Set(parsedCards.map(c => c.name))].sort(),
    [parsedCards]
  )

  const handleFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => setDeckText(ev.target.result || '')
    reader.readAsText(file)
  }

  const loadSavedDeck = async (id) => {
    if (!id) return
    try {
      const { data } = await deckService.getDeck(id)
      setDeckText(data.rawList || '')
      if (data.commander) setCommander(data.commander)
    } catch { /* ignore */ }
  }

  return (
    <div className="space-y-3">
      {/* Mazos guardados */}
      {savedDecks.length > 0 && (
        <div>
          <label className="block text-xs text-gray-400 mb-1">Mazo guardado</label>
          <select
            onChange={e => loadSavedDeck(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm focus:outline-none"
          >
            <option value="">-- Seleccionar mazo --</option>
            {savedDecks.map(d => (
              <option key={d._id} value={d._id}>{d.name} ({d.format})</option>
            ))}
          </select>
          <div className="text-xs text-gray-600 text-center my-2">— o —</div>
        </div>
      )}

      {/* Textarea para pegar lista */}
      <div>
        <label className="block text-xs text-gray-400 mb-1">
          Lista de mazo{' '}
          <span className="text-gray-600">
            (formato: "4 Lightning Bolt" o "1x Sol Ring")
          </span>
        </label>
        <textarea
          value={deckText}
          onChange={e => setDeckText(e.target.value)}
          rows={8}
          placeholder={'4 Lightning Bolt\n1x Sol Ring\n# Comentarios ignorados\n...'}
          className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm font-mono resize-none focus:outline-none focus:border-blue-500"
        />
        {parsedCards.length > 0 && (
          <p className="text-xs text-green-400 mt-1">
            ✓ {parsedCards.reduce((s, c) => s + c.qty, 0)} cartas detectadas
          </p>
        )}
      </div>

      {/* Subir archivo */}
      <div>
        <input
          ref={fileRef}
          type="file"
          accept=".txt,.csv"
          onChange={handleFile}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="text-xs text-gray-400 hover:text-white underline"
        >
          📂 Subir archivo .txt / .csv (Manabox)
        </button>
      </div>

      {/* Selector de comandante (Commander) */}
      {isCommander && uniqueNames.length > 0 && (
        <div>
          <label className="block text-xs text-gray-400 mb-1">Comandante</label>
          <select
            value={commander}
            onChange={e => setCommander(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm focus:outline-none"
          >
            <option value="">-- Seleccionar comandante --</option>
            {uniqueNames.map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
      )}
    </div>
  )
}

// ── Sala de espera ────────────────────────────────────────────────────────────
function WaitingRoom({ roomCode, format, life, playerCount, myName, onStart, mode }) {
  const slots = Array.from({ length: playerCount }, (_, i) => i)

  return (
    <div className="space-y-6">
      {/* Código grande */}
      <div className="text-center">
        <p className="text-xs text-gray-500 mb-1">Código de sala</p>
        <div className="text-4xl font-mono font-bold text-white tracking-widest bg-black/30 rounded-xl py-4 px-6 inline-block border border-white/10">
          {roomCode}
        </div>
        <p className="text-xs text-gray-500 mt-2">Comparte este código con tus amigos</p>
      </div>

      {/* Badges formato */}
      <div className="flex gap-2 justify-center flex-wrap">
        <span className="px-3 py-1 rounded-full bg-blue-800/60 text-blue-300 text-xs font-medium border border-blue-700/50">
          {{ commander: 'Commander', modern: 'Modern', standard: 'Standard', custom: 'Personalizado' }[format]}
        </span>
        <span className="px-3 py-1 rounded-full bg-red-900/60 text-red-300 text-xs font-medium border border-red-800/50">
          ❤ {life} vida inicial
        </span>
        <span className="px-3 py-1 rounded-full bg-gray-800 text-gray-300 text-xs font-medium border border-gray-700">
          👥 {playerCount} jugadores
        </span>
      </div>

      {/* Grid de slots */}
      <div className={`grid ${playerCount === 4 ? 'grid-cols-2' : 'grid-cols-2'} gap-3`}>
        {slots.map(i => (
          <div key={i} className={`rounded-xl p-3 border text-center ${
            i === 0
              ? 'bg-green-900/40 border-green-700/50 text-green-300'
              : 'bg-gray-800/40 border-gray-700/50 text-gray-500'
          }`}>
            {i === 0 ? (
              <>
                <div className="text-xs font-bold">{myName || 'Tú'}</div>
                <div className="text-[10px] mt-0.5 text-green-500">✓ Listo</div>
              </>
            ) : (
              <>
                <div className="text-xs">Jugador {i + 1}</div>
                <div className="text-[10px] mt-0.5">Esperando...</div>
              </>
            )}
          </div>
        ))}
      </div>

      {/* Nota modo local */}
      <p className="text-xs text-gray-600 text-center">
        Tiempo real pendiente — el resto de jugadores serán controlados localmente
      </p>

      {/* Botón iniciar */}
      <button
        onClick={onStart}
        className="w-full py-3 rounded-xl bg-green-600 hover:bg-green-500 text-white font-bold text-lg transition-colors"
      >
        ⚔️ Iniciar partida
      </button>
    </div>
  )
}

// ── Página principal ──────────────────────────────────────────────────────────
export default function LobbyPage() {
  const [searchParams] = useSearchParams()
  const initialMode = searchParams.get('mode') === 'join' ? 'join' : 'create'

  const [tab, setTab]               = useState(initialMode) // 'create' | 'join'
  const [screen, setScreen]         = useState('form')      // 'form' | 'waiting'
  const [playerName, setPlayerName] = useState('')
  const [format, setFormat]         = useState('commander')
  const [playerCount, setPlayerCount] = useState(4)
  const [customLife, setCustomLife] = useState(40)
  const [deckText, setDeckText]     = useState('')
  const [commander, setCommander]   = useState('')
  const [joinCode, setJoinCode]     = useState('')
  const [roomCode, setRoomCode]     = useState('')
  const [savedDecks, setSavedDecks] = useState([])
  const [error, setError]           = useState('')

  const { user } = useAuthStore()
  const { initGame } = useGameStore()
  const navigate = useNavigate()

  const life = format === 'custom' ? customLife : FORMAT_LIFE[format]

  // Pre-rellenar nombre si hay sesión
  useEffect(() => {
    if (user?.nickname) setPlayerName(user.nickname)
  }, [user])

  // Cargar mazos guardados si hay sesión
  useEffect(() => {
    if (!user) return
    deckService.getDecks().then(({ data }) => setSavedDecks(data)).catch(() => {})
  }, [user])

  // Ajustar jugadores al cambiar formato
  useEffect(() => {
    setPlayerCount(FORMAT_PLAYERS[format])
  }, [format])

  const handleCreate = () => {
    setError('')
    if (!playerName.trim()) return setError('Introduce tu nombre')
    const parsed = parseDeck(deckText)
    if (parsed.length === 0) return setError('Pega o sube tu lista de mazo')
    if (format === 'commander' && !commander) return setError('Selecciona tu comandante')
    const code = generateCode()
    setRoomCode(code)
    setScreen('waiting')
  }

  const handleJoin = () => {
    setError('')
    if (!playerName.trim()) return setError('Introduce tu nombre')
    if (!joinCode.trim() || joinCode.length < 6) return setError('Introduce el código de sala')
    const parsed = parseDeck(deckText)
    if (parsed.length === 0) return setError('Pega o sube tu lista de mazo')
    if (format === 'commander' && !commander) return setError('Selecciona tu comandante')
    setRoomCode(joinCode.toUpperCase())
    setScreen('waiting')
  }

  const handleStartGame = () => {
    const myId = 'me'
    const parsed = parseDeck(deckText)
    const slotCount = playerCount

    // Slots de oponentes: hasta 3 según playerCount
    const opponentSlots = DEMO_OPPONENTS.slice(0, slotCount - 1)
    const opponentIds = opponentSlots.map(o => o.id)

    // Construir mi jugador
    const me = buildPlayer({
      id: myId,
      name: playerName.trim() || 'Tú',
      life,
      parsedCards: parsed,
      commanderName: format === 'commander' ? commander : null,
      opponentIds,
    })

    // Construir oponentes placeholder
    const opponents = opponentSlots.map(o =>
      buildPlaceholder({
        id: o.id,
        name: o.name,
        commanderName: format === 'commander' ? o.commanderName : null,
        life,
        myId,
        otherIds: opponentIds.filter(id => id !== o.id),
      })
    )

    initGame({ players: [me, ...opponents], myId, format, roomCode })
    navigate('/game')
  }

  return (
    <div className="min-h-screen bg-green-950 flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-lg">

        {/* Cabecera */}
        <div className="flex items-center justify-between mb-6">
          <Link to="/" className="text-gray-500 hover:text-gray-300 text-sm">← Inicio</Link>
          <h1 className="text-xl font-bold text-white">Tapete Virtual</h1>
          <div className="w-16" />
        </div>

        <div className="bg-black/40 rounded-2xl border border-white/10 p-6">

          {/* ── Sala de espera ─────────────────────────────────────────── */}
          {screen === 'waiting' ? (
            <WaitingRoom
              roomCode={roomCode}
              format={format}
              life={life}
              playerCount={playerCount}
              myName={playerName}
              onStart={handleStartGame}
              mode={tab}
            />
          ) : (
            <>
              {/* ── Tabs ────────────────────────────────────────────────── */}
              <div className="flex gap-1 mb-6 bg-gray-900/60 rounded-xl p-1">
                {[
                  { id: 'create', label: '⚔️ Crear partida' },
                  { id: 'join',   label: '🔗 Unirse con código' },
                ].map(t => (
                  <button
                    key={t.id}
                    onClick={() => { setTab(t.id); setError('') }}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                      tab === t.id ? 'bg-blue-700 text-white' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="space-y-4">

                {/* Nombre jugador */}
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Tu nombre</label>
                  <input
                    type="text"
                    value={playerName}
                    onChange={e => setPlayerName(e.target.value)}
                    placeholder="Nombre en el tapete"
                    maxLength={20}
                    className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Código de sala (solo unirse) */}
                {tab === 'join' && (
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Código de sala</label>
                    <input
                      type="text"
                      value={joinCode}
                      onChange={e => setJoinCode(e.target.value.toUpperCase())}
                      placeholder="AB-1234"
                      maxLength={7}
                      className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm font-mono tracking-widest uppercase focus:outline-none focus:border-blue-500"
                    />
                  </div>
                )}

                {/* Opciones de partida (solo crear) */}
                {tab === 'create' && (
                  <div className="space-y-3">
                    {/* Formato */}
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Formato</label>
                      <div className="grid grid-cols-2 gap-1">
                        {[
                          { id: 'commander', label: 'Commander', sub: '40 vida · 4j' },
                          { id: 'modern',    label: 'Modern',    sub: '20 vida · 2j' },
                          { id: 'standard',  label: 'Standard',  sub: '20 vida · 2j' },
                          { id: 'custom',    label: 'Personalizado', sub: 'configura tú' },
                        ].map(f => (
                          <button
                            key={f.id}
                            onClick={() => setFormat(f.id)}
                            className={`py-2 px-3 rounded-lg text-left transition-colors border ${
                              format === f.id
                                ? 'bg-blue-700/60 border-blue-600 text-white'
                                : 'bg-gray-800/60 border-gray-700 text-gray-400 hover:text-white'
                            }`}
                          >
                            <div className="text-xs font-medium">{f.label}</div>
                            <div className="text-[10px] text-gray-500">{f.sub}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Vida personalizada */}
                    {format === 'custom' && (
                      <div className="flex items-center gap-3">
                        <label className="text-xs text-gray-400 flex-1">Vida inicial</label>
                        <div className="flex items-center gap-2">
                          <button onClick={() => setCustomLife(l => Math.max(1, l - 5))} className="w-7 h-7 rounded bg-gray-700 text-white text-sm">−</button>
                          <span className="text-white text-sm w-8 text-center">{customLife}</span>
                          <button onClick={() => setCustomLife(l => l + 5)} className="w-7 h-7 rounded bg-gray-700 text-white text-sm">+</button>
                        </div>
                      </div>
                    )}

                    {/* Número de jugadores */}
                    {format !== 'modern' && format !== 'standard' && (
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">Nº jugadores</label>
                        <div className="flex gap-2">
                          {[2, 4].map(n => (
                            <button
                              key={n}
                              onClick={() => setPlayerCount(n)}
                              className={`flex-1 py-1.5 rounded-lg text-sm border transition-colors ${
                                playerCount === n
                                  ? 'bg-blue-700/60 border-blue-600 text-white'
                                  : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-white'
                              }`}
                            >
                              {n} jugadores
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Bloque de mazo */}
                <div>
                  <p className="text-xs font-semibold text-gray-300 mb-2 uppercase tracking-wider">Mi mazo</p>
                  <DeckBlock
                    deckText={deckText}
                    setDeckText={setDeckText}
                    commander={commander}
                    setCommander={setCommander}
                    savedDecks={savedDecks}
                    isCommander={format === 'commander'}
                  />
                </div>

                {/* Error */}
                {error && <p className="text-red-400 text-sm">{error}</p>}

                {/* Botón acción */}
                <button
                  onClick={tab === 'create' ? handleCreate : handleJoin}
                  className="w-full py-3 rounded-xl bg-green-600 hover:bg-green-500 text-white font-bold text-base transition-colors mt-2"
                >
                  {tab === 'create' ? '🎲 Crear sala' : '🚪 Unirse'}
                </button>

                {/* CTA guardar mazo */}
                {!user && (
                  <p className="text-xs text-gray-600 text-center">
                    <Link to="/register" className="text-green-700 hover:text-green-500 underline">
                      Regístrate
                    </Link>{' '}
                    para guardar este mazo para futuras partidas
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
