import React, { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

const StudyContext = createContext()

export function StudyProvider({ children }) {
  const [participantId, setParticipantId] = useState(null)
  const [sessionData, setSessionData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Inicializar sessão
  const initializeSession = async () => {
    try {
      setLoading(true)
      const response = await axios.post('/api/study/initialize-session')
      setParticipantId(response.data.participant_id)
      setSessionData(response.data)
      localStorage.setItem('participantId', response.data.participant_id)
      return response.data
    } catch (err) {
      setError(err.message)
      console.error('Erro ao inicializar sessão:', err)
    } finally {
      setLoading(false)
    }
  }

  // Recuperar ID do participante do localStorage
  useEffect(() => {
    const savedId = localStorage.getItem('participantId')
    if (savedId) {
      setParticipantId(savedId)
    }
  }, [])

  // Salvar dados
  const saveData = async (endpoint, data) => {
    try {
      setLoading(true)
      const response = await axios.post(
        `/api/study/${endpoint}/${participantId}`,
        data
      )
      return response.data
    } catch (err) {
      setError(err.message)
      console.error('Erro ao salvar dados:', err)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return (
    <StudyContext.Provider
      value={{
        participantId,
        sessionData,
        loading,
        error,
        initializeSession,
        saveData,
      }}
    >
      {children}
    </StudyContext.Provider>
  )
}

export function useStudy() {
  const context = useContext(StudyContext)
  if (!context) {
    throw new Error('useStudy deve ser usado dentro de StudyProvider')
  }
  return context
}
