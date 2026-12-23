<?php
/**
 * Plugin Name:       WebBrain – AI Assistant for Websites
 * Plugin URI:        https://www.webbrain.one/websites/
 * Description:       Add a visitor-facing AI assistant powered by WebBrain for Websites to explain and answer questions about the page visitors are reading.
 * Version:           1.0.0
 * Requires at least: 6.0
 * Requires PHP:      7.4
 * Author:            Emre Sokullu
 * Author URI:        https://emresokullu.com
 * License:           GPL v2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       webbrain-ai-assistant-for-websites
 * Domain Path:       /languages
 *
 * @package WebBrain_AI_Assistant
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'WEBBRAIN_AI_ASSISTANT_VERSION', '1.0.0' );
define( 'WEBBRAIN_AI_ASSISTANT_FILE', __FILE__ );
define( 'WEBBRAIN_AI_ASSISTANT_DIR', plugin_dir_path( __FILE__ ) );
define( 'WEBBRAIN_AI_ASSISTANT_URL', plugin_dir_url( __FILE__ ) );
define( 'WEBBRAIN_AI_ASSISTANT_OPTION_KEY', 'webbrain_ai_assistant_settings' );
define( 'WEBBRAIN_AI_ASSISTANT_EMBED_URL', 'https://sites.webbrain.one/embed.js' );
define( 'WEBBRAIN_AI_ASSISTANT_DASHBOARD_URL', 'https://sites.webbrain.one/dashboard' );
define( 'WEBBRAIN_AI_ASSISTANT_DOCS_URL', 'https://www.webbrain.one/docs/websites/' );
define( 'WEBBRAIN_AI_ASSISTANT_PRIVACY_URL', 'https://www.webbrain.one/privacy' );
define( 'WEBBRAIN_AI_ASSISTANT_TERMS_URL', 'https://www.webbrain.one/terms' );
define( 'WEBBRAIN_AI_ASSISTANT_PRIVACY_DOCS_URL', 'https://www.webbrain.one/docs/websites/#privacy' );
define( 'WEBBRAIN_AI_ASSISTANT_LICENSE_URL', 'https://github.com/webbrain-one/webbrain/blob/main/LICENSE' );

require_once WEBBRAIN_AI_ASSISTANT_DIR . 'includes/class-settings.php';
require_once WEBBRAIN_AI_ASSISTANT_DIR . 'includes/class-embed.php';
require_once WEBBRAIN_AI_ASSISTANT_DIR . 'includes/class-ask-button.php';

/**
 * Initialize default disabled options on activation without making external requests.
 *
 * @return void
 */
function webbrain_ai_assistant_activate() {
	if ( false === get_option( WEBBRAIN_AI_ASSISTANT_OPTION_KEY ) ) {
		add_option(
			WEBBRAIN_AI_ASSISTANT_OPTION_KEY,
			WebBrain_AI_Assistant_Settings::get_defaults(),
			'',
			'no'
		);
	}
}
register_activation_hook( __FILE__, 'webbrain_ai_assistant_activate' );

/**
 * Main plugin bootstrap.
 *
 * @return void
 */
function webbrain_ai_assistant_init() {
	$settings = new WebBrain_AI_Assistant_Settings();
	$embed    = new WebBrain_AI_Assistant_Embed( $settings );
	$button   = new WebBrain_AI_Assistant_Ask_Button( $embed );

	$settings->init();
	$embed->init();
	$button->init();
}
add_action( 'plugins_loaded', 'webbrain_ai_assistant_init' );
