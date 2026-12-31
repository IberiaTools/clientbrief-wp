<?php
/**
 * ClientBrief WP — Clean Uninstall Handler.
 * Removes plugin options and transient caches.
 */

defined( 'WP_UNINSTALL_PLUGIN' ) || exit;

$cbwp_options = array(
	'cbwp_api_base',
	'cbwp_cloud_consent',
	'cbwp_site_id',
	'cbwp_api_key',
	'cbwp_plan',
	'cbwp_reminder_log',
);

foreach ( $cbwp_options as $cbwp_opt ) {
	delete_option( $cbwp_opt );
}

delete_transient( 'cbwp_last_magic_link' );
delete_metadata( 'user', 0, 'cbwp_upgrade_card_dismissed', '', true );
