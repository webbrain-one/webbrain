<?php
// Offline regression for the renamed plugin's activation and per-site migration.
define( 'ABSPATH', '/synthetic/' );
$GLOBALS['site'] = 1;
$GLOBALS['options'] = array();
$GLOBALS['network'] = array();
$GLOBALS['hooks'] = array();
function plugin_dir_path( $path ) { return dirname( $path ) . '/'; }
function plugin_dir_url( $path ) { return 'https://example.test/wp-content/plugins/murshid-ai/'; }
function get_option( $key, $default = false ) { return $GLOBALS['options'][$GLOBALS['site']][$key] ?? $default; }
function add_option( $key, $value, ...$args ) {
	if ( false !== get_option( $key ) ) { return false; }
	$GLOBALS['options'][$GLOBALS['site']][$key] = $value;
	return true;
}
function is_multisite() { return true; }
function get_site_option( $key, $default = false ) { return $GLOBALS['network'][$key] ?? $default; }
function register_activation_hook( ...$args ) {}
function add_action( $hook, $callback, ...$args ) { $GLOBALS['hooks'][$hook][] = $callback; }
function esc_html__( $text, $domain ) { return $text; }
function wp_die( $message ) { throw new RuntimeException( $message ); }
$plugin_dir = getenv( 'MURSHID_AI_TEST_PLUGIN_DIR' ) ?: __DIR__ . '/../murshid-ai';
require $plugin_dir . '/murshid-ai.php';
function check( $value, $message ) {
	if ( ! $value ) { throw new RuntimeException( $message ); }
	++$GLOBALS['checks'];
}
$GLOBALS['checks'] = 0;
murshid_ai_activate();
check( get_option( MURSHID_AI_OPTION_KEY ) === Murshid_AI_Settings::get_defaults(), 'Fresh install must be disabled.' );
$legacy = array(
	'enabled' => true, 'external_service_consent' => true, 'site_id' => 'site_legacy_fixture',
	'targeting_mode' => 'selected', 'selected_page_ids' => array( 17 ),
	'require_visitor_consent' => true, 'visitor_consent_category' => 'functional',
	'visitor_consent_label' => 'Approve',
);
$GLOBALS['site'] = 2;
add_option( MURSHID_AI_LEGACY_OPTION_KEY, $legacy );
murshid_ai_activate();
check( get_option( MURSHID_AI_OPTION_KEY ) === $legacy, 'Migrated settings must match all prior values.' );
check( get_option( MURSHID_AI_LEGACY_OPTION_KEY ) === $legacy, 'Legacy settings remain for rollback.' );
$GLOBALS['options'][2][MURSHID_AI_LEGACY_OPTION_KEY]['site_id'] = 'site_changed';
murshid_ai_maybe_migrate_settings();
check( get_option( MURSHID_AI_OPTION_KEY ) === $legacy, 'Migration must never overwrite current settings.' );
$GLOBALS['site'] = 1;
check( get_option( MURSHID_AI_OPTION_KEY ) === Murshid_AI_Settings::get_defaults(), 'Sites must remain isolated.' );
$GLOBALS['site'] = 3;
$GLOBALS['network']['active_sitewide_plugins'] = array( 'webbrain-ai-assistant-for-websites/webbrain-ai-assistant-for-websites.php' => 1 );
try {
	murshid_ai_activate();
	throw new LogicException( 'Dual activation allowed.' );
} catch ( RuntimeException $e ) {
	check( false !== strpos( $e->getMessage(), 'Deactivate' ), 'Activation must refuse a network-active old plugin.' );
}
murshid_ai_init();
check( ! isset( $GLOBALS['hooks']['wp_enqueue_scripts'] ), 'Conflict must not add a second embed hook.' );
check( ! isset( $GLOBALS['hooks']['init'] ), 'Conflict must not register a second block/shortcode.' );
check( false === get_option( MURSHID_AI_OPTION_KEY ), 'Conflict must not initialize settings before migration.' );
$GLOBALS['network'] = array();
add_option( 'active_plugins', array( 'webbrain-ai-assistant/webbrain-ai-assistant.php' ) );
check( murshid_ai_legacy_is_active(), 'Original short plugin path must also be detected.' );
echo $GLOBALS['checks'] . " migration assertions passed\n";
