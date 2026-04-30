import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStudy } from '../contexts/StudyContext'
import { usePersistedState } from '../hooks/usePersistedState'
import ProgressBar from '../components/ProgressBar'

export default function Consent() {
  const navigate = useNavigate()
  const { participantId, saveData, loading } = useStudy()
  const [responses, setResponses] = usePersistedState('consent_responses', {
    consent1: false,
    consent2: false,
    consent3: false,
  })
  const [error, setError] = useState(null)
  const [saved, setSaved] = useState(false)

  const handleChange = (e) => {
    const { name, checked } = e.target
    setResponses((prev) => ({
      ...prev,
      [name]: checked,
    }))
    setSaved(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!responses.consent1 || !responses.consent2 || !responses.consent3) {
      setError('Por favor, aceite todos os termos para continuar')
      return
    }

    try {
      await saveData('save-consent', { consent: true })
      setSaved(true)
      setTimeout(() => navigate('/demographics'), 1000)
    } catch (err) {
      setError('Erro ao salvar consentimento')
    }
  }

  return (
    <div className="container">
      <ProgressBar currentStep={1} />

      <div className="card">
        <h1 className="text-3xl font-bold mb-6">
          Termo de Consentimento Livre e Esclarecido
        </h1>

        <div className="mb-8 space-y-6 text-gray-700">
          <div>
            <h2 className="text-xl font-semibold mb-2">Objetivo da Pesquisa</h2>
            <p>
              Este estudo investiga a relação entre cybercondria (preocupação
              excessiva com saúde baseada em buscas online) e a tomada de
              decisão. Você será convidado a responder questionários sobre
              ansiedade, autoeficácia e cybercondria, além de participar de um
              teste de tomada de decisão.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-2">Procedimentos</h2>
            <p>Sua participação envolve:</p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>Responder a um questionário sociodemográfico</li>
              <li>Completar três escalas psicológicas validadas</li>
              <li>Participar do Iowa Gambling Task</li>
            </ul>
            <p className="mt-2">
              <strong>Tempo estimado:</strong> 20-30 minutos
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-2">Riscos e Benefícios</h2>
            <p>
              <strong>Riscos:</strong> Risco mínimo. Você pode sentir algum
              desconforto ao responder perguntas sobre ansiedade ou saúde
              mental, mas pode interromper a pesquisa a qualquer momento.
            </p>
            <p className="mt-2">
              <strong>Benefícios:</strong> Você contribuirá para o avanço do
              conhecimento científico sobre cybercondria e tomada de decisão.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-2">Confidencialidade</h2>
            <p>
              Seus dados serão mantidos confidenciais e identificados apenas por
              um código de participante. Nenhuma informação pessoal será
              coletada ou armazenada.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-2">Voluntariedade</h2>
            <p>
              Sua participação é completamente voluntária. Você pode desistir a
              qualquer momento, sem qualquer penalidade.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {error && (
            <div className="notification error mb-4">
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {saved && (
            <div className="notification success mb-4">
              <span>✓</span>
              <span>Consentimento salvo com sucesso</span>
            </div>
          )}

          <div className="space-y-4 mb-6">
            <div className="checkbox-item">
              <input
                type="checkbox"
                id="consent1"
                name="consent1"
                checked={responses.consent1}
                onChange={handleChange}
              />
              <label htmlFor="consent1">
                Li e compreendi o termo de consentimento
              </label>
            </div>

            <div className="checkbox-item">
              <input
                type="checkbox"
                id="consent2"
                name="consent2"
                checked={responses.consent2}
                onChange={handleChange}
              />
              <label htmlFor="consent2">
                Autorizo a coleta e armazenamento dos meus dados de forma
                anônima
              </label>
            </div>

            <div className="checkbox-item">
              <input
                type="checkbox"
                id="consent3"
                name="consent3"
                checked={responses.consent3}
                onChange={handleChange}
              />
              <label htmlFor="consent3">
                Concordo em participar desta pesquisa voluntariamente
              </label>
            </div>
          </div>

          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="btn btn-secondary btn-lg flex-1"
            >
              Voltar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg flex-1"
            >
              {loading ? 'Salvando...' : 'Concordo e Continuar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
