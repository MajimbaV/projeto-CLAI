import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  HiOutlineLogout,
  HiChevronLeft,
  HiChevronRight,
  HiOutlineUsers,
  HiOutlineClipboardList,
  HiOutlineAcademicCap,
  HiOutlineUserGroup,
  HiOutlineHome
} from "react-icons/hi";
import IFPBlogo from "../../assets/IFPBlogo.png";
import DividerImg from "../../assets/Divider.png";
import { useAuth } from "../../hooks/useAuth";
import { Can } from "../auth/Can";
import "./Sidebar.css";

function Sidebar({ isCollapsed: controlledCollapsed, onToggleCollapse }) {
  const { user, logout } = useAuth();
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const usuarioNome = user?.usuarioNome || "Servidor CLAI";

  const isCollapsed =
    typeof controlledCollapsed === "boolean"
      ? controlledCollapsed
      : internalCollapsed;

  const getSidebarLinkClassName = ({ isActive }) => isActive ? "sidebar-button active" : "sidebar-button";

  function handleToggle() {
    if (typeof onToggleCollapse === "function") {
      onToggleCollapse();
    } else {
      setInternalCollapsed((prev) => !prev);
    }
  }

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <aside className={`sidebar ${isCollapsed ? "collapsed" : ""}`}>
      <button
        type="button"
        className="sidebar-toggle"
        onClick={handleToggle}
        aria-label={isCollapsed ? "Expandir menu lateral" : "Retrair menu lateral"}
        aria-expanded={!isCollapsed}
        title={isCollapsed ? "Expandir menu" : "Retrair menu"}
      >
        {isCollapsed ? (
          <HiChevronRight size={16} aria-hidden="true" />
        ) : (
          <HiChevronLeft size={16} aria-hidden="true" />
        )}
      </button>

      <div className="sidebar-header">
        <img src={IFPBlogo} alt="IFPB Logo" className="sidebar-logo" />
        {!isCollapsed && (
          <div className="sidebar-main-text">
            <h2 className="sidebar-title">
              CLAI - Coordenação Local de Acessibilidade e inclusão
            </h2>
            <h3 className="sidebar-subtitle">Centro de apoio estudantil</h3>
          </div>
        )}
      </div>

      <div className="sidebar-content">
        {!isCollapsed && <div className="sidebar-content-title">MENU</div>}
        <ul>
          <li>
            <NavLink to="/" end className={getSidebarLinkClassName} title="Inicio">
              <HiOutlineHome className="sidebar-icon" size={18} aria-hidden="true" />
              {!isCollapsed && <span>Inicio</span>}
            </NavLink>
          </li>
          <li>
            <NavLink to="/alunos" className={getSidebarLinkClassName} title="Alunos">
              <HiOutlineUsers className="sidebar-icon" size={18} aria-hidden="true" />
              {!isCollapsed && <span>Alunos</span>}
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/planejamento/alunos"
              className={getSidebarLinkClassName}
              title="Planejamento"
            >
              <HiOutlineClipboardList
                className="sidebar-icon"
                size={18}
                aria-hidden="true"
              />
              {!isCollapsed && <span>Planejamento</span>}
            </NavLink>
          </li>
          <li>
            <Can roles={['CLAI_ADMIN']}>
              <NavLink
                to="/dados-academicos/cursos"
                className={getSidebarLinkClassName}
                title="Dados Acadêmicos"
              >
                <HiOutlineAcademicCap
                  className="sidebar-icon"
                  size={18}
                  aria-hidden="true"
                />
                {!isCollapsed && <span>Dados Acadêmicos</span>}
              </NavLink>
            </Can>
          </li>
          <li>
            <Can roles={['CLAI_ADMIN']}>
              <NavLink
                to="/usuarios"
                className={getSidebarLinkClassName}
                title="Gestão de Acesso"
              >
                <HiOutlineUserGroup
                  className="sidebar-icon"
                  size={18}
                  aria-hidden="true"
                />
                {!isCollapsed && <span>Gestão de Acesso</span>}
              </NavLink>
            </Can>
          </li>
        </ul>
      </div>

      <div className="sidebar-footer">
        <img src={DividerImg} alt="Divider" className="sidebar-divider" />
        <div className="userbox">
          <div className="user-logo" title={usuarioNome}>
            {usuarioNome[0]?.toUpperCase()}
          </div>

          {!isCollapsed && (
            <h3 className="user-name" title={usuarioNome}>
              {usuarioNome}
            </h3>
          )}

          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            title="Sair"
            aria-label="Sair da conta"
          >
            <HiOutlineLogout size={16} aria-hidden="true" />
            {!isCollapsed && <span>Sair</span>}
          </button>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;