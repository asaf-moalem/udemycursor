import { auth } from "@clerk/nextjs/server";
import { deckQueries, cardQueries } from "./queries";

/**
 * Require authentication and return the current user ID
 * Throws an error if user is not authenticated
 */
export async function requireAuth() {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Authentication required");
  }
  return userId;
}

/**
 * Require deck ownership by the current user
 * Throws an error if deck doesn't exist or user doesn't own it
 */
export async function requireDeckOwnership(deckId: number) {
  const userId = await requireAuth();
  const deck = await deckQueries.getById(deckId);
  
  if (!deck || deck.userId !== userId) {
    throw new Error("Deck not found or access denied");
  }
  
  return { userId, deck };
}

/**
 * Require card ownership by the current user (through deck ownership)
 * Throws an error if card doesn't exist or user doesn't own the parent deck
 */
export async function requireCardOwnership(cardId: number) {
  const userId = await requireAuth();
  const card = await cardQueries.getById(cardId);
  
  if (!card) {
    throw new Error("Card not found");
  }
  
  const deck = await deckQueries.getById(card.deckId);
  if (!deck || deck.userId !== userId) {
    throw new Error("Access denied");
  }
  
  return { userId, card, deck };
}

/**
 * Verify that a deck belongs to the current user
 * Returns null if deck doesn't exist or doesn't belong to user
 */
export async function verifyDeckOwnership(deckId: number): Promise<boolean> {
  try {
    await requireDeckOwnership(deckId);
    return true;
  } catch {
    return false;
  }
}

/**
 * Verify that a card belongs to the current user (through deck ownership)
 * Returns null if card doesn't exist or doesn't belong to user
 */
export async function verifyCardOwnership(cardId: number): Promise<boolean> {
  try {
    await requireCardOwnership(cardId);
    return true;
  } catch {
    return false;
  }
}