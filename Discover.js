"use client";
import { useCallback, useEffect, useRef, useState } from "react";

const THRESHOLD = 100;

export default function Discover() {
  const [view, setView] = useState("swipe");
  const [queue, setQueue] = useState(null);
  const [matches, setMatches] = useState([]);
  const [match, setMatch] = useState(null);
  const [drag, setDrag] = useState({ x: 0, y: 0, active: false });
  const [leaving, setLeaving] = useState(null);
  const start = useRef(null);

  const loadMatches = useCallback(
    () => fetch("/api/matches").then((r) => r.json()).then((d) => setMatches(d.matches)),
    []
  );
  useEffect(() => {
    fetch("/api/feed").then((r) => r.json()).then((d) => setQueue(d.profiles));
    loadMatches();
  }, [loadMatches]);

  const decide = useCallback(
    async (action) => {
      if (leaving || !queue?.length) return;
      const p = queue[0];
      setLeaving(action);
      const req = fetch("/api/swipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileId: p.id, action }),
      }).then((r) => r.json());
      await new Promise((r) => setTimeout(r, 260));
      setQueue((q) => q.slice(1));
      setLeaving(null);
      setDrag({ x: 0, y: 0, active: false });
      try {
        const res = await req;
        if (res.matched) { setMatch(res.profile); loadMatches(); }
      } catch {}
    },
    [leaving, queue, loadMatches]
  );

  useEffect(() => {
    const onKey = (e) => {
      if (match || view !== "swipe") return;
      if (e.key === "ArrowRight") decide("like");
      if (e.key === "ArrowLeft") decide("pass");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [decide, match, view]);

  const onDown = (e) => {
    if (leaving) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { x: e.clientX, y: e.clientY };
    setDrag({ x: 0, y: 0, active: true });
  };
  const onMove = (e) => {
    if (!start.current) return;
    setDrag({ x: e.clientX - start.current.x, y: (e.clientY - start.current.y) * 0.3, active: true });
  };
  const onUp = () => {
    if (!start.current) return;
    start.current = null;
    if (drag.x > THRESHOLD) decide("like");
    else if (drag.x < -THRESHOLD) decide("pass");
    else setDrag({ x: 0, y: 0, active: false });
  };

  async function reset() {
    await fetch("/api/reset", { method: "POST" });
    setQueue(null);
    fetch("/api/feed").then((r) => r.json()).then((d) => setQueue(d.profiles));
    loadMatches();
  }

  const top = queue?.[0];
  const next = queue?.[1];
  const x = leaving === "like" ? 900 : leaving === "pass" ? -900 : drag.x;
  const style = {
    transform: `translate(${x}px, ${drag.y}px) rotate(${x / 18}deg)`,
    transition: drag.active ? "none" : "transform .26s ease-out",
  };
  const likeOp = Math.min(Math.max(x / THRESHOLD, 0), 1);
  const passOp = Math.min(Math.max(-x / THRESHOLD, 0), 1);

  return (
    <section className="discover">
      <header className="dhead">
        <h1>Discover</h1>
        <div className="seg" role="tablist">
          <button className={view === "swipe" ? "on" : ""} onClick={() => setView("swipe")}>Swipe</button>
          <button className={view === "matches" ? "on" : ""} onClick={() => { setView("matches"); loadMatches(); }}>
            Matches{matches.length ? ` (${matches.length})` : ""}
          </button>
        </div>
      </header>

      {view === "swipe" && (
        <>
          <div className="stack">
            {queue === null && <p className="muted">Loading…</p>}
            {queue && !top && (
              <div className="empty">
                <h2>You've seen everyone for now</h2>
                <p>New people show up here as they join. Your likes stay private until they're mutual.</p>
                <button className="ghost" onClick={reset}>Reset demo data</button>
              </div>
            )}
            {next && <Card p={next} className="behind" />}
            {top && (
              <Card
                p={top}
                style={style}
                handlers={{ onPointerDown: onDown, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onUp }}
              >
                <span className="stamp like" style={{ opacity: likeOp }}>Like</span>
                <span className="stamp pass" style={{ opacity: passOp }}>Pass</span>
              </Card>
            )}
          </div>
          {top && (
            <div className="actions">
              <button className="round pass" aria-label="Pass" onClick={() => decide("pass")}>✕</button>
              <button className="round like" aria-label="Like" onClick={() => decide("like")}>♥</button>
            </div>
          )}
        </>
      )}

      {view === "matches" && (
        <div className="matches">
          {matches.length === 0 && (
            <div className="empty">
              <h2>No matches yet</h2>
              <p>A match appears only when you and someone else both like each other.</p>
            </div>
          )}
          {matches.map((m) => (
            <div className="mrow" key={m.id}>
              <img src={m.photo} alt="" />
              <div>
                <strong>{m.name}, {m.age}</strong>
                <span>{m.place}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {match && (
        <div className="overlay" role="dialog" aria-modal="true">
          <h2>It's a match!</h2>
          <p>You and {match.name} liked each other.</p>
          <img src={match.photo} alt={match.name} />
          <button className="primary" onClick={() => setMatch(null)}>Keep swiping</button>
          <button className="ghost" onClick={() => { setMatch(null); setView("matches"); }}>See matches</button>
        </div>
      )}
    </section>
  );
}

function Card({ p, style, handlers, className = "", children }) {
  return (
    <article className={`card ${className}`} style={{ backgroundImage: `url(${p.photo})`, ...style }} {...handlers}>
      <div className="info">
        <h2>{p.name}, {p.age}</h2>
        <p className="place">{p.place}</p>
        <p>{p.bio}</p>
        <ul>{p.interests.map((i) => <li key={i}>{i}</li>)}</ul>
      </div>
      {children}
    </article>
  );
}
