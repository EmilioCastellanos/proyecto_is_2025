import React from "react";

const Card = ({ titulo, estado }) => {
    // console.log("Card props:", { titulo, estado });

    // Función para obtener el color según el estado
    const getEstadoColor = (estado) => {
        const estadoLower = estado?.toLowerCase();
        if (estadoLower === "hecho") {
            return "bg-green-500";
        } else if (estadoLower === "perdido") {
            return "bg-gray-500";
        } else if (estadoLower === "pendiente") {
            return "bg-[#7796CB]";
        } else if (estadoLower === "finalizado") {
            return "opacity-100";
        } else if (estadoLower === "falta") {
            return "bg-red-500";
        }
        // Color por defecto si no coincide con ningún estado
        return "bg-gray-500";
    };

    // Función para obtener el mensaje según el estado
    const getEstadoMensaje = (estado) => {
        const estadoLower = estado?.toLowerCase();
        if (estadoLower === "hecho") {
            return "✅ ¡Hecho! Has completado este reto por hoy";
        } else if (estadoLower === "perdido") {
            return "Completa el reto y empieza una racha :D";
        } else if (estadoLower === "pendiente") {
            return "El reto está pendiente de empezar";
        } else if (estadoLower === "finalizado") {
            return "Este reto ya terminó :(";
        } else if (estadoLower === "falta") {
            return "⚠️ ¡Completa el reto para no perder tu racha!";
        }
        // Mensaje por defecto si no coincide con ningún estado
        return estado || "Sin estado";
    };

    return (
        <div className="relative w-[clamp(160px,33vw,220px)] aspect-square rounded-[14px] z-10 overflow-hidden flex flex-col items-center justify-center transform transition-all duration-300 hover:scale-[1.03]">
            <div className="absolute top-[5px] left-[5px] right-[5px] bottom-[5px] z-[3] bg-gray-200/95 backdrop-blur-3xl rounded-[10px] overflow-hidden outline-2 outline-gray-200" >
                <div
                    className={`absolute inset-0 flex flex-col items-center justify-center p-3 text-center transition-opacity duration-500 z-[4]`}
                >
                    <h2 className="text-base md:text-lg font-semibold text-gray-800 mb-1">
                        {titulo || "Sin título"}
                    </h2>
                    <p className="text-xs md:text-sm text-gray-600">
                        {getEstadoMensaje(estado)}
                    </p>
                </div>
            </div>

            {/* borde */}
            <div className={`absolute z-[1] top-1/2 left-1/2 w-[75%] h-[75%] rounded-full ${getEstadoColor(estado)} opacity-100 blur-[12px] animate-blob-bounce`} />

            {/* Animación personalizada */}
            <style>
                {`
          @keyframes blob-bounce {
            0% {
              transform: translate(-100%, -100%) translate3d(0, 0, 0);
            }
            25% {
              transform: translate(-100%, -100%) translate3d(100%, 0, 0);
            }
            50% {
              transform: translate(-100%, -100%) translate3d(100%, 100%, 0);
            }
            75% {
              transform: translate(-100%, -100%) translate3d(0, 100%, 0);
            }
            100% {
              transform: translate(-100%, -100%) translate3d(0, 0, 0);
            }
          }
          .animate-blob-bounce {
            animation: blob-bounce 5s infinite ease;
          }
        `}
            </style>
        </div>
    );
};

export default Card;
