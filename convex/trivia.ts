import { v } from 'convex/values';
import { query, mutation } from './_generated/server';

export const joinGame = mutation({
  args: {
    name: v.string(),
    sessionId: v.string(),
  },
  handler: async (ctx, args) => {
    const existingParticipant = await ctx.db
      .query('participants')
      .withIndex('by_session', (q) => q.eq('sessionId', args.sessionId))
      .filter((q) => q.eq(q.field('name'), args.name))
      .first();

    if (existingParticipant) {
      return existingParticipant._id;
    }

    const participantId = await ctx.db.insert('participants', {
      name: args.name,
      sessionId: args.sessionId,
    });

    return participantId;
  },
});

export const getGameState = query({
  args: {
    sessionId: v.string(),
  },
  handler: async (ctx, args) => {
    const gameState = await ctx.db
      .query('gameState')
      .withIndex('by_session', (q) => q.eq('sessionId', args.sessionId))
      .first();

    if (!gameState) {
      return null;
    }

    return gameState;
  },
});

export const initializeGame = mutation({
  args: {
    sessionId: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query('gameState')
      .withIndex('by_session', (q) => q.eq('sessionId', args.sessionId))
      .first();

    if (existing) {
      return existing._id;
    }

    const gameStateId = await ctx.db.insert('gameState', {
      sessionId: args.sessionId,
      currentActivity: 'waiting',
      currentQuestionIndex: 0,
      isRevealed: false,
    });

    return gameStateId;
  },
});

export const updateGameState = mutation({
  args: {
    sessionId: v.string(),
    currentActivity: v.union(
      v.literal('language'),
      v.literal('translation'),
      v.literal('waiting')
    ),
    currentQuestionIndex: v.number(),
    isRevealed: v.boolean(),
  },
  handler: async (ctx, args) => {
    const gameState = await ctx.db
      .query('gameState')
      .withIndex('by_session', (q) => q.eq('sessionId', args.sessionId))
      .first();

    if (!gameState) {
      throw new Error('Game state not found');
    }

    await ctx.db.patch(gameState._id, {
      currentActivity: args.currentActivity,
      currentQuestionIndex: args.currentQuestionIndex,
      isRevealed: args.isRevealed,
    });

    return null;
  },
});

export const submitAnswer = mutation({
  args: {
    participantId: v.id('participants'),
    activityType: v.union(v.literal('language'), v.literal('translation')),
    questionIndex: v.number(),
    answer: v.string(),
    isCorrect: v.boolean(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query('answers')
      .withIndex('by_participant', (q) =>
        q.eq('participantId', args.participantId)
      )
      .filter((q) =>
        q.and(
          q.eq(q.field('activityType'), args.activityType),
          q.eq(q.field('questionIndex'), args.questionIndex)
        )
      )
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        answer: args.answer,
        isCorrect: args.isCorrect,
      });
      return existing._id;
    }

    const answerId = await ctx.db.insert('answers', {
      participantId: args.participantId,
      activityType: args.activityType,
      questionIndex: args.questionIndex,
      answer: args.answer,
      isCorrect: args.isCorrect,
    });

    return answerId;
  },
});

export const getAnswerStats = query({
  args: {
    sessionId: v.string(),
    activityType: v.union(v.literal('language'), v.literal('translation')),
    questionIndex: v.number(),
  },
  handler: async (ctx, args) => {
    const participants = await ctx.db
      .query('participants')
      .withIndex('by_session', (q) => q.eq('sessionId', args.sessionId))
      .collect();

    const participantIds = participants.map((p) => p._id);

    const answers = await ctx.db
      .query('answers')
      .withIndex('by_activity_and_question', (q) =>
        q
          .eq('activityType', args.activityType)
          .eq('questionIndex', args.questionIndex)
      )
      .collect();

    const relevantAnswers = answers.filter((a) =>
      participantIds.includes(a.participantId)
    );

    const stats: Record<string, number> = {};
    for (const answer of relevantAnswers) {
      stats[answer.answer] = (stats[answer.answer] || 0) + 1;
    }

    return {
      totalParticipants: participants.length,
      totalAnswers: relevantAnswers.length,
      answerBreakdown: stats,
    };
  },
});

export const getParticipantAnswer = query({
  args: {
    participantId: v.id('participants'),
    activityType: v.union(v.literal('language'), v.literal('translation')),
    questionIndex: v.number(),
  },
  handler: async (ctx, args) => {
    const answer = await ctx.db
      .query('answers')
      .withIndex('by_participant', (q) =>
        q.eq('participantId', args.participantId)
      )
      .filter((q) =>
        q.and(
          q.eq(q.field('activityType'), args.activityType),
          q.eq(q.field('questionIndex'), args.questionIndex)
        )
      )
      .first();

    return answer;
  },
});

export const resetGame = mutation({
  args: {
    sessionId: v.string(),
  },
  handler: async (ctx, args) => {
    // Update game state to waiting
    const gameState = await ctx.db
      .query('gameState')
      .withIndex('by_session', (q) => q.eq('sessionId', args.sessionId))
      .first();

    if (!gameState) {
      throw new Error('Game state not found');
    }

    await ctx.db.patch(gameState._id, {
      currentActivity: 'waiting',
      currentQuestionIndex: 0,
      isRevealed: false,
    });

    // Get all participants in this session
    const participants = await ctx.db
      .query('participants')
      .withIndex('by_session', (q) => q.eq('sessionId', args.sessionId))
      .collect();

    // Delete all answers for these participants
    for (const participant of participants) {
      const answers = await ctx.db
        .query('answers')
        .withIndex('by_participant', (q) =>
          q.eq('participantId', participant._id)
        )
        .collect();

      for (const answer of answers) {
        await ctx.db.delete(answer._id);
      }
    }

    return null;
  },
});
