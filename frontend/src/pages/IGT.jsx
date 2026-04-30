import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useStudy } from "../contexts/StudyContext";
import { usePersistedState } from "../hooks/usePersistedState";
import ProgressBar from "../components/ProgressBar";

const TOTAL_TRIALS = 100;
const STARTING_BALANCE = 2000;

// Ganhos fixos
const DECK_GAINS = {
  A: 100,
  B: 100,
  C: 50,
  D: 50,
};

// Padrões determinísticos (ciclo de 10)
const DECK_PATTERNS = {
  A: [0, 0, -150, 0, -300, 0, -200, 0, -250, -350],
  B: [0, 0, 0, 0, 0, 0, 0, 0, -1250, 0],
  C: [0, 0, -50, 0, -50, 0, -50, 0, -50, -50],
  D: [0, 0, 0, 0, 0, 0, 0, 0, 0, -250],
};

// Função determinística (SEM random)
function generateOutcome(deck, deckCounts) {
  const count = deckCounts[deck];
  const gain = DECK_GAINS[deck];

  const index = count % 10;
  const loss = DECK_PATTERNS[deck][index]; // negativo ou 0

  return {
    gain,
    loss,
    net: gain + loss,
  };
}

const DECK_COLORS = {
  A: "bg-red-500 hover:bg-red-600",
  B: "bg-blue-500 hover:bg-blue-600",
  C: "bg-green-500 hover:bg-green-600",
  D: "bg-yellow-500 hover:bg-yellow-600",
};

export default function IGT() {
  const navigate = useNavigate();
  const { saveData, loading } = useStudy();

  const [trials, setTrials] = usePersistedState("igt_trials", []);
  const [balance, setBalance] = usePersistedState(
    "igt_balance",
    STARTING_BALANCE,
  );

  const [deckCounts, setDeckCounts] = usePersistedState("deck_counts", {
    A: 0,
    B: 0,
    C: 0,
    D: 0,
  });

  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const trialStartRef = useRef(Date.now());

  useEffect(() => {
    trialStartRef.current = Date.now();
  }, [trials.length]);

  const trialNumber = trials.length;

  const handleChoice = (deck) => {
    if (trialNumber >= TOTAL_TRIALS || feedback) return;

    const outcome = generateOutcome(deck, deckCounts);
    const reactionTime = Date.now() - trialStartRef.current;
    const newBalance = balance + outcome.net;

    // Atualiza contagem do baralho
    setDeckCounts({
      ...deckCounts,
      [deck]: deckCounts[deck] + 1,
    });

    const trial = {
      trialNumber,
      deckChosen: deck,
      gain: outcome.gain,
      loss: Math.abs(outcome.loss), // só para exibição
      net: outcome.net,
      balance: newBalance,
      reactionTime,
    };

    setTrials([...trials, trial]);
    setBalance(newBalance);
    setFeedback(trial);

    setTimeout(() => setFeedback(null), 1200);
  };

  const handleFinish = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await saveData("save-igt", {
        trials,
        finalBalance: balance,
      });
      navigate("/completion");
    } catch (err) {
      setError("Erro ao salvar os resultados do IGT.");
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    if (
      confirm(
        "Tem certeza que deseja reiniciar o IGT? Todo o progresso será perdido.",
      )
    ) {
      setTrials([]);
      setBalance(STARTING_BALANCE);
      setFeedback(null);
      setDeckCounts({
        A: 0,
        B: 0,
        C: 0,
        D: 0,
      });
    }
  };

  const isComplete = trialNumber >= TOTAL_TRIALS;
  const progressPct = (trialNumber / TOTAL_TRIALS) * 100;

  return (
    <div className="container">
      <ProgressBar currentStep={4} />

      <div className="card">
        <h1 className="text-3xl font-bold mb-2">Iowa Gambling Task</h1>

        <p className="text-gray-600 mb-6">
          Escolha uma carta de qualquer um dos quatro baralhos. Cada carta gera
          ganhos e, em algumas situações, perdas. O objetivo é maximizar seu
          saldo ao longo das {TOTAL_TRIALS} tentativas.
        </p>

        {/* INFO */}
        <div className="grid grid-cols-3 gap-4 mb-6 text-center">
          <div className="bg-gray-100 rounded p-4">
            <div className="text-sm text-gray-600">Tentativa</div>
            <div className="text-2xl font-bold">
              {trialNumber} / {TOTAL_TRIALS}
            </div>
          </div>

          <div className="bg-gray-100 rounded p-4">
            <div className="text-sm text-gray-600">Saldo</div>
            <div
              className={`text-2xl font-bold ${
                balance >= STARTING_BALANCE ? "text-green-600" : "text-red-600"
              }`}
            >
              R$ {balance.toLocaleString("pt-BR")}
            </div>
          </div>

          <div className="bg-gray-100 rounded p-4">
            <div className="text-sm text-gray-600">Progresso</div>
            <div className="text-2xl font-bold">{Math.round(progressPct)}%</div>
          </div>
        </div>

        {/* BARRA */}
        <div className="progress-bar mb-6">
          <div className="progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        {/* FEEDBACK */}
        {feedback && (
          <div
            className={`notification ${
              feedback.net >= 0 ? "success" : "error"
            } mb-4`}
          >
            <span>{feedback.net >= 0 ? "✓" : "⚠️"}</span>
            <span>
              Baralho {feedback.deckChosen}: ganhou R$ {feedback.gain}
              {feedback.loss > 0 && <> e perdeu R$ {feedback.loss}</>} (
              líquido:{" "}
              <strong>
                {feedback.net >= 0 ? "+" : ""}
                R$ {feedback.net}
              </strong>
              )
            </span>
          </div>
        )}

        {/* ERRO */}
        {error && (
          <div className="notification error mb-4">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* CARTAS */}
        {!isComplete ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {["A", "B", "C", "D"].map((deck) => (
              <button
                key={deck}
                onClick={() => handleChoice(deck)}
                disabled={!!feedback}
                className={`${DECK_COLORS[deck]} disabled:opacity-50 text-white rounded-lg shadow-md py-12 text-3xl font-bold transition-all`}
              >
                {deck}
              </button>
            ))}
          </div>
        ) : (
          <div className="notification success mb-4">
            <span>✓</span>
            <span>
              Você concluiu todas as {TOTAL_TRIALS} tentativas. Saldo final:{" "}
              <strong>R$ {balance.toLocaleString("pt-BR")}</strong>
            </span>
          </div>
        )}

        {/* BOTÕES */}
        <div className="flex gap-4">
          <button
            onClick={handleReset}
            className="btn btn-secondary btn-lg"
            disabled={trialNumber === 0}
          >
            Reiniciar
          </button>

          <button
            onClick={handleFinish}
            disabled={!isComplete || submitting || loading}
            className="btn btn-primary btn-lg flex-1"
          >
            {submitting
              ? "Enviando..."
              : isComplete
                ? "Finalizar Estudo"
                : `Faltam ${TOTAL_TRIALS - trialNumber} tentativas`}
          </button>
        </div>
      </div>
    </div>
  );
}
