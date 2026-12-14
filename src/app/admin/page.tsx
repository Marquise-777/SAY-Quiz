"use client";

import { useEffect, useState, type FormEvent } from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from "firebase/auth";
import { firebaseConfigured, getAuthClient } from "@/lib/firebase";
import {
  addEmojiPuzzles,
  addMembers,
  addQuestion,
  deleteAllMembers,
  deleteEmojiPuzzle,
  deleteMember,
  deleteQuestion,
  subscribeEmojiPuzzles,
  subscribeMembers,
  subscribeQuestions,
  updateEmojiPuzzle,
  updateQuestion,
  type EmojiPuzzle,
  type EmojiPuzzleInput,
  type Member,
  type Question,
  type QuestionInput,
} from "@/lib/data";
import { SAMPLE_EMOJI_PUZZLES } from "@/lib/emojiSamples";
import SetupNotice from "@/components/SetupNotice";

const LETTERS = ["A", "B", "C", "D"];

export default function AdminPage() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [tab, setTab] = useState<"questions" | "emoji" | "members">("questions");

  useEffect(() => {
    if (!firebaseConfigured) return;
    return onAuthStateChanged(getAuthClient(), setUser);
  }, []);

  if (!firebaseConfigured) return <SetupNotice />;
  if (user === undefined) return <p className="muted">Loading…</p>;
  if (!user) return <Login />;

  return (
    <div>
      <div className="row" style={{ justifyContent: "space-between", marginBottom: 12 }}>
        <h1 className="page-title">Admin Panel</h1>
        <div className="row">
          <span className="muted">{user.email}</span>
          <button className="btn ghost small" onClick={() => signOut(getAuthClient())}>
            Log out
          </button>
        </div>
      </div>

      <div className="tabs">
        <button className={`tab ${tab === "questions" ? "active" : ""}`} onClick={() => setTab("questions")}>
          ❓ Questions
        </button>
        <button className={`tab ${tab === "emoji" ? "active" : ""}`} onClick={() => setTab("emoji")}>
          🧩 Emoji Puzzles
        </button>
        <button className={`tab ${tab === "members" ? "active" : ""}`} onClick={() => setTab("members")}>
          👥 Members
        </button>
      </div>

      {tab === "questions" && <QuestionsAdmin />}
      {tab === "emoji" && <EmojiAdmin />}
      {tab === "members" && <MembersAdmin />}
    </div>
  );
}

// ---------------- Login ----------------

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await signInWithEmailAndPassword(getAuthClient(), email, password);
    } catch {
      setError("Login failed. Check the email and password.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card login-card form-stack" onSubmit={submit}>
      <h2 style={{ margin: 0, color: "var(--red)" }}>Admin Login</h2>
      <div>
        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
      </div>
      <div>
        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </div>
      {error && <div className="error">{error}</div>}
      <button className="btn" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

// ---------------- Questions ----------------

const EMPTY: QuestionInput = { question: "", options: ["", "", "", ""], answer: 0 };

function QuestionsAdmin() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [form, setForm] = useState<QuestionInput>(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => subscribeQuestions(setQuestions, (e) => setError(e.message)), []);

  const setOption = (i: number, value: string) => {
    const options = [...form.options] as QuestionInput["options"];
    options[i] = value;
    setForm({ ...form, options });
  };

  const reset = () => {
    setForm(EMPTY);
    setEditingId(null);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const clean: QuestionInput = {
      question: form.question.trim(),
      options: form.options.map((o) => o.trim()) as QuestionInput["options"],
      answer: form.answer,
    };
    if (!clean.question || clean.options.some((o) => !o)) {
      setError("Fill in the question and all 4 options.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (editingId) await updateQuestion(editingId, clean);
      else await addQuestion(clean);
      reset();
    } catch (err) {
      setError(`Save failed: ${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  const edit = (q: Question) => {
    setEditingId(q.id);
    setForm({ question: q.question, options: [...q.options] as QuestionInput["options"], answer: q.answer });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = async (q: Question) => {
    if (!confirm(`Delete this question?\n\n${q.question}`)) return;
    try {
      await deleteQuestion(q.id);
      if (editingId === q.id) reset();
    } catch (err) {
      setError(`Delete failed: ${(err as Error).message}`);
    }
  };

  return (
    <div className="admin-grid">
      <form className="card form-stack" onSubmit={submit}>
        <h3 style={{ margin: 0 }}>{editingId ? "✏️ Edit question" : "➕ New question"}</h3>
        <div>
          <label>Question</label>
          <textarea
            rows={3}
            value={form.question}
            onChange={(e) => setForm({ ...form, question: e.target.value })}
            placeholder="Type the question…"
          />
        </div>
        <div>
          <label>Options (select the correct one)</label>
          <div className="form-stack" style={{ gap: 8 }}>
            {form.options.map((opt, i) => (
              <div className="opt-row" key={i}>
                <input
                  type="radio"
                  name="answer"
                  checked={form.answer === i}
                  onChange={() => setForm({ ...form, answer: i })}
                  title="Correct answer"
                />
                <span className="letter">{LETTERS[i]}</span>
                <input type="text" value={opt} onChange={(e) => setOption(i, e.target.value)} placeholder={`Option ${LETTERS[i]}`} />
              </div>
            ))}
          </div>
        </div>
        {error && <div className="error">{error}</div>}
        <div className="row">
          <button className="btn green" disabled={busy}>
            {busy ? "Saving…" : editingId ? "Update" : "Add question"}
          </button>
          {editingId && (
            <button type="button" className="btn ghost" onClick={reset}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div>
        <h3 style={{ marginTop: 0 }}>All questions ({questions.length})</h3>
        <div className="q-list">
          {questions.length === 0 && <p className="muted">No questions yet.</p>}
          {questions.map((q, n) => (
            <div className="card q-item" key={q.id}>
              <h4>
                {n + 1}. {q.question}
              </h4>
              <ol type="A">
                {q.options.map((o, i) => (
                  <li key={i} className={i === q.answer ? "correct" : ""}>
                    {o} {i === q.answer && "✔"}
                  </li>
                ))}
              </ol>
              <div className="row">
                <button className="btn small green" onClick={() => edit(q)}>
                  Edit
                </button>
                <button className="btn small" onClick={() => remove(q)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------------- Emoji puzzles ----------------

const EMPTY_EMOJI: EmojiPuzzleInput = { emojis: "", answer: "", hint: "" };

function EmojiAdmin() {
  const [puzzles, setPuzzles] = useState<EmojiPuzzle[]>([]);
  const [form, setForm] = useState<EmojiPuzzleInput>(EMPTY_EMOJI);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => subscribeEmojiPuzzles(setPuzzles, (e) => setError(e.message)), []);

  const reset = () => {
    setForm(EMPTY_EMOJI);
    setEditingId(null);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const clean = { emojis: form.emojis.trim(), answer: form.answer.trim(), hint: form.hint.trim() };
    if (!clean.emojis || !clean.answer) {
      setError("Fill in the emojis and the answer.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (editingId) await updateEmojiPuzzle(editingId, clean);
      else await addEmojiPuzzles([clean]);
      reset();
    } catch (err) {
      setError(`Save failed: ${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  const loadSamples = async () => {
    const existing = new Set(puzzles.map((p) => p.answer.toLowerCase()));
    const fresh = SAMPLE_EMOJI_PUZZLES.filter((p) => !existing.has(p.answer.toLowerCase()));
    if (!fresh.length) {
      setError("All sample puzzles are already added.");
      return;
    }
    if (!confirm(`Add ${fresh.length} sample puzzles?`)) return;
    setBusy(true);
    setError("");
    try {
      await addEmojiPuzzles(fresh);
    } catch (err) {
      setError(`Save failed: ${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  const edit = (p: EmojiPuzzle) => {
    setEditingId(p.id);
    setForm({ emojis: p.emojis, answer: p.answer, hint: p.hint });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = async (p: EmojiPuzzle) => {
    if (!confirm(`Delete this puzzle?\n\n${p.emojis} = ${p.answer}`)) return;
    try {
      await deleteEmojiPuzzle(p.id);
      if (editingId === p.id) reset();
    } catch (err) {
      setError(`Delete failed: ${(err as Error).message}`);
    }
  };

  return (
    <div className="admin-grid">
      <form className="card form-stack" onSubmit={submit}>
        <h3 style={{ margin: 0 }}>{editingId ? "✏️ Edit puzzle" : "➕ New emoji puzzle"}</h3>
        <div>
          <label>Emojis</label>
          <input
            type="text"
            value={form.emojis}
            onChange={(e) => setForm({ ...form, emojis: e.target.value })}
            placeholder="👶⭐🐑🐫"
            style={{ fontSize: 28 }}
          />
          <p className="muted" style={{ margin: "6px 0 0", fontSize: 13 }}>
            Tip: press <span className="kbd">Win</span>+<span className="kbd">.</span> (Windows) or{" "}
            <span className="kbd">Ctrl</span>+<span className="kbd">.</span> (Linux) to open the emoji picker, or copy from
            emojipedia.org.
          </p>
        </div>
        <div>
          <label>Answer</label>
          <input type="text" value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} placeholder="The Nativity" />
        </div>
        <div>
          <label>Hint (optional)</label>
          <input type="text" value={form.hint} onChange={(e) => setForm({ ...form, hint: e.target.value })} placeholder="Christmas story" />
        </div>
        {error && <div className="error">{error}</div>}
        <div className="row">
          <button className="btn green" disabled={busy}>
            {busy ? "Saving…" : editingId ? "Update" : "Add puzzle"}
          </button>
          {editingId && (
            <button type="button" className="btn ghost" onClick={reset}>
              Cancel
            </button>
          )}
        </div>
        <hr style={{ border: "none", borderTop: "1px solid #eadfc8", width: "100%" }} />
        <button type="button" className="btn gold" onClick={loadSamples} disabled={busy}>
          ✨ Load {SAMPLE_EMOJI_PUZZLES.length} sample puzzles
        </button>
      </form>

      <div>
        <h3 style={{ marginTop: 0 }}>All puzzles ({puzzles.length})</h3>
        <div className="q-list">
          {puzzles.length === 0 && <p className="muted">No puzzles yet.</p>}
          {puzzles.map((p, n) => (
            <div className="card q-item row" key={p.id} style={{ justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: 30 }}>{p.emojis}</div>
                <div>
                  <b>
                    {n + 1}. {p.answer}
                  </b>
                  {p.hint && <span className="muted"> · {p.hint}</span>}
                </div>
              </div>
              <div className="row">
                <button className="btn small green" onClick={() => edit(p)}>
                  Edit
                </button>
                <button className="btn small" onClick={() => remove(p)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------------- Members ----------------

function MembersAdmin() {
  const [members, setMembers] = useState<Member[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => subscribeMembers(setMembers, (e) => setError(e.message)), []);

  const add = async (e: FormEvent) => {
    e.preventDefault();
    const existing = new Set(members.map((m) => m.name.toLowerCase()));
    const names = Array.from(
      new Set(
        text
          .split(/[\n,]/)
          .map((s) => s.trim())
          .filter(Boolean)
      )
    ).filter((n) => !existing.has(n.toLowerCase()));
    if (!names.length) {
      setError("No new names to add.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await addMembers(names);
      setText("");
    } catch (err) {
      setError(`Save failed: ${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  const clearAll = async () => {
    if (!confirm(`Delete ALL ${members.length} members?`)) return;
    try {
      await deleteAllMembers(members);
    } catch (err) {
      setError(`Delete failed: ${(err as Error).message}`);
    }
  };

  return (
    <div className="admin-grid">
      <form className="card form-stack" onSubmit={add}>
        <h3 style={{ margin: 0 }}>➕ Add members</h3>
        <div>
          <label>One name per line (or comma separated)</label>
          <textarea rows={12} value={text} onChange={(e) => setText(e.target.value)} placeholder={"Lalremsiama\nMalsawmi\nZothanpuia"} />
        </div>
        <p className="muted" style={{ margin: 0, fontSize: 13 }}>
          Duplicates and names already in the list are skipped.
        </p>
        {error && <div className="error">{error}</div>}
        <button className="btn green" disabled={busy}>
          {busy ? "Saving…" : "Add to list"}
        </button>
      </form>

      <div className="card">
        <div className="row" style={{ justifyContent: "space-between", marginBottom: 12 }}>
          <h3 style={{ margin: 0 }}>Members ({members.length})</h3>
          {members.length > 0 && (
            <button className="btn ghost small" onClick={clearAll}>
              Delete all
            </button>
          )}
        </div>
        <div className="member-chips">
          {members.length === 0 && <p className="muted">No members yet.</p>}
          {members.map((m) => (
            <span className="chip" key={m.id}>
              {m.name}
              <button
                title="Remove"
                onClick={() => deleteMember(m.id).catch((err) => setError((err as Error).message))}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
