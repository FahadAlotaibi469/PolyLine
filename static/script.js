// --- CONFIGURATION ---
const RIYADH_CENTER = [24.7136, 46.6753];
const DEFAULT_ZOOM = 11;

// --- MAP INIT ---
const map = L.map('map', { zoomControl: false }).setView(RIYADH_CENTER, DEFAULT_ZOOM);

L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; CartoDB',
    subdomains: 'abcd',
    maxZoom: 19
}).addTo(map);

// --- DOM ELEMENTS ---
const glassPanel = document.getElementById('glassPanel');
const header = document.getElementById('panel-header');
const introText = document.getElementById('intro-text');
const initialFooter = document.getElementById('initial-footer');

const statusContainer = document.getElementById('status-container');
const statusText = document.getElementById('status-text');
const resultArea = document.getElementById('result-area');
const downloadLink = document.getElementById('downloadLink');
const resetBtn = document.getElementById('resetBtn');
const startBtn = document.getElementById('startBtn');
const qrContainer = document.getElementById('qr-container');

let layers = [];
let tripDistance = "";
let startPoint = null;
let endPoint = null;

// --- RESET UI ---
resetBtn.addEventListener('click', () => {
    layers.forEach(l => map.removeLayer(l));
    layers = [];
    startPoint = null;
    endPoint = null;
    
    // Smooth Fly Back to Center
    map.flyTo(RIYADH_CENTER, DEFAULT_ZOOM, {duration: 2.0});

    // Move Panel to Center
    glassPanel.classList.remove('top-4', 'left-4');
    glassPanel.classList.add('top-1/2', 'left-1/2', '-translate-x-1/2', '-translate-y-1/2');
    
    // Restore Panel Content
    header.classList.remove('hidden');
    introText.classList.remove('hidden');
    initialFooter.classList.remove('hidden');
    
    statusContainer.classList.add('hidden');
    resultArea.classList.add('hidden');
    qrContainer.classList.add('hidden');
    
    startBtn.classList.remove('hidden');
    startBtn.disabled = false;
    startBtn.innerHTML = `START!`;
});

function toggleAbout() {
    document.getElementById('aboutModal').classList.toggle('hidden');
}

function toggleQR() {
    qrContainer.classList.toggle('hidden');
}

// --- WEBSOCKET LOGIC ---
startBtn.addEventListener('click', () => {
    // 1. ANIMATE PANEL TO CORNER
    glassPanel.classList.remove('top-1/2', 'left-1/2', '-translate-x-1/2', '-translate-y-1/2');
    glassPanel.classList.add('top-4', 'left-4');
    
    // 2. HIDE EXTRA CONTENT (Collapses the box)
    header.classList.add('hidden');
    introText.classList.add('hidden');
    initialFooter.classList.add('hidden');

    // 3. SHOW STATUS
    statusContainer.classList.remove('hidden');
    startBtn.disabled = true;
    startBtn.innerHTML = `...`;

    layers.forEach(l => map.removeLayer(l));
    layers = [];

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws/generate`);

    ws.onopen = () => {
        ws.send("start");
    };

    ws.onmessage = (event) => {
        const data = JSON.parse(event.data);

        if (data.status === 'step') {
            statusText.style.opacity = '0';
            setTimeout(() => {
                statusText.innerText = data.message;
                statusText.style.opacity = '1';
            }, 200);
        }
        else if (data.status === 'info') {
            tripDistance = data.distance;
        }
        else if (data.status === 'marker') {
            let color = data.type === 'start' ? 'green' : 'red';
            const marker = L.circleMarker([data.lat, data.lon], {
                radius: 6, color: color, fillColor: '#fff', fillOpacity: 1
            }).addTo(map);
            layers.push(marker);
            
            if (data.type === 'start') {
                startPoint = [data.lat, data.lon];
                map.panTo(startPoint, {animate: true, duration: 1.5});
            } else if (data.type === 'dropoff') {
                endPoint = [data.lat, data.lon];
            }
        }
        else if (data.status === 'segment') {
            const polyline = L.polyline(data.points, {
                color: '#3b82f6', weight: 4, opacity: 0.8
            }).addTo(map);
            layers.push(polyline);
        }
        else if (data.status === 'complete') {
            startBtn.classList.add('hidden');
            statusContainer.classList.add('hidden');
            resultArea.classList.remove('hidden');
            downloadLink.href = data.download_url;
            
            document.getElementById("qrcode").innerHTML = "";
            new QRCode(document.getElementById("qrcode"), {
                text: window.location.origin + data.download_url,
                width: 128, height: 128
            });

            // --- FINAL CAMERA MOVE & DISTANCE ---
            if(startPoint && endPoint) {
                const bounds = L.latLngBounds([startPoint, endPoint]);
                map.fitBounds(bounds, {
                    padding: [100, 100], 
                    animate: true, 
                    duration: 1.5 
                });

                if(tripDistance) {
                    const midLat = (startPoint[0] + endPoint[0]) / 2;
                    const midLon = (startPoint[1] + endPoint[1]) / 2;
                    
                    const midMarker = L.circleMarker([midLat, midLon], {radius: 0, opacity: 0}).addTo(map);
                    midMarker.bindTooltip(`${tripDistance} km`, {
                        permanent: true, 
                        direction: 'center',
                        className: 'bg-white text-blue-600 font-bold px-3 py-1 rounded-full shadow-lg text-sm border border-blue-100'
                    }).openTooltip();
                    layers.push(midMarker);
                }
            }
        }
        else if (data.status === 'error') {
            alert(data.message);
            startBtn.disabled = false;
            startBtn.innerHTML = "RETRY";
        }
    };
});
