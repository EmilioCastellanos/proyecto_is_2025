import { Routes, Route } from "react-router-dom";

import Login from "./pages/login";
import Register from "./pages/register";
import Home from "./pages/home";
import ProtectedRoute from "./components/ProtectedRoute";
import UserProfile from "./pages/userProfile";
import Reto from "./pages/reto";
import CreateReto from "./pages/createReto";
import Navbar from "./components/navbar";
import TestUpload from "./pages/testUpload";
import Sidebar from "./components/sidebar";
import Amistades from "./pages/amistades";
import MisRetos from "./pages/misRetos";
import EditReto from "./pages/editReto";
import UserEvidenciasTable from "./pages/userEvidenciasTable";
import Tester from "./components/tester";
import { NotificationProvider } from "./notificationProvider";

function App() {
  return (
    <NotificationProvider>
      <Routes>
        {/* Rutas públicas */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Rutas protegidas */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <div className="flex flex-col h-screen">
                <Navbar />

                <div className="flex flex-1 overflow-hidden">
                  <Sidebar />

                  <div className="flex-1 overflow-y-auto flex w-full justify-center">
                    <Routes>
                      <Route path="/" element={<Home />} />
                      <Route path="/profile" element={<UserProfile />} />
                      <Route path="/reto/:id" element={<Reto />} />
                      <Route path="/edit/:id" element={<EditReto />} />
                      <Route path="/nuevo_reto" element={<CreateReto />} />
                      <Route path="/test-upload" element={<TestUpload />} />
                      <Route path="/amigos" element={<Amistades />} />
                      <Route path="/mis_retos" element={<MisRetos />} />
                      <Route path="/evidencias/:idReto/:idUsuario" element={<UserEvidenciasTable />} />
                      <Route path="/tester" element={<Tester />} />
                    </Routes>
                  </div>
                </div>
              </div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </NotificationProvider>
  );
}

export default App;
