<?php
/**
 * Uninstall handler for Murshid AI – AI Assistant for Websites.
 *
 * Deletes per-site plugin options cleanly on single-site and Multisite installs.
 *
 * @package Murshid_AI
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

$murshid_ai_option_key = 'murshid_ai_settings';

if ( is_multisite() ) {
	$murshid_ai_site_ids = get_sites(
		array(
			'fields' => 'ids',
			'number' => 0,
		)
	);

	foreach ( $murshid_ai_site_ids as $murshid_ai_site_id ) {
		switch_to_blog( (int) $murshid_ai_site_id );
		delete_option( $murshid_ai_option_key );
		restore_current_blog();
	}
} else {
	delete_option( $murshid_ai_option_key );
}
