import { createContext, useContext, useState } from "react";
import ReactDOM from "react-dom";

const NotificationContext = createContext();

export function useNotification() {
    return useContext(NotificationContext);
}

export function NotificationProvider({ children }) {
    const [notif, setNotif] = useState(null);

    const notify = (title = "Operación exitosa", description="No sé qué hiciste pero salió bien :D") => {
        setNotif({ title, description });

        setTimeout(() => {
            setNotif(null);
        }, 3000);
    };

    return (
        <NotificationContext.Provider value={{ notify }}>
            {children}

            {ReactDOM.createPortal(
                notif && (
                    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 animate-toast">
                        <div className="flex items-center justify-between w-64 sm:w-100 bg-[#576490] rounded-lg shadow-lg px-4 py-2 gap-3">

                            {/* ICONO */}
                            <div className="flex items-center justify-center w-10 h-10 bg-white/10 backdrop-blur-xl text-[#2b9875] rounded-lg">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none"
                                    viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor"
                                    className="w-6 h-6">
                                    <path strokeLinecap="round" strokeLinejoin="round"
                                        d="m4.5 12.75 6 6 9-13.5" />
                                </svg>
                            </div>

                            {/* TEXTOS */}
                            <div className="flex flex-col flex-1">
                                <p className="text-white text-0.9 font-semibold">{notif.title}</p>
                                <p className="text-gray-400 text-sm">{notif.description}</p>
                            </div>

                            {/* BOTÓN CLOSE */}

                        </div>

                        <style>
                            {`
                                @keyframes toast-fade {
                                    0% { opacity: 0; transform: translateY(-10px); }
                                    10% { opacity: 1; transform: translateY(0); }
                                    90% { opacity: 1; transform: translateY(0); }
                                    100% { opacity: 0; transform: translateY(-10px); }
                                }

                                .animate-toast {
                                    animation: toast-fade 3s ease forwards;
                                }
                            `}
                        </style>

                    </div>
                ),
                document.body
            )}
        </NotificationContext.Provider>
    );
}
