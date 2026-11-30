<?php
/**
 * Plugin Name: Scheplick Research App Links
 * Description: Links the WordPress page directory directly to the public research apps.
 * Version: 1.1.0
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

/**
 * Exact Yoast rules cover the clean URLs. Keep shared links with query strings
 * on the same app when WordPress would otherwise resolve an old page slug.
 */
add_action(
    'init',
    static function () {
        $method = $_SERVER['REQUEST_METHOD'] ?? '';
        if ( ! in_array( $method, array( 'GET', 'HEAD' ), true ) || empty( $_SERVER['QUERY_STRING'] ) || isset( $_GET['preview'] ) ) {
            return;
        }
        $request = wp_parse_url( wp_unslash( $_SERVER['REQUEST_URI'] ?? '' ) );
        if ( empty( $request['path'] ) || empty( $request['query'] ) ) {
            return;
        }
        $apps = array(
            '/market-map-worksheet' => 'https://research.scheplick.com/market-map',
            '/drawdown-recovery-worksheet' => 'https://research.scheplick.com/drawdown',
            '/stock-comparison-worksheet' => 'https://research.scheplick.com/compare',
            '/portfolio-concentration-worksheet' => 'https://research.scheplick.com/concentration',
            '/theme-to-revenue-research-map' => 'https://research.scheplick.com/theme-to-revenue',
            '/stefs-13f-tracker' => 'https://research.scheplick.com/tracker',
            '/backblaze-institutional-ownership' => 'https://research.scheplick.com/blze',
            '/backblaze-valuation' => 'https://research.scheplick.com/blze-valuation',
            '/micron-options-max-pain-explorer' => 'https://options.scheplick.com/mu',
            '/backblaze-options-max-pain-explorer' => 'https://options.scheplick.com/blze',
        );
        $path = untrailingslashit( $request['path'] );
        if ( isset( $apps[ $path ] ) ) {
            wp_redirect( $apps[ $path ] . '?' . $request['query'], 301, 'Scheplick Research App Links' );
            exit;
        }
    },
    -100
);
