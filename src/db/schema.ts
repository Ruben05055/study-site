import { jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { user } from "./auth-schema";

export type Card = { front: string; back: string };
export type Question = { question: string; options: string[]; correct: string };

export const documents = pgTable("documents", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  filePath: text("file_path").notNull(),
  text: text("text").notNull(),
  notes: text("notes").notNull().default(""),
  cards: jsonb("cards").$type<Card[]>().notNull().default([]),
  quiz: jsonb("quiz").$type<Question[]>().notNull().default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});