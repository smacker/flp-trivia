import { useState, useEffect } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { Toaster } from "sonner";
import { HostView } from "./components/HostView";
import { ParticipantView } from "./components/ParticipantView";
import { Id } from "../convex/_generated/dataModel";

export default function App() {
  const [participantName, setParticipantName] = useState("");
  const [participantId, setParticipantId] = useState<Id<"participants"> | null>(null);
  const [sessionId] = useState("fujitsu-trivia-2024");
  const [isJoining, setIsJoining] = useState(false);

  const joinGame = useMutation(api.trivia.joinGame);
  const initializeGame = useMutation(api.trivia.initializeGame);

  useEffect(() => {
    initializeGame({ sessionId });
  }, [sessionId]);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!participantName.trim()) return;

    setIsJoining(true);
    try {
      const id = await joinGame({
        name: participantName.trim(),
        sessionId,
      });
      setParticipantId(id);
    } catch (error) {
      console.error("Failed to join game:", error);
    } finally {
      setIsJoining(false);
    }
  };

  if (!participantId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Fujitsu Launchpad Trivia
              </h1>
              <p className="text-gray-600">Enter your name to join</p>
            </div>

            <form onSubmit={handleJoin} className="space-y-4">
              <div>
                <input
                  type="text"
                  value={participantName}
                  onChange={(e) => setParticipantName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  disabled={isJoining}
                />
              </div>

              <button
                type="submit"
                disabled={!participantName.trim() || isJoining}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isJoining ? "Joining..." : "Join Game"}
              </button>
            </form>
          </div>
        </div>
        <Toaster />
      </div>
    );
  }

  const isHost = participantName.trim() === "secret host";

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {isHost ? (
        <HostView sessionId={sessionId} participantName={participantName} />
      ) : (
        <ParticipantView
          sessionId={sessionId}
          participantId={participantId}
          participantName={participantName}
        />
      )}
      <Toaster />
    </div>
  );
}
