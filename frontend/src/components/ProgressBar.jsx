import React from 'react'

const steps = [
  { id: 1, label: 'Consentimento', path: '/consent' },
  { id: 2, label: 'Dados Demográficos', path: '/demographics' },
  { id: 3, label: 'Escalas Psicológicas', path: '/scales' },
  { id: 4, label: 'Teste de Decisão', path: '/igt' },
]

export default function ProgressBar({ currentStep }) {
  const progress = (currentStep / steps.length) * 100

  return (
    <div className="mb-8">
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${progress}%` }}></div>
      </div>

      <div className="progress-steps">
        {steps.map((step) => (
          <div key={step.id} className="progress-step">
            <div
              className={`progress-circle ${
                currentStep > step.id
                  ? 'completed'
                  : currentStep === step.id
                  ? 'active'
                  : ''
              }`}
            >
              {currentStep > step.id ? '✓' : step.id}
            </div>
            <div className="progress-label">{step.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
