import React from "react";
import { ClipboardList } from "lucide-react";

const CreatedRetoCard = ({ titulo, id_reto }) => {
    return (
        <div className="w-full bg-gray-200/95 backdrop-blur-3xl rounded-lg p-4 shadow-md hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
            <div className="flex items-center gap-4">
                <div className="flex-shrink-0">
                    <ClipboardList className="w-6 h-6 text-[#576490]" />
                </div>
                <div className="flex-1 min-w-0">
                    <h3 className="text-base md:text-lg font-semibold text-gray-800 truncate">
                        {titulo || "Sin título"}
                    </h3>
                </div>
            </div>
        </div>
    );
};

export default CreatedRetoCard;

