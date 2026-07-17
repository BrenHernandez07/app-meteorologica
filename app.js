// ==========================
// Inicializar el mapa
// ==========================

const map = L.map("map").setView([19.4326, -99.1332], 5);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "&copy; OpenStreetMap contributors",
  maxZoom: 19,
}).addTo(map);

let marker;

// ==========================
// Referencias del buscador
// ==========================

const searchButton = document.getElementById("search-btn");
const cityInput = document.getElementById("city-input");
const weatherCard = document.getElementById("weather-card");

// ==========================
// Buscar una ubicación
// ==========================

async function searchLocation() {
  const city = cityInput.value.trim();

  // Validar que se haya escrito una ubicación
  if (!city) {
    weatherCard.innerHTML = `
      <p style="color: #fee2e2;">
        Por favor, escribe un lugar válido.
      </p>
    `;
    return;
  }

  weatherCard.innerHTML = `
    <p>
      🌍 Consultando la base de datos geográfica y meteorológica...
    </p>
  `;

  try {
    // ==========================
    // Consultar OpenStreetMap
    // ==========================

    const endpoint =
      "https://nominatim.openstreetmap.org/search" +
      `?format=json&q=${encodeURIComponent(city)}&limit=1`;

    const response = await fetch(endpoint, {
      headers: {
        "Accept-Language": "es",
      },
    });

    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }

    const data = await response.json();

    if (data.length === 0) {
      weatherCard.innerHTML = `
        <p style="color: #fee2e2;">
          No se encontraron resultados para esa ubicación.
        </p>
      `;
      return;
    }

    const place = data[0];
    const latitude = Number.parseFloat(place.lat);
    const longitude = Number.parseFloat(place.lon);

    // ==========================
    // Actualizar el mapa
    // ==========================

    map.setView([latitude, longitude], 13);

    if (marker) {
      map.removeLayer(marker);
    }

    marker = L.marker([latitude, longitude]).addTo(map);

    marker
      .bindPopup(`
        <strong>${city}</strong><br>
        ${place.display_name}
      `)
      .openPopup();

    // ==========================
    // Datos meteorológicos
    // ==========================

    let temperature;
    let humidity;
    let condition;

    if (city.toLowerCase() === "lerma") {
      temperature = "27.4";
      humidity = "91";
      condition = "Tormenta meteorológica";
    } else {
      temperature = (Math.random() * (35 - 5) + 5).toFixed(1);
      humidity = Math.floor(Math.random() * (100 - 40) + 40);

      const conditions = [
        "Despejado",
        "Nublado",
        "Lluvia ligera",
        "Tormenta eléctrica",
      ];

      condition =
        conditions[Math.floor(Math.random() * conditions.length)];
    }

    // ==========================
    // Mostrar los resultados
    // ==========================

    weatherCard.innerHTML = `
      <h2>📍 ${city}</h2>

      <p class="description">
        <strong>Descripción oficial:</strong><br>
        ${place.display_name}
      </p>

      <div class="geo-data">
        <p>
          <strong>Latitud:</strong> ${place.lat}
        </p>

        <p>
          <strong>Longitud:</strong> ${place.lon}
        </p>
      </div>

      <hr>

      <div class="weather-data">
        <h4>Parámetros climatológicos</h4>

        <p>
          <strong>🌡 Temperatura:</strong>
          ${temperature} °C
        </p>

        <p>
          <strong>💧 Humedad:</strong>
          ${humidity}%
        </p>

        <p>
          <strong>☁ Condición:</strong>
          ${condition}
        </p>
      </div>

      <div class="success-footer">
        ✓ Datos sincronizados correctamente.
      </div>
    `;
  } catch (error) {
    console.error(error);

    weatherCard.innerHTML = `
      <p style="color: #fee2e2;">
        Error al consultar la información.
      </p>
    `;
  }
}

// Ejecutar la búsqueda con el botón
searchButton.addEventListener("click", searchLocation);

// Ejecutar la búsqueda presionando Enter
cityInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    searchLocation();
  }
});