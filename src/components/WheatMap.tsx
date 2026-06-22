
import React from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

interface Props {
  layerUrl: string;
  activeIndex: string;
}

const WheatMap = ({ layerUrl }: Props) => {
  const tileUrl = layerUrl || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

  return (
    <MapContainer
      center={[30.901, 75.857]}
      zoom={11}
      style={{ height: '100%', width: '100%', borderRadius: '1rem' }}
    >
      <TileLayer
        url={tileUrl}
        attribution='&copy; OpenStreetMap contributors'
        opacity={0.8}
        maxZoom={18}
      />
    </MapContainer>
  );
};

export default WheatMap;
