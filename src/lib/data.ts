import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { getDb } from "./firebase";

export type Question = {
  id: string;
  question: string;
  options: [string, string, string, string];
  answer: number; // index 0-3 of the correct option
};

export type QuestionInput = Omit<Question, "id">;

export type Member = { id: string; name: string };

// ---------- Questions ----------

export function subscribeQuestions(
  onData: (q: Question[]) => void,
  onError?: (e: Error) => void
) {
  const q = query(collection(getDb(), "questions"), orderBy("createdAt", "asc"));
  return onSnapshot(
    q,
    (snap) =>
      onData(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            question: data.question ?? "",
            options: data.options ?? ["", "", "", ""],
            answer: data.answer ?? 0,
          } as Question;
        })
      ),
    onError
  );
}

export function addQuestion(input: QuestionInput) {
  return addDoc(collection(getDb(), "questions"), {
    ...input,
    createdAt: serverTimestamp(),
  });
}

export function updateQuestion(id: string, input: QuestionInput) {
  return updateDoc(doc(getDb(), "questions", id), { ...input });
}

export function deleteQuestion(id: string) {
  return deleteDoc(doc(getDb(), "questions", id));
}

// ---------- Emoji puzzles ----------

export type EmojiPuzzle = { id: string; emojis: string; answer: string; hint: string };
export type EmojiPuzzleInput = Omit<EmojiPuzzle, "id">;

export function subscribeEmojiPuzzles(
  onData: (p: EmojiPuzzle[]) => void,
  onError?: (e: Error) => void
) {
  const q = query(collection(getDb(), "emojiPuzzles"), orderBy("createdAt", "asc"));
  return onSnapshot(
    q,
    (snap) =>
      onData(
        snap.docs.map((d) => {
          const data = d.data();
          return { id: d.id, emojis: data.emojis ?? "", answer: data.answer ?? "", hint: data.hint ?? "" };
        })
      ),
    onError
  );
}

export async function addEmojiPuzzles(items: EmojiPuzzleInput[]) {
  const db = getDb();
  const batch = writeBatch(db);
  for (const p of items) {
    batch.set(doc(collection(db, "emojiPuzzles")), { ...p, createdAt: serverTimestamp() });
  }
  await batch.commit();
}

export function updateEmojiPuzzle(id: string, input: EmojiPuzzleInput) {
  return updateDoc(doc(getDb(), "emojiPuzzles", id), { ...input });
}

export function deleteEmojiPuzzle(id: string) {
  return deleteDoc(doc(getDb(), "emojiPuzzles", id));
}

// ---------- Members ----------

export function subscribeMembers(
  onData: (m: Member[]) => void,
  onError?: (e: Error) => void
) {
  const q = query(collection(getDb(), "members"), orderBy("name", "asc"));
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, name: d.data().name ?? "" }))),
    onError
  );
}

/** Adds many names at once (Firestore batches max 500 writes). */
export async function addMembers(names: string[]) {
  const db = getDb();
  for (let i = 0; i < names.length; i += 450) {
    const batch = writeBatch(db);
    for (const name of names.slice(i, i + 450)) {
      batch.set(doc(collection(db, "members")), { name, createdAt: serverTimestamp() });
    }
    await batch.commit();
  }
}

export function deleteMember(id: string) {
  return deleteDoc(doc(getDb(), "members", id));
}

export async function deleteAllMembers(members: Member[]) {
  const db = getDb();
  for (let i = 0; i < members.length; i += 450) {
    const batch = writeBatch(db);
    for (const m of members.slice(i, i + 450)) batch.delete(doc(db, "members", m.id));
    await batch.commit();
  }
}
