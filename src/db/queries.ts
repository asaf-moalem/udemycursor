import { eq, desc, count, sql } from 'drizzle-orm';
import { db } from './index';
import { decksTable, cardsTable } from './schema';

// Deck operations
export const deckQueries = {
  // Get all decks for a user
  getByUserId: async (userId: string) => {
    return await db
      .select()
      .from(decksTable)
      .where(eq(decksTable.userId, userId))
      .orderBy(desc(decksTable.createdAt));
  },

  // Get a specific deck
  getById: async (id: number) => {
    const result = await db
      .select()
      .from(decksTable)
      .where(eq(decksTable.id, id));
    return result[0] || null;
  },

  // Create a new deck
  create: async (deck: typeof decksTable.$inferInsert) => {
    const [newDeck] = await db
      .insert(decksTable)
      .values(deck)
      .returning();
    return newDeck;
  },

  // Update a deck
  update: async (id: number, updates: Partial<typeof decksTable.$inferInsert>) => {
    const [updatedDeck] = await db
      .update(decksTable)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(decksTable.id, id))
      .returning();
    return updatedDeck;
  },

  // Delete a deck (cascade will delete associated cards)
  delete: async (id: number) => {
    await db
      .delete(decksTable)
      .where(eq(decksTable.id, id));
  },

  // Get deck with cards count
  getWithCardCount: async (userId: string) => {
    return await db
      .select({
        id: decksTable.id,
        name: decksTable.name,
        description: decksTable.description,
        createdAt: decksTable.createdAt,
        cardCount: count(cardsTable.id),
      })
      .from(decksTable)
      .leftJoin(cardsTable, eq(cardsTable.deckId, decksTable.id))
      .where(eq(decksTable.userId, userId))
      .groupBy(decksTable.id)
      .orderBy(desc(decksTable.createdAt));
  },
};

// Card operations
export const cardQueries = {
  // Get all cards for a deck
  getByDeckId: async (deckId: number) => {
    return await db
      .select()
      .from(cardsTable)
      .where(eq(cardsTable.deckId, deckId))
      .orderBy(desc(cardsTable.createdAt));
  },

  // Get a specific card
  getById: async (id: number) => {
    const result = await db
      .select()
      .from(cardsTable)
      .where(eq(cardsTable.id, id));
    return result[0] || null;
  },

  // Create a new card
  create: async (card: typeof cardsTable.$inferInsert) => {
    const [newCard] = await db
      .insert(cardsTable)
      .values(card)
      .returning();
    return newCard;
  },

  // Create multiple cards
  createMany: async (cards: typeof cardsTable.$inferInsert[]) => {
    return await db
      .insert(cardsTable)
      .values(cards)
      .returning();
  },

  // Update a card
  update: async (id: number, updates: Partial<typeof cardsTable.$inferInsert>) => {
    const [updatedCard] = await db
      .update(cardsTable)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(cardsTable.id, id))
      .returning();
    return updatedCard;
  },

  // Delete a card
  delete: async (id: number) => {
    await db
      .delete(cardsTable)
      .where(eq(cardsTable.id, id));
  },

  // Get random cards from a deck (for studying)
  getRandomFromDeck: async (deckId: number, limit: number = 10) => {
    return await db
      .select()
      .from(cardsTable)
      .where(eq(cardsTable.deckId, deckId))
      .orderBy(sql`RANDOM()`)
      .limit(limit);
  },
};

// Combined operations
export const flashcardQueries = {
  // Get deck with all its cards
  getDeckWithCards: async (deckId: number) => {
    const deck = await deckQueries.getById(deckId);
    if (!deck) return null;

    const cards = await cardQueries.getByDeckId(deckId);
    
    return {
      ...deck,
      cards,
    };
  },

  // Get all decks for user with card counts
  getUserDecksWithStats: async (userId: string) => {
    return await deckQueries.getWithCardCount(userId);
  },
};