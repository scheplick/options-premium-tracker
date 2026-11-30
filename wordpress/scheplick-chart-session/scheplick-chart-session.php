<?php
/**
 * Plugin Name: Scheplick Charts Session
 * Description: Allows the private charts app to verify a short-lived WordPress administrator session.
 * Version: 1.0.0
 */
defined( 'ABSPATH' ) || exit;

function scheplick_charts_issue_grant() {
    nocache_headers();
    $origin = get_http_origin();
    if ( 'https://charts.scheplick.com' !== $origin || 'POST' !== $_SERVER['REQUEST_METHOD'] ) {
        wp_send_json_error( array( 'message' => 'Forbidden' ), 403 );
    }
    header( 'Access-Control-Allow-Origin: https://charts.scheplick.com' );
    header( 'Access-Control-Allow-Credentials: true' );
    header( 'Vary: Origin', false );
    if ( ! current_user_can( 'manage_options' ) ) {
        wp_send_json_error( array( 'message' => 'Administrator sign-in required.' ), 403 );
    }
    $grant = bin2hex( random_bytes( 32 ) );
    $record = array( 'user' => get_current_user_id(), 'expires' => time() + 90 );
    if ( ! set_transient( 'sc_chart_' . hash( 'sha256', $grant ), $record, 90 ) ) {
        wp_send_json_error( array( 'message' => 'Session unavailable.' ), 503 );
    }
    wp_send_json_success( array( 'grant' => $grant, 'ttl' => 90 ) );
}
add_action( 'wp_ajax_scheplick_charts_grant', 'scheplick_charts_issue_grant' );
add_action( 'wp_ajax_nopriv_scheplick_charts_grant', 'scheplick_charts_issue_grant' );

function scheplick_charts_verify_grant() {
    nocache_headers();
    $grant = $_SERVER['HTTP_X_SCHEPLICK_CHART_GRANT'] ?? '';
    if ( 'POST' !== $_SERVER['REQUEST_METHOD'] || ! preg_match( '/^[a-f0-9]{64}$/D', $grant ) ) {
        wp_send_json_error( null, 403 );
    }
    $record = get_transient( 'sc_chart_' . hash( 'sha256', $grant ) );
    if ( ! is_array( $record ) || $record['expires'] <= time() || ! user_can( $record['user'], 'manage_options' ) ) {
        wp_send_json_error( null, 403 );
    }
    wp_send_json_success( array( 'authorized' => true ) );
}
add_action( 'wp_ajax_nopriv_scheplick_charts_verify', 'scheplick_charts_verify_grant' );
add_action( 'wp_ajax_scheplick_charts_verify', 'scheplick_charts_verify_grant' );

function scheplick_charts_return_to_app() {
    nocache_headers();
    if ( ! current_user_can( 'manage_options' ) ) {
        wp_die( 'Sign in with a site administrator account to use Charts.', 'Private charts', array( 'response' => 403 ) );
    }
    wp_redirect( 'https://charts.scheplick.com/', 302 );
    exit;
}
add_action( 'admin_post_scheplick_charts_open', 'scheplick_charts_return_to_app' );
add_action( 'admin_post_nopriv_scheplick_charts_open', static function () {
    auth_redirect();
    exit;
} );
