<?php
/**
 * Plugin Name: Scheplick Research App Links
 * Description: Links the WordPress page directory directly to the public research apps.
 * Version: 1.0.0
 */

defined( 'ABSPATH' ) || exit;

add_filter(
    'render_block_core/page-list',
    static function ( $html ) {
        if ( ! class_exists( 'WP_HTML_Tag_Processor' ) ) {
            return $html;
        }
        $apps = array(
            '/backblaze-institutional-ownership' => 'https://research.scheplick.com/blze',
            '/backblaze-valuation'               => 'https://research.scheplick.com/blze-valuation',
            '/investingstats'                   => 'https://investingstats.scheplick.com/',
        );
        $tags = new WP_HTML_Tag_Processor( $html );
        while ( $tags->next_tag( 'a' ) ) {
            $href = $tags->get_attribute( 'href' );
            if ( ! is_string( $href ) ) {
                continue;
            }
            $url = wp_parse_url( $href );
            if ( ! is_array( $url ) || empty( $url['path'] ) ||
                ( isset( $url['host'] ) && 'scheplick.com' !== $url['host'] ) ) {
                continue;
            }
            $path = untrailingslashit( $url['path'] );
            if ( isset( $apps[ $path ] ) ) {
                $destination = $apps[ $path ];
                if ( isset( $url['query'] ) ) {
                    $destination .= '?' . $url['query'];
                }
                if ( isset( $url['fragment'] ) ) {
                    $destination .= '#' . $url['fragment'];
                }
                $tags->set_attribute( 'href', $destination );
            }
        }
        return $tags->get_updated_html();
    }
);
