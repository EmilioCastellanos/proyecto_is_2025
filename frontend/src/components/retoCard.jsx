// src/components/RetoCard.jsx
import { useState } from "react";

const RetoCard = ({ titulo, descripcion, participantes }) => {
  const [hover, setHover] = useState(false);

  const truncarTexto = (texto, maxLength) => {
    return texto.length > maxLength ? texto.slice(0, maxLength) + "..." : texto;
  };

  return (
    <div
      className="relative w-[clamp(160px,33vw,220px)] aspect-square bg-gray-200 rounded-2xl shadow-md overflow-hidden transform transition-all duration-300 hover:scale-[1.03] cursor-pointer"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {/* Contenido normal */}
      <div
        className={`absolute inset-0 flex flex-col items-center justify-center p-3 text-center transition-opacity duration-500 ${
          hover ? "opacity-0" : "opacity-100"
        }`}
      >
        <h2 className="text-base md:text-lg font-semibold text-gray-800 mb-1">
          {titulo}
        </h2>
        <p className="text-xs md:text-sm text-gray-600">
          👥 {participantes} participante{participantes !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Contenido en hover */}
      <div
        className={`absolute inset-0 flex items-center justify-center p-3 text-center bg-gray-300 transition-opacity duration-500 ${
          hover ? "opacity-100" : "opacity-0"
        }`}
      >
        <p className="text-gray-700 text-xs md:text-sm">
          {truncarTexto(descripcion, 80)}
        </p>
      </div>
    </div>
  );
};

export default RetoCard;
