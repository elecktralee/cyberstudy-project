import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useStudy } from '../contexts/StudyContext'

export default function Home() {
  const navigate = useNavigate()
  const { initializeSession, loading } = useStudy()

  const handleStartStudy = async () => {
    try {
      await initializeSession()
      navigate('/consent')
    } catch (error) {
      console.error('Erro ao iniciar estudo:', error)
    }
  }

  return (
    <div className="container">
      <div className="card">
        <h1 className="text-4xl font-bold mb-4 text-center">CyberStudy</h1>
        <h2 className="text-2xl font-semibold mb-6 text-center text-gray-600">
          Cybercondria e Tomada de Decisão
        </h2>

        <div className="mb-8">
          <h3 className="text-xl font-semibold mb-4">Sobre o Estudo</h3>
          <p className="mb-4 text-gray-700">
            Bem-vindo ao CyberStudy! Esta pesquisa investiga a relação entre
            cybercondria (preocupação excessiva com saúde baseada em buscas
            online) e a tomada de decisão.
          </p>
          <p className="mb-4 text-gray-700">
            Sua participação é voluntária e confidencial. Você contribuirá para
            o avanço do conhecimento científico nesta área importante.
          </p>
        </div>

        <div className="mb-8">
          <h3 className="text-xl font-semibold mb-4">O que você fará</h3>
          <ol className="list-decimal list-inside space-y-2 text-gray-700">
            <li>Responder um questionário sociodemográfico (dados básicos)</li>
            <li>
              Completar três escalas psicológicas validadas (BAI, CSS-12, GSE)
            </li>
            <li>Participar do Iowa Gambling Task (teste de tomada de decisão)</li>
          </ol>
          <p className="mt-4 text-gray-600">
            <strong>Tempo estimado:</strong> 20-30 minutos
          </p>
        </div>

        <div className="mb-8">
          <h3 className="text-xl font-semibold mb-4">Informações Importantes</h3>
          <ul className="space-y-2 text-gray-700">
            <li>✓ Risco mínimo - você pode interromper a qualquer momento</li>
            <li>✓ Dados completamente anônimos e confidenciais</li>
            <li>✓ Nenhuma informação pessoal será armazenada</li>
            <li>✓ Participação voluntária - sem obrigação</li>
          </ul>
        </div>

        <button
          onClick={handleStartStudy}
          disabled={loading}
          className="btn btn-primary btn-lg btn-block"
        >
          {loading ? 'Iniciando...' : 'Iniciar o Estudo'}
        </button>
      </div>
    </div>
  )
}
