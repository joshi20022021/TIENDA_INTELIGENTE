import { Outlet } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

/**
 * Layout de la tienda publica: Navbar + contenido + Footer. Se
 * extrajo de App.jsx para poder tener un layout completamente
 * independiente para el panel administrativo (ver AdminLayout),
 * que no debe mostrar el Navbar ni el Footer de la tienda.
 */
function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default PublicLayout;
