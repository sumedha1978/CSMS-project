import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix Leaflet marker icon issue
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

// Helper component to update map view when props change
function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, map.getZoom());
      // Force map to recalculate its size - crucial for maps in dialogs/tabs
      setTimeout(() => {
        map.invalidateSize();
      }, 100);
    }
  }, [center, map]);
  return null;
}

// Helper component to handle map clicks
function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      if (onMapClick) {
        onMapClick(e.latlng);
      }
    },
  });
  return null;
}

export default function OpenStreetMap({
  latitude,
  longitude,
  markers = [],
  onMapClick,
}) {
  const position = [
    latitude ? Number(latitude) : 18.5204,
    longitude ? Number(longitude) : 73.8567,
  ];

  return (
    <MapContainer
      center={position}
      zoom={13}
      scrollWheelZoom={true}
      style={{
        height: "100%",
        width: "100%",
        zIndex: 10,
      }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MapUpdater center={position} />
      <MapClickHandler onMapClick={onMapClick} />

      {/* Render multiple markers if provided */}
      {markers.length > 0 ? (
        markers.map((marker, index) => (
          <Marker
            key={index}
            position={[marker.lat, marker.lng]}
          >
            <Popup>{marker.title || "Charging Site"}</Popup>
          </Marker>
        ))
      ) : (
        /* Render single marker if no markers list */
        <Marker position={position}>
          <Popup>EV Charging Site</Popup>
        </Marker>
      )}
    </MapContainer>
  );
}