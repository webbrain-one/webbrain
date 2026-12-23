( function () {
	'use strict';

	function initSettingsInteractions() {
		var radios = document.querySelectorAll( 'input[name="webbrain_ai_assistant_settings[targeting_mode]"]' );
		var pagesWrap = document.getElementById( 'webbrain-selected-pages-wrap' );
		var pagesRow = pagesWrap ? pagesWrap.closest( 'tr' ) : null;

		function togglePagesField() {
			if ( ! pagesWrap ) {
				return;
			}
			var selected = document.querySelector(
				'input[name="webbrain_ai_assistant_settings[targeting_mode]"]:checked'
			);
			var show = ! selected || selected.value === 'selected';
			pagesWrap.classList.toggle( 'is-hidden', ! show );
			if ( pagesRow ) {
				pagesRow.style.display = show ? '' : 'none';
			}
		}

		for ( var i = 0; i < radios.length; i++ ) {
			radios[ i ].addEventListener( 'change', togglePagesField );
		}
		togglePagesField();

		var consentToggle = document.getElementById( 'webbrain_ai_assistant_require_visitor_consent' );
		var categoryEl = document.getElementById( 'webbrain_ai_assistant_visitor_consent_category' );
		var labelEl = document.getElementById( 'webbrain_ai_assistant_visitor_consent_label' );

		function toggleConsentFields() {
			if ( ! consentToggle ) {
				return;
			}
			var active = consentToggle.checked;
			var rows = [
				categoryEl ? categoryEl.closest( 'tr' ) : null,
				labelEl ? labelEl.closest( 'tr' ) : null,
			];
			for ( var j = 0; j < rows.length; j++ ) {
				if ( rows[ j ] ) {
					rows[ j ].style.display = active ? '' : 'none';
				}
			}
		}

		if ( consentToggle ) {
			consentToggle.addEventListener( 'change', toggleConsentFields );
			toggleConsentFields();
		}
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', initSettingsInteractions );
	} else {
		initSettingsInteractions();
	}
} )();
