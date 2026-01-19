import { Component, AfterViewInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as L from 'leaflet';
import { NavbarComponent } from '../../shared/components/Landing-pageSub/navbar/navbar';
import { RideService } from  '../../services/ride.service'; 
import { ChatbotButton } from '../chatbot/chatbot-button/chatbot-button';
// FIX ICONS LEAFLET
delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'assets/leaflet/marker-icon-2x.png',
  iconUrl: 'assets/leaflet/marker-icon.png',
  shadowUrl: 'assets/leaflet/marker-shadow.png'
});

@Component({
  selector: 'app-create-ride',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent,ChatbotButton],
  templateUrl: './create-ride.html',
  styleUrls: ['./create-ride.css']
})
export class CreateRide implements AfterViewInit {
    constructor(private rideService: RideService) {}  // <-- ajout ici


  map!: L.Map;
  departMarker!: L.Marker;
  destMarker!: L.Marker;
  routeLine!: L.Polyline;

  selectedType: 'departure' | 'destination' | null = null;

  departure = '';
  destination = '';
  departLat = 0;
  departLng = 0;
  arriveeLat = 0;
  arriveeLng = 0;

  // Autocomplete search properties
  departureSuggestions: any[] = [];
  destinationSuggestions: any[] = [];
  showDepartureSuggestions = false;
  showDestinationSuggestions = false;
  searchTimeout: any;
  date = '';
  time = '';
  seats = 1;
  price = 0;
  payment = 'cash';
  description = '';
  distance = 0;

  filters = {
    animals: false,
    luggage: false,
    smoker: false,
    ac: false,
    music: false,
    stops: false,
    disabled: false,
    plugs: false,
    recliningSeats: false,
    max2: false,
    instantBooking: false,
    femmes: false,
  };

  iconOptions: L.IconOptions = {
  iconSize: [25, 41] as [number, number],
  iconAnchor: [12, 41] as [number, number],
  popupAnchor: [1, -34] as [number, number],
  iconUrl: 'assets/leaflet/marker-shadow.png',
  shadowSize: [41, 41] as [number, number],
};


 departIcon = L.icon({
  ...this.iconOptions,
  iconUrl: 'assets/leaflet/marker-icon.png'
});

destIcon = L.icon({
  ...this.iconOptions,
  iconUrl: 'assets/leaflet/marker-icon-2x.png'
});

routeLayer!: L.Polyline;


  ngAfterViewInit() {
    this.map = L.map('map').setView([36.8065, 10.1815], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);

    // CLICK EVENT
    this.map.on('click', (e: L.LeafletMouseEvent) => {
      if (!this.selectedType) {
        alert('Please select "Departure" or "Destination"');
        return;
      }
      this.addMarker(e.latlng, this.selectedType);
    });
  }

  async getAddressFromLatLng(lat: number, lng: number) {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`;
    const res = await fetch(url, { headers: { 'User-Agent': 'wasselni-app' } });
    return res.json();
  }

  async addMarker(latlng: L.LatLng, type: 'departure' | 'destination') {
    
    const data = await this.getAddressFromLatLng(latlng.lat, latlng.lng);
    const addr = data.address || {};
    const shortAddress = `${addr.road || ''}, ${addr.suburb || ''}, ${addr.city || addr.town || ''}`
      .replace(/^,|,$/g, '').trim();

    let marker: L.Marker;

    // -------- DEPART --------
    if (type === 'departure') {

      if (this.departMarker) this.map.removeLayer(this.departMarker);

      marker = L.marker(latlng, { icon: this.departIcon, draggable: true }).addTo(this.map);
      this.departMarker = marker;

      this.departure = shortAddress;
      this.departLat = latlng.lat;
      this.departLng = latlng.lng;

    } else {

      // -------- DESTINATION --------
      if (this.destMarker) this.map.removeLayer(this.destMarker);

      marker = L.marker(latlng, { icon: this.destIcon, draggable: true }).addTo(this.map);
      this.destMarker = marker;

      this.destination = shortAddress;
      this.arriveeLat = latlng.lat;
      this.arriveeLng = latlng.lng;
    }

    marker.bindPopup(`${type === 'departure' ? 'Departure' : 'Destination'} : ${shortAddress}`).openPopup();

    // DRAG UPDATE
    marker.on('dragend', async (e) => {
      const pos = (e.target as L.Marker).getLatLng();
      const newData = await this.getAddressFromLatLng(pos.lat, pos.lng);
      const a = newData.address || {};
      const newAddr = `${a.road || ''}, ${a.suburb || ''}, ${a.city || a.town || ''}`
        .replace(/^,|,$/g, '').trim();

      marker.bindPopup(newAddr).openPopup();

      if (type === 'departure') {
        this.departure = newAddr;
        this.departLat = pos.lat;
        this.departLng = pos.lng;
      } else {
        this.destination = newAddr;
        this.arriveeLat = pos.lat;
        this.arriveeLng = pos.lng;
      }

      this.drawRoute();

      this.computeDistance();
    });

    // TRACE + DISTANCE
    this.drawRoute();
    this.computeDistance();
  }

  drawRouteLine() {
    if (!this.departLat || !this.arriveeLat) return;

    const coords: L.LatLngExpression[] = [
      [this.departLat, this.departLng],
      [this.arriveeLat, this.arriveeLng]
    ];

    if (this.routeLine) {
      this.map.removeLayer(this.routeLine);
    }

    this.routeLine = L.polyline(coords, {
      color: 'red',
      weight: 4
    }).addTo(this.map);

    this.map.fitBounds(this.routeLine.getBounds());
  }

  computeDistance() {
    if (!this.departLat || !this.arriveeLat) return;

    const from = L.latLng(this.departLat, this.departLng);
    const to = L.latLng(this.arriveeLat, this.arriveeLng);

    this.distance = parseFloat((from.distanceTo(to) / 1000).toFixed(2));
  }

  selectType(type: 'departure' | 'destination') {
    this.selectedType = type;
  }
onSubmit() {
  if (!this.departure || !this.destination) {
    alert('Select departure and destination');
    return;
  }

const ride = {
  departure: this.departure,
  destination: this.destination,
  departLat: this.departLat,
  departLng: this.departLng,
  arriveeLat: this.arriveeLat,
  arriveeLng: this.arriveeLng,
  date: this.date,
  time: this.time,
  seats: this.seats,
  price: this.price,
  payment: this.payment,
  description: this.description,
  distance: this.distance,
  filters: this.filters  // Send complete filters object
};

  this.rideService.createRide(ride).subscribe({
    next: (res) => {
      alert('Ride created ✅ Backend OK');
      console.log(res);
    },
    error: (err) => {
      console.error(err);
      alert('Error creating the ride');
    }
  });
}


  async drawRoute() {
  if (!this.departLat || !this.departLng || !this.arriveeLat || !this.arriveeLng) return;

  const url = `https://router.project-osrm.org/route/v1/driving/${this.departLng},${this.departLat};${this.arriveeLng},${this.arriveeLat}?overview=full&geometries=geojson`;

  const res = await fetch(url);
  const data = await res.json();

  if (!data.routes || data.routes.length === 0) {
    alert("No route found!");
    return;
  }

  const coords = data.routes[0].geometry.coordinates.map((c: number[]) => [c[1], c[0]]);

  // Remove old route
  if (this.routeLayer) {
    this.map.removeLayer(this.routeLayer);
  }

  // Draw new route
  this.routeLayer = L.polyline(coords, {
    color: 'red',
    weight: 5
  }).addTo(this.map);

  // Distance in km
  this.distance = +(data.routes[0].distance / 1000).toFixed(2);

  // Auto zoom map
  this.map.fitBounds(this.routeLayer.getBounds());
}

  // Geocoding search for departure
  onDepartureSearch(event: any) {
    const query = event.target.value;
    if (query.length < 3) {
      this.departureSuggestions = [];
      return;
    }

    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(async () => {
      await this.searchLocation(query, 'departure');
    }, 500);
  }

  // Geocoding search for destination
  onDestinationSearch(event: any) {
    const query = event.target.value;
    if (query.length < 3) {
      this.destinationSuggestions = [];
      return;
    }

    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(async () => {
      await this.searchLocation(query, 'destination');
    }, 500);
  }

  // Search location using Nominatim API
  async searchLocation(query: string, type: 'departure' | 'destination') {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&countrycodes=tn&limit=5`;
    
    try {
      const res = await fetch(url, { 
        headers: { 'User-Agent': 'wasselni-app' } 
      });
      const data = await res.json();
      
      if (type === 'departure') {
        this.departureSuggestions = data;
      } else {
        this.destinationSuggestions = data;
      }
    } catch (error) {
      console.error('Search error:', error);
    }
  }

  // Select departure from suggestions
  async selectDeparture(suggestion: any) {
    this.departure = suggestion.display_name;
    this.departLat = parseFloat(suggestion.lat);
    this.departLng = parseFloat(suggestion.lon);
    
    this.showDepartureSuggestions = false;
    this.departureSuggestions = [];

    // Remove old marker if exists
    if (this.departMarker) {
      this.map.removeLayer(this.departMarker);
    }

    // Add new marker
    const latlng = L.latLng(this.departLat, this.departLng);
    this.departMarker = L.marker(latlng, { icon: this.departIcon, draggable: true }).addTo(this.map);
    this.departMarker.bindPopup(`Departure: ${this.departure}`).openPopup();

    // Setup drag event
    this.departMarker.on('dragend', async (e) => {
      const pos = (e.target as L.Marker).getLatLng();
      const newData = await this.getAddressFromLatLng(pos.lat, pos.lng);
      const a = newData.address || {};
      const newAddr = `${a.road || ''}, ${a.suburb || ''}, ${a.city || a.town || ''}`
        .replace(/^,|,$/g, '').trim();

      this.departMarker.bindPopup(newAddr).openPopup();
      this.departure = newAddr;
      this.departLat = pos.lat;
      this.departLng = pos.lng;

      this.drawRoute();
      this.computeDistance();
    });

    // Center map and draw route if destination exists
    this.map.setView(latlng, 13);
    if (this.arriveeLat && this.arriveeLng) {
      await this.drawRoute();
      this.computeDistance();
    }
  }

  // Select destination from suggestions
  async selectDestination(suggestion: any) {
    this.destination = suggestion.display_name;
    this.arriveeLat = parseFloat(suggestion.lat);
    this.arriveeLng = parseFloat(suggestion.lon);
    
    this.showDestinationSuggestions = false;
    this.destinationSuggestions = [];

    // Remove old marker if exists
    if (this.destMarker) {
      this.map.removeLayer(this.destMarker);
    }

    // Add new marker
    const latlng = L.latLng(this.arriveeLat, this.arriveeLng);
    this.destMarker = L.marker(latlng, { icon: this.destIcon, draggable: true }).addTo(this.map);
    this.destMarker.bindPopup(`Destination : ${this.destination}`).openPopup();

    // Setup drag event
    this.destMarker.on('dragend', async (e) => {
      const pos = (e.target as L.Marker).getLatLng();
      const newData = await this.getAddressFromLatLng(pos.lat, pos.lng);
      const a = newData.address || {};
      const newAddr = `${a.road || ''}, ${a.suburb || ''}, ${a.city || a.town || ''}`
        .replace(/^,|,$/g, '').trim();

      this.destMarker.bindPopup(newAddr).openPopup();
      this.destination = newAddr;
      this.arriveeLat = pos.lat;
      this.arriveeLng = pos.lng;

      this.drawRoute();
      this.computeDistance();
    });

    // Draw route if departure exists
    if (this.departLat && this.departLng) {
      await this.drawRoute();
      this.computeDistance();
    }
  }

  // Close suggestions when clicking outside
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.search-input-wrapper')) {
      this.showDepartureSuggestions = false;
      this.showDestinationSuggestions = false;
    }
  }

}
