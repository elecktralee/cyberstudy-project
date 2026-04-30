import React, { useEffect, useState } from 'react'
import axios from 'axios'

const TABLES = [
  { key: 'participants', label: 'Participantes' },
  { key: 'sociodemographic_data', label: 'Sociodemográfico' },
  { key: 'bai_responses', label: 'BAI' },
  { key: 'css12_responses', label: 'CSS-12' },
  { key: 'gse_responses', label: 'GSE' },
  { key: 'igt_summary', label: 'IGT (Resumo)' },
  { key: 'igt_trials', label: 'IGT (Tentativas)' },
]

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState(null)
  const [participants, setParticipants] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const [m, p] = await Promise.all([
        axios.get('/api/admin/metrics'),
        axios.get('/api/admin/participants'),
      ])
      setMetrics(m.data)
      setParticipants(p.data)
    } catch (err) {
      setError('Não foi possível carregar os dados administrativos.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const downloadExport = async (table, format) => {
    try {
      const res = await axios.get(`/api/admin/export/${table}`, {
        params: { format },
        responseType: format === 'csv' ? 'blob' : 'json',
      })
      const blob = format === 'csv'
        ? res.data
        : new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${table}.${format}`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch (err) {
      alert('Erro ao exportar dados.')
    }
  }

  return (
    <div className="container">
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">Painel Administrativo</h1>
            <p className="text-gray-600">CyberStudy — visão geral dos dados coletados</p>
          </div>
          <button onClick={load} className="btn btn-secondary">Atualizar</button>
        </div>

        {error && (
          <div className="notification error mb-4">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="spinner" />
            <p className="mt-2 text-gray-600">Carregando...</p>
          </div>
        ) : (
          <>
            {metrics && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-blue-50 border border-blue-200 rounded p-4">
                  <div className="text-sm text-blue-700">Total</div>
                  <div className="text-3xl font-bold text-blue-900">{metrics.total_participants}</div>
                </div>
                <div className="bg-green-50 border border-green-200 rounded p-4">
                  <div className="text-sm text-green-700">Concluídos</div>
                  <div className="text-3xl font-bold text-green-900">{metrics.completed_participants}</div>
                </div>
                <div className="bg-purple-50 border border-purple-200 rounded p-4">
                  <div className="text-sm text-purple-700">Taxa de conclusão</div>
                  <div className="text-3xl font-bold text-purple-900">{metrics.completion_rate}%</div>
                </div>
                <div className="bg-yellow-50 border border-yellow-200 rounded p-4">
                  <div className="text-sm text-yellow-700">Duração média (min)</div>
                  <div className="text-3xl font-bold text-yellow-900">{metrics.average_duration_minutes}</div>
                </div>
              </div>
            )}

            <h2 className="text-2xl font-semibold mb-3">Exportar dados</h2>
            <div className="overflow-x-auto mb-8">
              <table className="w-full text-left border">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-2 border">Tabela</th>
                    <th className="p-2 border">JSON</th>
                    <th className="p-2 border">CSV</th>
                  </tr>
                </thead>
                <tbody>
                  {TABLES.map((t) => (
                    <tr key={t.key} className="hover:bg-gray-50">
                      <td className="p-2 border font-medium">{t.label}</td>
                      <td className="p-2 border">
                        <button onClick={() => downloadExport(t.key, 'json')} className="btn btn-secondary">
                          Baixar JSON
                        </button>
                      </td>
                      <td className="p-2 border">
                        <button onClick={() => downloadExport(t.key, 'csv')} className="btn btn-secondary">
                          Baixar CSV
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2 className="text-2xl font-semibold mb-3">Participantes</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-2 border">ID</th>
                    <th className="p-2 border">Dispositivo</th>
                    <th className="p-2 border">Navegador</th>
                    <th className="p-2 border">Estado</th>
                    <th className="p-2 border">Concluído</th>
                    <th className="p-2 border">Duração (min)</th>
                    <th className="p-2 border">Início</th>
                  </tr>
                </thead>
                <tbody>
                  {participants.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="p-4 text-center text-gray-500">
                        Nenhum participante registrado ainda.
                      </td>
                    </tr>
                  ) : (
                    participants.map((p) => (
                      <tr key={p.participant_id} className="hover:bg-gray-50">
                        <td className="p-2 border font-mono text-xs">{p.participant_id.slice(0, 8)}…</td>
                        <td className="p-2 border">{p.device_type || '-'}</td>
                        <td className="p-2 border">{p.browser || '-'}</td>
                        <td className="p-2 border">{p.state || '-'}</td>
                        <td className="p-2 border">{p.completed ? '✓' : '—'}</td>
                        <td className="p-2 border">{p.duration_minutes ? p.duration_minutes.toFixed(1) : '-'}</td>
                        <td className="p-2 border">{new Date(p.session_start).toLocaleString('pt-BR')}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
