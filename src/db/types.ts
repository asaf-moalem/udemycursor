import type { decksTable, cardsTable } from './schema';

// Infer types from the schema
export type Deck = typeof decksTable.$inferSelect;
export type NewDeck = typeof decksTable.$inferInsert;
export type Card = typeof cardsTable.$inferSelect;
export type NewCard = typeof cardsTable.$inferInsert;

// Extended types for common use cases
export type DeckWithCards = Deck & {
  cards: Card[];
};

export type DeckWithCardCount = Deck & {
  cardCount: number;
};

// For creating a new deck with cards in one operation
export type NewDeckWithCards = NewDeck & {
  cards: Omit<NewCard, 'deckId'>[];
};

// Study session types
export type StudyCard = Card & {
  isFlipped?: boolean;
  isCorrect?: boolean;
};

export type StudySession = {
  deckId: number;
  cards: StudyCard[];
  currentCardIndex: number;
  correctCount: number;
  totalCards: number;
};