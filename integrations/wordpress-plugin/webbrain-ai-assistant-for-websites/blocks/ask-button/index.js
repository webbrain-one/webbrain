( function ( wp ) {
	'use strict';

	if ( ! wp || ! wp.blocks || ! wp.element || ! wp.blockEditor || ! wp.components || ! wp.i18n ) {
		return;
	}

	var registerBlockType = wp.blocks.registerBlockType;
	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var InspectorControls = wp.blockEditor.InspectorControls;
	var useBlockProps = wp.blockEditor.useBlockProps;
	var PanelBody = wp.components.PanelBody;
	var TextControl = wp.components.TextControl;
	var TextareaControl = wp.components.TextareaControl;
	var __ = wp.i18n.__;

	registerBlockType( 'webbrain-ai-assistant/ask-button', {
		edit: function ( props ) {
			var attributes = props.attributes;
			var setAttributes = props.setAttributes;
			var blockProps = useBlockProps( {
				className: 'wp-block-webbrain-ai-assistant-ask-button',
			} );

			var label = attributes.label || __( 'Ask about this page', 'webbrain-ai-assistant-for-websites' );
			var question =
				attributes.question ||
				__( 'Summarize this page and explain its key points.', 'webbrain-ai-assistant-for-websites' );

			return el(
				Fragment,
				null,
				el(
					InspectorControls,
					null,
					el(
						PanelBody,
						{
							title: __( 'Ask Button Settings', 'webbrain-ai-assistant-for-websites' ),
							initialOpen: true,
						},
						el( TextControl, {
							label: __( 'Button Label', 'webbrain-ai-assistant-for-websites' ),
							value: attributes.label,
							onChange: function ( value ) {
								setAttributes( { label: value } );
							},
						} ),
						el( TextareaControl, {
							label: __( 'Question to Ask', 'webbrain-ai-assistant-for-websites' ),
							help: __(
								'Sent only when a visitor clicks the button. Uses WebBrain Ask mode (read-only).',
								'webbrain-ai-assistant'
							),
							value: attributes.question,
							onChange: function ( value ) {
								setAttributes( { question: value } );
							},
						} )
					)
				),
				el(
					'div',
					blockProps,
					el(
						'button',
						{
							type: 'button',
							className: 'webbrain-ask-button',
							disabled: true,
							'data-webbrain-ask': question,
						},
						label
					),
					el(
						'p',
						{ className: 'webbrain-ask-button-editor-note' },
						__(
							'Visible on the frontend when WebBrain is enabled in Settings → WebBrain.',
							'webbrain-ai-assistant'
						)
					)
				)
			);
		},
		save: function () {
			return null;
		},
	} );
} )( window.wp );
