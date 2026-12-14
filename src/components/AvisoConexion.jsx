import { useEffect, useState } from "react";

// Franja que avisa cuando el dispositivo se queda sin conexión.
// La app sigue abriendo gracias al Service Worker y a la caché local de Firestore.
function AvisoConexion() {
  const [enLinea, setEnLinea] = useState(navigator.onLine);

  useEffect(() => {
    const actualizar = () => setEnLinea(navigator.onLine);
    window.addEventListener("online", actualizar);
    window.addEventListener("offline", actualizar);
    return () => {
      window.removeEventListener("online", actualizar);
      window.removeEventListener("offline", actualizar);
    };
  }, []);

  if (enLinea) return null;

  return (
    <p className="aviso-conexion" role="status">
      Sin conexión. Estás viendo los últimos datos guardados.
    </p>
  );
}

export default AvisoConexion;
