/** Turns its letters over one by one, like the departure board at a station. */
export default function FlipText({ text }) {
  const words = text.split(' ');
  const lettersBefore = (index) => words.slice(0, index).join('').length;

  return (
    <>
      <span className="visually-hidden">{text}</span>
      <span className="flip-text" aria-hidden="true">
        {words.map((word, wordIndex) => (
          <span key={wordIndex} className="flip-text__word">
            {[...word].map((letter, index) => (
              <span key={index} style={{ '--i': lettersBefore(wordIndex) + index }}>
                {letter}
              </span>
            ))}
          </span>
        ))}
      </span>
    </>
  );
}
