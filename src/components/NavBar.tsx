import { IoMenuSharp } from "react-icons/io5";
import { useState } from "react";
import { Link } from "react-router-dom";

const NavBar = () => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  return (
    <nav className="navbar">
      <div className="navbar-header flex items-center justify-between p-4 bg-blue-500">

      <h1 className="navbar-title text-white font-bold text-xl my-5">AngkoTrack</h1>
      <IoMenuSharp className="navbar-menu-icon text-white " onClick={toggleMenu} />
      </div>
      <div className={`bg-gray-800 ease-in-out duration-500 text-white navbar-icons uppercase font-bold p-4 flex flex-col items-left space-y-4 ${isOpen ? "block" : "hidden"}`}>
        <Link to="/home" className="icon icon-home" onClick={() => setIsOpen(false)}>🏠 Beranda</Link>
        <Link to="/home" className="icon icon-search" onClick={() => setIsOpen(false)}>🔍 Pencarian</Link>
        <Link to="/notifications" className="icon icon-notifications" onClick={() => setIsOpen(false)}>🔔 Notifikasi</Link>
        <Link to="/profile" className="icon icon-profile" onClick={() => setIsOpen(false)}>👤 Profil</Link>
        <Link to="/home" className="icon icon-settings" onClick={() => setIsOpen(false)}>⚙️ Pengaturan</Link>
        <Link to="/map" className="icon icon-help" onClick={() => setIsOpen(false)}>🗺️ Peta Angkot</Link>
        <Link to="/geojson" className="icon icon-geojson" onClick={() => setIsOpen(false)}>🛣️ Data Jalan GeoJSON</Link>
      </div>
    </nav>
  );
};

export default NavBar;
