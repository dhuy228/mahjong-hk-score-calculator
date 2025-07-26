import { type User, type InsertUser, type SavedHand, type InsertSavedHand } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getSavedHands(userId?: string): Promise<SavedHand[]>;
  createSavedHand(hand: InsertSavedHand): Promise<SavedHand>;
  deleteSavedHand(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private savedHands: Map<string, SavedHand>;

  constructor() {
    this.users = new Map();
    this.savedHands = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getSavedHands(userId?: string): Promise<SavedHand[]> {
    const hands = Array.from(this.savedHands.values());
    if (userId) {
      return hands.filter(hand => hand.userId === userId);
    }
    return hands;
  }

  async createSavedHand(insertHand: InsertSavedHand): Promise<SavedHand> {
    const id = randomUUID();
    const hand: SavedHand = {
      ...insertHand,
      id,
      userId: insertHand.userId || null,
      createdAt: new Date(),
    };
    this.savedHands.set(id, hand);
    return hand;
  }

  async deleteSavedHand(id: string): Promise<boolean> {
    return this.savedHands.delete(id);
  }
}

export const storage = new MemStorage();
