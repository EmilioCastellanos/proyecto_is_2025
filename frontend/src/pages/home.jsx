import { useEffect, useState } from "react";
import RetosGrid from "../components/retosGrid";
import { checkAuth } from "../api/authFront";
import Loading from "../components/loading";

function Home() {
  const [userId, setUserId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getUserId = async () => {
      try {
        const user = await checkAuth();
        setUserId(user.data.user.id_usuario);
      } catch (err) {
        console.error("Error al obtener usuario:", err);
      } finally {
        setLoading(false);
      }
    };

    getUserId();
  }, []);

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="flex">
      <RetosGrid userId={userId} />
    </div>
  );
}

export default Home;
