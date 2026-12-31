<?php
/**
 * Admin settings, onboarding, validation, and privacy disclosures.
 *
 * @package Murshid_AI
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Manages plugin settings per site (supports WordPress Multisite isolation).
 */
class Murshid_AI_Settings {

	/**
	 * Settings group slug.
	 *
	 * @var string
	 */
	const SETTINGS_GROUP = 'murshid_ai_settings_group';

	/**
	 * Options page slug.
	 *
	 * @var string
	 */
	const PAGE_SLUG = 'murshid-ai';

	/**
	 * Allowed targeting modes.
	 *
	 * @var string[]
	 */
	const TARGETING_MODES = array( 'all', 'posts', 'selected' );

	/**
	 * Allowed WP Consent API categories.
	 *
	 * @var string[]
	 */
	const CONSENT_CATEGORIES = array( 'preferences', 'functional', 'marketing' );

	/**
	 * Site ID validation regex.
	 *
	 * @var string
	 */
	const SITE_ID_PATTERN = '/^[A-Za-z0-9][A-Za-z0-9_-]{2,127}$/';

	/**
	 * Register hooks.
	 *
	 * @return void
	 */
	public function init() {
		add_action( 'admin_menu', array( $this, 'add_options_page' ) );
		add_action( 'admin_init', array( $this, 'register_settings' ) );
		add_action( 'admin_init', array( $this, 'register_privacy_policy_content' ) );
		add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_admin_assets' ) );
		add_filter(
			'plugin_action_links_' . plugin_basename( MURSHID_AI_FILE ),
			array( $this, 'add_plugin_action_links' )
		);
	}

	/**
	 * Default per-site settings.
	 *
	 * @return array<string, mixed>
	 */
	public static function get_defaults() {
		return array(
			'enabled'                  => false,
			'external_service_consent' => false,
			'site_id'                  => '',
			'targeting_mode'           => 'all',
			'selected_page_ids'        => array(),
			'require_visitor_consent'  => false,
			'visitor_consent_category' => 'preferences',
			'visitor_consent_label'    => '',
		);
	}

	/**
	 * Validate a WebBrain Site ID string.
	 *
	 * @param string $site_id Raw or trimmed site ID.
	 * @return bool
	 */
	public static function is_valid_site_id( $site_id ) {
		if ( ! is_string( $site_id ) || '' === $site_id ) {
			return false;
		}
		return 1 === preg_match( self::SITE_ID_PATTERN, $site_id );
	}

	/**
	 * Retrieve merged per-site settings.
	 *
	 * Uses get_option() so each site in WordPress Multisite stays isolated.
	 *
	 * @return array<string, mixed>
	 */
	public function get_settings() {
		$saved    = get_option( MURSHID_AI_OPTION_KEY, array() );
		$defaults = self::get_defaults();

		if ( ! is_array( $saved ) ) {
			return $defaults;
		}

		$merged = wp_parse_args( $saved, $defaults );

		$merged['enabled']                  = ! empty( $merged['enabled'] );
		$merged['external_service_consent'] = ! empty( $merged['external_service_consent'] );
		$merged['site_id']                  = is_string( $merged['site_id'] ) ? trim( $merged['site_id'] ) : '';
		$merged['targeting_mode']           = in_array( $merged['targeting_mode'], self::TARGETING_MODES, true ) ? $merged['targeting_mode'] : 'all';
		$merged['selected_page_ids']        = array_values( array_unique( array_filter( array_map( 'absint', (array) $merged['selected_page_ids'] ) ) ) );
		$merged['require_visitor_consent']  = ! empty( $merged['require_visitor_consent'] );
		$merged['visitor_consent_category'] = in_array( $merged['visitor_consent_category'], self::CONSENT_CATEGORIES, true ) ? $merged['visitor_consent_category'] : 'preferences';
		$merged['visitor_consent_label']    = is_string( $merged['visitor_consent_label'] ) ? trim( $merged['visitor_consent_label'] ) : '';

		return $merged;
	}

	/**
	 * Add Settings → Murshid AI link in wp-admin.
	 *
	 * @return void
	 */
	public function add_options_page() {
		add_options_page(
			__( 'Murshid AI – AI Assistant for Websites', 'murshid-ai' ),
			__( 'Murshid AI', 'murshid-ai' ),
			'manage_options',
			self::PAGE_SLUG,
			array( $this, 'render_settings_page' )
		);
	}

	/**
	 * Add a Settings link on the Plugins list table.
	 *
	 * @param string[] $links Existing action links.
	 * @return string[]
	 */
	public function add_plugin_action_links( $links ) {
		$settings_url = admin_url( 'options-general.php?page=' . self::PAGE_SLUG );
		$link         = sprintf(
			'<a href="%s">%s</a>',
			esc_url( $settings_url ),
			esc_html__( 'Settings', 'murshid-ai' )
		);
		array_unshift( $links, $link );
		return $links;
	}

	/**
	 * Enqueue admin styles and script only on the plugin's settings screen.
	 *
	 * @param string $hook_suffix Current admin page hook suffix.
	 * @return void
	 */
	public function enqueue_admin_assets( $hook_suffix ) {
		if ( 'settings_page_' . self::PAGE_SLUG !== $hook_suffix ) {
			return;
		}

		wp_enqueue_style(
			'webbrain-ai-assistant-admin',
			MURSHID_AI_URL . 'assets/css/admin.css',
			array(),
			MURSHID_AI_VERSION
		);

		wp_enqueue_script(
			'webbrain-ai-assistant-admin',
			MURSHID_AI_URL . 'assets/js/admin.js',
			array(),
			MURSHID_AI_VERSION,
			true
		);
	}

	/**
	 * Register settings, sections, and fields via the native Settings API.
	 *
	 * @return void
	 */
	public function register_settings() {
		register_setting(
			self::SETTINGS_GROUP,
			MURSHID_AI_OPTION_KEY,
			array(
				'type'              => 'array',
				'sanitize_callback' => array( $this, 'sanitize_settings' ),
				'default'           => self::get_defaults(),
			)
		);

		add_settings_section(
			'webbrain_ai_assistant_connection',
			__( 'Connection & Opt-In', 'murshid-ai' ),
			array( $this, 'render_connection_section_intro' ),
			self::PAGE_SLUG
		);

		add_settings_field(
			'webbrain_ai_assistant_enabled',
			__( 'Enable Assistant', 'murshid-ai' ),
			array( $this, 'field_enabled' ),
			self::PAGE_SLUG,
			'webbrain_ai_assistant_connection'
		);

		add_settings_field(
			'webbrain_ai_assistant_site_id',
			__( 'WebBrain Site ID', 'murshid-ai' ),
			array( $this, 'field_site_id' ),
			self::PAGE_SLUG,
			'webbrain_ai_assistant_connection'
		);

		add_settings_field(
			'webbrain_ai_assistant_consent',
			__( 'External Service Consent', 'murshid-ai' ),
			array( $this, 'field_external_service_consent' ),
			self::PAGE_SLUG,
			'webbrain_ai_assistant_connection'
		);

		add_settings_section(
			'webbrain_ai_assistant_targeting',
			__( 'Page Targeting', 'murshid-ai' ),
			array( $this, 'render_targeting_section_intro' ),
			self::PAGE_SLUG
		);

		add_settings_field(
			'webbrain_ai_assistant_targeting_mode',
			__( 'Where to Load', 'murshid-ai' ),
			array( $this, 'field_targeting_mode' ),
			self::PAGE_SLUG,
			'webbrain_ai_assistant_targeting'
		);

		add_settings_field(
			'webbrain_ai_assistant_selected_pages',
			__( 'Selected Pages', 'murshid-ai' ),
			array( $this, 'field_selected_pages' ),
			self::PAGE_SLUG,
			'webbrain_ai_assistant_targeting'
		);

		add_settings_section(
			'webbrain_ai_assistant_visitor_consent',
			__( 'Visitor Consent Controls', 'murshid-ai' ),
			array( $this, 'render_visitor_consent_section_intro' ),
			self::PAGE_SLUG
		);

		add_settings_field(
			'webbrain_ai_assistant_require_visitor_consent',
			__( 'Load After Consent', 'murshid-ai' ),
			array( $this, 'field_require_visitor_consent' ),
			self::PAGE_SLUG,
			'webbrain_ai_assistant_visitor_consent'
		);

		add_settings_field(
			'webbrain_ai_assistant_visitor_consent_category',
			__( 'WP Consent API Category', 'murshid-ai' ),
			array( $this, 'field_visitor_consent_category' ),
			self::PAGE_SLUG,
			'webbrain_ai_assistant_visitor_consent'
		);

		add_settings_field(
			'webbrain_ai_assistant_visitor_consent_label',
			__( 'Consent Prompt Button Label', 'murshid-ai' ),
			array( $this, 'field_visitor_consent_label' ),
			self::PAGE_SLUG,
			'webbrain_ai_assistant_visitor_consent'
		);
	}

	/**
	 * Validate and sanitize settings input before saving.
	 *
	 * @param mixed $input Raw submitted option array.
	 * @return array<string, mixed>
	 */
	public function sanitize_settings( $input ) {
		if ( ! current_user_can( 'manage_options' ) ) {
			return $this->get_settings();
		}

		$previous = $this->get_settings();
		$defaults = self::get_defaults();

		if ( ! is_array( $input ) ) {
			return $defaults;
		}

		$output = $defaults;

		// Site ID validation.
		$raw_site_id = isset( $input['site_id'] ) && is_string( $input['site_id'] )
			? trim( sanitize_text_field( wp_unslash( $input['site_id'] ) ) )
			: '';

		if ( '' === $raw_site_id ) {
			$output['site_id'] = '';
		} elseif ( self::is_valid_site_id( $raw_site_id ) ) {
			$output['site_id'] = $raw_site_id;
			if ( 0 !== strpos( $raw_site_id, 'site_' ) ) {
				add_settings_error(
					MURSHID_AI_OPTION_KEY,
					'webbrain_site_id_prefix_notice',
					__( 'Site ID saved. Note: Site IDs created in the WebBrain dashboard typically start with "site_". Double-check your ID if the launcher does not appear.', 'murshid-ai' ),
					'info'
				);
			}
		} else {
			$output['site_id'] = $previous['site_id'];
			add_settings_error(
				MURSHID_AI_OPTION_KEY,
				'webbrain_invalid_site_id',
				__( 'Invalid Site ID. Enter only your WebBrain Site ID (for example, site_abc123), not a URL or script tag.', 'murshid-ai' ),
				'error'
			);
		}

		// Explicit admin opt-in consent.
		$output['external_service_consent'] = ! empty( $input['external_service_consent'] );

		// Enabled flag requires both valid Site ID and explicit consent.
		$wants_enabled = ! empty( $input['enabled'] );
		if ( $wants_enabled ) {
			if ( '' === $output['site_id'] || ! self::is_valid_site_id( $output['site_id'] ) ) {
				$output['enabled'] = false;
				add_settings_error(
					MURSHID_AI_OPTION_KEY,
					'webbrain_missing_site_id',
					__( 'The assistant could not be enabled because a valid WebBrain Site ID is required.', 'murshid-ai' ),
					'error'
				);
			} elseif ( ! $output['external_service_consent'] ) {
				$output['enabled'] = false;
				add_settings_error(
					MURSHID_AI_OPTION_KEY,
					'webbrain_missing_consent',
					__( 'The assistant could not be enabled until you confirm the external service processing disclosure.', 'murshid-ai' ),
					'error'
				);
			} else {
				$output['enabled'] = true;
			}
		} else {
			$output['enabled'] = false;
		}

		// Page targeting.
		$raw_mode                 = isset( $input['targeting_mode'] ) && is_string( $input['targeting_mode'] ) ? sanitize_key( wp_unslash( $input['targeting_mode'] ) ) : 'all';
		$output['targeting_mode'] = in_array( $raw_mode, self::TARGETING_MODES, true ) ? $raw_mode : 'all';

		if ( isset( $input['selected_page_ids'] ) && is_array( $input['selected_page_ids'] ) ) {
			$page_ids = array();
			foreach ( $input['selected_page_ids'] as $page_id ) {
				$id = absint( $page_id );
				if ( $id > 0 && 'page' === get_post_type( $id ) ) {
					$page_ids[] = $id;
				}
			}
			$output['selected_page_ids'] = array_values( array_unique( $page_ids ) );
		}

		// Visitor consent controls.
		$output['require_visitor_consent'] = ! empty( $input['require_visitor_consent'] );

		$raw_category                       = isset( $input['visitor_consent_category'] ) && is_string( $input['visitor_consent_category'] ) ? sanitize_key( wp_unslash( $input['visitor_consent_category'] ) ) : 'preferences';
		$output['visitor_consent_category'] = in_array( $raw_category, self::CONSENT_CATEGORIES, true ) ? $raw_category : 'preferences';

		$raw_label = isset( $input['visitor_consent_label'] ) && is_string( $input['visitor_consent_label'] )
			? trim( sanitize_text_field( wp_unslash( $input['visitor_consent_label'] ) ) )
			: '';
		if ( function_exists( 'mb_substr' ) ) {
			$raw_label = mb_substr( $raw_label, 0, 120 );
		} else {
			$raw_label = substr( $raw_label, 0, 120 );
		}
		$output['visitor_consent_label'] = $raw_label;

		return $output;
	}

	/**
	 * Add suggested privacy policy text to Tools → Site Health / Privacy → Policy Guide.
	 *
	 * @return void
	 */
	public function register_privacy_policy_content() {
		if ( ! function_exists( 'wp_add_privacy_policy_content' ) ) {
			return;
		}

		$content = sprintf(
			'<h2>%1$s</h2>' .
			'<p>%2$s</p>' .
			'<p>%3$s</p>' .
			'<p>%4$s</p>' .
			'<p>%5$s</p>',
			esc_html__( 'Murshid AI – AI Assistant for Websites', 'murshid-ai' ),
			esc_html__( 'When enabled, this website loads the WebBrain for Websites embed script from https://sites.webbrain.one/embed.js to provide a visitor-facing AI assistant that can answer questions about the page being viewed. This is a hosted external service, not a local-only widget.', 'murshid-ai' ),
			esc_html__( 'On pages where the assistant loads, the browser fetches public widget configuration from sites.webbrain.one (and may send a one-time installation confirmation if pending). No AI question is sent automatically on page load.', 'murshid-ai' ),
			esc_html__( 'When a visitor submits a question, the visitor message, current conversation context, page URL and title, and relevant page content (read as an accessibility tree with password, hidden, and credential field values redacted) are transmitted to sites.webbrain.one and forwarded to the AI model provider configured for the site.', 'murshid-ai' ),
			sprintf(
				wp_kses(
					/* translators: 1: Privacy policy link, 2: Terms of Service link, 3: Documentation privacy link */
					__( 'By default, WebBrain keeps usage counts and saves visitor messages and replies so authorized site managers can review Chat History in the WebBrain dashboard (site managers can turn off future saving under Settings → Save visitor chats). Review the <a href="%1$s" target="_blank" rel="noopener noreferrer">WebBrain Privacy Policy</a>, <a href="%2$s" target="_blank" rel="noopener noreferrer">Terms of Service</a>, and <a href="%3$s" target="_blank" rel="noopener noreferrer">WebBrain for Websites privacy documentation</a> for full details.', 'murshid-ai' ),
					array(
						'a' => array(
							'href'   => array(),
							'target' => array(),
							'rel'    => array(),
						),
					)
				),
				esc_url( MURSHID_AI_PRIVACY_URL ),
				esc_url( MURSHID_AI_TERMS_URL ),
				esc_url( MURSHID_AI_PRIVACY_DOCS_URL )
			)
		);

		wp_add_privacy_policy_content(
			__( 'Murshid AI – AI Assistant for Websites', 'murshid-ai' ),
			$content
		);
	}

	/**
	 * Intro copy for Connection & Opt-In section.
	 *
	 * @return void
	 */
	public function render_connection_section_intro() {
		echo '<p>' . esc_html__( 'No external scripts or network requests are made until you provide a valid Site ID, confirm the disclosure below, and enable the assistant.', 'murshid-ai' ) . '</p>';
	}

	/**
	 * Intro copy for Page Targeting section.
	 *
	 * @return void
	 */
	public function render_targeting_section_intro() {
		echo '<p>' . esc_html__( 'Choose which public pages should load the WebBrain assistant. Admin screens, login/registration pages, previews, private or password-protected content, and WooCommerce checkout/account pages are always excluded by default.', 'murshid-ai' ) . '</p>';
	}

	/**
	 * Intro copy for Visitor Consent section.
	 *
	 * @return void
	 */
	public function render_visitor_consent_section_intro() {
		echo '<p>' . esc_html__( 'Optionally hold back the external embed.js script until the visitor explicitly approves loading. The local gate also honors affirmative WP Consent API grants in opt-in mode.', 'murshid-ai' ) . '</p>';
	}

	/**
	 * Render Enable Assistant checkbox.
	 *
	 * @return void
	 */
	public function field_enabled() {
		$settings = $this->get_settings();
		$name     = MURSHID_AI_OPTION_KEY . '[enabled]';
		?>
		<label for="webbrain_ai_assistant_enabled">
			<input
				type="checkbox"
				id="webbrain_ai_assistant_enabled"
				name="<?php echo esc_attr( $name ); ?>"
				value="1"
				<?php checked( $settings['enabled'] ); ?>
			/>
			<?php esc_html_e( 'Load the Murshid AI assistant on matching public pages', 'murshid-ai' ); ?>
		</label>
		<p class="description">
			<?php esc_html_e( 'Disabled by default after installation. Requires both a valid Site ID and external service consent.', 'murshid-ai' ); ?>
		</p>
		<?php
	}

	/**
	 * Render Site ID input.
	 *
	 * @return void
	 */
	public function field_site_id() {
		$settings = $this->get_settings();
		$name     = MURSHID_AI_OPTION_KEY . '[site_id]';
		?>
		<input
			type="text"
			id="webbrain_ai_assistant_site_id"
			name="<?php echo esc_attr( $name ); ?>"
			value="<?php echo esc_attr( $settings['site_id'] ); ?>"
			class="regular-text code"
			placeholder="site_abc123"
			autocomplete="off"
			spellcheck="false"
		/>
		<p class="description">
			<?php
			printf(
				wp_kses(
					/* translators: %s: WebBrain dashboard URL */
					__( 'Copy your Site ID from Settings or Install in the <a href="%s" target="_blank" rel="noopener noreferrer">WebBrain dashboard</a>. Paste only the ID, not the full script tag.', 'murshid-ai' ),
					array(
						'a' => array(
							'href'   => array(),
							'target' => array(),
							'rel'    => array(),
						),
					)
				),
				esc_url( MURSHID_AI_DASHBOARD_URL )
			);
			?>
		</p>
		<?php
	}

	/**
	 * Render explicit external service opt-in consent checkbox.
	 *
	 * @return void
	 */
	public function field_external_service_consent() {
		$settings = $this->get_settings();
		$name     = MURSHID_AI_OPTION_KEY . '[external_service_consent]';
		?>
		<label for="webbrain_ai_assistant_consent">
			<input
				type="checkbox"
				id="webbrain_ai_assistant_consent"
				name="<?php echo esc_attr( $name ); ?>"
				value="1"
				<?php checked( $settings['external_service_consent'] ); ?>
			/>
			<?php esc_html_e( 'I understand WebBrain for Websites is a hosted external service (sites.webbrain.one) and consent to loading embed.js and sending visitor questions and page context when visitors interact with it.', 'murshid-ai' ); ?>
		</label>
		<p class="description">
			<?php esc_html_e( 'This widget is not local-only. See the full hosted processing and chat history disclosure below.', 'murshid-ai' ); ?>
		</p>
		<?php
	}

	/**
	 * Render Page Targeting radio choices.
	 *
	 * @return void
	 */
	public function field_targeting_mode() {
		$settings = $this->get_settings();
		$name     = MURSHID_AI_OPTION_KEY . '[targeting_mode]';
		$choices  = array(
			'all'      => array(
				'label' => __( 'All public pages', 'murshid-ai' ),
				'desc'  => __( 'Loads on public posts, pages, archives, and front page (excluding default protected contexts).', 'murshid-ai' ),
			),
			'posts'    => array(
				'label' => __( 'Posts only', 'murshid-ai' ),
				'desc'  => __( 'Loads only on single published blog posts.', 'murshid-ai' ),
			),
			'selected' => array(
				'label' => __( 'Selected pages only', 'murshid-ai' ),
				'desc'  => __( 'Loads only on the specific published pages checked below.', 'murshid-ai' ),
			),
		);
		?>
		<fieldset id="webbrain-targeting-modes">
			<legend class="screen-reader-text"><?php esc_html_e( 'Page targeting mode', 'murshid-ai' ); ?></legend>
			<?php foreach ( $choices as $mode => $info ) : ?>
				<label class="webbrain-radio-option">
					<input
						type="radio"
						name="<?php echo esc_attr( $name ); ?>"
						value="<?php echo esc_attr( $mode ); ?>"
						<?php checked( $settings['targeting_mode'], $mode ); ?>
					/>
					<strong><?php echo esc_html( $info['label'] ); ?></strong>
					<span class="description"> — <?php echo esc_html( $info['desc'] ); ?></span>
				</label><br />
			<?php endforeach; ?>
		</fieldset>
		<?php
	}

	/**
	 * Render checkbox list of published pages for "Selected pages only" mode.
	 *
	 * @return void
	 */
	public function field_selected_pages() {
		$settings = $this->get_settings();
		$selected = $settings['selected_page_ids'];
		$name     = MURSHID_AI_OPTION_KEY . '[selected_page_ids][]';
		$pages    = get_pages(
			array(
				'post_status' => 'publish',
				'sort_column' => 'post_title',
				'sort_order'  => 'ASC',
			)
		);
		?>
		<div id="webbrain-selected-pages-wrap" class="webbrain-selected-pages">
			<?php if ( empty( $pages ) ) : ?>
				<p class="description"><?php esc_html_e( 'No published pages found yet.', 'murshid-ai' ); ?></p>
			<?php else : ?>
				<div class="webbrain-page-checklist">
					<?php foreach ( $pages as $page ) : ?>
						<?php
						$page_id = (int) $page->ID;
						$title   = '' !== trim( $page->post_title ) ? $page->post_title : sprintf(
							/* translators: %d: post ID */
							__( '(no title — #%d)', 'murshid-ai' ),
							$page_id
						);
						?>
						<label>
							<input
								type="checkbox"
								name="<?php echo esc_attr( $name ); ?>"
								value="<?php echo esc_attr( (string) $page_id ); ?>"
								<?php checked( in_array( $page_id, $selected, true ) ); ?>
							/>
							<?php echo esc_html( $title ); ?>
						</label>
					<?php endforeach; ?>
				</div>
			<?php endif; ?>
			<p class="description">
				<?php esc_html_e( 'Used when "Selected pages only" is chosen above. WooCommerce checkout and account pages remain excluded even if selected.', 'murshid-ai' ); ?>
			</p>
		</div>
		<?php
	}

	/**
	 * Render Require Visitor Consent checkbox.
	 *
	 * @return void
	 */
	public function field_require_visitor_consent() {
		$settings = $this->get_settings();
		$name     = MURSHID_AI_OPTION_KEY . '[require_visitor_consent]';
		?>
		<label for="webbrain_ai_assistant_require_visitor_consent">
			<input
				type="checkbox"
				id="webbrain_ai_assistant_require_visitor_consent"
				name="<?php echo esc_attr( $name ); ?>"
				value="1"
				<?php checked( $settings['require_visitor_consent'] ); ?>
			/>
			<?php esc_html_e( 'Wait for visitor consent before loading embed.js', 'murshid-ai' ); ?>
		</label>
		<p class="description">
			<?php esc_html_e( 'No request goes to sites.webbrain.one until the visitor approves the local prompt or the selected WP Consent API category has affirmative consent in opt-in mode.', 'murshid-ai' ); ?>
		</p>
		<?php
	}

	/**
	 * Render WP Consent API category selector.
	 *
	 * @return void
	 */
	public function field_visitor_consent_category() {
		$settings   = $this->get_settings();
		$name       = MURSHID_AI_OPTION_KEY . '[visitor_consent_category]';
		$categories = array(
			'preferences' => __( 'Preferences (recommended)', 'murshid-ai' ),
			'functional'  => __( 'Functional', 'murshid-ai' ),
			'marketing'   => __( 'Marketing', 'murshid-ai' ),
		);
		?>
		<select id="webbrain_ai_assistant_visitor_consent_category" name="<?php echo esc_attr( $name ); ?>">
			<?php foreach ( $categories as $value => $label ) : ?>
				<option value="<?php echo esc_attr( $value ); ?>" <?php selected( $settings['visitor_consent_category'], $value ); ?>>
					<?php echo esc_html( $label ); ?>
				</option>
			<?php endforeach; ?>
		</select>
		<p class="description">
			<?php
			if ( function_exists( 'wp_has_consent' ) ) {
				esc_html_e( 'WP Consent API detected. Only affirmative consent in opt-in mode automatically unlocks the assistant; default allowances do not.', 'murshid-ai' );
			} else {
				esc_html_e( 'Used with the WP Consent API in opt-in mode. Otherwise, visitors must approve the local click-to-load prompt.', 'murshid-ai' );
			}
			?>
		</p>
		<?php
	}

	/**
	 * Render custom consent prompt button label field.
	 *
	 * @return void
	 */
	public function field_visitor_consent_label() {
		$settings = $this->get_settings();
		$name     = MURSHID_AI_OPTION_KEY . '[visitor_consent_label]';
		?>
		<input
			type="text"
			id="webbrain_ai_assistant_visitor_consent_label"
			name="<?php echo esc_attr( $name ); ?>"
			value="<?php echo esc_attr( $settings['visitor_consent_label'] ); ?>"
			class="regular-text"
			maxlength="120"
			placeholder="<?php esc_attr_e( 'Enable AI Assistant', 'murshid-ai' ); ?>"
		/>
		<p class="description">
			<?php esc_html_e( 'Optional label for the local floating consent button shown before embed.js loads. Leave blank to use the default text.', 'murshid-ai' ); ?>
		</p>
		<?php
	}

	/**
	 * Render the Settings → Murshid AI page.
	 *
	 * @return void
	 */
	public function render_settings_page() {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}

		$settings  = $this->get_settings();
		$is_active = $settings['enabled'] && $settings['external_service_consent'] && self::is_valid_site_id( $settings['site_id'] );
		$status_class = $is_active ? 'is-active' : ( '' === $settings['site_id'] ? 'is-setup' : 'is-disabled' );
		?>
		<div class="wrap webbrain-settings-wrap">
			<h1><?php esc_html_e( 'Murshid AI – AI Assistant for Websites', 'murshid-ai' ); ?></h1>
			<p class="webbrain-subtitle">
				<?php esc_html_e( 'Give visitors an AI assistant powered by the official WebBrain for Websites embed service to explain and answer questions about the page they are reading.', 'murshid-ai' ); ?>
			</p>

			<div class="webbrain-status-banner <?php echo esc_attr( $status_class ); ?>">
				<span class="webbrain-status-dot" aria-hidden="true"></span>
				<div>
					<?php if ( $is_active ) : ?>
						<strong><?php esc_html_e( 'Assistant is Active', 'murshid-ai' ); ?></strong>
						<p>
							<?php
							printf(
								/* translators: %s: configured WebBrain site ID */
								esc_html__( 'Connected to Site ID %s. Appearance, starter questions, Ask/Act mode, and chat saving are managed in your WebBrain dashboard.', 'murshid-ai' ),
								'<code>' . esc_html( $settings['site_id'] ) . '</code>'
							);
							?>
						</p>
					<?php elseif ( '' === $settings['site_id'] ) : ?>
						<strong><?php esc_html_e( 'Setup Required — Assistant Disabled', 'murshid-ai' ); ?></strong>
						<p><?php esc_html_e( 'No external scripts are loaded. Follow the 3 steps below to connect your WebBrain site and opt in.', 'murshid-ai' ); ?></p>
					<?php else : ?>
						<strong><?php esc_html_e( 'Assistant is Disabled', 'murshid-ai' ); ?></strong>
						<p><?php esc_html_e( 'No external scripts are loaded on public pages until you confirm consent and enable the assistant.', 'murshid-ai' ); ?></p>
					<?php endif; ?>
				</div>
				<a class="button button-secondary" href="<?php echo esc_url( MURSHID_AI_DASHBOARD_URL ); ?>" target="_blank" rel="noopener noreferrer">
					<?php esc_html_e( 'Open WebBrain Dashboard', 'murshid-ai' ); ?>
				</a>
			</div>

			<?php if ( is_multisite() ) : ?>
				<div class="notice notice-info inline">
					<p>
						<?php
						printf(
							/* translators: %d: current blog/site ID */
							esc_html__( 'WordPress Multisite detected: these settings apply only to this site (Site ID %d). Other sites in your network maintain their own separate WebBrain Site ID and opt-in status.', 'murshid-ai' ),
							(int) get_current_blog_id()
						);
						?>
					</p>
				</div>
			<?php endif; ?>

			<div class="webbrain-card">
				<h2><?php esc_html_e( 'Quick Onboarding (Recommended: Ask-Only Mode)', 'murshid-ai' ); ?></h2>
				<ol class="webbrain-onboarding-steps">
					<li>
						<strong><?php esc_html_e( 'Create your site at sites.webbrain.one', 'murshid-ai' ); ?></strong> —
						<?php
						printf(
							wp_kses(
								/* translators: %s: WebBrain dashboard URL */
								__( 'Open the <a href="%s" target="_blank" rel="noopener noreferrer">WebBrain dashboard</a>, add your site domain, and keep Behavior set to <strong>Ask only</strong> for initial setup. Ask-only mode reads and answers questions about the page without clicking or typing.', 'murshid-ai' ),
								array(
									'a'      => array(
										'href'   => array(),
										'target' => array(),
										'rel'    => array(),
									),
									'strong' => array(),
								)
							),
							esc_url( MURSHID_AI_DASHBOARD_URL )
						);
						?>
					</li>
					<li>
						<strong><?php esc_html_e( 'Paste your Site ID below', 'murshid-ai' ); ?></strong> —
						<?php esc_html_e( 'Copy the Site ID (such as site_abc123) from Settings or Install in your WebBrain dashboard.', 'murshid-ai' ); ?>
					</li>
					<li>
						<strong><?php esc_html_e( 'Review disclosure, opt in, and save', 'murshid-ai' ); ?></strong> —
						<?php esc_html_e( 'Check the external service consent box, enable the assistant, choose target pages, and save changes.', 'murshid-ai' ); ?>
					</li>
				</ol>
				<p class="webbrain-dashboard-note">
					<strong><?php esc_html_e( 'Single source of truth:', 'murshid-ai' ); ?></strong>
					<?php esc_html_e( 'Appearance, launcher position and label, greeting, starter questions, site instructions, Highlight to ask, Ask/Act mode, and Chat History saving are configured in the WebBrain dashboard—not duplicated in WordPress. Enable Ask + Act later in the dashboard only if you want visitors to let the assistant fill forms or click buttons.', 'murshid-ai' ); ?>
				</p>
			</div>

			<div class="webbrain-card">
				<form method="post" action="options.php">
					<?php
					settings_fields( self::SETTINGS_GROUP );
					do_settings_sections( self::PAGE_SLUG );
					submit_button( __( 'Save Settings', 'murshid-ai' ) );
					?>
				</form>
			</div>

			<div class="webbrain-grid">
				<div class="webbrain-card">
					<h2><?php esc_html_e( 'Hosted Processing & Privacy Disclosure', 'murshid-ai' ); ?></h2>
					<p>
						<strong><?php esc_html_e( 'This plugin connects to an external hosted service — it is not local-only.', 'murshid-ai' ); ?></strong>
					</p>
					<ul class="webbrain-disclosure-list">
						<li>
							<strong><?php esc_html_e( 'On page load (when enabled):', 'murshid-ai' ); ?></strong>
							<?php esc_html_e( 'Loads embed.js from https://sites.webbrain.one/embed.js and fetches your site’s public widget configuration from sites.webbrain.one (plus a one-time installation-check ping if pending). No AI question is sent automatically on page load.', 'murshid-ai' ); ?>
						</li>
						<li>
							<strong><?php esc_html_e( 'When a visitor asks a question:', 'murshid-ai' ); ?></strong>
							<?php esc_html_e( 'Sends the visitor’s message, active conversation history, current page URL and title, and parts of the page read as an accessibility tree to sites.webbrain.one and on to the AI model provider configured for your site. Password, hidden, and credential field values are redacted before sending.', 'murshid-ai' ); ?>
						</li>
						<li>
							<strong><?php esc_html_e( 'Chat history behavior:', 'murshid-ai' ); ?></strong>
							<?php esc_html_e( 'WebBrain keeps usage counts and, by default, saves visitor messages and replies for authorized site managers to review in Chat History. Site managers can turn off future saving in the WebBrain dashboard under Settings → Save visitor chats. While chat saving is on, the widget displays a notice to visitors.', 'murshid-ai' ); ?>
						</li>
						<li>
							<strong><?php esc_html_e( 'Default exclusions:', 'murshid-ai' ); ?></strong>
							<?php esc_html_e( 'Never loads inside wp-admin, login/registration pages, previews, drafts/private posts, password-protected content, REST/AJAX/cron requests, feeds, or WooCommerce checkout and account pages.', 'murshid-ai' ); ?>
						</li>
					</ul>
					<p class="webbrain-legal-links">
						<a href="<?php echo esc_url( MURSHID_AI_PRIVACY_URL ); ?>" target="_blank" rel="noopener noreferrer"><?php esc_html_e( 'Privacy Policy', 'murshid-ai' ); ?></a>
						&middot;
						<a href="<?php echo esc_url( MURSHID_AI_TERMS_URL ); ?>" target="_blank" rel="noopener noreferrer"><?php esc_html_e( 'Terms of Service', 'murshid-ai' ); ?></a>
						&middot;
						<a href="<?php echo esc_url( MURSHID_AI_PRIVACY_DOCS_URL ); ?>" target="_blank" rel="noopener noreferrer"><?php esc_html_e( 'Websites Privacy & Safety Docs', 'murshid-ai' ); ?></a>
						&middot;
						<a href="<?php echo esc_url( MURSHID_AI_DOCS_URL ); ?>" target="_blank" rel="noopener noreferrer"><?php esc_html_e( 'Documentation', 'murshid-ai' ); ?></a>
						&middot;
						<a href="<?php echo esc_url( MURSHID_AI_LICENSE_URL ); ?>" target="_blank" rel="noopener noreferrer"><?php esc_html_e( 'Embed Widget License (GPL-3.0)', 'murshid-ai' ); ?></a>
					</p>
				</div>

				<div class="webbrain-card">
					<h2><?php esc_html_e( 'Optional “Ask About This Page” Button', 'murshid-ai' ); ?></h2>
					<p><?php esc_html_e( 'Add explicit visitor-triggered buttons inside any post or page using either the Gutenberg block or shortcode. Buttons use WebBrain’s read-only data-webbrain-ask API and never trigger AI requests on page load.', 'murshid-ai' ); ?></p>
					<p><strong><?php esc_html_e( 'Gutenberg Block:', 'murshid-ai' ); ?></strong> <?php esc_html_e( 'Search for “Murshid AI Ask Button” in the block inserter.', 'murshid-ai' ); ?></p>
					<p><strong><?php esc_html_e( 'Shortcode:', 'murshid-ai' ); ?></strong></p>
					<pre class="webbrain-code-sample">[murshid_ask label="Ask about this page" question="Summarize the key points on this page."]</pre>
					<p class="description">
						<?php esc_html_e( 'Buttons are automatically hidden on excluded pages or when the assistant is disabled.', 'murshid-ai' ); ?>
					</p>
				</div>
			</div>
		</div>
		<?php
	}
}
