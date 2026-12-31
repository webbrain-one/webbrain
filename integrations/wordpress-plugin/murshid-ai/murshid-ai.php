<?php
/**
 * Plugin Name:       Murshid AI – AI Assistant for Websites
 * Plugin URI:        https://www.webbrain.one/websites/
 * Description:       Add a visitor-facing AI assistant powered by WebBrain for Websites to explain and answer questions about the page visitors are reading.
 * Version:           1.0.2
 * Requires at least: 6.0
 * Requires PHP:      7.4
 * Author:            Emre Sokullu
 * Author URI:        https://emresokullu.com
 * License:           GPL v2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       murshid-ai
 * Domain Path:       /languages
 *
 * @package Murshid_AI
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'MURSHID_AI_VERSION', '1.0.2' );
define( 'MURSHID_AI_FILE', __FILE__ );
define( 'MURSHID_AI_DIR', plugin_dir_path( __FILE__ ) );
define( 'MURSHID_AI_URL', plugin_dir_url( __FILE__ ) );
define( 'MURSHID_AI_OPTION_KEY', 'murshid_ai_settings' );
define( 'MURSHID_AI_LEGACY_OPTION_KEY', 'webbrain_ai_assistant_settings' );
define( 'MURSHID_AI_EMBED_URL', 'https://sites.webbrain.one/embed.js' );
define( 'MURSHID_AI_DASHBOARD_URL', 'https://sites.webbrain.one/dashboard' );
define( 'MURSHID_AI_DOCS_URL', 'https://www.webbrain.one/docs/websites/' );
define( 'MURSHID_AI_PRIVACY_URL', 'https://www.webbrain.one/privacy' );
define( 'MURSHID_AI_TERMS_URL', 'https://www.webbrain.one/terms' );
define( 'MURSHID_AI_PRIVACY_DOCS_URL', 'https://www.webbrain.one/docs/websites/#privacy' );
define( 'MURSHID_AI_LICENSE_URL', 'https://github.com/webbrain-one/webbrain/blob/main/LICENSE' );

require_once MURSHID_AI_DIR . 'includes/class-settings.php';
require_once MURSHID_AI_DIR . 'includes/class-embed.php';
require_once MURSHID_AI_DIR . 'includes/class-ask-button.php';

/**
 * Prevent two independent plugin paths from registering the same block or embed.
 */
function murshid_ai_legacy_is_active() {
	$legacy_paths = array(
		'webbrain-ai-assistant-for-websites/webbrain-ai-assistant-for-websites.php',
		'webbrain-ai-assistant/webbrain-ai-assistant.php',
	);
	$active = (array) get_option( 'active_plugins', array() );
	if ( is_multisite() ) {
		$active = array_merge( $active, array_keys( (array) get_site_option( 'active_sitewide_plugins', array() ) ) );
	}
	return (bool) array_intersect( $legacy_paths, $active );
}

/**
 * Copy per-site settings once, retaining the original option for rollback.
 *
 * Network activation may not run the activation hook on every site; the
 * bootstrap also initializes the current site before registering hooks.
 */
function murshid_ai_maybe_migrate_settings() {
	if ( false !== get_option( MURSHID_AI_OPTION_KEY ) ) {
		return;
	}
	$legacy = get_option( MURSHID_AI_LEGACY_OPTION_KEY );
	add_option(
		MURSHID_AI_OPTION_KEY,
		is_array( $legacy ) ? $legacy : Murshid_AI_Settings::get_defaults(),
		'',
		'no'
	);
}

/**
 * Initialize default disabled options on fresh activation without external requests.
 */
function murshid_ai_activate() {
	if ( murshid_ai_legacy_is_active() ) {
		wp_die( esc_html__( 'Deactivate the previous WordPress AI assistant plugin before activating Murshid AI. Do not uninstall it before migrating settings.', 'murshid-ai' ) );
	}
	murshid_ai_maybe_migrate_settings();
}
register_activation_hook( __FILE__, 'murshid_ai_activate' );

/**
 * Show a conflict notice; the existing plugin keeps serving its own configuration.
 */
function murshid_ai_legacy_notice() {
	if ( current_user_can( 'activate_plugins' ) ) {
		echo '<div class="notice notice-warning"><p>' . esc_html__( 'Murshid AI is inactive while the previous WordPress AI assistant plugin is active. Deactivate the previous plugin before migrating settings.', 'murshid-ai' ) . '</p></div>';
	}
}

/**
 * Main plugin bootstrap.
 */
function murshid_ai_init() {
	if ( murshid_ai_legacy_is_active() ) {
		add_action( 'admin_notices', 'murshid_ai_legacy_notice' );
		add_action( 'network_admin_notices', 'murshid_ai_legacy_notice' );
		return;
	}
	murshid_ai_maybe_migrate_settings();
	$settings = new Murshid_AI_Settings();
	$embed    = new Murshid_AI_Embed( $settings );
	$button   = new Murshid_AI_Ask_Button( $embed );

	$settings->init();
	$embed->init();
	$button->init();
}
add_action( 'plugins_loaded', 'murshid_ai_init' );
