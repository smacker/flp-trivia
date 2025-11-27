import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { Doc } from '../../convex/_generated/dataModel';

const LANGUAGE_QUESTIONS = [
  {
    phrase: 'Sietek, mert elkések.',
    pronunciation: 'shee-eh-tek, mert el-kay-shek',
    meaning: "I'm hurrying because I'll be late.",
    correctAnswer: 'Hungarian',
    options: ['Filipino', 'Hungarian', 'Polish'],
    audioUrl: '/audio/hungarian.mp3',
    imageUrl: '/images/hungarian.png',
  },
  {
    phrase: 'Muszę to sprawdzić jeszcze raz.',
    pronunciation: 'moo-sheh to spra-vjich yesh-cheh ras',
    meaning: 'I need to check it one more time.',
    correctAnswer: 'Polish',
    options: ['Russian', 'Bahasa', 'Polish'],
    audioUrl: '/audio/polish.mp3',
    imageUrl: '/images/polish.png',
  },
  {
    phrase: 'Sandali lang, babalikan kita.',
    pronunciation: 'san-da-LEE lang, ba-ba-li-KAN kee-ta',
    meaning: "Wait a moment, I'll get back to you.",
    correctAnswer: 'Filipino',
    options: ['Spanish', 'Polish', 'Filipino'],
    audioUrl: '/audio/filipino.mp3',
    imageUrl: '/images/filipino.png',
  },
];

interface LanguageActivityProps {
  sessionId: string;
  gameState: Doc<'gameState'>;
  updateGameState: (args: {
    sessionId: string;
    currentActivity: 'language' | 'translation' | 'waiting';
    currentQuestionIndex: number;
    isRevealed: boolean;
  }) => Promise<null>;
}

export function LanguageActivity({
  sessionId,
  gameState,
  updateGameState,
}: LanguageActivityProps) {
  const stats = useQuery(api.trivia.getAnswerStats, {
    sessionId,
    activityType: 'language',
    questionIndex: gameState.currentQuestionIndex,
  });

  const currentQuestion = LANGUAGE_QUESTIONS[gameState.currentQuestionIndex];

  const handleReveal = async () => {
    await updateGameState({
      sessionId,
      currentActivity: 'language',
      currentQuestionIndex: gameState.currentQuestionIndex,
      isRevealed: true,
    });
  };

  const handleNext = async () => {
    const nextIndex = gameState.currentQuestionIndex + 1;
    if (nextIndex < LANGUAGE_QUESTIONS.length) {
      await updateGameState({
        sessionId,
        currentActivity: 'language',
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
        <h2 className="text-2xl font-bold text-gray-900">Guess the Language</h2>
        <span className="text-lg text-gray-600">
          Question {gameState.currentQuestionIndex + 1} of{' '}
          {LANGUAGE_QUESTIONS.length}
        </span>
      </div>

      <div className="bg-blue-50 rounded-xl p-6">
        <button
          onClick={playAudio}
          className="w-full bg-blue-600 text-white py-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors mb-4"
        >
          🔊 Play Audio
        </button>

        <div className="grid grid-cols-3 gap-4 mb-4">
          {currentQuestion.options.map((option) => (
            <div
              key={option}
              className={`p-4 rounded-lg text-center font-semibold ${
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
                  <span className="text-gray-700">{answer}</span>
                  <span className="font-semibold text-blue-600">{count}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {gameState.isRevealed && (
          <div className="bg-green-50 border-2 border-green-500 rounded-xl p-6 space-y-4">
            <h3 className="text-xl font-bold text-green-900">Answer:</h3>
            <div className="flex gap-6">
              <img
                src={currentQuestion.imageUrl}
                alt={currentQuestion.correctAnswer}
                className="h-48 object-cover rounded-lg shadow-md"
              />
              <div className="space-y-2 flex-1">
                <p className="text-lg">
                  <strong>{currentQuestion.phrase}</strong>
                </p>
                <p className="text-lg">
                  <strong>Language:</strong> {currentQuestion.correctAnswer}
                </p>
                <p className="text-lg">
                  <strong>Pronunciation:</strong>{' '}
                  {currentQuestion.pronunciation}
                </p>
                <p className="text-lg">
                  <strong>Meaning:</strong> {currentQuestion.meaning}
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
            className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            {gameState.currentQuestionIndex + 1 < LANGUAGE_QUESTIONS.length
              ? 'Next Question'
              : 'Finish Activity'}
          </button>
        )}
      </div>
    </div>
  );
}
