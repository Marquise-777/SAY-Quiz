import Link from "next/link";

const GAMES = [
  { href: "/quiz", emoji: "❓", title: "Quiz", desc: "Questions with 4 options. Reveal the answer together." },
  { href: "/emoji", emoji: "🧩", title: "Emoji Puzzle", desc: "Guess the Bible story, carol or song from emojis." },
  { href: "/animal", emoji: "🎰", title: "Animal Slot", desc: "Press S to spin and get a random animal." },
  { href: "/lucky", emoji: "🎁", title: "Lucky Member", desc: "Spin to pick a lucky member from the list." },
];

export default function Home() {
  return (
    <div>
      <div className="hero">
        <img src="/logo.png" alt="SAY logo" className="hero-logo" />
        <p>Salvation Army Youth · Zonuam Corps</p>
        <h1>Advance Christmas</h1>
        <p>‘Berampu Night’ 🎄</p>
      </div>

      <div className="game-grid">
        {GAMES.map((g) => (
          <Link key={g.href} href={g.href} className="card game-card">
            <div className="emoji">{g.emoji}</div>
            <h3>{g.title}</h3>
            <div className="muted">{g.desc}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
