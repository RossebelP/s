// Coordenadas de Trujillo (Centro)
const TRUJILLO_CENTER = [-8.108271, -79.018959];

// Lista de paradas proporcionada por el usuario
const stopNames = [
    "Estación La Libertad", "Arco Lomas de Bethel", "Prolongación Avenida A", "Avenida D", "Las Lomas", "Cruce", "Las Torres", "Mercado Ecoplaza", "Los Félix", "Pasaje 1", "Cerro Bolongo", "Colegio Magíster Class", "Calle 50", "Sinchi Roca", "Calle 5", "Primax Barrio 3", "Quebrada de León", "Virgen del Carmen", "Las Magnolias", "Plazuela La Curva", "Luis Felipe de Las Casas", "Yahuar Huaca", "Wiracocha", "Policlínico El Porvenir", "Inca Roca", "San Valentín", "Calle 1", "Sinchi Roca", "San Valentín", "Chacón Becerra", "El Gran Chaparral", "Club del Pueblo", "José Faustino Sánchez Carrión", "Los Héroes", "Comisaría Sánchez Carrión", "Gabriel Aguilar", "Hermanos Angulo", "Pumacahua", "César Vallejo", "Óvalo Sánchez Carrión", "Los Zafiros", "Los Diamantes", "Federico Villareal", "Salazar Bondy", "América Sur", "Madre de Dios", "Guzmán Barrón", "Mariano Melgar", "Ricardo Palma", "José María Eguren", "Santa Cruz", "Gonzáles Prada", "Calcuchímac", "Plaza Miguel Grau", "Tumán", "Costa Rica", "Húsares de Junín", "Óvalo Larco", "Las Gaviotas", "Óvalo Papal", "Antenor Orrego", "Calle 8", "Calle 21", "Jesús de Nazareth", "Mall Plaza Trujillo", "Paisajista", "Mansiche", "Mall Plaza Trujillo", "América Oeste", "Palmas de Mallorca", "Jesús de Nazareth", "Calle 21", "Calle 8", "Jesús de Nazareth", "Theran", "Antenor Orrego", "Alejandría", "América Oeste", "Óvalo Papal", "Las Gaviotas", "Óvalo Larco", "Húsares de Junín", "Costa Rica", "Tumán", "Plaza Miguel Grau", "Calcuchímac", "Gonzáles Prada", "Santa Cruz", "José María Eguren", "Ricardo Palma", "Mariano Melgar", "Guzmán Barrón", "Aristóteles", "César Vallejo", "Salazar Bondy", "Federico Villareal", "Los Diamantes", "Los Zafiros", "Pesqueda", "Pumacahua", "Francisco de Zela", "Comisaría Sánchez Carrión", "Ramírez de Arellano", "Los Ángeles", "Hipólito Unanue", "Huáscar", "Mayta Cápac", "Prolongación Avenida Uno", "Señor de la Misericordia", "Avenida Dos", "Calle 27", "Avenida C", "Calle 19", "Las Torres", "Acceso a Barrio 5C", "Calle 10", "Alto Trujillo Barrio 5D", "Familia Guti"
];

// Puntos clave de la ruta para interpolar las paradas
// (Aproximación del recorrido desde Alto Trujillo -> Centro -> Mall -> Retorno)
const waypoints = [
    [-8.075, -78.980], // Padre Eterno / Alto Trujillo
    [-8.090, -79.000], // Mercado Ecoplaza
    [-8.095, -79.005], // Pumacahua / El Porvenir
    [-8.110, -79.020], // César Vallejo / América Sur
    [-8.118, -79.027], // Plaza Miguel Grau
    [-8.125, -79.035], // Óvalo Larco
    [-8.118, -79.040], // Óvalo Papal
    [-8.105, -79.045], // Mall Plaza Trujillo
    [-8.125, -79.035], // Retorno: Óvalo Larco
    [-8.118, -79.027], // Retorno: Plaza Miguel Grau
    [-8.110, -79.020], // Retorno: César Vallejo
    [-8.095, -79.005], // Retorno: Pumacahua
    [-8.075, -78.980]  // Retorno: Alto Trujillo
];

// Función para interpolar coordenadas a lo largo de los waypoints
function interpolateRoute(stops, points) {
    const routeStops = [];
    const totalStops = stops.length;
    
    // Calculamos distancias entre waypoints para distribuir equitativamente
    let totalDist = 0;
    const segmentDistances = [];
    for (let i = 0; i < points.length - 1; i++) {
        const dLat = points[i+1][0] - points[i][0];
        const dLon = points[i+1][1] - points[i][1];
        const dist = Math.sqrt(dLat*dLat + dLon*dLon);
        segmentDistances.push(dist);
        totalDist += dist;
    }

    for (let i = 0; i < totalStops; i++) {
        const targetDist = (i / (totalStops - 1)) * totalDist;
        
        let currentDist = 0;
        let segmentIndex = 0;
        
        while (segmentIndex < segmentDistances.length && currentDist + segmentDistances[segmentIndex] < targetDist) {
            currentDist += segmentDistances[segmentIndex];
            segmentIndex++;
        }

        // Caso límite al final de la ruta
        if (segmentIndex >= points.length - 1) {
            routeStops.push({ name: stops[i], desc: "Parada M-17", coords: points[points.length - 1] });
            continue;
        }

        const segmentFraction = (targetDist - currentDist) / segmentDistances[segmentIndex];
        const lat = points[segmentIndex][0] + (points[segmentIndex+1][0] - points[segmentIndex][0]) * segmentFraction;
        const lon = points[segmentIndex][1] + (points[segmentIndex+1][1] - points[segmentIndex][1]) * segmentFraction;
        
        routeStops.push({ name: stops[i], desc: "Parada M-17", coords: [lat, lon] });
    }
    return routeStops;
}

const routeStops = interpolateRoute(stopNames, waypoints);

document.addEventListener('DOMContentLoaded', () => {
    // 1. Inicializar el mapa
    const map = L.map('map', {
        zoomControl: false
    }).setView(TRUJILLO_CENTER, 13);

    // Añadir control de zoom
    L.control.zoom({
        position: 'bottomright'
    }).addTo(map);

    // 2. Añadir capa de OpenStreetMap
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
    }).addTo(map);

    // 3. Renderizar paradas en el Sidebar
    const timelineContainer = document.getElementById('stops-timeline');
    
    routeStops.forEach((stop, index) => {
        const stopItem = document.createElement('div');
        stopItem.className = 'stop-item';
        
        stopItem.innerHTML = `
            <div class="stop-dot"></div>
            <div class="stop-content">
                <div class="stop-name">${index + 1}. ${stop.name}</div>
                <div class="stop-desc">${stop.desc}</div>
            </div>
        `;

        stopItem.addEventListener('click', () => {
            map.flyTo(stop.coords, 16, { animate: true, duration: 1.5 });
        });

        timelineContainer.appendChild(stopItem);
    });

    // 4. Dibujar la ruta (Polilínea)
    const latlngs = routeStops.map(stop => stop.coords);
    
    const polyline = L.polyline(latlngs, {
        color: '#FF5A5F',
        weight: 5,
        opacity: 0.8,
        lineJoin: 'round'
    }).addTo(map);

    map.fitBounds(polyline.getBounds(), { padding: [50, 50] });

    // 5. Añadir marcadores
    // Dado que son más de 100 paradas, los marcadores pueden sobrecargar el mapa.
    // Mostraremos marcadores más sutiles para todas las paradas y destacados para inicio/fin.
    const stopIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="background-color: white; border: 2px solid #FF5A5F; width: 8px; height: 8px; border-radius: 50%;"></div>`,
        iconSize: [12, 12],
        iconAnchor: [6, 6]
    });

    const endIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="background-color: #FF5A5F; border: 3px solid white; width: 14px; height: 14px; border-radius: 50%; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
    });

    routeStops.forEach((stop, index) => {
        let isEndNode = (index === 0 || index === routeStops.length - 1);
        let icon = isEndNode ? endIcon : stopIcon;

        const marker = L.marker(stop.coords, { icon: icon }).addTo(map);
        marker.bindPopup(`<b>${index + 1}. ${stop.name}</b>`);
    });
});
