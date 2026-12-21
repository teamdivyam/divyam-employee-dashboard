const locationErrors = {
  1: "Please allow location access in your browser settings.",
  2: "Location unavailable. Please enable location services.",
  3: "Location request timed out. Please try again.",
};

export const getCurrentLocation = () =>
  new Promise((resolve, reject) => {
    if (!window.isSecureContext) {
      return reject(new Error("Location access requires HTTPS."));
    }
    if (!navigator.geolocation) {
      return reject(new Error("Geolocation is not supported by your browser."));
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords, timestamp }) => resolve({
        latitude: coords.latitude,
        longitude: coords.longitude,
        accuracy: coords.accuracy,
        capturedAt: timestamp,
      }),
      ({ code }) => reject(new Error(locationErrors[code] || "Unable to retrieve your location.")),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );
  });
