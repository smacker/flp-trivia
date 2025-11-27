import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { LanguageParticipant } from "./LanguageParticipant";
import { TranslationParticipant } from "./TranslationParticipant";

interface ParticipantViewProps {
  sessionId: string;
  participantId: Id<"participants">;
  participantName: string;
}

export function ParticipantView({
  sessionId,
  participantId,
  participantName,
}: ParticipantViewProps) {
  const gameState = useQuery(api.trivia.getGameState, { sessionId });

  if (!gameState) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-4">
          <div className="text-center mb-4">
            <h1 className="text-2xl font-bold text-gray-900">
              Fujitsu Launchpad Trivia
            </h1>
            <p className="text-gray-600">Playing as: {participantName}</p>
          </div>

          {gameState.currentActivity === "waiting" && (
            <div className="text-center py-12">
              <div className="animate-pulse mb-4">
                <div className="w-16 h-16 bg-blue-600 rounded-full mx-auto"></div>
              </div>
              <p className="text-xl text-gray-700">
                Waiting for host to start the game...
              </p>
            </div>
          )}

          {gameState.currentActivity === "language" && (
            <LanguageParticipant
              sessionId={sessionId}
              participantId={participantId}
              gameState={gameState}
            />
          )}

          {gameState.currentActivity === "translation" && (
            <TranslationParticipant
              sessionId={sessionId}
              participantId={participantId}
              gameState={gameState}
            />
          )}
        </div>
      </div>
    </div>
  );
}
