// "use strict";
import { currentCountry } from "../main.js";

// import {
//   searchResults, toggleSearchResultsPanel,
//   taxPage, lastQuery, resultsPanelOpen,
// } from "../taxonomy.js";

import { searchResults, taxPage, lastQuery } from "../taxonomy.js";
import { nativeFocusgroup, initRovingFocus, resetRovingFocus } from "../focusgroup.js";



function fitSearchResultsHeight () {

  searchResults.style.height = "auto";

  if ( searchResults.scrollHeight >= 300 ) {
    searchResults.style.height = "25rem";
    searchResults.style.overflowY = "auto";
  }
  else {
    // 25px added due to Chrome-only bug,
    //   it makes the searchResults height too short, even two species do not fit w/o scrolling
    // searchResults.style.height = searchResults.scrollHeight + 25 + "px";
    searchResults.style.height = searchResults.scrollHeight + 2 + "px";
    searchResults.style.overflowY = "hidden";
  }
}

export function resetSearchResultsHeight () {

  fitSearchResultsHeight();
  searchResults.scrollTop = 0;
  updateToggleAllButton();
}

// open or close a family's species in the results; the list's height is fixed, so refit it,
// and restore the scroll position, which refitting can lose
export function toggleResultsFamily ( familyRow ) {

  const scrollTop = searchResults.scrollTop;

  familyRow.closest( ".familyResults" )?.classList.toggle( "collapsed" );
  fitSearchResultsHeight();
  searchResults.scrollTop = scrollTop;
  updateToggleAllButton();
}

// "Close all" while any family is open, "Open all" once they are all closed
function anyResultsFamilyOpen () {
  return !!searchResults.querySelector( ".familyResults:not(.collapsed)" );
}

export function toggleAllResultsFamilies () {

  const close = anyResultsFamilyOpen();

  searchResults.querySelectorAll( ".familyResults" ).forEach( group => {
    group.classList.toggle( "collapsed", close );
    // its species are hidden now: make the heading its Tab stop again
    if ( close ) resetRovingFocus( group, ":scope > li" );
  } );

  resetSearchResultsHeight();
}

// keep the button's label right, and hide it when there are no families to open or close
function updateToggleAllButton () {

  const button = document.getElementById( "toggleAllResultsButton" );
  if ( !button ) return;

  const label = anyResultsFamilyOpen() ? "Close all" : "Open all";

  button.hidden = !searchResults.querySelector( ".familyResults" );
  button.textContent = label;
  button.setAttribute( "aria-label", label + " families in the search results" );
}

export function resetTaxPageHeight () {

  taxPage.style.height = "74vh";
  taxPage.scrollTop = 0;
}

export function loadSearchResults ( results ) {

  var term = lastQuery;

  // remove accented characters and surrounding regex from the displayed query: (n|ñ) and/or (a|ã)
  // TODO: what about (-| )
  if ( lastQuery ) {
    var regex = /[ãñ()|]/g;
    term = lastQuery.replace( regex, "" );
  }

  let el = document.getElementById( "searchTerm" );

  if ( el ) {
    if ( currentCountry === "Falklands" ) {
      el.innerHTML = "Malvinas/Falklands" + " : <span>" + term + "</span>» " + results.numSpecies + " species";
    }
    else {
      el.innerHTML = currentCountry + " : <span>" + term + "</span> » " + results.numSpecies + " species";
    }
  }

  if ( !results.numSpecies ) {

    // searchResults.innerHTML = "<li> &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; no matches found</li></br>";
    searchResults.innerHTML = "<li> &nbsp; &nbsp; no matches found</li><li></li><li></li>";

    resetSearchResultsHeight();
    // if ( !resultsPanelOpen ) toggleSearchResultsPanel();

    // updateActivityData("search", originalQuery);
    return;
  }

  document.getElementById( "countrySearch" )?.classList.remove( "closed" );

  searchResults.innerHTML = results.list;
  groupSearchResults();
  // initSearchResultsStickyHeaders();


  resetSearchResultsHeight();
  // if ( !resultsPanelOpen ) toggleSearchResultsPanel();
}

// The search builders emit a flat list: each family heading followed by its bird rows.
// Wrap each family and its birds in a list of their own, so each family is one tab stop
// and the arrow keys move between the heading and its species:
//   <li class="familyGroup">
//     <ul class="familyResults" role="listbox" aria-label="TINAMOUS" focusgroup="listbox">
//       <li class="family" role="option" tabindex="0">...</li>
//       <li class="bird" role="option" tabindex="0 (native) / -1 (fallback)">...</li>
function groupSearchResults () {

  let group = null;

  for ( const row of Array.from( searchResults.children ) ) {

    if ( row.classList.contains( "family" ) || !group ) {
      const wrapper = document.createElement( "li" );
      wrapper.className = "familyGroup";

      group = document.createElement( "ul" );
      group.className = "familyResults";
      group.setAttribute( "role", "listbox" );
      const familyName = row.querySelector( ".fco" )?.textContent;
      if ( familyName ) group.setAttribute( "aria-label", familyName );
      if ( nativeFocusgroup ) group.setAttribute( "focusgroup", "listbox" );

      wrapper.append( group );
      row.before( wrapper );
    }

    row.setAttribute( "role", "option" );
    // native focusgroup only moves between items with tabindex="0" (it skips -1 ones) and
    // makes the group one tab stop itself; the fallback's roving tabindex starts with the
    // family heading as the group's only tab stop
    row.tabIndex = ( nativeFocusgroup || !group.children.length ) ? 0 : -1;
    group.append( row );
  }
}

// Fallback for browsers without focusgroup (see focusgroup.js): each family group is one
// Tab stop, Up/Down/Home/End move between its rows
export function initSearchResultsKeyboard () {
  initRovingFocus( searchResults, ".familyResults", ":scope > li" );
}

// function initSearchResultsStickyHeaders () {

//   // Make sure this matches the container that has the scrollbar
//   const resultsContainer = document.querySelector( '#searchResults' );

//   const observer = new IntersectionObserver(
//     ( [ e ] ) => {
//       // We use is-pinned to match the CSS above
//       e.target.classList.toggle( "sticky", e.intersectionRatio < 1 );
//     },
//     {
//       root: resultsContainer,
//       threshold: [ 1 ]
//     }
//   );

//   // Apply to your family headers
//   document.querySelectorAll( '#searchResults li.family' ).forEach( header => {
//     observer.observe( header );
//   } );
// }
