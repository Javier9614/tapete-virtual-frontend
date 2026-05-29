// Gestor de mazos guardados — solo para usuarios registrados
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useAuthStore from '../store/useAuthStore'
import * as deckService from '../services/deck.service'

const FORMATS = ['commander', 'modern', 'standard', 'custom']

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

// ── Formulario de mazo ─────────────────────────────────────────────────────────
function DeckForm({ initial, onSave, onCancel }) {
  const [name, setName]         = useState(initial?.name     || '')
  const [format, setFormat]     = useState(initial?.format   || 'commander')
  const [commander, setCommander] = useState(initial?.commander || '')
  const [rawList, setRawList]   = useState(initial?.rawList  || '')
  const [saving, setSaving]     = useState(false)
  const [error, setError]       = useState('')

  const parsedCards = parseDeck(rawList)
  const uniqueNames = [...new Set(parsedCards.map(c => c.name))].sort()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!name.trim() || !rawList.trim()) return setError('Nombre y lista son obligatorios')
    setSaving(true)
    try {
      await onSave({ name, format, commander: format === 'commander' ? commander : null, rawList })
    } catch (err) {
      setError(err.response?.data?.error || 'Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs text-gray-400 mb-1">Nombre del mazo</label>
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          required
          className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm focus:outline-none focus:border-blue-500"
          placeholder="Mi mazo Commander"
        />
      </div>

      <div>
        <label className="block text-xs text-gray-400 mb-1">Formato</label>
        <div className="flex gap-1 flex-wrap">
          {FORMATS.map(f => (
            <button key={f} type="button" onClick={() => setFormat(f)}
              className={`px-3 py-1 rounded-full text-xs border transition-colors ${
                format === f ? 'bg-blue-700 border-blue-600 text-white' : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-white'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs text-gray-400 mb-1">Lista de cartas</label>
        <textarea
          value={rawList}
          onChange={e => setRawList(e.target.value)}
          rows={10}
          placeholder={'4 Lightning Bolt\n1x Sol Ring\n...'}
          className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm font-mono resize-none focus:outline-none focus:border-blue-500"
        />
        {parsedCards.length > 0 && (
          <p className="text-xs text-green-400 mt-1">✓ {parsedCards.reduce((s, c) => s + c.qty, 0)} cartas</p>
        )}
      </div>

      {format === 'commander' && uniqueNames.length > 0 && (
        <div>
          <label className="block text-xs text-gray-400 mb-1">Comandante</label>
          <select
            value={commander}
            onChange={e => setCommander(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm focus:outline-none"
          >
            <option value="">-- Seleccionar --</option>
            {uniqueNames.map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
      )}

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <div className="flex gap-2 pt-1">
        <button type="submit" disabled={saving}
          className="flex-1 py-2 rounded-lg bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white text-sm font-medium"
        >
          {saving ? 'Guardando...' : 'Guardar mazo'}
        </button>
        <button type="button" onClick={onCancel}
          className="px-4 py-2 rounded-lg bg-gray-700 hover:bg-gray-600 text-white text-sm"
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}

// ── Página principal ───────────────────────────────────────────────────────────
export default function DeckManagerPage() {
  const { user } = useAuthStore()
  const navigate = useNavigate()

  const [decks, setDecks]       = useState([])
  const [loading, setLoading]   = useState(true)
  const [mode, setMode]         = useState('list')    // 'list' | 'new' | 'edit'
  const [editing, setEditing]   = useState(null)
  const [expanded, setExpanded] = useState(null)

  useEffect(() => {
    if (!user) { navigate('/login'); return }
    loadDecks()
  }, [user])

  const loadDecks = async () => {
    setLoading(true)
    try {
      const { data } = await deckService.getDecks()
      setDecks(data)
    } catch { /* ignore */ }
    finally { setLoading(false) }
  }

  const handleCreate = async (data) => {
    await deckService.createDeck(data)
    setMode('list')
    loadDecks()
  }

  const handleUpdate = async (data) => {
    await deckService.updateDeck(editing._id, data)
    setMode('list')
    setEditing(null)
    loadDecks()
  }

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar este mazo?')) return
    await deckService.deleteDeck(id)
    loadDecks()
  }

  return (
    <div className="min-h-screen bg-green-950 px-4 py-8">
      <div className="max-w-2xl mx-auto">

        {/* Cabecera */}
        <div className="flex items-center justify-between mb-6">
          <Link to="/" className="text-gray-500 hover:text-gray-300 text-sm">← Inicio</Link>
          <h1 className="text-xl font-bold text-white">Mis mazos</h1>
          {mode === 'list' && (
            <button
              onClick={() => setMode('new')}
              className="text-xs bg-green-700 hover:bg-green-600 text-white px-3 py-1.5 rounded-lg"
            >
              + Nuevo mazo
            </button>
          )}
          {mode !== 'list' && (
            <div className="w-20" />
          )}
        </div>

        {/* Formulario nuevo mazo */}
        {mode === 'new' && (
          <div className="bg-black/40 rounded-2xl border border-white/10 p-6 mb-4">
            <h2 className="text-sm font-semibold text-white mb-4">Nuevo mazo</h2>
            <DeckForm
              onSave={handleCreate}
              onCancel={() => setMode('list')}
            />
          </div>
        )}

        {/* Formulario editar mazo */}
        {mode === 'edit' && editing && (
          <div className="bg-black/40 rounded-2xl border border-white/10 p-6 mb-4">
            <h2 className="text-sm font-semibold text-white mb-4">Editar mazo</h2>
            <DeckForm
              initial={editing}
              onSave={handleUpdate}
              onCancel={() => { setMode('list'); setEditing(null) }}
            />
          </div>
        )}

        {/* Lista de mazos */}
        {mode === 'list' && (
          <div className="space-y-2">
            {loading ? (
              <p className="text-gray-500 text-center py-8">Cargando mazos...</p>
            ) : decks.length === 0 ? (
              <div className="text-center py-12 bg-black/30 rounded-2xl border border-white/10">
                <p className="text-gray-500 mb-3">No tienes mazos guardados</p>
                <button
                  onClick={() => setMode('new')}
                  className="text-sm bg-green-700 hover:bg-green-600 text-white px-4 py-2 rounded-lg"
                >
                  Crear mi primer mazo
                </button>
              </div>
            ) : (
              decks.map(deck => (
                <div key={deck._id} className="bg-black/40 rounded-xl border border-white/10 overflow-hidden">
                  <div
                    className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-white/5"
                    onClick={() => setExpanded(expanded === deck._id ? null : deck._id)}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-white truncate">{deck.name}</div>
                      <div className="flex gap-2 mt-0.5">
                        <span className="text-[10px] text-gray-500 uppercase">{deck.format}</span>
                        {deck.commander && (
                          <span className="text-[10px] text-yellow-600 truncate">★ {deck.commander}</span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-2 flex-shrink-0">
                      <button
                        onClick={e => { e.stopPropagation(); setEditing(deck); setMode('edit') }}
                        className="text-xs text-gray-500 hover:text-white px-2 py-1 rounded bg-gray-800"
                      >
                        Editar
                      </button>
                      <button
                        onClick={e => { e.stopPropagation(); handleDelete(deck._id) }}
                        className="text-xs text-red-700 hover:text-red-400 px-2 py-1 rounded bg-gray-800"
                      >
                        Borrar
                      </button>
                      <span className="text-gray-600 text-xs">{expanded === deck._id ? '▲' : '▼'}</span>
                    </div>
                  </div>

                  {expanded === deck._id && (
                    <div className="border-t border-white/5 px-4 py-3">
                      <p className="text-[10px] text-gray-500 mb-2 uppercase tracking-wider">Lista completa</p>
                      <pre className="text-xs text-gray-400 whitespace-pre-wrap font-mono leading-relaxed max-h-48 overflow-y-auto">
                        {deck.rawList || '—'}
                      </pre>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}
