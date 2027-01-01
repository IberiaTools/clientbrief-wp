<?php
/**
 * ClientBrief WP — Admin Dashboard & Safe Draft Importer.
 * Strictly zero global admin upsell nags; every action checks capabilities and nonces.
 */

defined( 'ABSPATH' ) || exit;

class CBWP_Admin {

	private CBWP_API $api;

	public function __construct( CBWP_API $api ) {
		$this->api = $api;
	}

	public function register_hooks(): void {
		add_action( 'admin_menu', array( $this, 'register_menu' ) );
		add_action( 'admin_post_cbwp_save_consent', array( $this, 'handle_save_consent' ) );
		add_action( 'admin_post_cbwp_create_portal', array( $this, 'handle_create_portal' ) );
		add_action( 'admin_post_cbwp_rotate_portal', array( $this, 'handle_rotate_portal' ) );
		add_action( 'admin_post_cbwp_delete_portal', array( $this, 'handle_delete_portal' ) );
		add_action( 'admin_post_cbwp_import_draft', array( $this, 'handle_import_draft' ) );
		add_action( 'admin_post_cbwp_send_reminder', array( $this, 'handle_send_reminder' ) );
		add_action( 'admin_post_cbwp_save_license', array( $this, 'handle_save_license' ) );
		add_action( 'admin_post_cbwp_dismiss_upgrade', array( $this, 'handle_dismiss_upgrade' ) );
	}

	public function register_menu(): void {
		add_menu_page(
			__( 'ClientBrief WP', 'clientbrief-wp' ),
			__( 'ClientBrief WP', 'clientbrief-wp' ),
			'manage_options',
			'clientbrief-wp',
			array( $this, 'render_admin_page' ),
			'dashicons-clipboard',
			58
		);
	}

	private function redirect_with_notice( string $type, string $message ): void {
		$url = add_query_arg(
			array(
				'page'             => 'clientbrief-wp',
				'cbwp_notice_type' => $type,
				'cbwp_notice'      => rawurlencode( $message ),
			),
			admin_url( 'admin.php' )
		);
		wp_safe_redirect( $url );
		exit;
	}

	private function guard_admin_action( string $nonce_action ): void {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html__( 'Unauthorized access.', 'clientbrief-wp' ), 403 );
		}
		check_admin_referer( $nonce_action );
	}

	public function handle_save_consent(): void {
		$this->guard_admin_action( 'cbwp_save_consent' );

		$consent = isset( $_POST['cbwp_cloud_consent'] ) && 'yes' === sanitize_text_field( wp_unslash( $_POST['cbwp_cloud_consent'] ) ) ? 'yes' : 'no';
		update_option( 'cbwp_cloud_consent', $consent );

		if ( 'yes' !== $consent ) {
			$this->redirect_with_notice( 'info', __( 'Cloud connection disabled. No outbound requests will be made.', 'clientbrief-wp' ) );
		}

		if ( isset( $_POST['cbwp_api_base'] ) ) {
			$raw_base = esc_url_raw( wp_unslash( $_POST['cbwp_api_base'] ) );
			if ( '' !== $raw_base && 0 === strpos( $raw_base, 'https://' ) ) {
				update_option( 'cbwp_api_base', untrailingslashit( $raw_base ) );
			}
		}

		$brand_name = isset( $_POST['cbwp_brand_name'] ) ? sanitize_text_field( wp_unslash( $_POST['cbwp_brand_name'] ) ) : get_bloginfo( 'name' );
		$brand_hex  = isset( $_POST['cbwp_brand_color'] ) ? sanitize_hex_color( wp_unslash( $_POST['cbwp_brand_color'] ) ) : '#2563eb';

		if ( '' === $this->api->get_api_key() ) {
			$res = $this->api->register_site( $brand_name, $brand_hex ? $brand_hex : '#2563eb' );
			if ( is_wp_error( $res ) ) {
				$this->redirect_with_notice( 'error', $res->get_error_message() );
			}
			update_option( 'cbwp_site_id', sanitize_text_field( (string) ( $res['site_id'] ?? '' ) ) );
			update_option( 'cbwp_api_key', sanitize_text_field( (string) ( $res['api_key'] ?? '' ) ) );
			update_option( 'cbwp_plan', sanitize_text_field( (string) ( $res['plan'] ?? 'free' ) ) );
		}

		$this->redirect_with_notice( 'success', __( 'Connected to ClientBrief WP! You can now create a magic-link client portal.', 'clientbrief-wp' ) );
	}

	public function handle_create_portal(): void {
		$this->guard_admin_action( 'cbwp_create_portal' );

		$title       = isset( $_POST['title'] ) ? sanitize_text_field( wp_unslash( $_POST['title'] ) ) : '';
		$client_name = isset( $_POST['client_name'] ) ? sanitize_text_field( wp_unslash( $_POST['client_name'] ) ) : '';
		$preset      = isset( $_POST['preset'] ) ? sanitize_key( wp_unslash( $_POST['preset'] ) ) : 'agency-launch';
		$ttl_days    = isset( $_POST['ttl_days'] ) ? absint( wp_unslash( $_POST['ttl_days'] ) ) : 14;

		$allowed_presets = array( 'agency-launch', 'woocommerce-store', 'local-clinic', 'saas-marketing', 'content-snare-switcher' );
		if ( ! in_array( $preset, $allowed_presets, true ) ) {
			$preset = 'agency-launch';
		}

		$res = $this->api->create_portal( $title, $client_name, $preset, $ttl_days > 0 ? $ttl_days : 14 );
		if ( is_wp_error( $res ) ) {
			$this->redirect_with_notice( 'error', $res->get_error_message() );
		}

		$portal_url   = esc_url_raw( (string) ( $res['portal_url'] ?? '' ) );
		$progress_url = esc_url_raw( (string) ( $res['progress_url'] ?? '' ) );
		set_transient( 'cbwp_last_magic_link', $portal_url, 600 );
		if ( '' !== $progress_url ) {
			set_transient( 'cbwp_last_progress_link', $progress_url, 600 );
		}
		$this->redirect_with_notice( 'success', __( 'Portal created! Copy the magic link and read-only progress link below.', 'clientbrief-wp' ) );
	}

	public function handle_rotate_portal(): void {
		$this->guard_admin_action( 'cbwp_rotate_portal' );
		$portal_id = isset( $_POST['portal_id'] ) ? sanitize_key( wp_unslash( $_POST['portal_id'] ) ) : '';
		$res       = $this->api->rotate_portal( $portal_id );
		if ( is_wp_error( $res ) ) {
			$this->redirect_with_notice( 'error', $res->get_error_message() );
		}
		set_transient( 'cbwp_last_magic_link', esc_url_raw( (string) ( $res['portal_url'] ?? '' ) ), 600 );
		$progress_url = esc_url_raw( (string) ( $res['progress_url'] ?? '' ) );
		if ( '' !== $progress_url ) {
			set_transient( 'cbwp_last_progress_link', $progress_url, 600 );
		}
		$this->redirect_with_notice( 'success', __( 'Magic and progress links rotated. Previous links are immediately invalidated.', 'clientbrief-wp' ) );
	}

	public function handle_delete_portal(): void {
		$this->guard_admin_action( 'cbwp_delete_portal' );
		$portal_id = isset( $_POST['portal_id'] ) ? sanitize_key( wp_unslash( $_POST['portal_id'] ) ) : '';
		$res       = $this->api->delete_portal( $portal_id );
		if ( is_wp_error( $res ) ) {
			$this->redirect_with_notice( 'error', $res->get_error_message() );
		}
		$this->redirect_with_notice( 'success', __( 'Portal and all client content permanently erased (GDPR Art. 17).', 'clientbrief-wp' ) );
	}

	/**
	 * Formats an array of portal sections into clean WordPress Draft HTML.
	 *
	 * @param array<int, array<string, mixed>> $sections Portal sections.
	 * @param array<string, mixed>             $portal   Portal metadata.
	 * @return string
	 */
	private function build_draft_html( array $sections, array $portal ): string {
		$chunks = array();
		foreach ( $sections as $section ) {
			$sec_title = isset( $section['title'] ) ? wp_strip_all_tags( (string) $section['title'] ) : '';
			$sec_text  = isset( $section['content_text'] ) ? wp_kses_post( nl2br( esc_html( (string) $section['content_text'] ) ) ) : '';
			$asset_url = isset( $section['asset_url'] ) ? esc_url( (string) $section['asset_url'] ) : '';
			$asset_lbl = isset( $section['asset_label'] ) ? esc_html( (string) $section['asset_label'] ) : esc_html__( 'External Asset', 'clientbrief-wp' );

			$chunks[] = '<h2>' . esc_html( $sec_title ) . '</h2>';
			if ( '' !== trim( $sec_text ) ) {
				$chunks[] = '<p>' . $sec_text . '</p>';
			}
			if ( '' !== $asset_url ) {
				$chunks[] = '<p><strong>' . esc_html__( 'Asset:', 'clientbrief-wp' ) . '</strong> <a href="' . $asset_url . '" target="_blank" rel="noopener noreferrer">' . $asset_lbl . '</a></p>';
			}
		}

		if ( ! empty( $portal['approval_receipt_hash'] ) ) {
			$receipt  = esc_html( (string) $portal['approval_receipt_hash'] );
			$approved = ! empty( $portal['approved_at'] ) ? gmdate( 'Y-m-d H:i:s', (int) $portal['approved_at'] ) . ' UTC' : '';
			$chunks[] = '<hr /><p><small><strong>ClientBrief Approval Receipt (SHA-256):</strong> <code>' . $receipt . '</code> (' . esc_html( $approved ) . ')</small></p>';
		}

		return implode( "\n\n", $chunks );
	}

	/**
	 * Imports a portal strictly as WordPress Draft(s) (never auto-publishes).
	 */
	public function handle_import_draft(): void {
		$this->guard_admin_action( 'cbwp_import_draft' );
		$portal_id   = isset( $_POST['portal_id'] ) ? sanitize_key( wp_unslash( $_POST['portal_id'] ) ) : '';
		$post_type   = isset( $_POST['post_type'] ) ? sanitize_key( wp_unslash( $_POST['post_type'] ) ) : 'page';
		$import_mode = isset( $_POST['import_mode'] ) ? sanitize_key( wp_unslash( $_POST['import_mode'] ) ) : 'single';
		if ( ! in_array( $post_type, array( 'page', 'post' ), true ) ) {
			$post_type = 'page';
		}

		$data = $this->api->get_portal( $portal_id );
		if ( is_wp_error( $data ) ) {
			$this->redirect_with_notice( 'error', $data->get_error_message() );
		}

		$portal     = is_array( $data['portal'] ?? null ) ? $data['portal'] : array();
		$sections   = is_array( $data['sections'] ?? null ) ? $data['sections'] : array();
		$base_title = sanitize_text_field( (string) ( $portal['title'] ?? 'ClientBrief Import' ) );

		if ( 'grouped' === $import_mode ) {
			$grouped = array();
			foreach ( $sections as $section ) {
				$group = isset( $section['page_group'] ) && '' !== trim( (string) $section['page_group'] )
					? sanitize_text_field( (string) $section['page_group'] )
					: 'General';
				if ( ! isset( $grouped[ $group ] ) ) {
					$grouped[ $group ] = array();
				}
				$grouped[ $group ][] = $section;
			}

			$created_ids = array();
			foreach ( $grouped as $group_name => $group_sections ) {
				$post_id = wp_insert_post(
					array(
						'post_title'   => $base_title . ' — ' . $group_name,
						'post_content' => $this->build_draft_html( $group_sections, $portal ),
						'post_status'  => 'draft', // NON-NEGOTIABLE: Strictly draft only.
						'post_type'    => $post_type,
						'meta_input'   => array(
							'_cbwp_portal_id'    => sanitize_key( $portal_id ),
							'_cbwp_page_group'   => $group_name,
							'_cbwp_receipt_hash' => sanitize_text_field( (string) ( $portal['approval_receipt_hash'] ?? '' ) ),
						),
					),
					true
				);
				if ( is_wp_error( $post_id ) ) {
					$this->redirect_with_notice( 'error', $post_id->get_error_message() );
				}
				$created_ids[] = (int) $post_id;
			}

			$this->redirect_with_notice(
				'success',
				sprintf(
					/* translators: %d is the number of WordPress draft pages created by sitemap group. */
					__( 'Imported strictly as %d separate Draft pages (grouped by sitemap). Review them in Pages before publishing.', 'clientbrief-wp' ),
					count( $created_ids )
				)
			);
		}

		$post_id = wp_insert_post(
			array(
				'post_title'   => $base_title,
				'post_content' => $this->build_draft_html( $sections, $portal ),
				'post_status'  => 'draft', // NON-NEGOTIABLE: Strictly draft only.
				'post_type'    => $post_type,
				'meta_input'   => array(
					'_cbwp_portal_id'    => sanitize_key( $portal_id ),
					'_cbwp_receipt_hash' => sanitize_text_field( (string) ( $portal['approval_receipt_hash'] ?? '' ) ),
				),
			),
			true
		);

		if ( is_wp_error( $post_id ) ) {
			$this->redirect_with_notice( 'error', $post_id->get_error_message() );
		}

		$this->redirect_with_notice(
			'success',
			sprintf(
				/* translators: %d is the WordPress draft post ID. */
				__( 'Imported strictly as Draft #%d. Review it in Pages/Posts before publishing.', 'clientbrief-wp' ),
				(int) $post_id
			)
		);
	}

	/**
	 * Sends a manual client nudge via the agency's own wp_mail() / SMTP.
	 * Enforces a 48h cooldown per portal and 5 reminders/week cap on Free tier.
	 */
	public function handle_send_reminder(): void {
		$this->guard_admin_action( 'cbwp_send_reminder' );

		$portal_id  = isset( $_POST['portal_id'] ) ? sanitize_key( wp_unslash( $_POST['portal_id'] ) ) : '';
		$to_email   = isset( $_POST['client_email'] ) ? sanitize_email( wp_unslash( $_POST['client_email'] ) ) : '';
		$magic_link = isset( $_POST['magic_link'] ) ? esc_url_raw( wp_unslash( $_POST['magic_link'] ) ) : '';

		if ( ! is_email( $to_email ) || '' === $magic_link ) {
			$this->redirect_with_notice( 'error', __( 'Provide a valid client email and magic link URL.', 'clientbrief-wp' ) );
		}

		$now  = time();
		$log  = get_option( 'cbwp_reminder_log', array() );
		$log  = is_array( $log ) ? $log : array();
		$plan = (string) get_option( 'cbwp_plan', 'free' );

		// 48h per-portal cooldown
		$last_sent = isset( $log['portals'][ $portal_id ] ) ? (int) $log['portals'][ $portal_id ] : 0;
		if ( $last_sent > 0 && ( $now - $last_sent ) < 172800 ) {
			$this->redirect_with_notice( 'error', __( '48-hour cooldown active for this portal reminder.', 'clientbrief-wp' ) );
		}

		// Free tier weekly cap (5/week)
		$week_cut = $now - 604800;
		$weekly   = array_values(
			array_filter(
				is_array( $log['sent_timestamps'] ?? null ) ? $log['sent_timestamps'] : array(),
				static fn( $ts ) => (int) $ts >= $week_cut
			)
		);
		if ( 'free' === $plan && count( $weekly ) >= 5 ) {
			$this->redirect_with_notice( 'error', __( 'Free tier limit reached (5 reminders/week). Wait or upgrade to Pro.', 'clientbrief-wp' ) );
		}

		$subject = sprintf(
			/* translators: %s is the WordPress site name. */
			__( 'Reminder: Please review & approve your website content (%s)', 'clientbrief-wp' ),
			get_bloginfo( 'name' )
		);
		$message = sprintf(
			"Hi,\n\nYour content portal is ready for review. No login is required — open the secure link below to submit copy, asset links, and click Approve & Lock:\n\n%s\n\nThank you,\n%s",
			$magic_link,
			get_bloginfo( 'name' )
		);

		$sent = wp_mail( $to_email, $subject, $message );
		if ( ! $sent ) {
			$this->redirect_with_notice( 'error', __( 'wp_mail() failed to send. Verify your WordPress SMTP plugin settings.', 'clientbrief-wp' ) );
		}

		$weekly[]                      = $now;
		$log['sent_timestamps']        = $weekly;
		$log['portals'][ $portal_id ]  = $now;
		update_option( 'cbwp_reminder_log', $log );

		$this->redirect_with_notice( 'success', __( 'Reminder sent via wp_mail(). Note: client email was not stored on ClientBrief servers.', 'clientbrief-wp' ) );
	}

	public function handle_save_license(): void {
		$this->guard_admin_action( 'cbwp_save_license' );
		$key = isset( $_POST['license_key'] ) ? sanitize_text_field( wp_unslash( $_POST['license_key'] ) ) : '';
		$res = $this->api->validate_license( $key );
		if ( is_wp_error( $res ) ) {
			$this->redirect_with_notice( 'error', $res->get_error_message() );
		}
		update_option( 'cbwp_plan', sanitize_text_field( (string) ( $res['plan'] ?? 'free' ) ) );
		$this->redirect_with_notice(
			'success',
			sprintf(
				/* translators: %s is the active plan name (e.g., FREE, PRO, AGENCY). */
				__( 'License verified. Active plan: %s.', 'clientbrief-wp' ),
				strtoupper( (string) ( $res['plan'] ?? 'free' ) )
			)
		);
	}

	public function handle_dismiss_upgrade(): void {
		$this->guard_admin_action( 'cbwp_dismiss_upgrade' );
		update_user_meta( get_current_user_id(), 'cbwp_upgrade_card_dismissed', '1' );
		$this->redirect_with_notice( 'info', __( 'Upgrade card dismissed.', 'clientbrief-wp' ) );
	}

	public function render_admin_page(): void {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}

		$notice        = isset( $_GET['cbwp_notice'] ) ? sanitize_text_field( rawurldecode( wp_unslash( $_GET['cbwp_notice'] ) ) ) : '';
		$notice_type   = isset( $_GET['cbwp_notice_type'] ) ? sanitize_key( wp_unslash( $_GET['cbwp_notice_type'] ) ) : 'info';
		$last_link     = (string) get_transient( 'cbwp_last_magic_link' );
		$progress_link = (string) get_transient( 'cbwp_last_progress_link' );
		$connected   = $this->api->is_connected();
		$plan        = (string) get_option( 'cbwp_plan', 'free' );
		$portals     = array();
		$api_error   = '';

		if ( $connected ) {
			$list = $this->api->list_portals();
			if ( is_wp_error( $list ) ) {
				$api_error = $list->get_error_message();
			} else {
				$portals = is_array( $list['portals'] ?? null ) ? $list['portals'] : array();
				if ( isset( $list['plan'] ) ) {
					$plan = sanitize_text_field( (string) $list['plan'] );
					update_option( 'cbwp_plan', $plan );
				}
			}
		}

		$dismissed = '1' === get_user_meta( get_current_user_id(), 'cbwp_upgrade_card_dismissed', true );
		?>
		<div class="wrap">
			<h1><?php esc_html_e( 'ClientBrief WP — Client Content & Sign-Off Portals', 'clientbrief-wp' ); ?></h1>

			<?php if ( '' !== $notice ) : ?>
				<div class="notice notice-<?php echo esc_attr( 'error' === $notice_type ? 'error' : ( 'success' === $notice_type ? 'success' : 'info' ) ); ?> is-dismissible">
					<p><?php echo esc_html( $notice ); ?></p>
				</div>
			<?php endif; ?>

			<?php if ( '' !== $last_link ) : ?>
				<div class="card" style="max-width:860px;border-left:4px solid #059669;padding:12px 16px;margin:14px 0;">
					<strong><?php esc_html_e( 'Latest Client Magic Link (copy now — raw secret is never stored on our servers):', 'clientbrief-wp' ); ?></strong><br />
					<input type="text" readonly value="<?php echo esc_attr( $last_link ); ?>" class="large-text code" style="margin-top:6px;" onclick="this.select();" />
					<?php if ( '' !== $progress_link ) : ?>
						<br /><br />
						<strong><?php esc_html_e( 'Read-Only Progress Share Link (for stakeholders / PMs, zero edit access):', 'clientbrief-wp' ); ?></strong><br />
						<input type="text" readonly value="<?php echo esc_attr( $progress_link ); ?>" class="large-text code" style="margin-top:6px;" onclick="this.select();" />
					<?php endif; ?>
				</div>
			<?php endif; ?>

			<?php if ( ! $connected ) : ?>
				<div class="card" style="max-width:760px;padding:18px 22px;margin-top:16px;">
					<h2><?php esc_html_e( 'Step 1: Opt-In Cloud Connection', 'clientbrief-wp' ); ?></h2>
					<p><?php esc_html_e( 'ClientBrief WP connects only after your explicit consent. Outbound calls send your site URL, portal title, client display name, structured copy, and optional HTTPS asset links to ClientBrief WP on Cloudflare. Client email addresses stay solely inside your WordPress site.', 'clientbrief-wp' ); ?></p>
					<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
						<?php wp_nonce_field( 'cbwp_save_consent' ); ?>
						<input type="hidden" name="action" value="cbwp_save_consent" />
						<table class="form-table">
							<tr>
								<th><label for="cbwp_api_base"><?php esc_html_e( 'API Endpoint', 'clientbrief-wp' ); ?></label></th>
								<td><input id="cbwp_api_base" name="cbwp_api_base" type="url" class="regular-text" value="<?php echo esc_attr( $this->api->get_api_base() ); ?>" /></td>
							</tr>
							<tr>
								<th><label for="cbwp_brand_name"><?php esc_html_e( 'Agency Brand Name', 'clientbrief-wp' ); ?></label></th>
								<td><input id="cbwp_brand_name" name="cbwp_brand_name" type="text" class="regular-text" value="<?php echo esc_attr( get_bloginfo( 'name' ) ); ?>" /></td>
							</tr>
							<tr>
								<th><label for="cbwp_brand_color"><?php esc_html_e( 'Accent Color', 'clientbrief-wp' ); ?></label></th>
								<td><input id="cbwp_brand_color" name="cbwp_brand_color" type="text" class="small-text" value="#2563eb" /></td>
							</tr>
							<tr>
								<th><?php esc_html_e( 'Consent', 'clientbrief-wp' ); ?></th>
								<td>
									<label>
										<input type="checkbox" name="cbwp_cloud_consent" value="yes" required />
										<?php esc_html_e( 'I agree to connect this site to the ClientBrief WP external service (Privacy Policy & Terms available on the API homepage).', 'clientbrief-wp' ); ?>
									</label>
								</td>
							</tr>
						</table>
						<?php submit_button( __( 'Connect & Start Free Plan', 'clientbrief-wp' ) ); ?>
					</form>
				</div>
			<?php else : ?>
				<p>
					<strong><?php esc_html_e( 'Plan:', 'clientbrief-wp' ); ?></strong> <?php echo esc_html( strtoupper( $plan ) ); ?> &middot;
					<a href="<?php echo esc_url( $this->api->get_api_base() . '/demo' ); ?>" target="_blank" rel="noopener noreferrer"><?php esc_html_e( 'Open Sandbox Demo', 'clientbrief-wp' ); ?></a> &middot;
					<a href="<?php echo esc_url( $this->api->get_api_base() . '/privacy' ); ?>" target="_blank" rel="noopener noreferrer"><?php esc_html_e( 'Privacy Policy', 'clientbrief-wp' ); ?></a>
				</p>

				<?php if ( '' !== $api_error ) : ?>
					<div class="notice notice-error"><p><?php echo esc_html( $api_error ); ?></p></div>
				<?php endif; ?>

				<div class="card" style="max-width:860px;padding:16px 20px;margin-top:12px;">
					<h2 style="margin-top:0;"><?php esc_html_e( 'Create Magic-Link Portal', 'clientbrief-wp' ); ?></h2>
					<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
						<?php wp_nonce_field( 'cbwp_create_portal' ); ?>
						<input type="hidden" name="action" value="cbwp_create_portal" />
						<table class="form-table">
							<tr>
								<th><label for="cbwp_title"><?php esc_html_e( 'Portal Title', 'clientbrief-wp' ); ?></label></th>
								<td><input id="cbwp_title" name="title" type="text" class="regular-text" placeholder="Website Refresh — Client Co." required /></td>
							</tr>
							<tr>
								<th><label for="cbwp_client_name"><?php esc_html_e( 'Client Display Name', 'clientbrief-wp' ); ?></label></th>
								<td><input id="cbwp_client_name" name="client_name" type="text" class="regular-text" placeholder="Client Co." required /></td>
							</tr>
							<tr>
								<th><label for="cbwp_preset"><?php esc_html_e( 'Onboarding Preset', 'clientbrief-wp' ); ?></label></th>
								<td>
									<select id="cbwp_preset" name="preset">
										<option value="agency-launch"><?php esc_html_e( 'Agency Website Launch (6 sections)', 'clientbrief-wp' ); ?></option>
										<option value="woocommerce-store"><?php esc_html_e( 'WooCommerce Store Setup (6 sections)', 'clientbrief-wp' ); ?></option>
										<option value="local-clinic"><?php esc_html_e( 'Local Clinic / Service Practice (5 sections)', 'clientbrief-wp' ); ?></option>
										<option value="saas-marketing"><?php esc_html_e( 'SaaS Marketing Site (6 sections)', 'clientbrief-wp' ); ?></option>
										<option value="content-snare-switcher"><?php esc_html_e( 'Content Snare Switcher Sprint (6 sections)', 'clientbrief-wp' ); ?></option>
									</select>
								</td>
							</tr>
							<tr>
								<th><label for="cbwp_ttl"><?php esc_html_e( 'Expiry (days, max 30)', 'clientbrief-wp' ); ?></label></th>
								<td><input id="cbwp_ttl" name="ttl_days" type="number" min="1" max="30" value="14" class="small-text" /></td>
							</tr>
						</table>
						<?php submit_button( __( 'Generate Magic-Link Portal', 'clientbrief-wp' ) ); ?>
					</form>
				</div>

				<h2 style="margin-top:26px;"><?php esc_html_e( 'Portals', 'clientbrief-wp' ); ?></h2>
				<table class="widefat striped" style="max-width:1060px;">
					<thead>
						<tr>
							<th><?php esc_html_e( 'Title', 'clientbrief-wp' ); ?></th>
							<th><?php esc_html_e( 'Client', 'clientbrief-wp' ); ?></th>
							<th><?php esc_html_e( 'Progress', 'clientbrief-wp' ); ?></th>
							<th><?php esc_html_e( 'Status', 'clientbrief-wp' ); ?></th>
							<th><?php esc_html_e( 'Actions (Strict Draft Import)', 'clientbrief-wp' ); ?></th>
						</tr>
					</thead>
					<tbody>
						<?php if ( empty( $portals ) ) : ?>
							<tr><td colspan="5"><?php esc_html_e( 'No portals yet. Create your first magic-link portal above.', 'clientbrief-wp' ); ?></td></tr>
						<?php else : ?>
							<?php foreach ( $portals as $p ) : ?>
								<tr>
									<td>
										<strong><?php echo esc_html( (string) ( $p['title'] ?? '' ) ); ?></strong>
										<?php if ( ! empty( $p['approval_receipt_hash'] ) ) : ?>
											<br /><code style="font-size:11px;"><?php echo esc_html( substr( (string) $p['approval_receipt_hash'], 0, 20 ) . '...' ); ?></code>
										<?php endif; ?>
									</td>
									<td><?php echo esc_html( (string) ( $p['client_name'] ?? '' ) ); ?></td>
									<td><?php echo esc_html( (int) ( $p['ready_count'] ?? 0 ) . ' / ' . (int) ( $p['section_count'] ?? 0 ) ); ?></td>
									<td><?php echo esc_html( strtoupper( (string) ( $p['status'] ?? '' ) ) ); ?></td>
									<td style="display:flex;flex-wrap:wrap;gap:6px;">
										<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
											<?php wp_nonce_field( 'cbwp_import_draft' ); ?>
											<input type="hidden" name="action" value="cbwp_import_draft" />
											<input type="hidden" name="portal_id" value="<?php echo esc_attr( (string) $p['id'] ); ?>" />
											<input type="hidden" name="post_type" value="page" />
											<input type="hidden" name="import_mode" value="single" />
											<button class="button button-primary" type="submit"><?php esc_html_e( 'Import as Single Draft', 'clientbrief-wp' ); ?></button>
										</form>
										<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
											<?php wp_nonce_field( 'cbwp_import_draft' ); ?>
											<input type="hidden" name="action" value="cbwp_import_draft" />
											<input type="hidden" name="portal_id" value="<?php echo esc_attr( (string) $p['id'] ); ?>" />
											<input type="hidden" name="post_type" value="page" />
											<input type="hidden" name="import_mode" value="grouped" />
											<button class="button" type="submit"><?php esc_html_e( 'Import as Separate Draft Pages (by Sitemap Group)', 'clientbrief-wp' ); ?></button>
										</form>
										<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
											<?php wp_nonce_field( 'cbwp_rotate_portal' ); ?>
											<input type="hidden" name="action" value="cbwp_rotate_portal" />
											<input type="hidden" name="portal_id" value="<?php echo esc_attr( (string) $p['id'] ); ?>" />
											<button class="button" type="submit"><?php esc_html_e( 'Rotate Link', 'clientbrief-wp' ); ?></button>
										</form>
										<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" onsubmit="return confirm('Permanently erase this portal and all content (GDPR Art. 17)?');">
											<?php wp_nonce_field( 'cbwp_delete_portal' ); ?>
											<input type="hidden" name="action" value="cbwp_delete_portal" />
											<input type="hidden" name="portal_id" value="<?php echo esc_attr( (string) $p['id'] ); ?>" />
											<button class="button" type="submit"><?php esc_html_e( 'GDPR Delete', 'clientbrief-wp' ); ?></button>
										</form>
									</td>
								</tr>
							<?php endforeach; ?>
						<?php endif; ?>
					</tbody>
				</table>

				<div class="card" style="max-width:760px;padding:16px 20px;margin-top:20px;">
					<h3 style="margin-top:0;"><?php esc_html_e( 'Manual Email Nudge (Uses Your Own wp_mail() / SMTP)', 'clientbrief-wp' ); ?></h3>
					<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
						<?php wp_nonce_field( 'cbwp_send_reminder' ); ?>
						<input type="hidden" name="action" value="cbwp_send_reminder" />
						<p>
							<input type="text" name="portal_id" placeholder="Portal ID (p_...)" required />
							<input type="email" name="client_email" placeholder="client@example.com" required />
							<input type="url" name="magic_link" class="regular-text" placeholder="https://.../p/...#t=..." required />
						</p>
						<?php submit_button( __( 'Send Reminder via wp_mail()', 'clientbrief-wp' ), 'secondary', 'submit', false ); ?>
					</form>
				</div>

				<?php if ( ! $dismissed && 'free' === $plan ) : ?>
					<div class="card" style="max-width:760px;padding:16px 20px;margin-top:20px;border-left:4px solid #2563eb;">
						<h3 style="margin-top:0;"><?php esc_html_e( 'Optional Pro / Agency License Key (Polar.sh)', 'clientbrief-wp' ); ?></h3>
						<p><?php esc_html_e( 'Free includes 1 active portal forever. Need 5–25 active portals, custom branding, or multi-site agency support? Activate a Polar.sh license key below.', 'clientbrief-wp' ); ?></p>
						<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" style="display:flex;gap:8px;align-items:center;">
							<?php wp_nonce_field( 'cbwp_save_license' ); ?>
							<input type="hidden" name="action" value="cbwp_save_license" />
							<input type="text" name="license_key" class="regular-text" placeholder="CBWP-PRO-..." required />
							<button class="button button-primary" type="submit"><?php esc_html_e( 'Activate Key', 'clientbrief-wp' ); ?></button>
						</form>
						<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" style="margin-top:8px;">
							<?php wp_nonce_field( 'cbwp_dismiss_upgrade' ); ?>
							<input type="hidden" name="action" value="cbwp_dismiss_upgrade" />
							<button class="button-link" type="submit"><?php esc_html_e( 'Dismiss this card', 'clientbrief-wp' ); ?></button>
						</form>
					</div>
				<?php endif; ?>
			<?php endif; ?>
		</div>
		<?php
	}
}
