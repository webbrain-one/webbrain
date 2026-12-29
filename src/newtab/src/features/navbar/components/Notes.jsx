import variables from 'config/variables';
import { memo, useState, useEffect } from 'react';
import { useT } from 'contexts';
import { NAMESPACE_PREFIX, rawStorage } from 'lib/storage-namespace';

import { MdContentCopy, MdAssignment, MdPushPin, MdDownload } from 'react-icons/md';
import { LuClipboardList } from 'react-icons/lu';
import { useNavbarPopup } from './useNavbarPopup';
import { toast } from 'react-toastify';
import { Tooltip } from 'components/Elements';
import { Textarea } from 'components/Form/Settings';

import { saveFile } from 'utils/saveFile';
import EventBus from 'utils/eventbus';

const navbarFontSize = () => Number(((localStorage.getItem('zoomNavbar') || 100) / 100) * 1.2) + 'rem';

const Notes = ({ notesRef, floatRef, position, xPosition, yPosition }) => {
  const t = useT();
  const [notes, setNotes] = useState(localStorage.getItem('notes') || '');
  const [showNotes, setShowNotes] = useState(localStorage.getItem('notesPinned') === 'true');
  const [zoomFontSize, setZoomFontSize] = useState(navbarFontSize);

  useEffect(() => {
    if (!rawStorage || window.location.protocol !== 'chrome-extension:') return;
    // Only Murshid writes from this extension document. Read the current value
    // so a queued event cannot undo newer typing in this tab.
    const easelUrl = new URL('/src/ui/murshid-notes.html', window.location.href).href;
    const onStorage = (event) => {
      if (event.storageArea === rawStorage && event.key === NAMESPACE_PREFIX + 'notes' && event.url === easelUrl) {
        setNotes(localStorage.getItem('notes') || '');
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    const handleRefresh = (data) => {
      if (data === 'navbar') {
        setZoomFontSize(navbarFontSize());
      }
    };

    EventBus.on('refresh', handleRefresh);
    return () => {
      EventBus.off('refresh', handleRefresh);
    };
  }, []);

  const handleSetNotes = (e) => {
    localStorage.setItem('notes', e.target.value);
    setNotes(e.target.value);
  };

  const handleShowNotes = () => {
    setShowNotes(true);
  };

  const handleHideNotes = () => {
    setShowNotes(localStorage.getItem('notesPinned') === 'true');
  };

  const handlePin = () => {
    variables.stats.postEvent('feature', 'Notes pin');
    const notesPinned = localStorage.getItem('notesPinned') === 'true';
    localStorage.setItem('notesPinned', !notesPinned);
    setShowNotes(!notesPinned);
  };

  const handleCopy = () => {
    variables.stats.postEvent('feature', 'Notes copied');
    navigator.clipboard.writeText(notes);
    toast(t('toasts.notes'));
  };

  const handleDownload = () => {
    if (!notes || notes === '') {
      return;
    }

    variables.stats.postEvent('feature', 'Notes download');
    saveFile(notes, 'mue-notes.txt', 'text/plain');
  };

  return (
    <div
      className="notes"
      onMouseLeave={handleHideNotes}
      onFocus={handleShowNotes}
      onBlur={(event) => {
        // Tab from the button into the popup moves focus inside the container: keep it open.
        if (!event.currentTarget.contains(event.relatedTarget)) handleHideNotes();
      }}
    >
      <button
        className="navbarButton"
        onMouseEnter={handleShowNotes}
        onFocus={handleShowNotes}
        ref={notesRef}
        style={{ fontSize: zoomFontSize }}
        aria-label={t('widgets.navbar.notes.title')}
      >
        <LuClipboardList className="topicons" />
      </button>
      {showNotes && (
        <span
          className="notesContainer"
          ref={floatRef}
          style={{
            position: position,
            top: yPosition ?? '44',
            left: xPosition ?? '',
          }}
        >
          <div className="flexNotes">
            <div className="topBarNotes" style={{ display: 'flex' }}>
              <MdAssignment />
              <span>{t('widgets.navbar.notes.title')}</span>
            </div>
            <div className="notes-buttons">
              <Tooltip title={t('widgets.navbar.todo.pin')}>
                <button onClick={handlePin} aria-label={t('widgets.navbar.todo.pin')}>
                  <MdPushPin />
                </button>
              </Tooltip>
              <Tooltip title={t('widgets.quote.copy')}>
                <button onClick={handleCopy} disabled={notes === ''} aria-label={t('widgets.quote.copy')}>
                  <MdContentCopy />
                </button>
              </Tooltip>
              <Tooltip title={t('widgets.background.download')}>
                <button onClick={handleDownload} disabled={notes === ''} aria-label={t('widgets.background.download')}>
                  <MdDownload />
                </button>
              </Tooltip>
            </div>
            <Textarea
              placeholder={t('widgets.navbar.notes.placeholder')}
              value={notes}
              onChange={handleSetNotes}
              minRows={5}
            />
          </div>
        </span>
      )}
    </div>
  );
};

function NotesWrapper() {
  const { x, y, refs, strategy } = useNavbarPopup();

  return (
    <Notes
      notesRef={refs.setReference}
      floatRef={refs.setFloating}
      position={strategy}
      xPosition={x}
      yPosition={y}
    />
  );
}

const MemoizedNotesWrapper = memo(NotesWrapper);
export { MemoizedNotesWrapper as default, MemoizedNotesWrapper as Notes };
