
import { useEffect } from 'react';
import {
  MapContainer,
    TileLayer,
      CircleMarker,
        Polyline,
          Popup,
            useMap
            } from 'react-leaflet';
            import 'leaflet/dist/leaflet.css';

            function MapView({ start, end, route }) {
              const map = useMap();

                useEffect(() => {
                    if (route.length > 1) {
                          map.fitBounds(route, { padding: [40, 40] });
                              } else if (start && end) {
                                    map.fitBounds([start, end], { padding: [40, 40] });
                                        } else if (start) {
                                              map.setView(start, 13);
                                                  }
                                                    }, [start, end, route, map]);

                                                      return null;
                                                      }

                                                      export default function Map({ start, end, route }) {
                                                        return (
                                                            <section
                                                              className="ped-map"
                                                                style={{
                                                                    height: '380px',
                                                                        borderRadius: '16px',
                                                                            overflow: 'hidden',
                                                                                marginBottom: '18px',
                                                                                    border: '1px solid #dce4dd'
                                                                                      }}
                                                                                      >
                                                                  <MapContainer
                                                                          center={[28.1, -16.7]}
                                                                                  zoom={10}
                                                                                          style={{ height: '100%', width: '100%' }}
                                                                                                >
                                                                                                        <TileLayer
                                                                                                                  attribution="Tiles &copy; Esri"
                                                                                                                            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}"
                                                                                                                                    />

                                                                                                                                            <MapView start={start} end={end} route={route} />

                                                                                                                                                    {start && (
                                                                                                                                                              <CircleMarker
                                                                                                                                                                          center={start}
                                                                                                                                                                                      radius={9}
                                                                                                                                                                                                  pathOptions={{ color: '#16834b', fillOpacity: 1 }}
                                                                                                                                                                                                            >
                                                                                                                                                                                                                        <Popup>Starting point</Popup>
                                                                                                                                                                                                                                  </CircleMarker>
                                                                                                                                                                                                                                          )}

                                                                                                                                                                                                                                                  {end && (
                                                                                                                                                                                                                                                            <CircleMarker
                                                                                                                                                                                                                                                                        center={end}
                                                                                                                                                                                                                                                                                    radius={9}
                                                                                                                                                                                                                                                                                                pathOptions={{ color: '#d34a42', fillOpacity: 1 }}
                                                                                                                                                                                                                                                                                                          >
                                                                                                                                                                                                                                                                                                                      <Popup>Destination</Popup>
                                                                                                                                                                                                                                                                                                                                </CircleMarker>
                                                                                                                                                                                                                                                                                                                                        )}

                                                                                                                                                                                                                                                                                                                                                {route.length > 1 && (
                                                                                                                                                                                                                                                                                                                                                          <Polyline
                                                                                                                                                                                                                                                                                                                                                                      positions={route}
                                                                                                                                                                                                                                                                                                                                                                                  pathOptions={{ color: '#286747', weight: 5 }}
                                                                                                                                                                                                                                                                                                                                                                                            />
                                                                                                                                                                                                                                                                                                                                                                                                    )}
                                                                                                                                                                                                                                                                                                                                                                                                          </MapContainer>
                                                                                                                                                                                                                                                                                                                                                                                                              </section>
                                                                                                                                                                                                                                                                                                                                                                                                                );
                                                                                                                                                                                                                                                                                                                                                                                                                }
                                                                                                                                                                                                                                                                                                                                                                                                                