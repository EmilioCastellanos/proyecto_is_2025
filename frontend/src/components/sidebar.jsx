import React from 'react';
import { Link } from 'react-router-dom';

const Sidebar = () => {
    return (
        <div className="card w-60 bg-white p-5 shadow-md min-h-max">
            <ul className="w-full flex flex-col gap-2 justify-center">
                <li className="flex-center cursor-pointer p-16-semibold w-full whitespace-nowrap">
                    <Link to="/nuevo_reto" className="p-16-semibold flex size-full gap-4 p-4 group font-semibold rounded-full bg-cover hover:bg-[#D1D2F9] hover:shadow-inner focus:bg-gradient-to-r from-[#A3BCF9] to-[#7796CB] focus:text-white text-[#576490] transition-all ease-linear">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="9" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M12 8v8M8 12h8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        Nuevo reto
                    </Link>
                </li>
                {/* de momento no xd */}
                {/* <li className="flex-center cursor-pointer p-16-semibold w-full whitespace-nowrap">
                    <Link to="/descubrir" className="p-16-semibold flex size-full gap-4 p-4 group font-semibold rounded-full bg-cover hover:bg-[#D1D2F9] hover:shadow-inner focus:bg-gradient-to-r from-[#A3BCF9] to-[#7796CB] focus:text-white text-[#576490] transition-all ease-linear">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="11" cy="11" r="7" />
                            <path d="M21 21l-4.35-4.35" />
                        </svg>
                        Descubrir
                    </Link>
                </li> */}
                <li className="flex-center cursor-pointer p-16-semibold w-full whitespace-nowrap">
                    <Link to="/mis_retos" className="p-16-semibold flex size-full gap-4 p-4 group font-semibold rounded-full bg-cover hover:bg-[#D1D2F9] hover:shadow-inner focus:bg-gradient-to-r from-[#A3BCF9] to-[#7796CB] focus:text-white text-[#576490] transition-all ease-linear">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="9" />
                            <path d="M9 12l2 2 4-4" />
                        </svg>
                        Mis retos
                    </Link>
                </li>
                <li className="flex-center cursor-pointer p-16-semibold w-full whitespace-nowrap">
                    <Link to="/amigos" className="p-16-semibold flex size-full gap-4 p-4 group font-semibold rounded-full bg-cover hover:bg-[#D1D2F9] hover:shadow-inner focus:bg-gradient-to-r from-[#A3BCF9] to-[#7796CB] focus:text-white text-[#576490] transition-all ease-linear">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="8" cy="8" r="3" />
                            <circle cx="16" cy="8" r="3" />
                            <path d="M2 20c0-3.314 2.686-6 6-6s6 2.686 6 6" />
                            <path d="M14 20c0-2.209 1.791-4 4-4h0c2.209 0 4 1.791 4 4" />
                        </svg>
                        Amigos
                    </Link>
                </li>
            </ul>
        </div>
    );
}

export default Sidebar;
