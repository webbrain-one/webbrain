<?php
/**
 * Uninstall handler for Murshid AI – AI Assistant for Websites.
 *
 * Deletes current and legacy per-site plugin options cleanly on single-site
 * and Multisite installs so a reinstall cannot restore stale migrated settings.
 *
 * @package Murshid_AI
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

$murshid_ai_option_keys = array(
	'murshid_ai_settings',
	'webbrain_ai_assistant_settings',
);

if ( is_multisite() ) {
	$murshid_ai_site_ids = get_sites(
		array(
			'fields' => 'ids',
			'number' => 0,
		)
	);

	foreach ( $murshid_ai_site_ids as $murshid_ai_site_id ) {
		switch_to_blog( (int) $murshid_ai_site_id );
		foreach ( $murshid_ai_option_keys as $murshid_ai_option_key ) {
			delete_option( $murshid_ai_option_key );
		}
		restore_current_blog();
	}
} else {
	foreach ( $murshid_ai_option_keys as $murshid_ai_option_key ) {
		delete_option( $murshid_ai_option_key );
	}
}
