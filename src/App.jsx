import React, { useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import * as XLSX from "xlsx";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import Fullscreen from "yet-another-react-lightbox/plugins/fullscreen";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";
import "yet-another-react-lightbox/plugins/thumbnails.css";



const customIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.3/dist/images/marker-icon.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34]
});

const greenIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34]
});

function App() {
  const [data, setData] = useState([]);
  const [searchOS, setSearchOS] = useState("");
  const [selected, setSelected] = useState(null);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [images, setImages] = useState([]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();

    reader.onload = (event) => {
      const binaryStr = event.target.result;
      const workbook = XLSX.read(binaryStr, { type: "binary" });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(sheet);
      console.log("Datos cargados:", jsonData); // DEBUG
      setData(jsonData);
    };

    reader.readAsBinaryString(file);
  };

  const handleSearch = () => {
    const normalizedSearch = searchOS.trim().toLowerCase();
    const result = data.find((row) =>
      row.OS?.toString().trim().toLowerCase() === normalizedSearch
    );
    setSelected(result);
    if (result) {
      const imgs = ["Paquete 1", "Lugar 1", "Persona 1"]
        .map((key) => result[key])
        .filter(Boolean)
        .map((src) => ({ src }));
      setImages(imgs);
    } else {
      setImages([]);
    }
  };

  return (


   <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
      {/* NAVBAR INICIO */}
      <div style={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "16px 32px",
        background: "#213547",
        color: "#fff",
        borderRadius: "8px",
        marginBottom: "30px"
      }}>
        <div>
          <input type="file" accept=".xlsx" onChange={handleFileUpload} style={{ marginRight: "20px" }} />
          <input
            type="text"
            placeholder="Buscar por OS"
            value={searchOS}
            onChange={(e) => setSearchOS(e.target.value)}
            style={{ padding: "8px", borderRadius: "4px", border: "1px solid #ccc", marginRight: "10px" }}
          />
          <button onClick={handleSearch}>Buscar</button>
        </div>
        <h2 style={{ margin: 0 }}>Pruebas de Entregas</h2>
      </div>

      {selected && (
        <div style={{ marginTop: 20 }}>
          <h3>OS: {selected.OS}</h3>
          <p><strong>Destinatario:</strong> {selected.oser_nmbr_dest}</p>
          <p><strong>Dirección:</strong> {selected.address}</p>
          <p><strong>Comentario:</strong> {selected.comentario}</p>


        <div style={{ display: "flex", gap: "20px", width: "100%" }}>
  <div style={{ flex: 8 }}>
    <MapContainer
    key={selected.OS}
      center={[selected.lat_teorica, selected.long_teorica]}
      zoom={15}
      style={{ height: "500px", width: "100%" }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap contributors"
      />
      <Marker
        position={[selected.lat_teorica, selected.long_teorica]}
        icon={customIcon}
      >
        <Popup>Ubicación Teórica</Popup>
      </Marker>
      <Marker
        position={[selected.lat_courier, selected.long_courier]}
        icon={greenIcon}
      >
        <Popup>Ubicación Courier</Popup>
      </Marker>
    </MapContainer>
  </div>

  <div style={{ flex: 1, maxWidth: "350px" }}>
    <h4>Fotos del Paquete</h4>
    {images.map((img, index) => (
      <img
        key={index}
        src={img.src}
        alt={`Foto ${index + 1}`}
        onClick={() => {
          setLightboxIndex(index);
          setIsOpen(true);
        }}
        style={{
          width: "140px",
          height: "140px",
          objectFit: "contain",
          marginRight: "15px",
          marginBottom: "10px",
          cursor: "pointer",
          border: "1px solid #ccc",
          background: "#fff"
        }}
      />
    ))}
  </div>
</div>
        </div>
      )}

   <Lightbox
  open={isOpen}
  close={() => setIsOpen(false)}
  slides={images}
  index={lightboxIndex}
  plugins={[Zoom, Fullscreen, Thumbnails]} // Zoom permite usar la rueda del mouse
/>
    </div>
  );
}

export default App;
