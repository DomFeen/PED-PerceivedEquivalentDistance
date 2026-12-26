
export function distanceBetween(a, b) {
  const R = 6371;
    const rad = value => value * Math.PI / 180;

      const lat1 = rad(a[0]);
        const lat2 = rad(b[0]);
          const dLat = rad(b[0] - a[0]);
            const dLon = rad(b[1] - a[1]);

              const h =
                  Math.sin(dLat / 2) ** 2 +
                      Math.cos(lat1) * Math.cos(lat2) *
                          Math.sin(dLon / 2) ** 2;

                            return 2 * R * Math.atan2(
                                Math.sqrt(h),
                                    Math.sqrt(1 - h)
                                      );
                                      }

                                      export function calculateDistance(points) {
                                        let total = 0;

                                          for (let i = 1; i < points.length; i++) {
                                              total += distanceBetween(points[i - 1], points[i]);
                                                }

                                                  return total;
                                                  }

                                                  export function calculateStraightDistance(start, end) {
                                                    return distanceBetween(start, end);
                                                    }

                                                    function calculateBearing(a, b) {
                                                      const rad = value => value * Math.PI / 180;
                                                        const deg = value => (value * 180 / Math.PI + 360) % 360;

                                                          const lat1 = rad(a[0]);
                                                            const lat2 = rad(b[0]);
                                                              const lonDiff = rad(b[1] - a[1]);

                                                                const y = Math.sin(lonDiff) * Math.cos(lat2);
                                                                  const x =
                                                                      Math.cos(lat1) * Math.sin(lat2) -
                                                                          Math.sin(lat1) * Math.cos(lat2) * Math.cos(lonDiff);

                                                                            return deg(Math.atan2(y, x));
                                                                            }

                                                                            function angleDifference(a, b) {
                                                                              return Math.abs(((b - a + 540) % 360) - 180);
                                                                              }

                                                                              function sampleRoute(points, spacing = 0.025) {
                                                                                if (points.length < 2) return points;

                                                                                  const sampled = [points[0]];
                                                                                    let distanceSinceSample = 0;

                                                                                      for (let i = 1; i < points.length; i++) {
                                                                                          distanceSinceSample += distanceBetween(
                                                                                                points[i - 1],
                                                                                                      points[i]
                                                                                                          );

                                                                                                              if (distanceSinceSample >= spacing) {
                                                                                                                    sampled.push(points[i]);
                                                                                                                          distanceSinceSample = 0;
                                                                                                                              }
                                                                                                                                }

                                                                                                                                  if (sampled[sampled.length - 1] !== points[points.length - 1]) {
                                                                                                                                      sampled.push(points[points.length - 1]);
                                                                                                                                        }

                                                                                                                                          return sampled;
                                                                                                                                          }

                                                                                                                                          export function calculateTurns(points) {
                                                                                                                                            const sampled = sampleRoute(points);
                                                                                                                                              const bearings = [];

                                                                                                                                                for (let i = 1; i < sampled.length; i++) {
                                                                                                                                                    bearings.push(
                                                                                                                                                          calculateBearing(sampled[i - 1], sampled[i])
                                                                                                                                                              );
                                                                                                                                                                }

                                                                                                                                                                  let turns = 0;

                                                                                                                                                                    for (let i = 1; i < bearings.length; i++) {
                                                                                                                                                                        if (
                                                                                                                                                                              angleDifference(bearings[i - 1], bearings[i]) >= 35
                                                                                                                                                                                  ) {
                                                                                                                                                                                        turns++;
                                                                                                                                                                                            }
                                                                                                                                                                                              }

                                                                                                                                                                                                return turns;
                                                                                                                                                                                                }

                                                                                                                                                                                                export function calculateElevation(coordinates) {
                                                                                                                                                                                                  const hasElevation = coordinates.every(
                                                                                                                                                                                                      point => point.length >= 3 && Number.isFinite(point[2])
                                                                                                                                                                                                        );

                                                                                                                                                                                                          if (!hasElevation) return null;

                                                                                                                                                                                                            let ascent = 0;
                                                                                                                                                                                                              let descent = 0;
                                                                                                                                                                                                                let uphillDistance = 0;

                                                                                                                                                                                                                  for (let i = 1; i < coordinates.length; i++) {
                                                                                                                                                                                                                      const horizontalDistance = distanceBetween(
                                                                                                                                                                                                                            [coordinates[i - 1][1], coordinates[i - 1][0]],
                                                                                                                                                                                                                                  [coordinates[i][1], coordinates[i][0]]
                                                                                                                                                                                                                                      ) * 1000;

                                                                                                                                                                                                                                          const verticalDifference =
                                                                                                                                                                                                                                                coordinates[i][2] - coordinates[i - 1][2];

                                                                                                                                                                                                                                                    if (verticalDifference > 0) {
                                                                                                                                                                                                                                                          ascent += verticalDifference;
                                                                                                                                                                                                                                                                uphillDistance += horizontalDistance;
                                                                                                                                                                                                                                                                    } else if (verticalDifference < 0) {
                                                                                                                                                                                                                                                                          descent += Math.abs(verticalDifference);
                                                                                                                                                                                                                                                                              }
                                                                                                                                                                                                                                                                                }

                                                                                                                                                                                                                                                                                  return {
                                                                                                                                                                                                                                                                                      ascent,
                                                                                                                                                                                                                                                                                          descent,
                                                                                                                                                                                                                                                                                              averageUphillGradient:
                                                                                                                                                                                                                                                                                                    uphillDistance > 0
                                                                                                                                                                                                                                                                                                            ? (ascent / uphillDistance) * 100
                                                                                                                                                                                                                                                                                                                    : 0
                                                                                                                                                                                                                                                                                                                      };
                                                                                                                                                                                                                                                                                                                      }
                                                                                                                                                                                                                                                                                                                      