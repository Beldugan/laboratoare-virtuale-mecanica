<?php
/**
 * Plugin Name:       Laboratoare virtuale
 * Plugin URI:        https://beldugan.github.io/laboratoare-virtuale-mecanica/
 * Description:       Secțiunea „Laboratoare virtuale” a Liceului Tehnologic „Lazăr Edeleanu” Năvodari: specializare → clasă → disciplină → lucrări de laborator 3D. La activare creează pagina „Laboratoare virtuale” și o adaugă în meniul principal, înainte de „Contact”. În orice pagină se poate folosi și scurtcodul [laboratoare_virtuale].
 * Version:           1.0.1
 * Requires at least: 5.8
 * Requires PHP:      7.2
 * Author:            prof. ing. Adrian-Mircea Beldugan
 * License:           MIT
 * Text Domain:       laboratoare-virtuale
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'LV_PORTAL_VER', '1.0.1' );
define( 'LV_PORTAL_SLUG', 'laboratoare-virtuale' );
// Lista laboratoarelor se citește online (se actualizează automat la fiecare laborator nou);
// scriptul conține și o copie a listei, folosită dacă adresa nu poate fi citită.
define( 'LV_PORTAL_CATALOG', 'https://beldugan.github.io/laboratoare-virtuale-mecanica/catalog.json' );

/**
 * Scurtcodul [laboratoare_virtuale]: afișează navigatorul.
 */
function lv_portal_shortcode() {
	wp_enqueue_script( 'lv-portal', plugins_url( 'assets/lv-portal.js', __FILE__ ), array(), LV_PORTAL_VER, true );
	return '<div id="lv-portal" data-catalog="' . esc_url( LV_PORTAL_CATALOG ) . '"></div>';
}
add_shortcode( 'laboratoare_virtuale', 'lv_portal_shortcode' );

/**
 * La activare: pagina „Laboratoare virtuale” (dacă nu există) și elementul de meniu.
 */
function lv_portal_activate() {
	$page = get_page_by_path( LV_PORTAL_SLUG );
	if ( ! $page ) {
		$page_id = wp_insert_post(
			array(
				'post_title'   => 'Laboratoare virtuale',
				'post_name'    => LV_PORTAL_SLUG,
				'post_status'  => 'publish',
				'post_type'    => 'page',
				'post_content' => "<!-- wp:shortcode -->\n[laboratoare_virtuale]\n<!-- /wp:shortcode -->",
			)
		);
	} else {
		$page_id = $page->ID;
	}
	if ( $page_id && ! is_wp_error( $page_id ) ) {
		update_option( 'lv_portal_page_id', (int) $page_id );
		lv_portal_add_menu_item( (int) $page_id );
	}
}
register_activation_hook( __FILE__, 'lv_portal_activate' );

/**
 * Adaugă pagina în meniul principal, la primul nivel, imediat înainte de „Contact”
 * (sau la sfârșit, dacă meniul nu are „Contact”). Nu face nimic dacă pagina e deja în meniu.
 */
function lv_portal_add_menu_item( $page_id ) {
	$locations = get_nav_menu_locations();
	if ( empty( $locations ) ) {
		return;
	}
	$menu_id = 0;
	foreach ( array( 'primary', 'primary-menu', 'main', 'main-menu', 'header', 'menu-1' ) as $loc ) {
		if ( ! empty( $locations[ $loc ] ) ) {
			$menu_id = (int) $locations[ $loc ];
			break;
		}
	}
	if ( ! $menu_id ) {
		$menu_id = (int) reset( $locations );
	}
	if ( ! $menu_id ) {
		return;
	}
	$items = wp_get_nav_menu_items( $menu_id, array( 'post_status' => 'any' ) );
	if ( ! is_array( $items ) ) {
		$items = array();
	}
	foreach ( $items as $it ) {
		if ( 'post_type' === $it->type && (int) $it->object_id === $page_id ) {
			return; // deja în meniu
		}
	}
	$pos = 0;
	foreach ( $items as $it ) {
		if ( 0 === (int) $it->menu_item_parent && 'contact' === strtolower( trim( wp_strip_all_tags( $it->title ) ) ) ) {
			$pos = (int) $it->menu_order;
			break;
		}
	}
	if ( $pos ) {
		// mută cu o poziție toate elementele de la „Contact” încolo
		foreach ( $items as $it ) {
			if ( (int) $it->menu_order >= $pos ) {
				wp_update_post( array( 'ID' => $it->ID, 'menu_order' => (int) $it->menu_order + 1 ) );
			}
		}
	} else {
		$pos = count( $items ) + 1;
	}
	wp_update_nav_menu_item(
		$menu_id,
		0,
		array(
			'menu-item-title'     => 'Laboratoare virtuale',
			'menu-item-object'    => 'page',
			'menu-item-object-id' => $page_id,
			'menu-item-type'      => 'post_type',
			'menu-item-status'    => 'publish',
			'menu-item-position'  => $pos,
		)
	);
}

/**
 * Link „Deschide pagina” în lista de plugin-uri.
 */
function lv_portal_action_links( $links ) {
	$id = (int) get_option( 'lv_portal_page_id' );
	if ( $id && get_post( $id ) ) {
		array_unshift( $links, '<a href="' . esc_url( get_permalink( $id ) ) . '">Deschide pagina</a>' );
	}
	return $links;
}
add_filter( 'plugin_action_links_' . plugin_basename( __FILE__ ), 'lv_portal_action_links' );
