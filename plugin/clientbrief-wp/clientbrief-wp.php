<?php
/**
 * Plugin Name:       ClientBrief WP
 * Plugin URI:        https://github.com/IberiaTools/clientbrief-wp
 * Description:       No-login magic-link client content & sign-off portals for WordPress agencies. Collect copy + HTTPS asset links + SHA-256 approval receipts and import strictly as Drafts.
 * Version:           0.2.0
 * Requires at least: 6.2
 * Requires PHP:      8.0
 * Author:            IberiaTools
 * Author URI:        https://github.com/IberiaTools
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       clientbrief-wp
 * Domain Path:       /languages
 */

defined( 'ABSPATH' ) || exit;

define( 'CBWP_VERSION', '0.2.0' );
define( 'CBWP_PLUGIN_FILE', __FILE__ );
define( 'CBWP_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
define( 'CBWP_DEFAULT_API_BASE', 'https://clientbrief-wp.iberiatools.workers.dev' );

require_once CBWP_PLUGIN_DIR . 'includes/class-cbwp-api.php';
require_once CBWP_PLUGIN_DIR . 'includes/class-cbwp-admin.php';

function cbwp_init_plugin(): void {
	load_plugin_textdomain( 'clientbrief-wp', false, dirname( plugin_basename( CBWP_PLUGIN_FILE ) ) . '/languages' );
	$api   = new CBWP_API();
	$admin = new CBWP_Admin( $api );
	$admin->register_hooks();
}
add_action( 'plugins_loaded', 'cbwp_init_plugin' );

function cbwp_activate_plugin(): void {
	if ( false === get_option( 'cbwp_api_base', false ) ) {
		add_option( 'cbwp_api_base', CBWP_DEFAULT_API_BASE );
	}
	if ( false === get_option( 'cbwp_cloud_consent', false ) ) {
		add_option( 'cbwp_cloud_consent', 'no' );
	}
	if ( false === get_option( 'cbwp_reminder_log', false ) ) {
		add_option( 'cbwp_reminder_log', array() );
	}
}
register_activation_hook( __FILE__, 'cbwp_activate_plugin' );
