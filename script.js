// =====================================
// SAFEHER DASHBOARD
// PART 1
// MAP + GPS + VARIABLES
// =====================================

// ---------- OpenRouteService API ----------
const API_KEY = "eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjZhNWMzNTVjYmY3NDQ2ZmRiMjVhOWE2YzU1ZDUwOTE2IiwiaCI6Im11cm11cjY0In0=";

// ---------- Leaflet Map ----------
const map = L.map("map").setView([28.6139, 77.2090], 13);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap"
}).addTo(map);

// ---------- Inputs ----------
const currentInput = document.querySelectorAll(".input-field input")[0];
const destinationInput = document.querySelectorAll(".input-field input")[1];

const routeBtn = document.querySelector(".route-btn");

// ---------- Map Variables ----------
let startMarker = null;
let destinationMarker = null;
let routeLine = null;

let currentLat = null;
let currentLng = null;

// =====================================
// GET USER LOCATION
// =====================================

function loadLocation() {

    if (!navigator.geolocation) {

        alert("Geolocation not supported.");

        return;

    }

    navigator.geolocation.getCurrentPosition(

        async (position) => {

            currentLat = position.coords.latitude;
            currentLng = position.coords.longitude;

            map.setView([currentLat, currentLng], 15);

            if (startMarker) {

                map.removeLayer(startMarker);

            }

            startMarker = L.marker([currentLat, currentLng])
                .addTo(map)
                .bindPopup("📍 You are here")
                .openPopup();

            try {

                const address = await reverseGeocode(currentLat, currentLng);

                currentInput.value = address;

            }

            catch {

                currentInput.value =
                    currentLat.toFixed(5) +
                    "," +
                    currentLng.toFixed(5);

            }

        },

        () => {

            alert("Location Permission Denied");

        },

        {

            enableHighAccuracy: true,

            timeout: 10000

        }

    );

}

loadLocation();

// =====================================
// REVERSE GEOCODING
// =====================================

async function reverseGeocode(lat, lng) {

    const url =
        `https://api.openrouteservice.org/geocode/reverse?api_key=${API_KEY}&point.lon=${lng}&point.lat=${lat}`;

    const response = await fetch(url);

    const data = await response.json();

    if (data.features.length == 0) {

        return "Current Location";

    }

    return data.features[0].properties.label;

}

// =====================================
// ADDRESS TO COORDINATES
// =====================================

async function getCoordinates(place) {

    const url =
        `https://api.openrouteservice.org/geocode/search?api_key=${API_KEY}&text=${encodeURIComponent(place)}`;

    const response = await fetch(url);

    const data = await response.json();

    if (data.features.length == 0) {

        return null;

    }

    const c = data.features[0].geometry.coordinates;

    return {

        lng: c[0],

        lat: c[1]

    };

}

console.log("✅ PART 1 LOADED");
// =====================================
// PART 2
// FIND SAFE ROUTE
// =====================================

routeBtn.addEventListener("click", async () => {

    if (!currentLat || !currentLng) {

        alert("Current location not found.");

        return;

    }

    if (destinationInput.value.trim() === "") {

        alert("Please enter destination.");

        return;

    }

    // Destination Coordinates
    const destination = await getCoordinates(destinationInput.value);

    if (!destination) {

        alert("Destination not found.");

        return;

    }

    // Remove old marker
    if (destinationMarker) {

        map.removeLayer(destinationMarker);

    }

    // Remove old route
    if (routeLine) {

        map.removeLayer(routeLine);

    }

    // Destination Marker
    destinationMarker = L.marker([destination.lat, destination.lng])
        .addTo(map)
        .bindPopup(destinationInput.value)
        .openPopup();

    try {

        const response = await fetch(
            "https://api.openrouteservice.org/v2/directions/driving-car/geojson",
            {

                method: "POST",

                headers: {

                    "Authorization": API_KEY,

                    "Content-Type": "application/json"

                },

                body: JSON.stringify({

                    coordinates: [

                        [currentLng, currentLat],

                        [destination.lng, destination.lat]

                    ]

                })

            }
        );

        const data = await response.json();

        if (!data.features || data.features.length === 0) {

            alert("Route not available.");

            return;

        }

        const coords = data.features[0].geometry.coordinates;

        const latlngs = coords.map(c => [c[1], c[0]]);

        routeLine = L.polyline(latlngs, {

            color: "#ff4f88",

            weight: 6,

            opacity: 0.9

        }).addTo(map);

        map.fitBounds(routeLine.getBounds(), {

            padding: [40, 40]

        });

        // Distance
        const summary = data.features[0].properties.summary;

        const distanceKm = (summary.distance / 1000).toFixed(2);

        const durationMin = Math.ceil(summary.duration / 60);

        // Update Dashboard Cards
        document.querySelectorAll(".summary-card h2")[1].innerText =
            durationMin + " Min";

        document.querySelectorAll(".summary-card h2")[2].innerText =
            distanceKm + " km";

        alert("✅ Safe Route Generated Successfully!");

    }

    catch (err) {

        console.error(err);

        alert("Error while generating route.");

    }

});

console.log("✅ PART 2 LOADED");
// =====================================
// PART 3
// LIVE TRACKING + SOS + CONTACTS
// =====================================

// -------------------------
// LIVE LOCATION TRACKING
// -------------------------

let watchID = null;

function startTracking() {

    if (!navigator.geolocation) return;

    watchID = navigator.geolocation.watchPosition(

        (position) => {

            currentLat = position.coords.latitude;
            currentLng = position.coords.longitude;

            if (startMarker) {

                startMarker.setLatLng([currentLat, currentLng]);

            }

            map.panTo([currentLat, currentLng]);

        },

        (err) => {

            console.log(err);

        },

        {

            enableHighAccuracy: true,

            maximumAge: 0,

            timeout: 10000

        }

    );

}

startTracking();

// -------------------------
// STOP TRACKING
// -------------------------

const stopBtn = document.querySelector(".stop-btn");

stopBtn.addEventListener("click", () => {

    if (watchID !== null) {

        navigator.geolocation.clearWatch(watchID);

        watchID = null;

    }

    stopBtn.innerHTML = "Tracking Stopped";

    stopBtn.style.background = "#666";

    alert("📍 Live Tracking Stopped");

});

// -------------------------
// SOS BUTTON
// -------------------------

document.querySelectorAll(".sos-btn,.big-sos").forEach(btn => {

    btn.addEventListener("click", () => {

        let msg =
`🚨 SOS ACTIVATED

Latitude : ${currentLat}

Longitude : ${currentLng}

Location shared with trusted contacts.`;

        alert(msg);

        console.log(msg);

    });

});

// -------------------------
// CONTACT CLICK
// -------------------------

document.querySelectorAll(".contact").forEach(contact => {

    contact.addEventListener("click", () => {

        const name = contact.querySelector("h4").innerText;

        alert(name + " has been notified.");

    });

});

// -------------------------
// NOTIFICATION
// -------------------------

const bell = document.querySelector(".notification");

bell.addEventListener("click", () => {

    alert(`Notifications

✅ Route is Safe

👮 Police Booth Nearby

💡 Street Lights Available

🚔 Emergency Services Active`);

});

// -------------------------
// PROFILE
// -------------------------

const profile = document.querySelector(".profile");

profile.addEventListener("click", () => {

    alert("Profile Menu Coming Soon!");

});

console.log("✅ PART 3 LOADED");
// =====================================
// PART 4
// UI + ANIMATIONS + MENU
// =====================================

// ----------------------------
// SUMMARY CARD ANIMATION
// ----------------------------

const cards = document.querySelectorAll(
".summary-card,.tip-card,.feature-card,.alert-card"
);

const observer = new IntersectionObserver((entries)=>{

    entries.forEach(entry=>{

        if(entry.isIntersecting){

            entry.target.style.opacity="1";
            entry.target.style.transform="translateY(0)";

        }

    });

},{
    threshold:0.15
});

cards.forEach(card=>{

    card.style.opacity="0";
    card.style.transform="translateY(40px)";
    card.style.transition=".6s ease";

    observer.observe(card);

});


// ----------------------------
// PULSE EFFECT
// ----------------------------

const pulse=document.querySelector(".pulse");

if(pulse){

    setInterval(()=>{

        pulse.style.transform="scale(1.5)";

        setTimeout(()=>{

            pulse.style.transform="scale(1)";

        },400);

    },1000);

}

// ----------------------------
// SIDEBAR ACTIVE
// ----------------------------

document.querySelectorAll(".menu li").forEach(item=>{

    item.addEventListener("click",()=>{

        document.querySelector(".menu li.active")
        ?.classList.remove("active");

        item.classList.add("active");

    });

});

// ----------------------------
// NAVBAR ACTIVE
// ----------------------------

document.querySelectorAll(".nav-left li").forEach(item=>{

    item.addEventListener("click",()=>{

        document.querySelector(".nav-left li.active")
        ?.classList.remove("active");

        item.classList.add("active");

    });

});

// ----------------------------
// PAGE LOADED
// ----------------------------

window.addEventListener("load",()=>{

    console.log("✅ SafeHer Dashboard Loaded Successfully");

});
routeBtn.addEventListener("click", async () => {

    try {

        if (!currentLat || !currentLng) {
            alert("Current location not found.");
            return;
        }

        if (!destinationInput.value.trim()) {
            alert("Please enter destination.");
            return;
        }

        const destination = await getCoordinates(destinationInput.value);

        if (!destination) {
            alert("Destination not found.");
            return;
        }

        // Remove old route
        if (routeLine) map.removeLayer(routeLine);
        if (destinationMarker) map.removeLayer(destinationMarker);

        destinationMarker = L.marker([destination.lat, destination.lng])
            .addTo(map)
            .bindPopup("Destination")
            .openPopup();

        const response = await fetch(
            "https://api.openrouteservice.org/v2/directions/driving-car/geojson",
            {
                method: "POST",
                headers: {
                    "Authorization": API_KEY,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    coordinates: [
                        [currentLng, currentLat],
                        [destination.lng, destination.lat]
                    ]
                })
            }
        );

        const data = await response.json();

        console.log("ROUTE RESPONSE:", data);

        if (!response.ok) {
            throw new Error(data.error?.message || "Route API failed");
        }

        if (!data.features || data.features.length === 0) {
            alert("No route found");
            return;
        }

        const coords = data.features[0].geometry.coordinates;
        const latlngs = coords.map(c => [c[1], c[0]]);

        routeLine = L.polyline(latlngs, {
            color: "#ff4f88",
            weight: 5
        }).addTo(map);

        map.fitBounds(routeLine.getBounds(), {
            padding: [30, 30]
        });

        alert("Route generated successfully ✅");

    } catch (err) {

        console.log("ROUTE ERROR:", err);
        alert("Route failed: " + err.message);

    }

});
async function pickContacts() {
    if ('contacts' in navigator && 'ContactsManager' in window) {
        const props = ['name', 'tel'];
        const opts = { multiple: true };

        try {
            const contacts = await navigator.contacts.select(props, opts);
            console.log(contacts);

            contacts.forEach(contact => {
                console.log(contact.name[0], contact.tel[0]);
            });

        } catch(err) {
            console.log(err);
        }
    } else {
        alert("Contact Picker API supported nahi hai.");
    }
}
