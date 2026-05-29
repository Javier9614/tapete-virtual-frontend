// Tapete principal de Tapete Virtual
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import useGameStore from '../store/useGameStore';
import CardImage from '../components/game/CardImage';
import CardMenu from '../components/game/CardMenu';
import PlayerStats from '../components/game/PlayerStats';
import ZonePanel from '../components/game/ZonePanel';
import ActionLog from '../components/game/ActionLog';

// ── Configuración de tapetes ─────────────────────────────────────────────────
const TAPETES = [
  { id: 'green', label: 'Verde clásico', bg: 'bg-green-950', field: 'bg-green-900' },
  { id: 'stone', label: 'Antracita',     bg: 'bg-stone-950', field: 'bg-stone-900' },
  { id: 'blue',  label: 'Azul marino',  bg: 'bg-blue-950',  field: 'bg-blue-900' },
  { id: 'red',   label: 'Burdeos',      bg: 'bg-red-950',   field: 'bg-red-900' },
];

// ── Overlay de carta ampliada ─────────────────────────────────────────────────
function CardOverlay({ card, onClose }) {
  if (!card) return null;
  return (
    <div
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div className="relative max-h-[90vh]" onClick={e => e.stopPropagation()}>
        <img
          src={card.imageUrl}
          alt={card.name}
          className="max-h-[85vh] max-w-[90vw] rounded-2xl shadow-2xl"
        />
        <button
          onClick={onClose}
          className="absolute top-2 right-2 bg-black/60 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-black/80"
        >
          ✕
        </button>
      </div>
    </div>
  );
}

// ── Campo de un oponente ──────────────────────────────────────────────────────
function OpponentField({ player, onCardClick }) {
  return (
    <div className="flex-1 min-w-0 rounded-xl bg-black/20 p-2">
      <div className="text-xs text-gray-500 mb-1 flex items-center gap-1">
        <span className="font-medium text-gray-400">{player.name}</span>
        <span>·</span>
        <span>{player.battlefield.length} cartas</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {player.battlefield.length === 0 ? (
          <span className="text-xs text-gray-700 italic">Campo vacío</span>
        ) : (
          player.battlefield.map(card => (
            <CardImage
              key={card.instanceId}
              card={card}
              size="small"
              onClick={() => onCardClick(card)}
            />
          ))
        )}
      </div>
    </div>
  );
}

// ── Panel lateral derecho (comandante, biblioteca) ─────────────────────────────
function RightPanel({ player, onDraw, onCardZoom }) {
  const [cmdOpen, setCmdOpen] = useState(true);
  const [libOpen, setLibOpen] = useState(true);

  return (
    <div className="flex flex-col gap-2 w-44 flex-shrink-0">
      {/* Comandante */}
      <div className="bg-black/30 border border-white/10 rounded-xl overflow-hidden">
        <button
          onClick={() => setCmdOpen(o => !o)}
          className="flex items-center justify-between w-full px-3 py-2 text-sm hover:bg-white/5"
        >
          <span className="text-gray-300 font-medium text-xs">Comandante</span>
          <span className="text-gray-500 text-xs">{cmdOpen ? '▲' : '▼'}</span>
        </button>
        {cmdOpen && player.commander && (
          <div className="p-2 flex justify-center">
            <CardImage
              card={player.commander}
              size="normal"
              onClick={() => onCardZoom(player.commander)}
            />
          </div>
        )}
      </div>

      {/* Biblioteca */}
      <div className="bg-black/30 border border-white/10 rounded-xl overflow-hidden">
        <button
          onClick={() => setLibOpen(o => !o)}
          className="flex items-center justify-between w-full px-3 py-2 text-sm hover:bg-white/5"
        >
          <span className="text-gray-300 font-medium text-xs">Biblioteca</span>
          <span className="text-gray-500 text-xs">{player.library.length} {libOpen ? '▲' : '▼'}</span>
        </button>
        {libOpen && (
          <div className="p-2 space-y-2">
            <div className="text-3xl font-bold text-center text-white">{player.library.length}</div>
            <button
              onClick={onDraw}
              disabled={player.library.length === 0}
              className="w-full py-1.5 rounded-lg bg-blue-700 hover:bg-blue-600 disabled:opacity-40 text-white text-xs font-medium"
            >
              Robar carta
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Mano del jugador ────────────────────────────────────────────────────────
function HandPanel({ hand, playerId, onCardZoom }) {
  const [open, setOpen] = useState(true);
  const { moveCard } = useGameStore();

  return (
    <div className="bg-black/40 border-t border-white/10">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 px-4 py-2 hover:bg-white/5 w-full"
      >
        <span className="text-sm font-medium text-gray-300">Mano</span>
        <span className="text-xs text-gray-500">{hand.length} cartas {open ? '▼' : '▶'}</span>
      </button>
      {open && (
        <div className="flex gap-2 px-4 pb-3 overflow-x-auto">
          {hand.length === 0 ? (
            <span className="text-xs text-gray-600 italic py-2">Sin cartas en mano</span>
          ) : (
            hand.map(card => (
              <div key={card.instanceId} className="flex-shrink-0 group relative">
                <CardImage
                  card={card}
                  size="normal"
                  onClick={() => onCardZoom(card)}
                />
                {/* Botón de jugar al campo */}
                <button
                  onClick={() => moveCard(playerId, card.instanceId, 'hand', 'battlefield')}
                  className="absolute -bottom-1 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-blue-700 text-white text-[9px] px-2 py-0.5 rounded-full whitespace-nowrap shadow"
                >
                  Jugar
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

// ── Página principal ─────────────────────────────────────────────────────────
export default function GamePage() {
  const { players, myId, tapete, format, roomCode, canUndo, undo, setTapete, drawCard, untapAll } = useGameStore();
  const navigate = useNavigate();

  const [zoomedCard, setZoomedCard] = useState(null);
  const [menuCard, setMenuCard] = useState(null);   // { card, playerId }
  const [menuPos, setMenuPos] = useState({ x: 0, y: 0 });
  const [showLog, setShowLog] = useState(false);
  const [showTapeteMenu, setShowTapeteMenu] = useState(false);
  const menuRef = useRef(null);

  const tapeteConfig = TAPETES.find(t => t.id === tapete) ?? TAPETES[0];
  const me = players.find(p => p.id === myId);
  const opponents = players.filter(p => p.id !== myId);

  const formatLabel = {
    commander: 'Commander', modern: 'Modern', standard: 'Standard', custom: 'Personalizado',
  }[format] ?? 'Commander';

  // Cerrar menú al hacer clic fuera
  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuCard(null);
      }
    };
    if (menuCard) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [menuCard]);

  const handleMyCardClick = (card, e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMenuPos({ x: rect.left, y: rect.bottom + 4 });
    setMenuCard({ card, playerId: myId });
  };

  const handleOpponentCardClick = (card) => {
    setZoomedCard(card);
  };

  const handleZoneCardClick = (card) => {
    setZoomedCard(card);
  };

  return (
    <div className={`min-h-screen flex flex-col ${tapeteConfig.bg} text-white`}>

      {/* ── Barra superior ────────────────────────────────────────────────── */}
      <header className="flex items-center justify-between px-4 py-2 bg-black/50 border-b border-white/10 flex-shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="text-gray-600 hover:text-gray-300 text-xs"
            title="Volver al inicio"
          >
            ←
          </button>
          <span className="font-bold text-sm text-white">Tapete Virtual</span>
          <span className="text-gray-500 text-xs">
            · {formatLabel}{roomCode ? ` · ${roomCode}` : ' · Demo'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Deshacer */}
          {canUndo() && (
            <button
              onClick={undo}
              className="flex items-center gap-1 px-3 py-1 rounded-lg bg-orange-700 hover:bg-orange-600 text-white text-xs font-medium"
            >
              ↩ Deshacer
            </button>
          )}

          {/* Enderezar todo */}
          <button
            onClick={() => untapAll(myId)}
            className="px-3 py-1 rounded-lg bg-blue-800 hover:bg-blue-700 text-white text-xs"
          >
            Enderezar todo
          </button>

          {/* Log de acciones */}
          <button
            onClick={() => setShowLog(o => !o)}
            className={`px-3 py-1 rounded-lg text-xs border ${showLog ? 'bg-gray-700 border-gray-500 text-white' : 'bg-transparent border-white/20 text-gray-400 hover:text-white'}`}
          >
            📋 Log
          </button>

          {/* Selector de tapete */}
          <div className="relative">
            <button
              onClick={() => setShowTapeteMenu(o => !o)}
              className="px-3 py-1 rounded-lg bg-transparent border border-white/20 text-gray-400 hover:text-white text-xs"
            >
              🎨 Tapete
            </button>
            {showTapeteMenu && (
              <div className="absolute right-0 top-full mt-1 bg-gray-900 border border-gray-700 rounded-xl shadow-2xl p-2 z-50 w-40">
                {TAPETES.map(t => (
                  <button
                    key={t.id}
                    onClick={() => { setTapete(t.id); setShowTapeteMenu(false); }}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition-colors ${tapete === t.id ? 'bg-blue-700 text-white' : 'hover:bg-gray-800 text-gray-300'}`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── Cuerpo principal ──────────────────────────────────────────────── */}
      <div className="flex flex-1 min-h-0 overflow-hidden">

        {/* ── Tapete ─────────────────────────────────────────────────────── */}
        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">

          {/* Barra de jugadores */}
          <div className="flex items-center gap-2 px-4 py-2 bg-black/20 flex-shrink-0 flex-wrap">
            {players.map(p => (
              <PlayerStats
                key={p.id}
                player={p}
                isMe={p.id === myId}
                allPlayers={players}
              />
            ))}
          </div>

          {/* Campo oponentes */}
          <div className={`${tapeteConfig.field} mx-2 mt-2 rounded-xl p-2 flex-shrink-0`}>
            <div className="text-xs text-gray-500 mb-2">Oponentes</div>
            <div className="flex gap-2 flex-wrap">
              {opponents.map(op => (
                <OpponentField
                  key={op.id}
                  player={op}
                  onCardClick={handleOpponentCardClick}
                />
              ))}
            </div>
          </div>

          {/* Mi campo */}
          <div className={`${tapeteConfig.field} mx-2 mt-2 rounded-xl p-3 flex-1 min-h-0 overflow-y-auto`}>
            <div className="text-xs text-gray-500 mb-2">Tu campo · {me?.battlefield.length ?? 0} cartas</div>
            <div className="flex flex-wrap gap-3">
              {(me?.battlefield ?? []).length === 0 ? (
                <span className="text-sm text-gray-700 italic">Campo vacío — juega cartas desde tu mano</span>
              ) : (
                (me?.battlefield ?? []).map(card => (
                  <div key={card.instanceId}>
                    <CardImage
                      card={card}
                      size="normal"
                      showMenu={menuCard?.card?.instanceId === card.instanceId}
                      onClick={(e) => handleMyCardClick(card, e)}
                    />
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Zonas inferiores */}
          <div className="flex gap-2 mx-2 mt-2 mb-2 flex-shrink-0 flex-wrap">
            {/* Izquierda: cementerio y exilio propio + de oponentes si tienen */}
            <div className="flex flex-col gap-1 flex-1 min-w-0">
              <ZonePanel label="Cementerio" cards={me?.graveyard ?? []} onCardClick={handleZoneCardClick} />
              <ZonePanel label="Exilio" cards={me?.exile ?? []} onCardClick={handleZoneCardClick} />
              {opponents.filter(op => op.graveyard.length > 0).map(op => (
                <ZonePanel
                  key={`${op.id}-gy`}
                  label={`Cementerio de ${op.name}`}
                  cards={op.graveyard}
                  onCardClick={handleZoneCardClick}
                />
              ))}
              {opponents.filter(op => op.exile.length > 0).map(op => (
                <ZonePanel
                  key={`${op.id}-ex`}
                  label={`Exilio de ${op.name}`}
                  cards={op.exile}
                  onCardClick={handleZoneCardClick}
                />
              ))}
            </div>

            {/* Derecha: comandante + biblioteca */}
            {me && (
              <RightPanel
                player={me}
                onDraw={() => drawCard(myId)}
                onCardZoom={setZoomedCard}
              />
            )}
          </div>

          {/* Mano */}
          {me && (
            <HandPanel
              hand={me.hand}
              playerId={myId}
              onCardZoom={setZoomedCard}
            />
          )}
        </div>

        {/* ── Panel de log lateral ──────────────────────────────────────── */}
        {showLog && (
          <div className="w-72 flex-shrink-0 bg-gray-900/95 border-l border-white/10 p-3 overflow-hidden flex flex-col">
            <ActionLog onClose={() => setShowLog(false)} />
          </div>
        )}
      </div>

      {/* ── Menú de carta (posicionado absolutamente) ─────────────────────── */}
      {menuCard && (
        <div
          ref={menuRef}
          className="fixed z-50"
          style={{
            left: Math.min(menuPos.x, window.innerWidth - 280),
            top: Math.min(menuPos.y, window.innerHeight - 400),
          }}
        >
          <CardMenu
            card={menuCard.card}
            playerId={menuCard.playerId}
            onClose={() => setMenuCard(null)}
          />
        </div>
      )}

      {/* ── Overlay de carta ampliada ─────────────────────────────────────── */}
      <CardOverlay card={zoomedCard} onClose={() => setZoomedCard(null)} />
    </div>
  );
}
