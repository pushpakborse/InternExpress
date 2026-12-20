import { useState } from 'react';

/** A password box with a button to check what was typed. Use it as FormField's `as`. */
export default function PasswordInput(props) {
  const [isShown, setIsShown] = useState(false);

  return (
    <span className="password">
      <input {...props} type={isShown ? 'text' : 'password'} />
      <button type="button" aria-controls={props.id} onClick={() => setIsShown(!isShown)}>
        {isShown ? 'Hide' : 'Show'}
      </button>
    </span>
  );
}
