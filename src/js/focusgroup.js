// "use strict";

// Keyboard navigation for grouped lists (the search results and the taxonomy tree):
// each group (a family) is one Tab stop, and Up/Down/Home/End move between its rows.
//
// Chrome/Edge 150+ do this natively with the focusgroup attribute. Native focusgroup only
// moves between items with tabindex="0" (it skips -1 ones) and still makes the group a single
// Tab stop, so with it every row is tabindex="0". Other browsers use the roving tabindex
// below: one row per group is tabindex="0", the rest -1.

export const nativeFocusgroup = "focusGroup" in HTMLElement.prototype;

// a group's rows in document order, skipping hidden ones (the species of a closed tree family)
function visibleItems ( group, itemSelector ) {
  return [ ...group.querySelectorAll( itemSelector ) ].filter( el => el.checkVisibility() );
}

// Fallback for browsers without focusgroup. Each `groupSelector` element inside `container`
// is one Tab stop; Up/Down/Home/End move between its `itemSelector` rows (no wrap, like a
// native listbox), and the last row focused becomes the group's Tab stop, so Tab returns to it.
export function initRovingFocus ( container, groupSelector, itemSelector ) {

  if ( nativeFocusgroup || !container ) return;

  container.addEventListener( "keydown", ( e ) => {
    const group = e.target.closest( groupSelector );
    if ( !group ) return;

    const items = visibleItems( group, itemSelector );
    const i = items.indexOf( e.target );
    if ( i === -1 ) return;

    let next;

    switch ( e.key ) {
      case "ArrowDown": next = items[ i + 1 ]; break;
      case "ArrowUp": next = items[ i - 1 ]; break;
      case "Home": next = items[ 0 ]; break;
      case "End": next = items[ items.length - 1 ]; break;
      default: return;
    }

    e.preventDefault();  // also keeps the arrows from scrolling the list at the group's ends
    next?.focus();
  } );

  // covers arrow moves and mouse clicks alike
  container.addEventListener( "focusin", ( e ) => {
    const group = e.target.closest( groupSelector );
    if ( !group ) return;

    const items = [ ...group.querySelectorAll( itemSelector ) ];
    if ( !items.includes( e.target ) ) return;

    for ( const item of items ) {
      item.tabIndex = ( item === e.target ) ? 0 : -1;
    }
  } );
}

// Make a group's first row its Tab stop again, e.g. after its rows are hidden (a tree family
// closing), so the group can't be left with only a hidden row to Tab to. Native focusgroup
// keeps every row at tabindex="0" and needs nothing here.
export function resetRovingFocus ( group, itemSelector ) {

  if ( nativeFocusgroup || !group ) return;

  group.querySelectorAll( itemSelector ).forEach( ( item, i ) => {
    item.tabIndex = ( i === 0 ) ? 0 : -1;
  } );
}
