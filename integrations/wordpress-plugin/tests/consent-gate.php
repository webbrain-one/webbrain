<?php
// Isolated regression: php integrations/wordpress-plugin/tests/consent-gate.php
define( 'ABSPATH', '/synthetic/' );
define( 'WEBBRAIN_AI_ASSISTANT_EMBED_URL', 'https://sites.webbrain.one/embed.js' );
define( 'WEBBRAIN_AI_ASSISTANT_URL', 'https://example.test/wp-content/plugins/webbrain/' );
define( 'WEBBRAIN_AI_ASSISTANT_VERSION', '1.0.1' );
define( 'WEBBRAIN_AI_ASSISTANT_PRIVACY_URL', 'https://www.webbrain.one/privacy' );

class WebBrain_AI_Assistant_Settings {
    public $settings;
    public function get_settings() { return $this->settings; }
}
function wp_has_consent( $category ) {
    // Simulate the documented default true and verify it is not consulted.
    throw new RuntimeException( 'Visitor-specific state must not affect cacheable HTML' );
}
function get_bloginfo( $field ) { return '6.3'; }
function __( $text, $domain ) { return $text; }
function wp_json_encode( $value ) { return json_encode( $value ); }
function wp_register_script( $handle, $src, ...$args ) { $GLOBALS['registered'][$handle] = $src; }
function wp_enqueue_script( $handle, $src = '', ...$args ) {
    $GLOBALS['enqueued'][$handle] = $src ?: $GLOBALS['registered'][$handle];
    $GLOBALS['dependencies'][$handle] = $args[0] ?? array();
}
function wp_script_is( $handle, $status ) { return 'wp-consent-api' === $handle && 'registered' === $status; }
function wp_enqueue_style( ...$args ) {}
function wp_add_inline_script( ...$args ) {}

require __DIR__ . '/../webbrain-ai-assistant-for-websites/includes/class-embed.php';
class SyntheticEmbed extends WebBrain_AI_Assistant_Embed {
    public $should_load = true;
    public function should_load_embed() { return $this->should_load; }
    public function has_existing_embed_script() { return false; }
}
$settings = new WebBrain_AI_Assistant_Settings();
$settings->settings = array(
    'require_visitor_consent' => true,
    'site_id' => 'site_synthetic',
    'visitor_consent_category' => 'preferences',
);
$embed = new SyntheticEmbed( $settings );
$checks = 0;
function check( $value, $message ) {
    if ( ! $value ) { throw new RuntimeException( $message ); }
    ++$GLOBALS['checks'];
}
function reset_scripts() {
    $GLOBALS['registered'] = array();
    $GLOBALS['enqueued'] = array();
    WebBrain_AI_Assistant_Embed::reset_request_state();
}
reset_scripts();
$embed->maybe_enqueue_embed();
check( isset( $GLOBALS['enqueued'][WebBrain_AI_Assistant_Embed::GATE_SCRIPT_HANDLE] ), 'Required consent must enqueue the local gate.' );
check( ! isset( $GLOBALS['enqueued'][WebBrain_AI_Assistant_Embed::SCRIPT_HANDLE] ), 'Required consent must never emit the external script in HTML.' );
check( $GLOBALS['dependencies'][WebBrain_AI_Assistant_Embed::GATE_SCRIPT_HANDLE] === array( 'wp-consent-api' ), 'A registered consent API must initialize before the local gate.' );
reset_scripts();
$settings->settings['require_visitor_consent'] = false;
$embed->maybe_enqueue_embed();
check( $GLOBALS['enqueued'][WebBrain_AI_Assistant_Embed::SCRIPT_HANDLE] === WEBBRAIN_AI_ASSISTANT_EMBED_URL, 'Consent gate disabled: preserve standard embed.' );
reset_scripts();
$embed->should_load = false;
$embed->maybe_enqueue_embed();
check( $GLOBALS['enqueued'] === array(), 'Ineligible page must enqueue nothing.' );
echo "$checks PHP assertions passed\n";
