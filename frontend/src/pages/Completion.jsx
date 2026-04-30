import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useStudy } from '../contexts/StudyContext'

export default function Completion() {
  const navigate = useNavigate()
  const { participantId } = useStudy()
  const [done, setDone] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const finalize = async () => {
      if (!participantId) return
      try {
        await axios.post(`/api/study/complete/${participantId}`)
        setDone(true)
        const keysToClear = [
          'consent_responses',
          'demographics_form',
          'scales_step',
          'bai_responses',
          'css12_responses',
          'gse_responses',
          'igt_trials',
          'igt_balance',
        ]
        keysToClear.forEach((k) => localStorage.removeItem(k))
      } catch (err) {
        setError('Não foi possível finalizar o registro do estudo.')
      }
    }
    finalize()
  }, [participantId])

  const handleRestart = () => {
    localStorage.removeItem('participantId')
    navigate('/')
  }

  return (
    <div className="container">
      <div className="card text-center">
        <div className="text-6xl mb-4">🎉</div>
        <h1 className="text-4xl font-bold mb-4">Obrigado!</h1>
        <h2 className="text-xl text-gray-600 mb-6">
          Sua participação no CyberStudy foi concluída com sucesso.
        </h2>

        {error && (
          <div className="notification error mb-4">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {done && !error && (
          <div className="notification success mb-6">
            <span>✓</span>
            <span>Seus dados foram registrados com segurança.</span>
          </div>
        )}

        <div className="text-left bg-gray-50 rounded p-6 mb-6">
          <h3 className="text-lg font-semibold mb-3">Sobre seus dados</h3>
          <p className="text-gray-700 mb-2">
            Suas respostas foram armazenadas de forma anônima e serão usadas
            exclusivamente para fins de pesquisa científica sobre cybercondria
            e tomada de decisão.
          </p>
          <p className="text-gray-700">
            Caso tenha dúvidas, entre em contato com a equipe responsável pela
            pesquisa por meio do canal indicado no termo de consentimento.
          </p>
        </div>

        <button onClick={handleRestart} className="btn btn-primary btn-lg">
          Voltar ao Início
        </button>
      </div>
    </div>
  )
}
