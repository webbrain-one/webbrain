import { useEffect, useRef, useState } from 'react';
import { LuArrowRight, LuBot, LuMessageSquare, LuSearch } from 'react-icons/lu';
import webbrainIcon from 'assets/icons/webbrain.png';
import { wbT } from 'lib/wb-strings';
import { canSearch, isHandoffPending, openAskChat, pendingHandoffText, primeCurrentTab, runSearch, submitTask, toNavigableUrl, whenClaimed } from './handoff';

import './taskbox.scss';

const MODES = [
  { id: 'ask', icon: LuMessageSquare },
  { id: 'act', icon: LuBot },
  { id: 'search', icon: LuSearch },
];

const availableModes = () => MODES.filter((mode) => mode.id !== 'search' || canSearch());

const readMode = () => {
  const saved = localStorage.getItem('taskBoxMode');
  return availableModes().some((mode) => mode.id === saved) ? saved : 'ask';
};

function TaskBox() {
  const [mode, setMode] = useState(readMode);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  // True from a successful submit until the side panel has taken the task, so a
  // second task cannot replace it while a cold panel is still starting.
  const [waiting, setWaiting] = useState(false);
  const inputRef = useRef(null);
  // Set synchronously: two submit events in the same tick both see the stale `waiting`.
  const submittingRef = useRef(false);

  useEffect(() => {
    let alive = true;
    // After a reload an earlier task may still be waiting for the panel; keep the box
    // locked until it has been taken, like right after a submit.
    primeCurrentTab().then((tab) => {
      if (alive && tab?.id != null && isHandoffPending(tab.id)) {
        setWaiting(true);
        const adoptedText = pendingHandoffText(tab.id);
        whenClaimed(tab).then((claimed) => {
          if (!alive) return;
          setWaiting(false);
          if (claimed === false) {
            // The panel never took it: give the text back, as after a direct submit.
            setText((current) => current || adoptedText);
            setError(wbT('wb.panel_failed'));
          }
        });
      }
    });
    if (localStorage.getItem('taskBoxFocus') !== 'false') inputRef.current?.focus();
    return () => { alive = false; };
  }, []);

  const onSubmit = (event) => {
    event.preventDefault();
    const value = text.trim();
    if (!value || waiting || submittingRef.current) return;
    setError('');

    // Text that is only an address opens it, in every mode, as the address bar
    // would. A prompt about one ("summarize example.com") has a space, so it
    // still goes to WebBrain.
    const address = toNavigableUrl(value);
    if (address) {
      window.location.assign(address);
      return;
    }

    // Both branches start synchronously inside the submit gesture.
    if (mode === 'search') {
      runSearch(value).catch(() => setError(wbT('wb.panel_failed')));
      return;
    }
    submittingRef.current = true;
    setWaiting(true);
    // Ask becomes a full-page chat in this tab; Act opens the side panel beside it.
    const handOver = mode === 'ask' ? openAskChat : submitTask;
    handOver({ text: value, mode })
      .then(() => {
        setText('');
        // Stays locked until the panel has taken the task.
        return whenClaimed();
      })
      .then((claimed) => {
        // The panel never took it: give the text back and say so, rather than unlocking as if it had.
        if (claimed === false) {
          setText((current) => current || value);
          setError(wbT('wb.panel_failed'));
        }
      })
      .catch(() => setError(wbT('wb.panel_failed')))
      .finally(() => {
        submittingRef.current = false;
        setWaiting(false);
        inputRef.current?.focus();
      });
  };

  return (
    <div className="taskBox">
      <form className="taskBoxForm" onSubmit={onSubmit}>
        <img className="taskBoxLogo" src={webbrainIcon} alt="" draggable={false} />
        <input
          ref={inputRef}
          className="taskBoxInput"
          type="text"
          value={text}
          maxLength={4000}
          autoComplete="off"
          spellCheck={false}
          placeholder={wbT(`wb.placeholder_${mode}`)}
          aria-label={wbT(`wb.placeholder_${mode}`)}
          disabled={waiting}
          onChange={(event) => setText(event.target.value)}
        />
        <div className="taskBoxModes" role="radiogroup" aria-label={wbT('wb.settings_taskbox')}>
          {availableModes().map(({ id, icon: Icon }) => (
            <label key={id} className="taskBoxMode">
              <input
                type="radio"
                name="taskBoxMode"
                value={id}
                checked={mode === id}
                onChange={() => setMode(id)}
                onClick={(event) => {
                  // Pointer users can type immediately. Keyboard users can keep using arrow keys.
                  if (event.detail) inputRef.current?.focus();
                }}
              />
              <Icon aria-hidden="true" />
              <span>{wbT(`wb.${id}`)}</span>
            </label>
          ))}
        </div>
        <button className="taskBoxGo" type="submit" aria-label={wbT('wb.go')} disabled={waiting || !text.trim()}>
          <LuArrowRight aria-hidden="true" />
        </button>
      </form>
      {mode === 'act' && (
        <span className="taskBoxHint taskBoxWarning" role="note">
          {wbT('wb.act_hint')}
        </span>
      )}
      {error && (
        <span className="taskBoxHint taskBoxError" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

export default TaskBox;
