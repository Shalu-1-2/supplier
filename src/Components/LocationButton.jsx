import { useState } from "react";
import { FaMapMarkerAlt } from "react-icons/fa";
import { showSuccess, showError } from "../utils/notify";

const LocationButton = ({ onFound }) => {
  const [busy, setBusy] = useState(false);

  const fetchLocation = () => {
    if (!navigator.geolocation) {
      showError("Location is not supported on this device.");
      return;
    }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const lat = coords.latitude;
        const lng = coords.longitude;
        let area = "";
        let address = "";
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`);
          const data = await res.json();
          const a = data.address || {};
          area = [a.suburb || a.neighbourhood || a.city_district, a.city || a.town || a.village]
            .filter(Boolean)
            .join(", ");
          address = data.display_name || "";
        } catch {
          // Coordinates are still saved if the address lookup fails
        }
        onFound({ lat, lng, area, address });
        showSuccess("Location captured");
        setBusy(false);
      },
      (err) => {
        showError(err.code === 1 ? "Please allow location permission." : "Could not get your location.");
        setBusy(false);
      },
      { timeout: 15000 }
    );
  };

  return (
    <button
      type="button"
      onClick={fetchLocation}
      disabled={busy}
      style={{
        width: "100%", margin: "4px 0 14px", padding: 12, display: "flex", alignItems: "center",
        justifyContent: "center", gap: 8, border: "1px dashed #0a8fda", borderRadius: 10,
        background: "#eef8ff", color: "#0a70ad", fontWeight: 600, cursor: "pointer"
      }}
    >
      <FaMapMarkerAlt /> {busy ? "Fetching location..." : "Use current location"}
    </button>
  );
};

export default LocationButton;
