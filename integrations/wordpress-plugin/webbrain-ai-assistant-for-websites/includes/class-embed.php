<?php
/**
 * Frontend embed script loader, page targeting, exclusions, consent gate, and deduplication.
 *
 * @package WebBrain_AI_Assistant
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Enqueues the official WebBrain embed.js or a local visitor consent gate.
 */
class WebBrain_AI_Assistant_Embed {

	/**
	 * Script handle for the official WebBrain embed script.
	 *
	 * @var string
	 */
	const SCRIPT_HANDLE = 'webbrain-ai-assistant-embed';

	/**
	 * Script handle for the local visitor consent gate.
	 *
	 * @var string
	 */
	const GATE_SCRIPT_HANDLE = 'webbrain-ai-assistant-consent-gate';

	/**
	 * Style handle for the local visitor consent gate.
	 *
	 * @var string
	 */
	const GATE_STYLE_HANDLE = 'webbrain-ai-assistant-consent-gate';

	/**
	 * Settings service.
	 *
	 * @var WebBrain_AI_Assistant_Settings
	 */
	private $settings;

	/**
	 * Site ID attached to the currently enqueued embed handle.
	 *
	 * @var string
	 */
	private $active_site_id = '';

	/**
	 * Guard preventing duplicate enqueues within the same request.
	 *
	 * @var bool
	 */
	private static $enqueued = false;

	/**
	 * Constructor.
	 *
	 * @param WebBrain_AI_Assistant_Settings $settings Settings instance.
	 */
	public function __construct( WebBrain_AI_Assistant_Settings $settings ) {
		$this->settings = $settings;
	}

	/**
	 * Register frontend hooks.
	 *
	 * @return void
	 */
	public function init() {
		add_action( 'wp_enqueue_scripts', array( $this, 'maybe_enqueue_embed' ), 20 );
		add_filter( 'script_loader_tag', array( $this, 'add_embed_script_attributes' ), 10, 2 );
	}

	/**
	 * Reset internal per-request enqueue state (used in tests).
	 *
	 * @return void
	 */
	public static function reset_request_state() {
		self::$enqueued = false;
	}

	/**
	 * Check whether the plugin has valid configuration and explicit admin opt-in.
	 *
	 * @param array<string, mixed>|null $settings Optional settings override.
	 * @return bool
	 */
	public function is_configured_and_enabled( $settings = null ) {
		if ( null === $settings ) {
			$settings = $this->settings->get_settings();
		}

		if ( empty( $settings['enabled'] ) || empty( $settings['external_service_consent'] ) ) {
			return false;
		}

		$site_id = isset( $settings['site_id'] ) && is_string( $settings['site_id'] ) ? trim( $settings['site_id'] ) : '';
		return WebBrain_AI_Assistant_Settings::is_valid_site_id( $site_id );
	}

	/**
	 * Detect contexts where the assistant must never load by default.
	 *
	 * Excludes wp-admin, AJAX/cron/REST, feeds/embeds/robots/favicon,
	 * login/register screens, previews, non-public/private/password-protected
	 * content, and WooCommerce checkout/account pages.
	 *
	 * @return bool
	 */
	public function is_excluded_context() {
		if ( is_admin() ) {
			return true;
		}

		if ( wp_doing_ajax() || wp_doing_cron() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) {
			return true;
		}

		if ( is_feed() || is_embed() || is_trackback() || is_robots() || is_favicon() ) {
			return true;
		}

		// Login and registration screens.
		if ( function_exists( 'is_login' ) && is_login() ) {
			return true;
		}
		if ( did_action( 'login_init' ) ) {
			return true;
		}
		if ( isset( $GLOBALS['pagenow'] ) && in_array( $GLOBALS['pagenow'], array( 'wp-login.php', 'wp-register.php' ), true ) ) {
			return true;
		}

		// Previews and Customizer.
		if ( is_preview() || is_customize_preview() ) {
			return true;
		}

		// Singular content status and password checks.
		if ( is_singular() ) {
			$post = get_queried_object();
			if ( $post instanceof WP_Post ) {
				if ( post_password_required( $post ) || ! empty( $post->post_password ) ) {
					return true;
				}
				if ( 'publish' !== $post->post_status ) {
					return true;
				}
				if ( ! is_post_type_viewable( $post->post_type ) ) {
					return true;
				}
			}
		}

		// WooCommerce checkout and account pages.
		if ( function_exists( 'is_checkout' ) && is_checkout() ) {
			return true;
		}
		if ( function_exists( 'is_account_page' ) && is_account_page() ) {
			return true;
		}
		if ( function_exists( 'wc_get_page_id' ) && is_page() ) {
			$current_id  = (int) get_queried_object_id();
			$checkout_id = (int) wc_get_page_id( 'checkout' );
			$account_id  = (int) wc_get_page_id( 'myaccount' );
			if ( $current_id > 0 && ( ( $checkout_id > 0 && $current_id === $checkout_id ) || ( $account_id > 0 && $current_id === $account_id ) ) ) {
				return true;
			}
		}

		return false;
	}

	/**
	 * Evaluate admin-selected page targeting rules.
	 *
	 * @param array<string, mixed> $settings Plugin settings.
	 * @return bool
	 */
	public function matches_targeting( $settings ) {
		$mode = isset( $settings['targeting_mode'] ) ? $settings['targeting_mode'] : 'all';

		if ( 'posts' === $mode ) {
			return is_singular( 'post' );
		}

		if ( 'selected' === $mode ) {
			$selected_ids = isset( $settings['selected_page_ids'] ) ? array_filter( array_map( 'absint', (array) $settings['selected_page_ids'] ) ) : array();
			if ( empty( $selected_ids ) ) {
				return false;
			}
			return is_page( $selected_ids );
		}

		return true;
	}

	/**
	 * Determine whether the WebBrain assistant should load on the current request.
	 *
	 * Hard safety checks (configuration, explicit admin consent, and excluded
	 * contexts) cannot be bypassed by the targeting filter.
	 *
	 * @return bool
	 */
	public function should_load_embed() {
		$settings = $this->settings->get_settings();

		if ( ! $this->is_configured_and_enabled( $settings ) ) {
			return false;
		}

		if ( $this->is_excluded_context() ) {
			return false;
		}

		$matches = $this->matches_targeting( $settings );

		/**
		 * Filter whether WebBrain loads on a non-excluded public request.
		 *
		 * @param bool                 $matches  Whether current page matches targeting settings.
		 * @param array<string, mixed> $settings Current per-site plugin settings.
		 */
		return (bool) apply_filters( 'webbrain_ai_assistant_should_load', $matches, $settings );
	}

	/**
	 * Check whether any already-enqueued script points to sites.webbrain.one/embed.js.
	 *
	 * Prevents duplicate script loading if a theme or another plugin already embeds it.
	 *
	 * @return bool
	 */
	public function has_existing_embed_script() {
		if ( self::$enqueued || wp_script_is( self::SCRIPT_HANDLE, 'enqueued' ) ) {
			return true;
		}

		$wp_scripts = wp_scripts();
		if ( ! ( $wp_scripts instanceof WP_Scripts ) || empty( $wp_scripts->queue ) ) {
			return false;
		}

		$target = 'sites.webbrain.one/embed.js';
		foreach ( $wp_scripts->queue as $handle ) {
			if ( empty( $wp_scripts->registered[ $handle ] ) ) {
				continue;
			}
			$src = isset( $wp_scripts->registered[ $handle ]->src ) ? (string) $wp_scripts->registered[ $handle ]->src : '';
			if ( '' === $src ) {
				continue;
			}
			$host = wp_parse_url( $src, PHP_URL_HOST );
			$path = wp_parse_url( $src, PHP_URL_PATH );
			if ( is_string( $host ) && is_string( $path ) && 'sites.webbrain.one/embed.js' === strtolower( $host . $path ) ) {
				return true;
			}
			if ( false !== stripos( $src, $target ) ) {
				return true;
			}
		}

		return false;
	}

	/**
	 * Decide whether the server may enqueue the external embed directly.
	 * Visitor-specific consent must be checked in the browser, not cached HTML.
	 *
	 * @param array<string, mixed> $settings Plugin settings.
	 * @return bool
	 */
	public function has_visitor_consent( $settings ) {
		return empty( $settings['require_visitor_consent'] );
	}

	/**
	 * Enqueue either embed.js (when opted-in and consented) or the local consent gate.
	 *
	 * @return void
	 */
	public function maybe_enqueue_embed() {
		if ( ! $this->should_load_embed() ) {
			return;
		}

		if ( $this->has_existing_embed_script() ) {
			return;
		}

		$settings             = $this->settings->get_settings();
		$site_id              = (string) $settings['site_id'];
		$this->active_site_id = $site_id;

		if ( ! $this->has_visitor_consent( $settings ) ) {
			$this->enqueue_consent_gate( $settings );
			self::$enqueued = true;
			return;
		}

		$args = version_compare( get_bloginfo( 'version' ), '6.3', '>=' )
			? array(
				'in_footer' => true,
				'strategy'  => 'defer',
			)
			: true;

		// Use null version so the official embed.js URL is loaded without a synthetic query string.
		wp_register_script(
			self::SCRIPT_HANDLE,
			WEBBRAIN_AI_ASSISTANT_EMBED_URL,
			array(),
			null, // phpcs:ignore WordPress.WP.EnqueuedResourceParameters.MissingVersion
			$args
		);
		wp_enqueue_script( self::SCRIPT_HANDLE );
		self::$enqueued = true;
	}

	/**
	 * Enqueue the local consent gate assets (zero external requests prior to visitor opt-in).
	 *
	 * @param array<string, mixed> $settings Plugin settings.
	 * @return void
	 */
	private function enqueue_consent_gate( $settings ) {
		wp_enqueue_style(
			self::GATE_STYLE_HANDLE,
			WEBBRAIN_AI_ASSISTANT_URL . 'assets/css/consent-gate.css',
			array(),
			WEBBRAIN_AI_ASSISTANT_VERSION
		);

		// Load the consent API first when available, so a stored grant cannot
		// bypass a denial simply because its API script has not initialized yet.
		$dependencies = wp_script_is( 'wp-consent-api', 'registered' ) ? array( 'wp-consent-api' ) : array();
		wp_enqueue_script(
			self::GATE_SCRIPT_HANDLE,
			WEBBRAIN_AI_ASSISTANT_URL . 'assets/js/consent-gate.js',
			$dependencies,
			WEBBRAIN_AI_ASSISTANT_VERSION . '-consent2',
			true
		);

		$custom_label = isset( $settings['visitor_consent_label'] ) ? trim( (string) $settings['visitor_consent_label'] ) : '';
		$button_label = '' !== $custom_label ? $custom_label : __( 'Enable AI Assistant', 'webbrain-ai-assistant-for-websites' );

		$config = array(
			'embedUrl'   => WEBBRAIN_AI_ASSISTANT_EMBED_URL,
			'siteId'     => (string) $settings['site_id'],
			'category'   => (string) $settings['visitor_consent_category'],
			'storageKey' => 'webbrain_ai_assistant_consent_v2_' . (string) $settings['site_id'] . '_' . (string) $settings['visitor_consent_category'],
			'strings'    => array(
				'toggleLabel' => $button_label,
				'title'       => __( 'Load WebBrain AI Assistant?', 'webbrain-ai-assistant-for-websites' ),
				'message'     => __( 'This assistant is provided by WebBrain (sites.webbrain.one). Loading it connects to WebBrain servers. When you ask a question, your message and relevant page content are sent to WebBrain and its configured AI provider. Chats may be saved by the site manager if enabled.', 'webbrain-ai-assistant-for-websites' ),
				'acceptLabel' => __( 'Load Assistant', 'webbrain-ai-assistant-for-websites' ),
				'cancelLabel' => __( 'Not now', 'webbrain-ai-assistant-for-websites' ),
				'privacyText' => __( 'Privacy Policy', 'webbrain-ai-assistant-for-websites' ),
				'privacyUrl'  => WEBBRAIN_AI_ASSISTANT_PRIVACY_URL,
			),
		);

		wp_add_inline_script(
			self::GATE_SCRIPT_HANDLE,
			'window.webbrainAiAssistantGate = ' . wp_json_encode( $config ) . ';',
			'before'
		);
	}

	/**
	 * Add data-site-id and defer attributes to the official embed.js script tag.
	 *
	 * @param string $tag    Generated script tag HTML.
	 * @param string $handle Registered script handle.
	 * @return string
	 */
	public function add_embed_script_attributes( $tag, $handle ) {
		if ( self::SCRIPT_HANDLE !== $handle ) {
			return $tag;
		}

		$site_id = $this->active_site_id;
		if ( '' === $site_id ) {
			$settings = $this->settings->get_settings();
			$site_id  = isset( $settings['site_id'] ) ? (string) $settings['site_id'] : '';
		}

		if ( ! WebBrain_AI_Assistant_Settings::is_valid_site_id( $site_id ) ) {
			return '';
		}

		if ( class_exists( 'WP_HTML_Tag_Processor' ) ) {
			$processor = new WP_HTML_Tag_Processor( $tag );
			if ( $processor->next_tag( 'script' ) ) {
				$processor->set_attribute( 'data-site-id', $site_id );
				$processor->set_attribute( 'defer', true );
				return $processor->get_updated_html();
			}
		}

		// Fallback for WordPress 6.0–6.1 without WP_HTML_Tag_Processor.
		$attrs = '';
		if ( false === stripos( $tag, 'data-site-id=' ) ) {
			$attrs .= ' data-site-id="' . esc_attr( $site_id ) . '"';
		}
		if ( ! preg_match( '/\bdefer(?:\s|=|>)/i', $tag ) ) {
			$attrs .= ' defer';
		}

		if ( '' === $attrs ) {
			return $tag;
		}

		return (string) preg_replace( '/<script\b/i', '<script' . $attrs, $tag, 1 );
	}
}
