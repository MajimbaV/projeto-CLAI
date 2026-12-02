import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "../sidebar/Sidebar";
import { useAuth } from "../../hooks/useAuth";
import BellImg from "../../assets/Bell.png";
import DividerImg from "../../assets/Divider.png";
import "./MainLayout.css";

function MainLayout() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const { user } = useAuth();
  const { pathname } = useLocation();
  const isHomePage = pathname === "/";

  const userInitial = user?.usuarioNome?.charAt(0).toUpperCase() || "C";

  return (
    <div
      className={`main-layout 
        ${isSidebarCollapsed ? "sidebar-collapsed" : ""}
        ${isHomePage ? " main-layout--home" : ""}
        `}
    >
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
      />
      <div className="main-wrapper">
        <header className="main-header">
          <div className="breadcrumb">Início</div>
          <div className="header-right">
            <span className="logo-clai">CLAI</span>
            <img src={DividerImg} alt="Divisor" className="divider" />
            <img src={BellImg} alt="Notificação" />
            <div className="user-logo" title={user?.usuarioNome || "Usuário"}>
              {userInitial}
            </div>
          </div>
        </header>

        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default MainLayout;