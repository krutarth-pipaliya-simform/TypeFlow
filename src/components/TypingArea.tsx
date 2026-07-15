import { useEffect, useRef } from 'react';
import { useTestStore } from '../store/useTestStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { cn } from '../utils/cn';

export function TypingArea() {
  const { text, userInput, handleInput, appendMoreText, status, resetTest } = useTestStore();
  const { caretStyle, fontFamily, smoothCaret } = useSettingsStore();
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus management — global keydown for focus steal + Tab restart
  useEffect(() => {
    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);

    const onGlobalKeyDown = (e: KeyboardEvent) => {
      // Prevent page scroll on space when body is the target
      if (e.key === ' ' && e.target === document.body) {
        e.preventDefault();
      }

      // Refocus input on any printable key
      if (
        document.activeElement !== inputRef.current &&
        e.key.length === 1 &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey
      ) {
        inputRef.current?.focus();
      }

      // Tab → restart
      if (e.key === 'Tab') {
        e.preventDefault();
        resetTest();
        inputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, [resetTest]);

  // Keep the active caret in view
  useEffect(() => {
    const caret = document.getElementById('active-caret');
    const container = document.getElementById('typing-container');
    if (caret && container) {
      const offset = caret.getBoundingClientRect().top - container.getBoundingClientRect().top;
      if (offset > 90 || offset < 20) {
        container.scrollTop += offset - 50;
      }
    }
  }, [userInput.length]);

  /**
   * Handle every keystroke via onKeyDown + e.preventDefault().
   *
   * Why NOT onChange:
   *   The hidden input is a controlled element. After each state update React
   *   resets input.value, which moves the cursor to position 0. The next
   *   keypress then inserts a char at the beginning, so e.target.value in
   *   onChange is something like "qthe " instead of "the q". The last char
   *   ends up being a space, which falsely triggers the space guard and blocks
   *   every subsequent keystroke.
   *
   * By intercepting in onKeyDown and calling e.preventDefault(), we stop the
   * browser from ever modifying the DOM input value. All state lives in the
   * Zustand store; we build the new value ourselves from `userInput`.
   */
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (status === 'completed') return;
    // Let modifier combos through (copy, paste shortcuts, etc.)
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    // Let Tab bubble to the global handler above
    if (e.key === 'Tab') return;

    e.preventDefault(); // Prevent browser from touching input.value

    // ── Backspace ────────────────────────────────────────────────────────────
    if (e.key === 'Backspace') {
      if (userInput.length === 0) return;
      const newVal = userInput.slice(0, -1);
      handleInput(newVal, 'Backspace', '', false, newVal.length);
      return;
    }

    // ── Space ────────────────────────────────────────────────────────────────
    if (e.key === ' ') {
      // Block if the current word hasn't been started yet
      const words = userInput.split(' ');
      const currentWord = words[words.length - 1];
      if (currentWord === '') return;

      const newVal = userInput + ' ';
      handleInput(newVal, ' ', ' ', true, userInput.length);
      if (newVal.length > text.length * 0.8) appendMoreText();
      return;
    }

    // ── Regular printable character ───────────────────────────────────────────
    if (e.key.length === 1) {
      const newVal = userInput + e.key;
      const words = newVal.split(' ');
      const wIndex = words.length - 1;
      const currentTypedWord = words[wIndex];
      const expectedWords = text.split(' ');
      const currentExpectedWord = expectedWords[wIndex] || '';
      const expectedChar = currentExpectedWord[currentTypedWord.length - 1] || '';
      const isCorrect = e.key === expectedChar;

      handleInput(newVal, e.key, expectedChar, isCorrect, newVal.length - 1);
      if (newVal.length > text.length * 0.8) appendMoreText();
    }
  };

  // Split for rendering
  const expectedWords = text.split(' ');
  const typedWords = userInput.split(' ');
  const activeWordIndex = typedWords.length - 1;

  return (
    <div
      className={cn(
        'w-full relative min-h-[160px] text-3xl leading-relaxed group outline-none',
        fontFamily === 'mono' && 'font-mono',
        fontFamily === 'sans' && 'font-sans tracking-wide',
        fontFamily === 'serif' && 'font-serif tracking-wide text-4xl'
      )}
      onClick={() => inputRef.current?.focus()}
    >
      {/* Hidden input — focus target only; value never modified by the browser */}
      <input
        id="typing-input"
        ref={inputRef}
        type="text"
        value=""
        onChange={() => {
          /* controlled by onKeyDown */
        }}
        onKeyDown={handleKeyDown}
        disabled={status === 'completed'}
        className="fixed top-1/2 left-1/2 w-1 h-1 opacity-0 pointer-events-none -z-10"
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
      />

      <div
        className={cn(
          'relative transition-all duration-300 pointer-events-none break-words select-none flex flex-wrap gap-x-3 gap-y-2',
          status === 'completed' && 'opacity-50 blur-[2px]'
        )}
      >
        {expectedWords.map((word, wIndex) => {
          const typedWord = typedWords[wIndex] ?? '';
          const isActive = wIndex === activeWordIndex;
          const isPast = wIndex < activeWordIndex;

          const chars = word.split('');
          const extraChars =
            (isPast || isActive) && typedWord.length > word.length
              ? typedWord.substring(word.length).split('')
              : [];

          return (
            <div key={wIndex} className="relative inline-flex">
              {chars.map((char, cIndex) => {
                let state: 'untyped' | 'correct' | 'incorrect' = 'untyped';
                if (isPast || (isActive && cIndex < typedWord.length)) {
                  state = typedWord[cIndex] === char ? 'correct' : 'incorrect';
                }

                const isCurrentChar = isActive && cIndex === typedWord.length;

                return (
                  <span key={cIndex} className="relative">
                    <span
                      className={cn(
                        'transition-colors duration-100',
                        state === 'untyped' && 'text-slate-500',
                        state === 'correct' && 'text-slate-200',
                        state === 'incorrect' && 'text-red-400 bg-red-950/50 rounded-sm'
                      )}
                    >
                      {char}
                    </span>

                    {/* Caret between typed and next char */}
                    {isCurrentChar && status !== 'completed' && (
                      <Caret
                        id={cIndex === 0 ? 'active-caret' : undefined}
                        style={caretStyle}
                        smooth={smoothCaret}
                      />
                    )}
                  </span>
                );
              })}

              {/* Extra chars typed beyond the word length */}
              {extraChars.map((char, eIndex) => {
                const cIndex = word.length + eIndex;
                const isLastExtra = isActive && cIndex === typedWord.length - 1;
                return (
                  <span key={`extra-${eIndex}`} className="relative">
                    <span className="transition-colors duration-100 text-red-400 bg-red-950/50 rounded-sm">
                      {char}
                    </span>
                    {/* Caret after the last extra char */}
                    {isLastExtra && status !== 'completed' && (
                      <span className="absolute right-0 top-0 translate-x-full flex">
                        <span className="opacity-0 w-[1ch] inline-block pointer-events-none">
                          &nbsp;
                        </span>
                        <Caret style={caretStyle} smooth={smoothCaret} />
                      </span>
                    )}
                  </span>
                );
              })}

              {/* Caret at end of word when exactly typed (no extras) */}
              {isActive &&
                typedWord.length === word.length &&
                extraChars.length === 0 &&
                status !== 'completed' && (
                  <span className="absolute right-0 top-0 translate-x-full flex">
                    <span className="opacity-0 w-[1ch] inline-block pointer-events-none">
                      &nbsp;
                    </span>
                    <Caret style={caretStyle} smooth={smoothCaret} />
                  </span>
                )}
            </div>
          );
        })}
      </div>

      {/* Out-of-focus overlay */}
      <div
        className={cn(
          'absolute inset-0 bg-surface-950/80 backdrop-blur-sm flex flex-col items-center justify-center transition-opacity duration-300 z-20',
          'opacity-0 pointer-events-none group-focus-within:opacity-0',
          status !== 'completed' && 'opacity-100'
        )}
      >
        <div className="flex flex-col items-center gap-2 group-focus-within:hidden">
          <span className="text-brand-400 font-bold uppercase tracking-widest text-sm">Paused</span>
          <p className="text-xl text-slate-300 font-sans">Click here or press any key to focus</p>
        </div>
      </div>
    </div>
  );
}

function Caret({
  id,
  style,
  smooth,
}: {
  id?: string;
  style: 'line' | 'block' | 'underline';
  smooth: boolean;
}) {
  let baseClasses = 'absolute bg-brand-400 z-10 animate-[pulse_1s_ease-in-out_infinite] ';

  if (style === 'line') {
    baseClasses +=
      'h-[80%] w-[3px] top-[10%] -left-[1px] rounded-full shadow-[0_0_8px_rgba(14,165,233,0.8)] ';
  } else if (style === 'underline') {
    baseClasses +=
      'h-[4px] w-full bottom-[-2px] left-0 rounded-full shadow-[0_0_8px_rgba(14,165,233,0.8)] ';
  } else if (style === 'block') {
    baseClasses += 'h-[100%] w-full top-0 left-0 opacity-40 ';
  }

  if (smooth) {
    baseClasses += ' transition-all duration-150';
  }

  return <span id={id} className={baseClasses} />;
}
