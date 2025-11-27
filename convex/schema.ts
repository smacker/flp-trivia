import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  participants: defineTable({
    name: v.string(),
    sessionId: v.string(),
  }).index("by_session", ["sessionId"]),
  
  answers: defineTable({
    participantId: v.id("participants"),
    activityType: v.union(v.literal("language"), v.literal("translation")),
    questionIndex: v.number(),
    answer: v.string(),
    isCorrect: v.boolean(),
  }).index("by_participant", ["participantId"])
    .index("by_activity_and_question", ["activityType", "questionIndex"]),
  
  gameState: defineTable({
    sessionId: v.string(),
    currentActivity: v.union(v.literal("language"), v.literal("translation"), v.literal("waiting")),
    currentQuestionIndex: v.number(),
    isRevealed: v.boolean(),
  }).index("by_session", ["sessionId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
