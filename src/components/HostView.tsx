import { useState } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { LanguageActivity } from './LanguageActivity';
import { TranslationActivity } from './TranslationActivity';

interface HostViewProps {
  sessionId: string;
  participantName: string;
}

export function HostView({ sessionId, participantName }: HostViewProps) {
  const gameState = useQuery(api.trivia.getGameState, { sessionId });
  const updateGameState = useMutation(api.trivia.updateGameState);
  const resetGameMutation = useMutation(api.trivia.resetGame);

  const startLanguageActivity = async () => {
    await updateGameState({
      sessionId,
      currentActivity: 'language',
      currentQuestionIndex: 0,
      isRevealed: false,
    });
  };

  const startTranslationActivity = async () => {
    await updateGameState({
      sessionId,
      currentActivity: 'translation',
      currentQuestionIndex: 0,
      isRevealed: false,
    });
  };

  const resetGame = async () => {
    await resetGameMutation({ sessionId });
  };

  if (!gameState) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Host View</h1>
            </div>
            <button
              onClick={resetGame}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Reset Game
            </button>
          </div>

          {gameState.currentActivity === 'waiting' && (
            <div className="space-y-4">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                Select an Activity
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={startLanguageActivity}
                  className="p-6 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors text-left"
                >
                  <h3 className="text-xl font-bold mb-2">Guess the Language</h3>
                  <p className="text-blue-100">
                    Listen to phrases and identify the language
                  </p>
                </button>
                <button
                  onClick={startTranslationActivity}
                  className="p-6 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors text-left"
                >
                  <h3 className="text-xl font-bold mb-2">
                    Guess a Translation
                  </h3>
                  <p className="text-purple-100">
                    Find the correct meaning of foreign words
                  </p>
                </button>
              </div>
              <div className="mt-8 flex justify-center">
                <img
                  src="/images/qr-code.png"
                  alt="Join QR Code"
                  className="w-64 h-64 rounded-lg shadow-lg"
                />
              </div>
            </div>
          )}

          {gameState.currentActivity === 'language' && (
            <LanguageActivity
              sessionId={sessionId}
              gameState={gameState}
              updateGameState={updateGameState}
            />
          )}

          {gameState.currentActivity === 'translation' && (
            <TranslationActivity
              sessionId={sessionId}
              gameState={gameState}
              updateGameState={updateGameState}
            />
          )}
        </div>
      </div>

      {/* Small QR code in bottom-left corner when not in waiting state */}
      {gameState.currentActivity !== 'waiting' && (
        <img
          src="/images/qr-code.png"
          alt="Join QR Code"
          className="fixed bottom-4 left-4 w-32 h-32 rounded-lg shadow-lg opacity-80 hover:opacity-100 transition-opacity"
        />
      )}
    </div>
  );
}
