import { useState, useRef, useEffect, useCallback } from "react";



// ─── Cube Colors ────────────────────────────────────────────────────────────
const COLORS = {
  U: "#FFFFFF", // white  - top
  D: "#FFD600", // yellow - bottom
  F: "#E53935", // red    - front
  B: "#FF6F00", // orange - back
  L: "#1E88E5", // blue   - left
  R: "#43A047", // green  - right
};

const COLOR_NAMES = { U:"White", D:"Yellow", F:"Red", B:"Orange", L:"Blue", R:"Green" };

// ─── Solved cube state: each face has 9 stickers ───────────────────────────
function getSolvedCube() {
  return {
    U: Array(9).fill("U"),
    D: Array(9).fill("D"),
    F: Array(9).fill("F"),
    B: Array(9).fill("B"),
    L: Array(9).fill("L"),
    R: Array(9).fill("R"),
  };
}

// ─── Apply a move to cube state ─────────────────────────────────────────────
function rotateFaceCW(face) {
  return [face[6],face[3],face[0], face[7],face[4],face[1], face[8],face[5],face[2]];
}
function rotateFaceCCW(face) {
  return [face[2],face[5],face[8], face[1],face[4],face[7], face[0],face[3],face[6]];
}
function rotateFace180(face) { return rotateFaceCW(rotateFaceCW(face)); }

function applyMove(cube, move) {
  let c = { U:[...cube.U], D:[...cube.D], F:[...cube.F], B:[...cube.B], L:[...cube.L], R:[...cube.R] };
  const cw = !move.includes("'");
  const double = move.includes("2");
  const base = move.replace(/[2']/g,"");
  const times = double ? 2 : 1;
  for (let t = 0; t < times; t++) {
    const dir = cw ? 1 : -1;
    c = applyBaseMoveOnce(c, base, dir);
  }
  return c;
}

function applyBaseMoveOnce(c, base, dir) {
  let n = { U:[...c.U], D:[...c.D], F:[...c.F], B:[...c.B], L:[...c.L], R:[...c.R] };
  if (base === "U") {
    n.U = dir===1 ? rotateFaceCW(c.U) : rotateFaceCCW(c.U);
    if (dir===1) {
      [n.F[0],n.F[1],n.F[2]] = [c.L[0],c.L[1],c.L[2]];
      [n.L[0],n.L[1],n.L[2]] = [c.B[0],c.B[1],c.B[2]];
      [n.B[0],n.B[1],n.B[2]] = [c.R[0],c.R[1],c.R[2]];
      [n.R[0],n.R[1],n.R[2]] = [c.F[0],c.F[1],c.F[2]];
    } else {
      [n.F[0],n.F[1],n.F[2]] = [c.R[0],c.R[1],c.R[2]];
      [n.R[0],n.R[1],n.R[2]] = [c.B[0],c.B[1],c.B[2]];
      [n.B[0],n.B[1],n.B[2]] = [c.L[0],c.L[1],c.L[2]];
      [n.L[0],n.L[1],n.L[2]] = [c.F[0],c.F[1],c.F[2]];
    }
  } else if (base === "D") {
    n.D = dir===1 ? rotateFaceCW(c.D) : rotateFaceCCW(c.D);
    if (dir===1) {
      [n.F[6],n.F[7],n.F[8]] = [c.R[6],c.R[7],c.R[8]];
      [n.R[6],n.R[7],n.R[8]] = [c.B[6],c.B[7],c.B[8]];
      [n.B[6],n.B[7],n.B[8]] = [c.L[6],c.L[7],c.L[8]];
      [n.L[6],n.L[7],n.L[8]] = [c.F[6],c.F[7],c.F[8]];
    } else {
      [n.F[6],n.F[7],n.F[8]] = [c.L[6],c.L[7],c.L[8]];
      [n.L[6],n.L[7],n.L[8]] = [c.B[6],c.B[7],c.B[8]];
      [n.B[6],n.B[7],n.B[8]] = [c.R[6],c.R[7],c.R[8]];
      [n.R[6],n.R[7],n.R[8]] = [c.F[6],c.F[7],c.F[8]];
    }
  } else if (base === "F") {
    n.F = dir===1 ? rotateFaceCW(c.F) : rotateFaceCCW(c.F);
    if (dir===1) {
      [n.U[6],n.U[7],n.U[8]] = [c.L[8],c.L[5],c.L[2]];
      [n.R[0],n.R[3],n.R[6]] = [c.U[6],c.U[7],c.U[8]];
      [n.D[2],n.D[1],n.D[0]] = [c.R[0],c.R[3],c.R[6]];
      [n.L[2],n.L[5],n.L[8]] = [c.D[0],c.D[1],c.D[2]];
    } else {
      [n.U[6],n.U[7],n.U[8]] = [c.R[0],c.R[3],c.R[6]];
      [n.L[2],n.L[5],n.L[8]] = [c.U[8],c.U[7],c.U[6]];
      [n.D[0],n.D[1],n.D[2]] = [c.L[2],c.L[5],c.L[8]];
      [n.R[0],n.R[3],n.R[6]] = [c.D[2],c.D[1],c.D[0]];
    }
  } else if (base === "B") {
    n.B = dir===1 ? rotateFaceCW(c.B) : rotateFaceCCW(c.B);
    if (dir===1) {
      [n.U[0],n.U[1],n.U[2]] = [c.R[2],c.R[5],c.R[8]];
      [n.L[0],n.L[3],n.L[6]] = [c.U[2],c.U[1],c.U[0]];
      [n.D[6],n.D[7],n.D[8]] = [c.L[0],c.L[3],c.L[6]];
      [n.R[2],n.R[5],n.R[8]] = [c.D[8],c.D[7],c.D[6]];
    } else {
      [n.U[0],n.U[1],n.U[2]] = [c.L[6],c.L[3],c.L[0]];
      [n.R[2],n.R[5],n.R[8]] = [c.U[0],c.U[1],c.U[2]];
      [n.D[8],n.D[7],n.D[6]] = [c.R[2],c.R[5],c.R[8]];
      [n.L[0],n.L[3],n.L[6]] = [c.D[6],c.D[7],c.D[8]];
    }
  } else if (base === "R") {
    n.R = dir===1 ? rotateFaceCW(c.R) : rotateFaceCCW(c.R);
    if (dir===1) {
      [n.U[2],n.U[5],n.U[8]] = [c.F[2],c.F[5],c.F[8]];
      [n.B[0],n.B[3],n.B[6]] = [c.U[8],c.U[5],c.U[2]];
      [n.D[2],n.D[5],n.D[8]] = [c.B[6],c.B[3],c.B[0]];
      [n.F[2],n.F[5],n.F[8]] = [c.D[2],c.D[5],c.D[8]];
    } else {
      [n.U[2],n.U[5],n.U[8]] = [c.B[6],c.B[3],c.B[0]];
      [n.F[2],n.F[5],n.F[8]] = [c.U[2],c.U[5],c.U[8]];
      [n.D[2],n.D[5],n.D[8]] = [c.F[2],c.F[5],c.F[8]];
      [n.B[0],n.B[3],n.B[6]] = [c.D[8],c.D[5],c.D[2]];
    }
  } else if (base === "L") {
    n.L = dir===1 ? rotateFaceCW(c.L) : rotateFaceCCW(c.L);
    if (dir===1) {
      [n.U[0],n.U[3],n.U[6]] = [c.B[8],c.B[5],c.B[2]];
      [n.F[0],n.F[3],n.F[6]] = [c.U[0],c.U[3],c.U[6]];
      [n.D[0],n.D[3],n.D[6]] = [c.F[0],c.F[3],c.F[6]];
      [n.B[2],n.B[5],n.B[8]] = [c.D[6],c.D[3],c.D[0]];
    } else {
      [n.U[0],n.U[3],n.U[6]] = [c.F[0],c.F[3],c.F[6]];
      [n.B[2],n.B[5],n.B[8]] = [c.U[6],c.U[3],c.U[0]];
      [n.D[0],n.D[3],n.D[6]] = [c.B[8],c.B[5],c.B[2]];
      [n.F[0],n.F[3],n.F[6]] = [c.D[0],c.D[3],c.D[6]];
    }
  }
  return n;
}

function applyMoves(cube, moves) {
  return moves.reduce((c, m) => m ? applyMove(c, m) : c, cube);
}

// ─── Lesson steps ────────────────────────────────────────────────────────────
const LESSONS = [
  {
    id: "intro",
    title: "Meet the Cube",
    emoji: "🎲",
    theory: "A Rubik's Cube has 6 faces, each with 9 stickers. The center sticker of each face never moves relative to the others — it defines the face's color. Every solve comes down to moving pieces without messing up what you've already done.",
    goal: "Understand the notation. Try pressing a move button below.",
    moves: [],
    setupMoves: [],
    highlight: [],
  },
  {
    id: "notation",
    title: "Move Notation",
    emoji: "📐",
    theory: "Every move is a letter: U (Up), D (Down), F (Front), B (Back), L (Left), R (Right). A plain letter = clockwise. Add ' for counter-clockwise. Add 2 for a 180° turn. For example: R means rotate the Right face clockwise. R' = counter-clockwise. R2 = 180°.",
    goal: "Try all 6 face moves using the buttons. Watch how each one moves the stickers.",
    moves: ["R","U","R'","U'"],
    setupMoves: [],
    highlight: ["R","U"],
  },
  {
    id: "cross",
    title: "Step 1 — The White Cross",
    emoji: "✚",
    theory: "Start by solving a white cross on the top face. You need 4 white-edge pieces to form a plus sign, with each edge's side color matching its center. This is the most intuitive step — there's no fixed algorithm. Look for white edges and bring them home.",
    goal: "Watch the demo: this algorithm places a white edge from the bottom layer to the top.",
    moves: ["F","U","R","U'","R'","F'"],
    setupMoves: ["F","D","F'"],
    highlight: ["F","U","R","U'","R'","F'"],
  },
  {
    id: "f2l",
    title: "Step 2 — First Two Layers (F2L)",
    emoji: "🟦",
    theory: "Now insert the 4 corner-edge pairs into the first two layers. The key algorithm is called the Right-hand trigger: R U R' U'. You'll use it (and its mirror) to slot pieces in without disturbing the white cross.",
    goal: "The Right-hand trigger: R U R' U'. Memorize this — you'll use it hundreds of times.",
    moves: ["R","U","R'","U'","R","U","R'","U'"],
    setupMoves: ["R","U","R'"],
    highlight: ["R","U","R'","U'"],
  },
  {
    id: "oll",
    title: "Step 3 — Orient Last Layer (OLL)",
    emoji: "🟡",
    theory: "Make the top face all yellow, ignoring where each piece goes. The full OLL has 57 cases, but beginners use a 2-look approach. First make a yellow cross on top using: F R U R' U' F'. Then fix the corners with the Sune algorithm.",
    goal: "The Sune: R U R' U R U2 R'. This orients corners one by one.",
    moves: ["R","U","R'","U","R","U2","R'"],
    setupMoves: ["R","U2","R'","U'","R","U'","R'"],
    highlight: ["R","U","R'","U","R","U2","R'"],
  },
  {
    id: "pll",
    title: "Step 4 — Permute Last Layer (PLL)",
    emoji: "👑",
    theory: "All top stickers are yellow — now move them to the right positions. The most useful beginner PLL is the T-perm, which swaps two corners and two edges. If your cube is solved after this: congratulations! 🎉",
    goal: "The T-perm: R U R' U' R' F R2 U' R' U' R U R' F'",
    moves: ["R","U","R'","U'","R'","F","R2","U'","R'","U'","R","U","R'","F'"],
    setupMoves: ["R","U","R'","F'","R","U","R'","U'","R'","F","R2","U'","R'"],
    highlight: ["R","U","R'","U'","R'","F","R2","U'","R'","U'","R","U","R'","F'"],
  },
];

// ─── 2D flat cube face renderer ──────────────────────────────────────────────
function CubeFace({ stickers, label, size = 60 }) {
  const cell = size / 3;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
      {label && <span style={{ fontSize: 10, fontWeight: 700, color: "#94a3b8", letterSpacing: 1, textTransform: "uppercase" }}>{label}</span>}
      <div style={{ display: "grid", gridTemplateColumns: `repeat(3, ${cell}px)`, gap: 2, padding: 3, background: "#1e293b", borderRadius: 6 }}>
        {stickers.map((s, i) => (
          <div key={i} style={{
            width: cell, height: cell, background: COLORS[s], borderRadius: 3,
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.25), inset 0 -1px 0 rgba(0,0,0,0.2)",
          }} />
        ))}
      </div>
    </div>
  );
}

// ─── Unfolded cube net ───────────────────────────────────────────────────────
function CubeNet({ cube, size = 54 }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
      <CubeFace stickers={cube.U} label="U" size={size} />
      <div style={{ display: "flex", gap: 2 }}>
        <CubeFace stickers={cube.L} label="L" size={size} />
        <CubeFace stickers={cube.F} label="F" size={size} />
        <CubeFace stickers={cube.R} label="R" size={size} />
        <CubeFace stickers={cube.B} label="B" size={size} />
      </div>
      <CubeFace stickers={cube.D} label="D" size={size} />
    </div>
  );
}

// ─── Move button ─────────────────────────────────────────────────────────────
function MoveBtn({ move, onMove, highlight }) {
  const isHighlight = highlight?.includes(move);
  return (
    <button onClick={() => onMove(move)} style={{
      padding: "6px 10px", borderRadius: 8, border: "none", cursor: "pointer",
      background: isHighlight ? "#6366f1" : "#1e293b",
      color: isHighlight ? "#fff" : "#94a3b8",
      fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
      fontSize: 13, fontWeight: 700,
      boxShadow: isHighlight ? "0 0 12px rgba(99,102,241,0.5)" : "none",
      transition: "all 0.15s",
    }}>{move}</button>
  );
}

// ─── AI Tutor chat ────────────────────────────────────────────────────────────
const TUTOR_SYSTEM = `You are a friendly, expert Rubik's Cube tutor inside CubeSchool app. You teach the beginner layer-by-layer method (white cross → F2L → OLL → PLL).

Rules:
- Be concise and encouraging. Max 3 sentences per reply.
- Use standard cube notation (R, U, F, L, D, B, ', 2).
- When explaining algorithms, write them as: R U R' U'
- If someone is confused, break it down simpler.
- If someone asks about a specific case, describe what the cube looks like and what to do.
- Never be discouraging. Solving a Rubik's cube is hard — celebrate small wins.`;

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function CubeSchool() {
  const [tab, setTab] = useState("learn");
  const [lessonIdx, setLessonIdx] = useState(0);
  const [cube, setCube] = useState(getSolvedCube());
  const [moveHistory, setMoveHistory] = useState([]);
  const [animatingMove, setAnimatingMove] = useState(null);
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hey! 👋 I'm your cube tutor. Ask me anything — how to hold the cube, what a move means, or where you're stuck." }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);
  const lesson = LESSONS[lessonIdx];

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, chatLoading]);

  const handleMove = useCallback((move) => {
    setAnimatingMove(move);
    setTimeout(() => setAnimatingMove(null), 300);
    setCube(prev => applyMove(prev, move));
    setMoveHistory(prev => [...prev, move]);
  }, []);

  const resetCube = () => {
    const setup = getSolvedCube();
    const after = lesson.setupMoves?.length ? applyMoves(setup, lesson.setupMoves) : setup;
    setCube(after);
    setMoveHistory([]);
  };

  const runAlgo = () => {
    if (!lesson.moves?.length) return;
    let current = cube;
    lesson.moves.forEach((m, i) => {
      setTimeout(() => {
        current = applyMove(current, m);
        setCube({ ...current });
        setAnimatingMove(m);
        setTimeout(() => setAnimatingMove(null), 250);
        setMoveHistory(prev => [...prev, m]);
      }, i * 400);
    });
  };

  useEffect(() => { resetCube(); }, [lessonIdx]);

  const sendChat = async () => {
    if (!chatInput.trim() || chatLoading) return;
    const userMsg = { role: "user", content: chatInput.trim() };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setChatInput("");
    setChatLoading(true);
    const question = updated[updated.length - 1].content.toLowerCase();

let answer = "I don't know that yet. More cube lessons are coming soon!";

if (question.includes("white cross")) {
  answer = "The white cross is the first step of the beginner method. Match the white edge pieces with their center colors.";
} else if (question.includes("first layer")) {
  answer = "Solve the white corners after making the white cross to complete the first layer.";
} else if (question.includes("second layer")) {
  answer = "Use the beginner algorithms to insert the edge pieces into the middle layer.";
} else if (question.includes("oll")) {
  answer = "OLL stands for Orientation of the Last Layer. It turns the top face all yellow.";
} else if (question.includes("pll")) {
  answer = "PLL stands for Permutation of the Last Layer. It moves the last layer pieces into their correct positions.";
} else if (question.includes("yellow cross")) {
  answer = "The yellow cross is made after solving the first two layers. Use the beginner algorithm until all four yellow edges face up.";
} else if (question.includes("f2l")) {
  answer = "F2L means First Two Layers. It solves the corner and edge pieces together.";
} else if (question.includes("cube notation")) {
  answer = "Cube notation uses letters like R, L, U, D, F and B to represent turns of the cube faces.";
} else if (question.includes("r u r' u'")) {
  answer = "R U R' U' is one of the most common beginner algorithms. It moves pieces around without disturbing much of the solved cube.";
} else if (question.includes("how many pieces")) {
  answer = "A standard 3x3 Rubik's Cube has 26 visible pieces: 8 corners, 12 edges and 6 centers.";
} else if (question.includes("who invented")) {
  answer = "The Rubik's Cube was invented by Ernő Rubik in 1974.";
} else if (question.includes("world record")) {
  answer = "Rubik's Cube world records change over time, but the fastest official solves are only a few seconds long!";
} else if (question.includes("white corners")) {
  answer = "After making the white cross, solve the four white corners to complete the first layer.";
} else if (question.includes("middle layer")) {
  answer = "The middle layer is solved by placing the four edge pieces between the first and last layers.";
} else if (question.includes("yellow face")) {
  answer = "The yellow face is solved by orienting all the yellow pieces so they point upward.";
} else if (question.includes("gods number")) {
  answer = "God's Number is 20. Any Rubik's Cube can be solved in 20 moves or fewer.";
} else if (question.includes("how many combinations")) {
  answer = "A 3x3 Rubik's Cube has over 43 quintillion possible combinations!";
} else if (question.includes("scramble")) {
  answer = "Try this scramble: R U R' F2 L D' U2 B R2 U' L2";
}

setMessages(prev => [
  ...prev,
  { role: "assistant", content: answer }
]);
    setChatLoading(false);
  };

  const allMoves = ["U","U'","U2","D","D'","D2","F","F'","F2","B","B'","B2","R","R'","R2","L","L'","L2"];

  return (
    <div style={{ minHeight: "100vh", background: "#0f172a", color: "#e2e8f0", fontFamily: "system-ui, -apple-system, sans-serif", display: "flex", flexDirection: "column" }}>

      {/* Header */}
      <div style={{ padding: "16px 20px", borderBottom: "1px solid #1e293b", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#0f172a", position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ fontSize: 22 }}>🧩</div>
          <span style={{ fontSize: 18, fontWeight: 800, background: "linear-gradient(90deg, #6366f1, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>CubeSchool</span>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {["learn","practice","tutor"].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: "6px 14px", borderRadius: 20, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600, transition: "all 0.15s",
              background: tab === t ? "#6366f1" : "#1e293b",
              color: tab === t ? "#fff" : "#64748b",
            }}>{t === "learn" ? "📚 Learn" : t === "practice" ? "🎮 Practice" : "🤖 Tutor"}</button>
          ))}
        </div>
      </div>

      {/* ── LEARN TAB ── */}
      {tab === "learn" && (
        <div style={{ display: "flex", flex: 1, gap: 0, overflow: "hidden" }}>

          {/* Sidebar */}
          <div style={{ width: 200, borderRight: "1px solid #1e293b", padding: "12px 8px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 4 }}>
            {LESSONS.map((l, i) => (
              <button key={l.id} onClick={() => setLessonIdx(i)} style={{
                padding: "10px 12px", borderRadius: 10, border: "none", cursor: "pointer", textAlign: "left", transition: "all 0.15s",
                background: lessonIdx === i ? "#1e293b" : "transparent",
                borderLeft: lessonIdx === i ? "3px solid #6366f1" : "3px solid transparent",
              }}>
                <div style={{ fontSize: 16 }}>{l.emoji}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: lessonIdx === i ? "#e2e8f0" : "#64748b", marginTop: 2, lineHeight: 1.3 }}>{l.title}</div>
              </button>
            ))}
          </div>

          {/* Main content */}
          <div style={{ flex: 1, overflowY: "auto", padding: "24px" }}>
            <div style={{ maxWidth: 700, margin: "0 auto" }}>

              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                <span style={{ fontSize: 32 }}>{lesson.emoji}</span>
                <div>
                  <p style={{ fontSize: 11, color: "#6366f1", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: 0 }}>Step {lessonIdx + 1} of {LESSONS.length}</p>
                  <h2 style={{ fontSize: 22, fontWeight: 800, margin: 0, color: "#f1f5f9" }}>{lesson.title}</h2>
                </div>
              </div>

              <div style={{ background: "#1e293b", borderRadius: 14, padding: 18, marginBottom: 20, borderLeft: "4px solid #6366f1" }}>
                <p style={{ fontSize: 14, lineHeight: 1.7, color: "#cbd5e1", margin: 0 }}>{lesson.theory}</p>
              </div>

              <div style={{ background: "#1e293b", borderRadius: 14, padding: 18, marginBottom: 20 }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: "#6366f1", textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>🎯 Try it</p>
                <p style={{ fontSize: 14, color: "#94a3b8", marginBottom: 16 }}>{lesson.goal}</p>

                {/* Cube net */}
                <div style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}>
                  <div style={{ transform: animatingMove ? "scale(1.02)" : "scale(1)", transition: "transform 0.2s" }}>
                    <CubeNet cube={cube} size={48} />
                  </div>
                </div>

                {/* Move flash */}
                {animatingMove && (
                  <div style={{ textAlign: "center", marginBottom: 10 }}>
                    <span style={{ background: "#6366f1", color: "#fff", padding: "4px 16px", borderRadius: 20, fontFamily: "monospace", fontWeight: 700, fontSize: 16 }}>{animatingMove}</span>
                  </div>
                )}

                {/* History */}
                {moveHistory.length > 0 && (
                  <div style={{ marginBottom: 12, display: "flex", flexWrap: "wrap", gap: 4, justifyContent: "center" }}>
                    {moveHistory.slice(-12).map((m, i) => (
                      <span key={i} style={{ background: "#0f172a", color: "#6366f1", padding: "2px 8px", borderRadius: 6, fontFamily: "monospace", fontSize: 12, fontWeight: 700 }}>{m}</span>
                    ))}
                  </div>
                )}

                {/* Algorithm buttons */}
                {lesson.moves?.length > 0 && (
                  <div style={{ marginBottom: 14 }}>
                    <p style={{ fontSize: 11, color: "#475569", marginBottom: 8, textAlign: "center" }}>Algorithm:</p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center", marginBottom: 10 }}>
                      {lesson.moves.map((m, i) => (
                        <span key={i} style={{
                          fontFamily: "monospace", fontSize: 13, fontWeight: 700,
                          color: lesson.highlight?.includes(m) ? "#a78bfa" : "#64748b",
                          background: "#0f172a", padding: "4px 8px", borderRadius: 6,
                        }}>{m}</span>
                      ))}
                    </div>
                    <div style={{ textAlign: "center" }}>
                      <button onClick={runAlgo} style={{
                        background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "#fff",
                        border: "none", borderRadius: 10, padding: "10px 24px", fontSize: 14, fontWeight: 700, cursor: "pointer",
                      }}>▶ Run Algorithm</button>
                    </div>
                  </div>
                )}

                {/* All moves */}
                <div style={{ borderTop: "1px solid #0f172a", paddingTop: 14 }}>
                  <p style={{ fontSize: 11, color: "#475569", marginBottom: 8, textAlign: "center" }}>Manual moves:</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center" }}>
                    {allMoves.map(m => <MoveBtn key={m} move={m} onMove={handleMove} highlight={lesson.highlight} />)}
                  </div>
                </div>

                <div style={{ display: "flex", gap: 8, marginTop: 14, justifyContent: "center" }}>
                  <button onClick={resetCube} style={{ background: "#0f172a", color: "#64748b", border: "1px solid #334155", borderRadius: 8, padding: "8px 18px", fontSize: 13, cursor: "pointer" }}>↺ Reset</button>
                </div>
              </div>

              {/* Navigation */}
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <button
                  onClick={() => setLessonIdx(i => Math.max(0, i - 1))}
                  disabled={lessonIdx === 0}
                  style={{ background: lessonIdx===0?"#1e293b":"#334155", color: lessonIdx===0?"#475569":"#e2e8f0", border:"none", borderRadius:10, padding:"10px 20px", fontSize:14, cursor:lessonIdx===0?"default":"pointer" }}
                >← Previous</button>
                <button
                  onClick={() => setLessonIdx(i => Math.min(LESSONS.length-1, i+1))}
                  disabled={lessonIdx === LESSONS.length-1}
                  style={{ background: lessonIdx===LESSONS.length-1?"#1e293b":"linear-gradient(135deg,#6366f1,#8b5cf6)", color:"#fff", border:"none", borderRadius:10, padding:"10px 20px", fontSize:14, fontWeight:600, cursor:lessonIdx===LESSONS.length-1?"default":"pointer" }}
                >Next →</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── PRACTICE TAB ── */}
      {tab === "practice" && (
        <div style={{ flex: 1, overflowY: "auto", padding: 24 }}>
          <div style={{ maxWidth: 600, margin: "0 auto", display: "flex", flexDirection: "column", gap: 20 }}>
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 800, margin: "0 0 4px", color: "#f1f5f9" }}>Free Practice</h2>
              <p style={{ color: "#64748b", fontSize: 14, margin: 0 }}>Apply any move and watch the cube update in real time.</p>
            </div>

            <div style={{ background: "#1e293b", borderRadius: 16, padding: 24, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
              <div style={{ transform: animatingMove ? "scale(1.03)" : "scale(1)", transition: "transform 0.2s" }}>
                <CubeNet cube={cube} size={56} />
              </div>
              {animatingMove && (
                <span style={{ background: "#6366f1", color: "#fff", padding: "5px 18px", borderRadius: 20, fontFamily: "monospace", fontWeight: 700, fontSize: 17 }}>{animatingMove}</span>
              )}
            </div>

            {moveHistory.length > 0 && (
              <div style={{ background: "#1e293b", borderRadius: 12, padding: "12px 16px" }}>
                <p style={{ fontSize: 11, color: "#475569", marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>Move history</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                  {moveHistory.map((m, i) => (
                    <span key={i} style={{ background: "#0f172a", color: "#6366f1", padding: "2px 8px", borderRadius: 6, fontFamily: "monospace", fontSize: 12, fontWeight: 700 }}>{m}</span>
                  ))}
                </div>
              </div>
            )}

            <div style={{ background: "#1e293b", borderRadius: 14, padding: 16 }}>
              <p style={{ fontSize: 12, color: "#475569", marginBottom: 12, textTransform: "uppercase", letterSpacing: 1 }}>All moves</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {allMoves.map(m => <MoveBtn key={m} move={m} onMove={handleMove} />)}
              </div>
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => { setCube(getSolvedCube()); setMoveHistory([]); }} style={{ flex: 1, background: "#1e293b", color: "#94a3b8", border: "1px solid #334155", borderRadius: 10, padding: "11px", fontSize: 14, cursor: "pointer" }}>↺ Reset to Solved</button>
              <button onClick={() => {
                // Scramble with 20 random moves
                const moves = ["R","R'","L","L'","U","U'","D","D'","F","F'","B","B'"];
                let c = getSolvedCube();
                const scramble = [];
                for (let i = 0; i < 20; i++) { const m = moves[Math.floor(Math.random()*moves.length)]; c = applyMove(c,m); scramble.push(m); }
                setCube(c); setMoveHistory(scramble);
              }} style={{ flex: 1, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", border: "none", borderRadius: 10, padding: "11px", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>🔀 Scramble</button>
            </div>

            {/* Color legend */}
            <div style={{ background: "#1e293b", borderRadius: 14, padding: 14 }}>
              <p style={{ fontSize: 11, color: "#475569", marginBottom: 10, textTransform: "uppercase", letterSpacing: 1 }}>Color legend</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {Object.entries(COLORS).map(([face, color]) => (
                  <div key={face} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ width: 16, height: 16, borderRadius: 4, background: color, boxShadow: "inset 0 1px 0 rgba(255,255,255,0.3)" }} />
                    <span style={{ fontSize: 12, color: "#94a3b8" }}>{face} · {COLOR_NAMES[face]}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── TUTOR TAB ── */}
      {tab === "tutor" && (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          <div style={{ flex: 1, overflowY: "auto", padding: "16px 20px", display: "flex", flexDirection: "column", gap: 12, maxWidth: 680, width: "100%", margin: "0 auto" }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ display: "flex", justifyContent: msg.role==="user"?"flex-end":"flex-start", alignItems: "flex-end", gap: 8 }}>
                {msg.role === "assistant" && (
                  <div style={{ width: 30, height: 30, borderRadius: "50%", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>🧩</div>
                )}
                <div style={{
                  maxWidth: "78%", padding: "10px 14px", fontSize: 14, lineHeight: 1.6,
                  borderRadius: msg.role==="user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                  background: msg.role==="user" ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : "#1e293b",
                  color: "#e2e8f0",
                  fontFamily: msg.content.includes("R U") || msg.content.includes("R'") ? "monospace" : "inherit",
                }}>{msg.content}</div>
              </div>
            ))}
            {chatLoading && (
              <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
                <div style={{ width: 30, height: 30, borderRadius: "50%", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🧩</div>
                <div style={{ background: "#1e293b", borderRadius: "18px 18px 18px 4px", padding: "12px 16px", display: "flex", gap: 5 }}>
                  {[0,1,2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "#6366f1", animation: `bounce 1s ${i*0.2}s infinite` }} />)}
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Suggested questions */}
          <div style={{ padding: "0 20px 10px", maxWidth: 680, width: "100%", margin: "0 auto" }}>
            <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
              {["What does R' mean?","How do I solve the white cross?","Explain F2L","What is OLL?","I'm stuck on the last layer"].map(q => (
                <button key={q} onClick={() => setChatInput(q)} style={{
                  background: "#1e293b", color: "#94a3b8", border: "1px solid #334155", borderRadius: 20,
                  padding: "5px 12px", fontSize: 12, cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0,
                }}>{q}</button>
              ))}
            </div>
          </div>

          <div style={{ padding: "8px 20px 16px", borderTop: "1px solid #1e293b", maxWidth: 680, width: "100%", margin: "0 auto", display: "flex", gap: 8 }}>
            <input
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              onKeyDown={e => e.key==="Enter" && sendChat()}
              placeholder="Ask anything about solving the cube…"
              style={{ flex: 1, background: "#1e293b", border: "1px solid #334155", borderRadius: 22, padding: "10px 16px", color: "#e2e8f0", fontSize: 14, outline: "none" }}
            />
            <button onClick={sendChat} disabled={chatLoading || !chatInput.trim()} style={{
              width: 42, height: 42, borderRadius: "50%", border: "none", cursor: chatInput.trim()?"pointer":"default",
              background: chatInput.trim() ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : "#1e293b", color: "#fff", fontSize: 18,
            }}>→</button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes bounce { 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-5px)} }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: transparent; } ::-webkit-scrollbar-thumb { background: #334155; border-radius: 2px; }
      `}</style>
    </div>
  );
}
