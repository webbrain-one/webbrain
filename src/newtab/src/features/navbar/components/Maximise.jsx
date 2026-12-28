import variables from 'config/variables';
import { memo, useState, useCallback, useEffect, useRef } from 'react';
import { useT } from 'contexts';

import { LuMaximize, LuMinimize } from 'react-icons/lu';

import { Tooltip } from 'components/Elements';
import {
  getBackgroundFilterStyle,
  getBackgroundOverlayStyle,
} from 'features/background/api/backgroundFilters';

const Maximise = memo(({ fontSize }) => {
  const t = useT();
  const [hidden, setHidden] = useState(false);
  const hiddenRef = useRef(false);

  // Maximise shows the background without its effects; restoring puts them back.
  // Image effects live on #backgroundFilterOverlay (see useBackgroundEvents) and a video
  // takes the filter on the <video> itself, so those are the elements to clear / restore.
  const setEffects = useCallback((on) => {
    // Lets effect changes made in Settings while maximised wait for un-maximise
    // (see useBackgroundEvents.applyFilters).
    if (on) delete document.documentElement.dataset.bgMaximised;
    else document.documentElement.dataset.bgMaximised = 'true';

    const video = document.getElementById('backgroundVideo');
    if (video) {
      video.style.webkitFilter = on ? getBackgroundFilterStyle() : 'blur(0px) brightness(100%)';
    }

    const overlay = document.getElementById('backgroundFilterOverlay');
    if (overlay) {
      const style = on
        ? getBackgroundOverlayStyle()
        : { backdropFilter: '', WebkitBackdropFilter: '', backgroundColor: '' };
      overlay.style.backdropFilter = style.backdropFilter;
      overlay.style.webkitBackdropFilter = style.WebkitBackdropFilter;
      overlay.style.backgroundColor = style.backgroundColor;
    }
  }, []);

  // The control can unmount while maximised (View or Background switched off in Settings,
  // which stays reachable). Put the page back, or the widgets would stay hidden.
  useEffect(
    () => () => {
      if (!hiddenRef.current) return;
      setEffects(true);
    },
    [setEffects],
  );

  const maximise = useCallback(() => {
    if (!hidden) {
      setHidden(true);
      hiddenRef.current = true;
      setEffects(false);
      variables.stats.postEvent('feature', 'Background maximise');
    } else {
      setHidden(false);
      hiddenRef.current = false;
      setEffects(true);
      variables.stats.postEvent('feature', 'Background unmaximise');
    }
  }, [hidden, setEffects]);

  return (
    <Tooltip
      title={t('modals.main.settings.sections.background.buttons.view')}
    >
      <button
        className="navbarButton"
        style={{ fontSize }}
        onClick={maximise}
        aria-pressed={hidden}
        aria-label={t('modals.main.settings.sections.background.buttons.view')}
      >
        {hidden ? <LuMinimize className="topicons" /> : <LuMaximize className="topicons" />}
      </button>
    </Tooltip>
  );
});

Maximise.displayName = 'Maximise';

export { Maximise as default, Maximise };
