<?php
/**
 * ClientBrief WP — Outbound REST API Client.
 * Strict opt-in consent gate + 15s timeout on every outbound call.
 */

defined( 'ABSPATH' ) || exit;

class CBWP_API {

	public function get_api_base(): string {
		$base = (string) get_option( 'cbwp_api_base', CBWP_DEFAULT_API_BASE );
		$base = untrailingslashit( trim( $base ) );
		if ( '' === $base || 0 !== strpos( $base, 'https://' ) ) {
			return CBWP_DEFAULT_API_BASE;
		}
		return $base;
	}

	public function has_consent(): bool {
		return 'yes' === get_option( 'cbwp_cloud_consent', 'no' );
	}

	public function get_api_key(): string {
		return (string) get_option( 'cbwp_api_key', '' );
	}

	public function is_connected(): bool {
		return $this->has_consent() && '' !== $this->get_api_key();
	}

	/**
	 * Send an authenticated HTTP request to the ClientBrief WP SaaS API.
	 *
	 * @param string               $method   HTTP method.
	 * @param string               $endpoint Relative path starting with /.
	 * @param array<string, mixed> $body     Optional JSON body.
	 * @param bool                 $auth     Whether to attach site Bearer key.
	 * @return array<string, mixed>|WP_Error
	 */
	private function request( string $method, string $endpoint, array $body = array(), bool $auth = true ) {
		if ( ! $this->has_consent() ) {
			return new WP_Error(
				'cbwp_no_consent',
				__( 'Please opt in to connect to the ClientBrief WP cloud service before making outbound requests.', 'clientbrief-wp' )
			);
		}

		$url     = $this->get_api_base() . $endpoint;
		$headers = array(
			'Accept'       => 'application/json',
			'Content-Type' => 'application/json',
		);

		if ( $auth ) {
			$api_key = $this->get_api_key();
			if ( '' === $api_key ) {
				return new WP_Error(
					'cbwp_not_connected',
					__( 'Site is not yet registered with ClientBrief WP.', 'clientbrief-wp' )
				);
			}
			$headers['Authorization'] = 'Bearer ' . $api_key;
		}

		$args = array(
			'method'      => strtoupper( $method ),
			'timeout'     => 15,
			'redirection' => 2,
			'headers'     => $headers,
		);

		if ( ! empty( $body ) && in_array( strtoupper( $method ), array( 'POST', 'PATCH', 'PUT' ), true ) ) {
			$args['body'] = wp_json_encode( $body );
		}

		$response = wp_remote_request( $url, $args );
		if ( is_wp_error( $response ) ) {
			return $response;
		}

		$code = (int) wp_remote_retrieve_response_code( $response );
		$raw  = (string) wp_remote_retrieve_body( $response );
		$data = json_decode( $raw, true );

		if ( ! is_array( $data ) ) {
			$data = array();
		}

		if ( $code < 200 || $code >= 300 ) {
			$msg = isset( $data['error'] ) ? (string) $data['error'] : sprintf( 'API HTTP %d', $code );
			return new WP_Error( 'cbwp_api_error', $msg, array( 'status' => $code ) );
		}

		return $data;
	}

	/**
	 * @return array<string, mixed>|WP_Error
	 */
	public function register_site( string $brand_name = '', string $brand_color = '#2563eb' ) {
		$payload = array(
			'site_url'    => home_url( '/' ),
			'brand_name'  => '' !== $brand_name ? $brand_name : get_bloginfo( 'name' ),
			'brand_color' => $brand_color,
		);
		return $this->request( 'POST', '/v1/sites/register', $payload, false );
	}

	/**
	 * @return array<string, mixed>|WP_Error
	 */
	public function validate_license( string $license_key ) {
		return $this->request( 'POST', '/v1/sites/license', array( 'license_key' => $license_key ), true );
	}

	/**
	 * @return array<string, mixed>|WP_Error
	 */
	public function list_portals() {
		return $this->request( 'GET', '/v1/portals', array(), true );
	}

	/**
	 * @return array<string, mixed>|WP_Error
	 */
	public function create_portal( string $title, string $client_name, string $preset, int $ttl_days = 14 ) {
		return $this->request(
			'POST',
			'/v1/portals',
			array(
				'title'       => $title,
				'client_name' => $client_name,
				'preset'      => $preset,
				'ttl_days'    => max( 1, min( 30, $ttl_days ) ),
			),
			true
		);
	}

	/**
	 * @return array<string, mixed>|WP_Error
	 */
	public function get_portal( string $portal_id ) {
		return $this->request( 'GET', '/v1/portals/' . rawurlencode( $portal_id ), array(), true );
	}

	/**
	 * @return array<string, mixed>|WP_Error
	 */
	public function rotate_portal( string $portal_id ) {
		return $this->request( 'POST', '/v1/portals/' . rawurlencode( $portal_id ) . '/rotate', array(), true );
	}

	/**
	 * @return array<string, mixed>|WP_Error
	 */
	public function delete_portal( string $portal_id ) {
		return $this->request( 'DELETE', '/v1/portals/' . rawurlencode( $portal_id ), array(), true );
	}
}
