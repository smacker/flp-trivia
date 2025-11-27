import { useState, useEffect } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { Id, Doc } from '../../convex/_generated/dataModel';

const LANGUAGE_QUESTIONS = [
  {
    options: ['Filipino', 'Hungarian', 'Polish'],
    correctAnswer: 'Hungarian',
  },
  {
    options: ['Russian', 'Bahasa', 'Polish'],
    correctAnswer: 'Polish',
  },
  {
    options: ['Spanish', 'Polish', 'Filipino'],
    correctAnswer: 'Filipino',
  },
];

interface LanguageParticipantProps {
  sessionId: string;
  participantId: Id<'participants'>;
  gameState: Doc<'gameState'>;
}

export function LanguageParticipant({
  sessionId,
  participantId,
  gameState,
}: LanguageParticipantProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const submitAnswer = useMutation(api.trivia.submitAnswer);
  const existingAnswer = useQuery(api.trivia.getParticipantAnswer, {
    participantId,
    activityType: 'language',
    questionIndex: gameState.currentQuestionIndex,
  });

  useEffect(() => {
    if (existingAnswer) {
      setSelectedAnswer(existingAnswer.answer);
    } else {
      setSelectedAnswer(null);
    }
  }, [gameState.currentQuestionIndex, existingAnswer]);

  const currentQuestion = LANGUAGE_QUESTIONS[gameState.currentQuestionIndex];

  const handleSelectAnswer = async (answer: string) => {
    setSelectedAnswer(answer);
    await submitAnswer({
      participantId,
      activityType: 'language',
      questionIndex: gameState.currentQuestionIndex,
      answer,
      isCorrect: answer === currentQuestion.correctAnswer,
    });
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Guess the Language
        </h2>
        <p className="text-gray-600">
          Question {gameState.currentQuestionIndex + 1} of{' '}
          {LANGUAGE_QUESTIONS.length}
        </p>
        <p className="text-sm text-gray-500 mt-2">
          Listen to the audio from the host's screen
        </p>
      </div>

      <div className="space-y-3">
        {currentQuestion.options.map((option) => (
          <button
            key={option}
            onClick={() => handleSelectAnswer(option)}
            disabled={gameState.isRevealed}
            className={`w-full p-4 rounded-xl font-semibold text-lg transition-all ${
              selectedAnswer === option
                ? gameState.isRevealed
                  ? option === currentQuestion.correctAnswer
                    ? 'bg-green-500 text-white'
                    : 'bg-red-500 text-white'
                  : 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            } ${gameState.isRevealed ? 'cursor-not-allowed' : 'cursor-pointer'}`}
          >
            {option}
            {gameState.isRevealed &&
              option === currentQuestion.correctAnswer &&
              ' ✓'}
          </button>
        ))}
      </div>

      {selectedAnswer && !gameState.isRevealed && (
        <div className="text-center text-green-600 font-semibold">
          ✓ Answer submitted!
        </div>
      )}

      {gameState.isRevealed && (
        <div className="text-center">
          {selectedAnswer === currentQuestion.correctAnswer ? (
            <p className="text-xl font-bold text-green-600">Correct! 🎉</p>
          ) : (
            <p className="text-xl font-bold text-red-600">
              Incorrect. The answer was {currentQuestion.correctAnswer}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
