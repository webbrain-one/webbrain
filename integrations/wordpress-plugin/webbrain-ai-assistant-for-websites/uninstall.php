<?php
/**
 * Uninstall handler for WebBrain – AI Assistant for Websites.
 *
 * Deletes per-site plugin options cleanly on single-site and Multisite installs.
 *
 * @package WebBrain_AI_Assistant
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

$webbrain_ai_assistant_option_key = 'webbrain_ai_assistant_settings';

if ( is_multisite() ) {
	$webbrain_ai_assistant_site_ids = get_sites(
		array(
			'fields' => 'ids',
			'number' => 0,
		)
	);

	foreach ( $webbrain_ai_assistant_site_ids as $webbrain_ai_assistant_site_id ) {
		switch_to_blog( (int) $webbrain_ai_assistant_site_id );
		delete_option( $webbrain_ai_assistant_option_key );
		restore_current_blog();
	}
} else {
	delete_option( $webbrain_ai_assistant_option_key );
}
