import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStudy } from '../contexts/StudyContext'
import { usePersistedState } from '../hooks/usePersistedState'
import ProgressBar from '../components/ProgressBar'

const initial = {
  age: '',
  gender: '',
  education: '',
  occupation: '',
  maritalStatus: '',
  income: '',
  internetHours: '',
  chronicCondition: '',
  medications: false,
  psychiatricHistory: false,
  healthSearchFrequency: '',
  healthcareAccess: '',
}

export default function Demographics() {
  const navigate = useNavigate()
  const { saveData, loading } = useStudy()
  const [form, setForm] = usePersistedState('demographics_form', initial)
  const [error, setError] = useState(null)

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    const required = ['age', 'gender', 'education', 'maritalStatus', 'internetHours', 'healthSearchFrequency']
    for (const f of required) {
      if (form[f] === '' || form[f] === null) {
        setError('Por favor, preencha todos os campos obrigatórios')
        return
      }
    }

    try {
      await saveData('save-sociodemographic', {
        ...form,
        age: parseInt(form.age, 10),
        internetHours: parseFloat(form.internetHours),
      })
      navigate('/scales')
    } catch (err) {
      setError('Erro ao salvar os dados. Tente novamente.')
    }
  }

  return (
    <div className="container">
      <ProgressBar currentStep={2} />
      <div className="card">
        <h1 className="text-3xl font-bold mb-2">Dados Sociodemográficos</h1>
        <p className="text-gray-600 mb-6">
          As informações abaixo serão usadas apenas para fins estatísticos.
        </p>

        {error && (
          <div className="notification error mb-4">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="age">Idade *</label>
            <input
              id="age"
              name="age"
              type="number"
              min="18"
              max="120"
              className="form-input"
              value={form.age}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="gender">Gênero *</label>
            <select id="gender" name="gender" className="form-select" value={form.gender} onChange={handleChange} required>
              <option value="">Selecione...</option>
              <option value="masculino">Masculino</option>
              <option value="feminino">Feminino</option>
              <option value="outro">Outro</option>
              <option value="prefiro_nao_informar">Prefiro não informar</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="education">Escolaridade *</label>
            <select id="education" name="education" className="form-select" value={form.education} onChange={handleChange} required>
              <option value="">Selecione...</option>
              <option value="fundamental">Ensino Fundamental</option>
              <option value="medio">Ensino Médio</option>
              <option value="superior_incompleto">Superior Incompleto</option>
              <option value="superior_completo">Superior Completo</option>
              <option value="pos_graduacao">Pós-graduação</option>
              <option value="mestrado_doutorado">Mestrado/Doutorado</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="occupation">Ocupação</label>
            <input
              id="occupation"
              name="occupation"
              type="text"
              className="form-input"
              value={form.occupation}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="maritalStatus">Estado Civil *</label>
            <select id="maritalStatus" name="maritalStatus" className="form-select" value={form.maritalStatus} onChange={handleChange} required>
              <option value="">Selecione...</option>
              <option value="solteiro">Solteiro(a)</option>
              <option value="casado">Casado(a) / União Estável</option>
              <option value="divorciado">Divorciado(a)</option>
              <option value="viuvo">Viúvo(a)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="income">Renda Familiar (faixa)</label>
            <select id="income" name="income" className="form-select" value={form.income} onChange={handleChange}>
              <option value="">Selecione...</option>
              <option value="ate_2_sm">Até 2 salários mínimos</option>
              <option value="2_a_5_sm">2 a 5 salários mínimos</option>
              <option value="5_a_10_sm">5 a 10 salários mínimos</option>
              <option value="acima_10_sm">Acima de 10 salários mínimos</option>
              <option value="prefiro_nao_informar">Prefiro não informar</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="internetHours">Horas diárias de uso da internet *</label>
            <input
              id="internetHours"
              name="internetHours"
              type="number"
              step="0.5"
              min="0"
              max="24"
              className="form-input"
              value={form.internetHours}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="chronicCondition">Possui alguma condição crônica de saúde?</label>
            <input
              id="chronicCondition"
              name="chronicCondition"
              type="text"
              placeholder="Ex.: hipertensão, diabetes, nenhuma..."
              className="form-input"
              value={form.chronicCondition}
              onChange={handleChange}
            />
          </div>

          <div className="checkbox-item">
            <input
              id="medications"
              name="medications"
              type="checkbox"
              checked={form.medications}
              onChange={handleChange}
            />
            <label htmlFor="medications">Faço uso contínuo de medicamentos</label>
          </div>

          <div className="checkbox-item">
            <input
              id="psychiatricHistory"
              name="psychiatricHistory"
              type="checkbox"
              checked={form.psychiatricHistory}
              onChange={handleChange}
            />
            <label htmlFor="psychiatricHistory">Possuo histórico de tratamento psiquiátrico</label>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="healthSearchFrequency">Com que frequência você busca informações de saúde na internet? *</label>
            <select id="healthSearchFrequency" name="healthSearchFrequency" className="form-select" value={form.healthSearchFrequency} onChange={handleChange} required>
              <option value="">Selecione...</option>
              <option value="nunca">Nunca</option>
              <option value="raramente">Raramente</option>
              <option value="as_vezes">Às vezes</option>
              <option value="frequentemente">Frequentemente</option>
              <option value="diariamente">Diariamente</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="healthcareAccess">Acesso a serviços de saúde</label>
            <select id="healthcareAccess" name="healthcareAccess" className="form-select" value={form.healthcareAccess} onChange={handleChange}>
              <option value="">Selecione...</option>
              <option value="sus">SUS</option>
              <option value="plano_privado">Plano Privado</option>
              <option value="ambos">Ambos</option>
              <option value="nenhum">Nenhum</option>
            </select>
          </div>

          <div className="flex gap-4 mt-6">
            <button type="button" onClick={() => navigate('/consent')} className="btn btn-secondary btn-lg flex-1">
              Voltar
            </button>
            <button type="submit" disabled={loading} className="btn btn-primary btn-lg flex-1">
              {loading ? 'Salvando...' : 'Continuar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
