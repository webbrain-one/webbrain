<?php
/**
 * Optional "Ask about this page" Gutenberg block and [webbrain_ask] shortcode.
 *
 * @package WebBrain_AI_Assistant
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registers the Ask Button block and shortcode using WebBrain's documented data-webbrain-ask API.
 */
class WebBrain_AI_Assistant_Ask_Button {

	/**
	 * Style handle shared by block and shortcode.
	 *
	 * @var string
	 */
	const STYLE_HANDLE = 'webbrain-ai-assistant-ask-button';

	/**
	 * Embed service.
	 *
	 * @var WebBrain_AI_Assistant_Embed
	 */
	private $embed;

	/**
	 * Constructor.
	 *
	 * @param WebBrain_AI_Assistant_Embed $embed Embed loader instance.
	 */
	public function __construct( WebBrain_AI_Assistant_Embed $embed ) {
		$this->embed = $embed;
	}

	/**
	 * Register block and shortcode hooks.
	 *
	 * @return void
	 */
	public function init() {
		add_action( 'init', array( $this, 'register_block_and_shortcode' ) );
	}

	/**
	 * Register the Gutenberg block and [webbrain_ask] shortcode.
	 *
	 * @return void
	 */
	public function register_block_and_shortcode() {
		wp_register_style(
			self::STYLE_HANDLE,
			WEBBRAIN_AI_ASSISTANT_URL . 'blocks/ask-button/style.css',
			array(),
			WEBBRAIN_AI_ASSISTANT_VERSION
		);

		$block_dir = WEBBRAIN_AI_ASSISTANT_DIR . 'blocks/ask-button';
		if ( file_exists( $block_dir . '/block.json' ) ) {
			register_block_type(
				$block_dir,
				array(
					'render_callback' => array( $this, 'render_block' ),
				)
			);
		}

		add_shortcode( 'webbrain_ask', array( $this, 'render_shortcode' ) );
	}

	/**
	 * Render callback for the Gutenberg block.
	 *
	 * @param array<string, mixed> $attributes Block attributes.
	 * @return string
	 */
	public function render_block( $attributes ) {
		if ( ! is_array( $attributes ) ) {
			$attributes = array();
		}

		$label    = isset( $attributes['label'] ) ? (string) $attributes['label'] : '';
		$question = isset( $attributes['question'] ) ? (string) $attributes['question'] : '';

		$wrapper_attributes = function_exists( 'get_block_wrapper_attributes' )
			? get_block_wrapper_attributes( array( 'class' => 'wp-block-webbrain-ai-assistant-ask-button' ) )
			: 'class="wp-block-webbrain-ai-assistant-ask-button"';

		$button = $this->render_button( $label, $question, '' );
		if ( '' === $button ) {
			return '';
		}

		return '<div ' . $wrapper_attributes . '>' . $button . '</div>';
	}

	/**
	 * Render callback for [webbrain_ask] shortcode.
	 *
	 * @param array<string, mixed>|string $atts Shortcode attributes.
	 * @return string
	 */
	public function render_shortcode( $atts ) {
		$parsed = shortcode_atts(
			array(
				'label'    => '',
				'question' => '',
				'class'    => '',
			),
			is_array( $atts ) ? $atts : array(),
			'webbrain_ask'
		);

		$button = $this->render_button(
			(string) $parsed['label'],
			(string) $parsed['question'],
			(string) $parsed['class']
		);

		if ( '' === $button ) {
			return '';
		}

		return '<span class="webbrain-ai-assistant-ask-shortcode">' . $button . '</span>';
	}

	/**
	 * Build a safe data-webbrain-ask button when the assistant is enabled for the page.
	 *
	 * @param string $label       Visible button text.
	 * @param string $question    Prompt sent only when the visitor clicks the button.
	 * @param string $extra_class Optional extra CSS class names.
	 * @return string
	 */
	private function render_button( $label, $question, $extra_class ) {
		if ( ! $this->embed->should_load_embed() ) {
			return '';
		}

		$label    = trim( sanitize_text_field( $label ) );
		$question = trim( sanitize_textarea_field( $question ) );

		if ( '' === $label ) {
			$label = __( 'Ask about this page', 'webbrain-ai-assistant-for-websites' );
		}
		if ( '' === $question ) {
			$question = __( 'Summarize this page and explain its key points.', 'webbrain-ai-assistant-for-websites' );
		}

		$classes = array( 'webbrain-ask-button' );
		if ( '' !== trim( $extra_class ) ) {
			foreach ( preg_split( '/\s+/', trim( $extra_class ) ) as $class_name ) {
				$sanitized = sanitize_html_class( $class_name );
				if ( '' !== $sanitized ) {
					$classes[] = $sanitized;
				}
			}
		}

		wp_enqueue_style( self::STYLE_HANDLE );

		return sprintf(
			'<button type="button" class="%1$s" data-webbrain-ask="%2$s">%3$s</button>',
			esc_attr( implode( ' ', array_unique( $classes ) ) ),
			esc_attr( $question ),
			esc_html( $label )
		);
	}
}
