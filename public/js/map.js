(function () {
  var apiKey = (typeof MAPTILER_KEY !== 'undefined' && MAPTILER_KEY) ? MAPTILER_KEY : null;
  var mapEl = document.getElementById('map');
  if (!mapEl) return;

  var coords = mapEl.getAttribute('data-coords');
  if (coords) {
    try { coords = JSON.parse(coords); } catch (e) { coords = null; }
  }

  var label = mapEl.getAttribute('data-label') || "Unknown location";

  var map = new maplibregl.Map({
    container: 'map',
    style: apiKey
      ? 'https://api.maptiler.com/maps/streets/style.json?key=' + apiKey
      : 'https://demotiles.maplibre.org/style.json',
    center: coords || [0, 0],
    zoom: coords ? 5 : 1
  });

  map.addControl(new maplibregl.NavigationControl());

  if (coords) {
    const redMarker = new maplibregl.Marker({ color: 'red' })
      .setLngLat(coords)
      .setPopup(new maplibregl.Popup({ offset: 25 }).setText(label))
      .addTo(map)
      .togglePopup(); // show immediately
  }
})();
