import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStudy } from '../contexts/StudyContext'
import { usePersistedState } from '../hooks/usePersistedState'
import ProgressBar from '../components/ProgressBar'

const BAI_ITEMS = [
  'Dormência ou formigamento',
  'Sensação de calor',
  'Tremores nas pernas',
  'Incapaz de relaxar',
  'Medo de que aconteça o pior',
  'Atordoado ou tonto',
  'Palpitação ou aceleração do coração',
  'Sem equilíbrio',
  'Aterrorizado',
  'Nervoso',
  'Sensação de sufocação',
  'Tremores nas mãos',
  'Trêmulo',
  'Medo de perder o controle',
  'Dificuldade de respirar',
  'Medo de morrer',
  'Assustado',
  'Indigestão ou desconforto no abdômen',
  'Sensação de desmaio',
  'Rosto afogueado',
  'Suor (não devido ao calor)',
]

const BAI_OPTIONS = [
  { value: 0, label: 'Absolutamente não' },
  { value: 1, label: 'Levemente' },
  { value: 2, label: 'Moderadamente' },
  { value: 3, label: 'Gravemente' },
]

const CSS12_ITEMS = [
  'Procuro informações sobre saúde online com muita frequência',
  'Sinto-me ansioso(a) quando leio sobre sintomas online',
  'Pesquisar sintomas online aumenta minha preocupação',
  'Tenho dificuldade em parar de pesquisar sintomas online',
  'Pesquiso o mesmo sintoma em vários sites diferentes',
  'Sinto necessidade de pesquisar sintomas mesmo quando me sinto bem',
  'Minhas pesquisas online interferem nas minhas atividades diárias',
  'Marco consultas médicas após pesquisar meus sintomas online',
  'Sinto que pesquisar online piora minha ansiedade sobre saúde',
  'Procuro confirmação dos meus sintomas em fóruns ou grupos online',
  'Já discordei de profissionais de saúde com base em pesquisas online',
  'Continuo pesquisando mesmo após orientação médica tranquilizadora',
]

const CSS12_OPTIONS = [
  { value: 0, label: 'Nunca' },
  { value: 1, label: 'Raramente' },
  { value: 2, label: 'Às vezes' },
  { value: 3, label: 'Frequentemente' },
  { value: 4, label: 'Sempre' },
]

const GSE_ITEMS = [
  'Consigo resolver problemas difíceis se me esforçar o suficiente',
  'Se alguém se opuser, posso encontrar meios e formas para conseguir o que quero',
  'É fácil para mim manter-me firme nos meus objetivos e atingi-los',
  'Tenho confiança de que poderia lidar eficientemente com eventos inesperados',
  'Graças aos meus recursos, sei como lidar com situações imprevistas',
  'Posso resolver a maioria dos problemas se investir o esforço necessário',
  'Posso permanecer calmo(a) ao enfrentar dificuldades porque confio na minha capacidade',
  'Quando sou confrontado(a) com um problema, geralmente encontro várias soluções',
  'Se estiver com problemas, geralmente posso pensar em uma solução',
  'Eu costumo ser capaz de lidar com qualquer coisa que apareça no meu caminho',
]

const GSE_OPTIONS = [
  { value: 1, label: 'Não é verdade a meu respeito' },
  { value: 2, label: 'Dificilmente é verdade' },
  { value: 3, label: 'Moderadamente verdadeiro' },
  { value: 4, label: 'Totalmente verdadeiro' },
]

function ScaleSection({ title, description, items, options, responses, onChange }) {
  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold mb-2">{title}</h2>
      <p className="text-gray-600 mb-4">{description}</p>

      <div className="space-y-4">
        {items.map((item, idx) => (
          <div key={idx} className="border rounded-md p-4 bg-gray-50">
            <p className="font-medium mb-3">
              {idx + 1}. {item}
            </p>
            <div className="flex flex-wrap gap-3">
              {options.map((opt) => (
                <label key={opt.value} className="radio-item" style={{ marginBottom: 0 }}>
                  <input
                    type="radio"
                    name={`item_${idx}`}
                    value={opt.value}
                    checked={responses[idx] === opt.value}
                    onChange={() => onChange(idx, opt.value)}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Scales() {
  const navigate = useNavigate()
  const { saveData, loading } = useStudy()
  const [step, setStep] = usePersistedState('scales_step', 0)
  const [bai, setBai] = usePersistedState('bai_responses', Array(BAI_ITEMS.length).fill(null))
  const [css12, setCss12] = usePersistedState('css12_responses', Array(CSS12_ITEMS.length).fill(null))
  const [gse, setGse] = usePersistedState('gse_responses', Array(GSE_ITEMS.length).fill(null))
  const [error, setError] = useState(null)

  const setAt = (setter) => (idx, value) => {
    setter((prev) => {
      const next = [...prev]
      next[idx] = value
      return next
    })
    setError(null)
  }

  const handleSubmit = async () => {
    setError(null)
    let current, items, label, endpoint
    if (step === 0) { current = bai; items = BAI_ITEMS; label = 'BAI'; endpoint = 'save-bai' }
    if (step === 1) { current = css12; items = CSS12_ITEMS; label = 'CSS-12'; endpoint = 'save-css12' }
    if (step === 2) { current = gse; items = GSE_ITEMS; label = 'GSE'; endpoint = 'save-gse' }

    if (current.some((v) => v === null || v === undefined)) {
      setError(`Por favor, responda todos os itens da escala ${label}`)
      return
    }

    try {
      await saveData(endpoint, { responses: current })
      if (step < 2) {
        setStep(step + 1)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } else {
        navigate('/igt')
      }
    } catch (err) {
      setError('Erro ao salvar respostas. Tente novamente.')
    }
  }

  return (
    <div className="container">
      <ProgressBar currentStep={3} />
      <div className="card">
        <div className="mb-6">
          <p className="text-sm text-gray-500">Escala {step + 1} de 3</p>
        </div>

        {error && (
          <div className="notification error mb-4">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {step === 0 && (
          <ScaleSection
            title="BAI – Inventário de Ansiedade de Beck"
            description="Indique o quanto cada sintoma o(a) tem incomodado durante a última semana, incluindo hoje."
            items={BAI_ITEMS}
            options={BAI_OPTIONS}
            responses={bai}
            onChange={setAt(setBai)}
          />
        )}
        {step === 1 && (
          <ScaleSection
            title="CSS-12 – Escala de Severidade da Cybercondria"
            description="Pense em como você se comporta ao buscar informações de saúde online e responda com que frequência cada item se aplica a você."
            items={CSS12_ITEMS}
            options={CSS12_OPTIONS}
            responses={css12}
            onChange={setAt(setCss12)}
          />
        )}
        {step === 2 && (
          <ScaleSection
            title="GSE – Escala de Autoeficácia Geral"
            description="Indique o quanto cada afirmação descreve você."
            items={GSE_ITEMS}
            options={GSE_OPTIONS}
            responses={gse}
            onChange={setAt(setGse)}
          />
        )}

        <div className="flex gap-4 mt-6">
          {step > 0 ? (
            <button onClick={() => setStep(step - 1)} className="btn btn-secondary btn-lg flex-1">
              Voltar
            </button>
          ) : (
            <button onClick={() => navigate('/demographics')} className="btn btn-secondary btn-lg flex-1">
              Voltar
            </button>
          )}
          <button onClick={handleSubmit} disabled={loading} className="btn btn-primary btn-lg flex-1">
            {loading ? 'Salvando...' : step < 2 ? 'Próxima Escala' : 'Continuar para o IGT'}
          </button>
        </div>
      </div>
    </div>
  )
}
