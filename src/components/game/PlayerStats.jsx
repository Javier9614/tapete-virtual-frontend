// Píldora de jugador con panel desplegable: vida, veneno, daño de comandante, impuesto
import { useState } from 'react';
import useGameStore from '../../store/useGameStore';

export default function PlayerStats({ player, isMe, allPlayers }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState('life'); // 'life' | 'poison' | 'commander'
  const { changeLife, changePoison, changeCommanderDamage, changeCommanderTax } = useGameStore();

  const lifeColor = player.life <= 10 ? 'text-red-400 font-bold' : 'text-white';

  return (
    <div className="relative">
      {/* Píldora */}
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/40 hover:bg-black/60 border border-white/10 transition-colors select-none"
      >
        <span className="text-xs text-gray-400 max-w-[60px] truncate">{player.name}</span>
        <span className={`text-sm font-bold ${lifeColor}`}>{player.life}</span>
        {player.poison > 0 && (
          <span className="text-xs text-green-400">☠{player.poison}</span>
        )}
      </button>

      {/* Panel desplegable */}
      {open && (
        <div className="absolute top-full left-0 mt-1 z-40 bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-72 p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-white">{player.name}</span>
            {!isMe && <span className="text-xs text-gray-500 italic">Solo lectura</span>}
            <button onClick={() => setOpen(false)} className="text-gray-500 hover:text-white text-xs ml-2">✕</button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-3">
            {['life', 'poison', 'commander'].map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-2 py-1 rounded text-xs transition-colors ${tab === t ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
              >
                {{ life: 'Vida', poison: 'Veneno', commander: 'Comandante' }[t]}
              </button>
            ))}
          </div>

          {/* Tab: Vida */}
          {tab === 'life' && (
            <div className="space-y-3">
              <div className={`text-5xl font-bold text-center py-2 ${player.life <= 10 ? 'text-red-400' : 'text-white'}`}>
                {player.life}
              </div>
              {(isMe) && (
                <div className="grid grid-cols-3 gap-1">
                  {[-10, -5, -1, +1, +5, +10].map(delta => (
                    <button
                      key={delta}
                      onClick={() => changeLife(player.id, delta)}
                      className={`py-1.5 rounded-lg text-sm font-medium transition-colors ${
                        delta < 0
                          ? 'bg-red-900/60 hover:bg-red-800 text-red-300'
                          : 'bg-green-900/60 hover:bg-green-800 text-green-300'
                      }`}
                    >
                      {delta > 0 ? `+${delta}` : delta}
                    </button>
                  ))}
                </div>
              )}
              {player.life <= 10 && (
                <p className="text-xs text-red-400 text-center">⚠ Vida crítica</p>
              )}
            </div>
          )}

          {/* Tab: Veneno */}
          {tab === 'poison' && (
            <div className="space-y-3">
              <div className={`text-5xl font-bold text-center py-2 ${player.poison >= 10 ? 'text-red-400' : 'text-green-400'}`}>
                {player.poison}
              </div>
              {player.poison >= 10 && (
                <p className="text-xs text-red-400 text-center font-bold">¡ELIMINADO POR VENENO!</p>
              )}
              {isMe && (
                <div className="flex gap-2 justify-center">
                  <button
                    onClick={() => changePoison(player.id, -1)}
                    className="px-4 py-1.5 rounded-lg bg-gray-700 hover:bg-gray-600 text-white"
                  >
                    −1
                  </button>
                  <button
                    onClick={() => changePoison(player.id, 1)}
                    className="px-4 py-1.5 rounded-lg bg-green-900/60 hover:bg-green-800 text-green-300"
                  >
                    +1
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Tab: Comandante */}
          {tab === 'commander' && (
            <div className="space-y-2">
              <div className="text-xs text-gray-500 mb-1">Daño recibido de comandantes</div>
              {Object.entries(player.commanderDamage).map(([cmdId, dmg]) => {
                const cmdOwner = allPlayers.find(p => p.commander?.id === cmdId || p.id === cmdId);
                const label = cmdOwner ? `${cmdOwner.name} (${cmdOwner.commander?.name ?? cmdId})` : cmdId;
                const isElim = dmg >= 21;
                return (
                  <div key={cmdId} className="flex items-center justify-between gap-2">
                    <span className={`text-xs truncate flex-1 ${isElim ? 'text-red-400' : 'text-gray-300'}`}>
                      {label}
                      {isElim && ' ☠'}
                    </span>
                    <div className="flex items-center gap-1">
                      {isMe && (
                        <button
                          onClick={() => changeCommanderDamage(player.id, cmdId, -1)}
                          className="w-5 h-5 rounded bg-gray-700 hover:bg-gray-600 text-xs text-white"
                        >
                          −
                        </button>
                      )}
                      <span className={`text-sm font-bold w-6 text-center ${isElim ? 'text-red-400' : 'text-white'}`}>{dmg}</span>
                      {isMe && (
                        <button
                          onClick={() => changeCommanderDamage(player.id, cmdId, 1)}
                          className="w-5 h-5 rounded bg-gray-700 hover:bg-gray-600 text-xs text-white"
                        >
                          +
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Impuesto de comandante */}
              <div className="border-t border-gray-700 pt-2 mt-2">
                <div className="text-xs text-gray-500 mb-1">Impuesto de comandante</div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-300 flex-1">
                    Maná extra: <strong className="text-amber-400">+{player.commanderTax}</strong>
                  </span>
                  {isMe && (
                    <div className="flex gap-1">
                      <button
                        onClick={() => changeCommanderTax(player.id, -2)}
                        className="px-2 py-0.5 rounded bg-gray-700 hover:bg-gray-600 text-xs text-white"
                      >
                        −2
                      </button>
                      <button
                        onClick={() => changeCommanderTax(player.id, 2)}
                        className="px-2 py-0.5 rounded bg-amber-900/60 hover:bg-amber-800 text-xs text-amber-300"
                      >
                        +2
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
