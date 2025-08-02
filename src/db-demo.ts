import 'dotenv/config';
import { eq } from 'drizzle-orm';
import { db } from './db';
import { decksTable, cardsTable } from './db/schema';

async function main() {
  console.log('🚀 Starting flashcard app database demo...');

  // Create a new deck for Indonesian language learning
  const deck: typeof decksTable.$inferInsert = {
    name: 'Indonesian Language Basics',
    description: 'Learn basic Indonesian words and phrases',
    userId: 'user_2example123', // Mock Clerk user ID
  };

  const [createdDeck] = await db.insert(decksTable).values(deck).returning();
  console.log('📚 New deck created:', createdDeck);

  // Add some cards to the deck
  const cards: typeof cardsTable.$inferInsert[] = [
    {
      deckId: createdDeck.id,
      front: 'Dog',
      back: 'Anjing',
    },
    {
      deckId: createdDeck.id,
      front: 'Cat',
      back: 'Kucing',
    },
    {
      deckId: createdDeck.id,
      front: 'Hello',
      back: 'Halo',
    },
    {
      deckId: createdDeck.id,
      front: 'Thank you',
      back: 'Terima kasih',
    },
  ];

  await db.insert(cardsTable).values(cards);
  console.log('🃏 Added 4 cards to the deck!');

  // Get all decks with their cards
  const decksWithCards = await db
    .select()
    .from(decksTable)
    .where(eq(decksTable.id, createdDeck.id));
  
  const deckCards = await db
    .select()
    .from(cardsTable)
    .where(eq(cardsTable.deckId, createdDeck.id));

  console.log('📋 Deck details:', decksWithCards[0]);
  console.log('🃏 Cards in deck:', deckCards);

  // Update a card
  await db
    .update(cardsTable)
    .set({
      back: 'Anjing (masculine)',
    })
    .where(eq(cardsTable.front, 'Dog'));
  console.log('✏️ Updated card: Dog -> Anjing (masculine)');

  // Delete a card
  await db.delete(cardsTable).where(eq(cardsTable.front, 'Cat'));
  console.log('🗑️ Deleted card: Cat');

  // Clean up - delete the deck and remaining cards
  await db.delete(cardsTable).where(eq(cardsTable.deckId, createdDeck.id));
  await db.delete(decksTable).where(eq(decksTable.id, createdDeck.id));
  console.log('🧹 Cleaned up deck and cards');

  console.log('✨ Flashcard demo completed successfully!');
}

main().catch((error) => {
  console.error('❌ Error running demo:', error);
  process.exit(1);
});