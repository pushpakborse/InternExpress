import { useState } from 'react';

const PIECES = 44;
const COLORS = ['#4d7cff', '#a66bff', '#ffb224', '#2bc48a', '#ffffff'];

function createPieces() {
  return Array.from({ length: PIECES }, (_, index) => {
    const angle = Math.random() * Math.PI * 2;
    const distance = 120 + Math.random() * 260;
    return {
      '--x': `${Math.cos(angle) * distance}px`,
      '--y': `${Math.sin(angle) * distance * 0.6}px`,
      '--turn': `${Math.random() * 720 - 360}deg`,
      animationDuration: `${1.3 + Math.random() * 0.9}s`,
      background: COLORS[index % COLORS.length],
    };
  });
}

/** One burst, for reaching an offer. Give it a new `key` to play it again. */
export default function Confetti() {
  const [pieces] = useState(createPieces);

  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((style, index) => (
        <span key={index} style={style} />
      ))}
    </div>
  );
}
