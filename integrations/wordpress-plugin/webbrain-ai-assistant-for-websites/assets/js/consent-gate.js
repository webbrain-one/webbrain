( function () {
	'use strict';

	var config = window.webbrainAiAssistantGate;
	if ( ! config || ! config.embedUrl || ! config.siteId ) {
		return;
	}

	var storageKey = config.storageKey || 'webbrain_ai_assistant_consent_v2_' + config.siteId + '_' + ( config.category || '' );
	var pendingAskPrompt = null;
	var embedLoaded = false;
	var gateRoot = null;
	var gatePanel = null;

	function hasExistingScript() {
		var scripts = document.querySelectorAll( 'script[src]' );
		for ( var i = 0; i < scripts.length; i++ ) {
			var src = scripts[ i ].getAttribute( 'src' ) || '';
			if ( src.indexOf( 'sites.webbrain.one/embed.js' ) !== -1 ) {
				return true;
			}
		}
		return false;
	}

	function hasStoredConsent() {
		try {
			return window.localStorage.getItem( storageKey ) === 'granted';
		} catch ( e ) {
			return false;
		}
	}

	function storeConsent() {
		try {
			window.localStorage.setItem( storageKey, 'granted' );
		} catch ( e ) {
			// Ignore storage errors (private mode, restricted iframes).
		}
	}

	function clearStoredConsent() {
		try {
			window.localStorage.removeItem( storageKey );
		} catch ( e ) {
			// Ignore storage errors.
		}
	}

	function getWpConsent() {
		if ( typeof window.wp_has_consent !== 'function' || ! config.category ) {
			return null;
		}
		try {
			return window.wp_has_consent( config.category ) === true;
		} catch ( e ) {
			return false;
		}
	}

	function hasWpConsent() {
		// WP Consent API is permissive when no type is set or an opt-out
		// visitor has not chosen. Only opt-in mode makes true an affirmative grant.
		var type = typeof window.wp_consent_type !== 'undefined'
			? window.wp_consent_type
			: window.wp_fallback_consent_type;
		return type === 'optin' && getWpConsent() === true;
	}

	function mayReuseStoredConsent() {
		// A local explicit grant is distinct from a generic category allowance.
		// A CMP denial (or a throwing consent decision) must not
		// be bypassed by an old grant.
		return hasStoredConsent() && getWpConsent() !== false;
	}

	function runPendingAskWhenReady() {
		if ( ! pendingAskPrompt ) {
			return;
		}
		var prompt = pendingAskPrompt;
		pendingAskPrompt = null;
		var attempts = 0;
		var timer = window.setInterval( function () {
			attempts += 1;
			if ( window.WebBrain && typeof window.WebBrain.ask === 'function' ) {
				window.clearInterval( timer );
				window.WebBrain.ask( prompt );
			} else if ( attempts >= 40 ) {
				window.clearInterval( timer );
			}
		}, 150 );
	}

	function removeGateUi() {
		if ( gateRoot && gateRoot.parentNode ) {
			gateRoot.parentNode.removeChild( gateRoot );
		}
		gateRoot = null;
		gatePanel = null;
	}

	function loadEmbed( fromUserClick ) {
		if ( embedLoaded ) {
			return;
		}
		embedLoaded = true;
		removeGateUi();

		if ( hasExistingScript() ) {
			if ( fromUserClick ) {
				runPendingAskWhenReady();
			}
			return;
		}

		var script = document.createElement( 'script' );
		script.src = config.embedUrl;
		script.setAttribute( 'data-site-id', config.siteId );
		script.defer = true;
		script.addEventListener( 'load', function () {
			if ( fromUserClick ) {
				runPendingAskWhenReady();
			}
		} );
		( document.body || document.head || document.documentElement ).appendChild( script );
	}

	function openPanel() {
		if ( gatePanel ) {
			gatePanel.hidden = false;
		}
	}

	function closePanel() {
		if ( gatePanel ) {
			gatePanel.hidden = true;
		}
	}

	function renderGateUi() {
		if ( gateRoot || embedLoaded || ! document.body ) {
			return;
		}

		var strings = config.strings || {};
		gateRoot = document.createElement( 'div' );
		gateRoot.className = 'webbrain-consent-gate-root';

		var trigger = document.createElement( 'button' );
		trigger.type = 'button';
		trigger.className = 'webbrain-consent-gate-trigger';
		trigger.textContent = strings.toggleLabel || 'Enable AI Assistant';
		trigger.setAttribute( 'aria-expanded', 'false' );

		gatePanel = document.createElement( 'div' );
		gatePanel.className = 'webbrain-consent-gate-panel';
		gatePanel.setAttribute( 'role', 'dialog' );
		gatePanel.setAttribute( 'aria-label', strings.title || 'Load WebBrain AI Assistant?' );
		gatePanel.hidden = true;

		var title = document.createElement( 'h2' );
		title.className = 'webbrain-consent-gate-title';
		title.textContent = strings.title || 'Load WebBrain AI Assistant?';

		var text = document.createElement( 'p' );
		text.className = 'webbrain-consent-gate-text';
		text.textContent = strings.message || '';

		var link = document.createElement( 'a' );
		link.className = 'webbrain-consent-gate-link';
		link.href = strings.privacyUrl || 'https://www.webbrain.one/privacy';
		link.target = '_blank';
		link.rel = 'noopener noreferrer';
		link.textContent = strings.privacyText || 'Privacy Policy';

		var actions = document.createElement( 'div' );
		actions.className = 'webbrain-consent-gate-actions';

		var cancelBtn = document.createElement( 'button' );
		cancelBtn.type = 'button';
		cancelBtn.className = 'webbrain-consent-gate-cancel';
		cancelBtn.textContent = strings.cancelLabel || 'Not now';

		var acceptBtn = document.createElement( 'button' );
		acceptBtn.type = 'button';
		acceptBtn.className = 'webbrain-consent-gate-accept';
		acceptBtn.textContent = strings.acceptLabel || 'Load Assistant';

		trigger.addEventListener( 'click', function () {
			var willOpen = gatePanel.hidden;
			gatePanel.hidden = ! willOpen;
			trigger.setAttribute( 'aria-expanded', willOpen ? 'true' : 'false' );
		} );

		cancelBtn.addEventListener( 'click', function () {
			pendingAskPrompt = null;
			closePanel();
			trigger.setAttribute( 'aria-expanded', 'false' );
		} );

		acceptBtn.addEventListener( 'click', function ( event ) {
			if ( ! event.isTrusted ) {
				return;
			}
			storeConsent();
			loadEmbed( true );
		} );

		actions.appendChild( cancelBtn );
		actions.appendChild( acceptBtn );
		gatePanel.appendChild( title );
		gatePanel.appendChild( text );
		gatePanel.appendChild( link );
		gatePanel.appendChild( actions );
		gateRoot.appendChild( gatePanel );
		gateRoot.appendChild( trigger );
		document.body.appendChild( gateRoot );
	}

	function init() {
		// Install the consent listener even when a grant already exists, so
		// withdrawal clears the local grant for the next page load.
		document.addEventListener( 'wp_listen_for_consent_change', function ( event ) {
			var detail = event && event.detail;
			if ( ! detail || ! config.category ) {
				return;
			}
			if ( detail[ config.category ] === 'deny' ) {
				clearStoredConsent();
				pendingAskPrompt = null;
			} else if ( detail[ config.category ] === 'allow' && hasWpConsent() ) {
				loadEmbed( false );
			}
		} );

		if ( hasWpConsent() || mayReuseStoredConsent() ) {
			loadEmbed( false );
			return;
		}

		renderGateUi();

		document.addEventListener( 'click', function ( event ) {
			if ( embedLoaded || ! event.target || ! event.target.closest ) {
				return;
			}
			var askTarget = event.target.closest( '[data-webbrain-ask]' );
			if ( ! askTarget ) {
				return;
			}
			event.preventDefault();
			pendingAskPrompt = askTarget.getAttribute( 'data-webbrain-ask' ) || '';
			openPanel();
		} );
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', init );
	} else {
		init();
	}
} )();
