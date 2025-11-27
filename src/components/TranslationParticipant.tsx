import { useState, useEffect } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { Id, Doc } from '../../convex/_generated/dataModel';

const TRANSLATION_QUESTIONS = [
  {
    word: 'マンション',
    romanization: 'manshon',
    language: 'Japanese',
    correctAnswer: 'Apartment / Condominium',
    options: [
      'Large mansion or palace',
      'Apartment / Condominium',
      'Shopping mall',
      'Office building',
      'Hotel suite',
    ],
  },
  {
    word: 'Hari ini',
    romanization: 'Hari ini',
    language: 'Indonesian',
    correctAnswer: 'Today',
    options: [
      'In a moment / soon',
      'This morning',
      'Hurry up',
      'Tomorrow',
      'Today',
    ],
  },
  {
    word: 'Магазин',
    romanization: 'magazin',
    language: 'Russian',
    correctAnswer: 'Store / Shop',
    options: [
      'Warehouse',
      'Magazine (printed publication)',
      'Market stall',
      'Store / Shop',
      'Library',
    ],
  },
  {
    word: '马',
    romanization: 'mǎ',
    language: 'Chinese',
    correctAnswer: 'Horse',
    options: ['Grass', 'Horse', 'Mother', 'Dog', 'Cat'],
  },
];

interface TranslationParticipantProps {
  sessionId: string;
  participantId: Id<'participants'>;
  gameState: Doc<'gameState'>;
}

export function TranslationParticipant({
  sessionId,
  participantId,
  gameState,
}: TranslationParticipantProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const submitAnswer = useMutation(api.trivia.submitAnswer);
  const existingAnswer = useQuery(api.trivia.getParticipantAnswer, {
    participantId,
    activityType: 'translation',
    questionIndex: gameState.currentQuestionIndex,
  });

  useEffect(() => {
    if (existingAnswer) {
      setSelectedAnswer(existingAnswer.answer);
    } else {
      setSelectedAnswer(null);
    }
  }, [gameState.currentQuestionIndex, existingAnswer]);

  const currentQuestion = TRANSLATION_QUESTIONS[gameState.currentQuestionIndex];

  const handleSelectAnswer = async (answer: string) => {
    setSelectedAnswer(answer);
    await submitAnswer({
      participantId,
      activityType: 'translation',
      questionIndex: gameState.currentQuestionIndex,
      answer,
      isCorrect: answer === currentQuestion.correctAnswer,
    });
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Guess a Translation
        </h2>
        <p className="text-gray-600">
          Question {gameState.currentQuestionIndex + 1} of{' '}
          {TRANSLATION_QUESTIONS.length}
        </p>
      </div>

      <div className="text-center bg-purple-50 rounded-xl p-6 mb-6">
        <p className="text-sm text-gray-600 mb-2">{currentQuestion.language}</p>
        <p className="text-4xl font-bold text-gray-900 mb-2">
          {currentQuestion.word}
        </p>
        <p className="text-lg text-gray-700">
          ({currentQuestion.romanization})
        </p>
      </div>

      <div className="space-y-3">
        {currentQuestion.options.map((option) => (
          <button
            key={option}
            onClick={() => handleSelectAnswer(option)}
            disabled={gameState.isRevealed}
            className={`w-full p-4 rounded-xl font-semibold transition-all ${
              selectedAnswer === option
                ? gameState.isRevealed
                  ? option === currentQuestion.correctAnswer
                    ? 'bg-green-500 text-white'
                    : 'bg-red-500 text-white'
                  : 'bg-purple-600 text-white'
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
