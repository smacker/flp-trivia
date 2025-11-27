import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { Doc } from '../../convex/_generated/dataModel';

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
    audioUrl: '/audio/manshon.mp3',
    imageUrl: '/images/manshon.png',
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
    audioUrl: '/audio/hari-ini.mp3',
    imageUrl: '/images/hari-ini.png',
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
    audioUrl: '/audio/magazin.mp3',
    imageUrl: '/images/magazin.png',
  },
  {
    word: '马',
    romanization: 'mǎ',
    language: 'Chinese',
    correctAnswer: 'Horse',
    options: ['Grass', 'Horse', 'Mother', 'Dog', 'Cat'],
    audioUrl: '/audio/ma.mp3',
    imageUrl: '/images/ma.png',
  },
];

interface TranslationActivityProps {
  sessionId: string;
  gameState: Doc<'gameState'>;
  updateGameState: (args: {
    sessionId: string;
    currentActivity: 'language' | 'translation' | 'waiting';
    currentQuestionIndex: number;
    isRevealed: boolean;
  }) => Promise<null>;
}

export function TranslationActivity({
  sessionId,
  gameState,
  updateGameState,
}: TranslationActivityProps) {
  const stats = useQuery(api.trivia.getAnswerStats, {
    sessionId,
    activityType: 'translation',
    questionIndex: gameState.currentQuestionIndex,
  });

  const currentQuestion = TRANSLATION_QUESTIONS[gameState.currentQuestionIndex];

  const handleReveal = async () => {
    await updateGameState({
      sessionId,
      currentActivity: 'translation',
      currentQuestionIndex: gameState.currentQuestionIndex,
      isRevealed: true,
    });
  };

  const handleNext = async () => {
    const nextIndex = gameState.currentQuestionIndex + 1;
    if (nextIndex < TRANSLATION_QUESTIONS.length) {
      await updateGameState({
        sessionId,
        currentActivity: 'translation',
        currentQuestionIndex: nextIndex,
        isRevealed: false,
      });
    } else {
      await updateGameState({
        sessionId,
        currentActivity: 'waiting',
        currentQuestionIndex: 0,
        isRevealed: false,
      });
    }
  };

  const playAudio = () => {
    const audio = new Audio(currentQuestion.audioUrl);
    audio.play().catch(() => {
      alert(
        'Audio file not available. Please add audio files to /public/audio/'
      );
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">
          Guess a Translation
        </h2>
        <span className="text-lg text-gray-600">
          Question {gameState.currentQuestionIndex + 1} of{' '}
          {TRANSLATION_QUESTIONS.length}
        </span>
      </div>

      <div className="bg-purple-50 rounded-xl p-6">
        <div className="text-center mb-6">
          <p className="text-sm text-gray-600 mb-2">
            {currentQuestion.language}
          </p>
          <p className="text-5xl font-bold text-gray-900 mb-2">
            {currentQuestion.word}
          </p>
          <p className="text-xl text-gray-700 mb-4">
            ({currentQuestion.romanization})
          </p>
          <button
            onClick={playAudio}
            className="bg-purple-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-purple-700 transition-colors"
          >
            🔊 Play Audio
          </button>
        </div>

        <div className="space-y-3 mb-4">
          {currentQuestion.options.map((option) => (
            <div
              key={option}
              className={`p-4 rounded-lg font-semibold ${
                gameState.isRevealed && option === currentQuestion.correctAnswer
                  ? 'bg-green-500 text-white'
                  : 'bg-white text-gray-700'
              }`}
            >
              {option}
            </div>
          ))}
        </div>

        {stats && (
          <div className="bg-white rounded-lg p-4 mb-4">
            <h3 className="font-semibold text-gray-900 mb-2">
              Responses: {stats.totalAnswers} / {stats.totalParticipants}
            </h3>
            <div className="space-y-2">
              {Object.entries(stats.answerBreakdown).map(([answer, count]) => (
                <div key={answer} className="flex justify-between items-center">
                  <span className="text-gray-700 text-sm">{answer}</span>
                  <span className="font-semibold text-purple-600">{count}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {gameState.isRevealed && (
          <div className="bg-green-50 border-2 border-green-500 rounded-xl p-6">
            <h3 className="text-xl font-bold text-green-900 mb-4">
              Correct Answer:
            </h3>
            <div className="flex gap-6 items-center">
              <img
                src={currentQuestion.imageUrl}
                alt={currentQuestion.correctAnswer}
                className="h-48 object-cover rounded-lg shadow-md"
              />
              <div className="flex-1">
                <p className="text-3xl font-bold text-green-700 mb-2">
                  {currentQuestion.word}
                </p>
                <p className="text-2xl font-bold text-green-600">
                  {currentQuestion.correctAnswer}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-4">
        {!gameState.isRevealed && (
          <button
            onClick={handleReveal}
            className="flex-1 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
          >
            Reveal Answer
          </button>
        )}
        {gameState.isRevealed && (
          <button
            onClick={handleNext}
            className="flex-1 bg-purple-600 text-white py-3 rounded-lg font-semibold hover:bg-purple-700 transition-colors"
          >
            {gameState.currentQuestionIndex + 1 < TRANSLATION_QUESTIONS.length
              ? 'Next Question'
              : 'Finish Activity'}
          </button>
        )}
      </div>
    </div>
  );
}
