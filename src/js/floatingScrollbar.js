// "use strict";

// A scrollbar thumb that floats over a list instead of taking up a strip beside it, so the
// rows' highlight colors can run the full width of the panel (see floatingScrollbar.css).
// The list still scrolls natively; this only hides its scrollbar and draws the thumb.

const TOP_INSET = 4;
const MIN_THUMB = 40;

// bottomInset: space (px) kept clear below the thumb's lowest position, for the round button
// at the panel's bottom corner
export function initFloatingScrollbar ( scroller, bottomInset = TOP_INSET ) {

  // touch devices have their own scrollbars, which already float over the content
  if ( !scroller || !matchMedia( "(hover: hover) and (pointer: fine)" ).matches ) return;

  const panel = scroller.parentElement;

  // the lists have their own keyboard support, so this is for the mouse only
  const thumb = document.createElement( "div" );
  thumb.className = "floatingThumb";
  thumb.setAttribute( "aria-hidden", "true" );
  thumb.hidden = true;
  scroller.after( thumb );
  scroller.classList.add( "hasFloatingScrollbar" );

  let maxScroll = 0;  // how far the list can scroll
  let maxTravel = 0;  // how far the thumb can move
  let frame = 0;

  function update () {
    frame = 0;

    const visible = scroller.clientHeight;
    const track = visible - TOP_INSET - bottomInset;
    maxScroll = scroller.scrollHeight - visible;

    thumb.hidden = maxScroll < 1 || track < MIN_THUMB || getComputedStyle( scroller ).overflowY === "hidden";
    if ( thumb.hidden ) return;

    const height = Math.max( MIN_THUMB, track * visible / scroller.scrollHeight );
    maxTravel = track - height;

    const top = scroller.offsetTop + TOP_INSET + maxTravel * scroller.scrollTop / maxScroll;
    thumb.style.height = height + "px";
    thumb.style.transform = `translateY(${ top }px)`;
  }

  // at most one update per frame, however many changes ask for it
  function requestUpdate () {
    if ( !frame ) frame = requestAnimationFrame( update );
  }

  scroller.addEventListener( "scroll", requestUpdate, { passive: true } );

  // the sticky tree heading animates the padding of the species below it
  scroller.addEventListener( "transitionend", requestUpdate );

  // the panel too: the list moves down in it when the header above it opens
  const resizeObserver = new ResizeObserver( requestUpdate );
  resizeObserver.observe( scroller );
  resizeObserver.observe( panel );

  // new results, another country, or families opening and closing
  new MutationObserver( requestUpdate ).observe( scroller, {
    childList: true, subtree: true, attributes: true, attributeFilter: [ "class" ]
  } );

  // ----------------------------------------   dragging   ---------------------------------------- //

  let startY = 0;
  let startScroll = 0;

  thumb.addEventListener( "pointerdown", ( e ) => {
    if ( e.button !== 0 ) return;
    e.preventDefault();  // no text selection, and the focused row keeps the focus
    startY = e.clientY;
    startScroll = scroller.scrollTop;
    thumb.setPointerCapture( e.pointerId );
    thumb.classList.add( "dragging" );
  } );

  thumb.addEventListener( "pointermove", ( e ) => {
    if ( !thumb.hasPointerCapture( e.pointerId ) || maxTravel <= 0 ) return;
    scroller.scrollTop = startScroll + ( e.clientY - startY ) * maxScroll / maxTravel;
  } );

  // also fires when the drag is cancelled
  thumb.addEventListener( "lostpointercapture", () => thumb.classList.remove( "dragging" ) );

  // the thumb is beside the list in the page, not in it, so pass the wheel on
  thumb.addEventListener( "wheel", ( e ) => {
    if ( e.ctrlKey ) return;  // browser zoom
    e.preventDefault();
    const unit = [ 1, 16, scroller.clientHeight ][ e.deltaMode ];  // pixels, lines or pages
    scroller.scrollTop += e.deltaY * unit;
  }, { passive: false } );

  update();
}
