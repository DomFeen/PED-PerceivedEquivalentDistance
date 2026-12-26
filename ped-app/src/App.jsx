import { useState } from 'react';
import Map from './Map';
import {
  calculateDistance,
  calculateStraightDistance,
  calculateTurns,
  calculateElevation
} from './calculations';
import { calculatePED } from './ped';
import './App.css';

function App() {
  const [startText, setStartText] = useState('');
  const [endText, setEndText] = useState('');
  const [start, setStart] = useState(null);
  const [end, setEnd] = useState(null);
  const [route, setRoute] = useState([]);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function findPlace(query) {
    const url = new URL('https://photon.komoot.io/api/');
    url.searchParams.set('q', query);
    url.searchParams.set('limit', '1');

    const response = await fetch(url);
    if (!response.ok) throw new Error('Location search failed.');

    const data = await response.json();

    if (!data.features?.length) {
      throw new Error(`Could not find "${query}".`);
    }

    const coordinates = data.features[0].geometry.coordinates;
    return [coordinates[1], coordinates[0]];
  }

  async function exploreRoute(event) {
    event.preventDefault();

    if (!startText.trim() || !endText.trim()) {
      setError('Enter both locations.');
      return;
    }

    setLoading(true);
    setError('');
    setResults(null);
    setRoute([]);

    try {
      const startPoint = await findPlace(startText);
      const endPoint = await findPlace(endText);

      setStart(startPoint);
      setEnd(endPoint);

      const params = new URLSearchParams({
        lonlats: `${startPoint[1]},${startPoint[0]}|${endPoint[1]},${endPoint[0]}`,
        profile: 'trekking',
        alternativeidx: '0',
        format: 'geojson'
      });

      const response = await fetch(
        `https://brouter.de/brouter?${params.toString()}`
      );

      if (!response.ok) {
        throw new Error('Could not calculate this route.');
      }

      const data = await response.json();
      const coordinates = data.features?.[0]?.geometry?.coordinates;

      if (!coordinates || coordinates.length < 2) {
        throw new Error('No walking route found.');
      }

      const points = coordinates.map(point => [point[1], point[0]]);

      const distance = calculateDistance(points);
      const straight = calculateStraightDistance(startPoint, endPoint);
      const ped = calculatePED(coordinates);

      setRoute(points);

      setResults({
        distance,
        straight,
        directness: (straight / distance) * 100,
        turns: calculateTurns(points),
        elevation: calculateElevation(coordinates),
        time: Math.round((distance / 4.7) * 60),
        ped
      });

    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  const adjustment = results?.ped.adjustmentKm ?? 0;
  const adjustmentText = `${adjustment >= 0 ? '+' : ''}${adjustment.toFixed(2)} km`;

  return (
    <main className="ped-page">
      <div className="ped-container">

        <header className="ped-header">
          <div className="ped-brand">
            <span className="ped-brand-icon">P</span>
            <span>PED</span>
          </div>
          <span className="ped-version">EXPERIMENTAL PROJECT · V0.4</span>
        </header>

        <section className="ped-intro">
          <p className="ped-eyebrow">WALKING, REIMAGINED</p>
          <h1>Distance is more than<br /><span>just a number.</span></h1>
          <p className="ped-subtitle">
            Explore how the characteristics of a journey could change
            how far it feels.
          </p>
        </section>

        <section className="ped-panel ped-planner">
          <div className="ped-section-heading">
            <div>
              <p className="ped-eyebrow">ROUTE EXPLORER</p>
              <h2>Plan a journey</h2>
            </div>
            <span className="ped-step">01 / 04</span>
          </div>

          <form onSubmit={exploreRoute}>
            <label htmlFor="start-location">STARTING POINT</label>
            <input
              id="start-location"
              value={startText}
              onChange={e => setStartText(e.target.value)}
              placeholder="e.g. Adeje, Tenerife"
              autoComplete="off"
            />

            <label htmlFor="end-location">DESTINATION</label>
            <input
              id="end-location"
              value={endText}
              onChange={e => setEndText(e.target.value)}
              placeholder="e.g. Playa de las Américas"
              autoComplete="off"
            />

            <button type="submit" disabled={loading}>
              {loading ? 'Analysing route...' : 'Analyse route'}
              {!loading && <span aria-hidden="true"> →</span>}
            </button>
          </form>

          {error && <p className="ped-error" role="alert">{error}</p>}
        </section>

        <section className="ped-map-heading">
          <div>
            <p className="ped-eyebrow">YOUR JOURNEY</p>
            <h2>Route map</h2>
          </div>
          <span className="ped-map-label">WALKING ROUTE</span>
        </section>

        <Map start={start} end={end} route={route} />

        {results && (
          <div className="ped-results">

            <section className="ped-result-card">
              <div className="ped-result-top">
                <div>
                  <p className="ped-eyebrow">YOUR ESTIMATED RESULT</p>
                  <h2>Perceived Equivalent Distance</h2>
                </div>
                <span className="ped-result-symbol">PED</span>
              </div>

              <div className="ped-result-number">
                {results.ped.pedKm.toFixed(2)}
                <span>km</span>
              </div>

              <div className="ped-result-comparison">
                <div>
                  <span>Actual distance</span>
                  <strong>{results.distance.toFixed(2)} km</strong>
                </div>
                <div>
                  <span>Estimated adjustment</span>
                  <strong>{adjustmentText}</strong>
                </div>
              </div>

              <p className="ped-note">
                An experimental population-average estimate, not a
                measurement of any individual's perception.
              </p>
            </section>

            <section className="ped-panel">
              <div className="ped-card-heading">
                <p className="ped-eyebrow">01 · DISTANCE</p>
                <h2>Distance measurements</h2>
              </div>

              <div className="ped-grid">
                <Metric
                  label="Actual distance"
                  value={`${results.distance.toFixed(2)} km`}
                />
                <Metric
                  label="Straight-line distance"
                  value={`${results.straight.toFixed(2)} km`}
                />
                <Metric
                  label="Route directness"
                  value={`${results.directness.toFixed(1)}%`}
                />
              </div>
            </section>

            <section className="ped-panel">
              <div className="ped-card-heading">
                <p className="ped-eyebrow">02 · TERRAIN & ROUTE</p>
                <h2>Route characteristics</h2>
              </div>

              <div className="ped-grid">
                <Metric
                  label="Approximate turns"
                  value={results.turns}
                />
                <Metric
                  label="Estimated walking time"
                  value={`${results.time} min`}
                />
                <Metric
                  label="Elevation gained"
                  value={results.elevation
                    ? `${Math.round(results.elevation.ascent)} m`
                    : 'Unavailable'}
                />
                <Metric
                  label="Elevation lost"
                  value={results.elevation
                    ? `${Math.round(results.elevation.descent)} m`
                    : 'Unavailable'}
                />
                <Metric
                  label="Average uphill gradient"
                  value={results.elevation
                    ? `${results.elevation.averageUphillGradient.toFixed(1)}%`
                    : 'Unavailable'}
                />
              </div>
            </section>

            <section className="ped-panel">
              <div className="ped-card-heading">
                <p className="ped-eyebrow">03 · MODEL OUTPUT</p>
                <h2>PED breakdown</h2>
              </div>

              <div className="ped-grid">
                <Metric
                  label="Estimated PED"
                  value={`${results.ped.pedKm.toFixed(2)} km`}
                />
                <Metric
                  label="Actual distance"
                  value={`${results.ped.actualDistanceKm.toFixed(2)} km`}
                />
                <Metric
                  label="Estimated adjustment"
                  value={adjustmentText}
                />
              </div>

              <div className="ped-disclaimer">
                <strong>About this estimate</strong>
                <p>
                  The model uses approximate route turns and available
                  elevation data. Intersection adjustments are not
                  currently included. Individual experiences will vary,
                  and this model has not been independently validated.
                </p>
              </div>
            </section>
          </div>
        )}

        <footer className="ped-footer">
          <span>PERCEIVED EQUIVALENT DISTANCE</span>
          <span>RESEARCH & DEVELOPMENT</span>
        </footer>

      </div>
    </main>
  );
}

function Metric({ label, value }) {
  return (
    <div className="ped-metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export default App;
