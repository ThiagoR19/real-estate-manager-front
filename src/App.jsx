import { useState, useEffect } from "react";
import { Redirect, Route, Switch, useLocation, useSearch } from "wouter";
import { Inmobiliaria, Agentes, DashboardAgente, Chat, Cobros, ConfirmarRegistro, Dashboard, DashboardPropietario, Indec, Login, MisPropiedades, Propietarios, Pagos, PagosYCobros, Profesionales, Perfil, Propiedades, Propiedad, Registro, ReportesAgente, Agenda, SuperAdmin, Inquilinos, DashboardInquilino, Terminos } from "./pages/index.js";

import { Header, Navbar, LayoutPublico } from "./layouts/index.js";
import { inicioDelRol, puedeEntrar } from "./layouts/navegacion.js";
import { ContenedorAvisos, Descargador } from "./components/index.js";
import { obtenerSesion, ROLES, rolActual } from "./utils/index.js";
import { api } from "./services/api.js";

import "./App.css";

const idInmobi = import.meta.env.VITE_ID_INMOBILIARIA;
let yaSeHizo = false;

const validar = ["/", "/propiedades-publicas", "/propiedad-publica", "/sobre-nosotros", "/inicio"]
const RUTAS_LANDING = /^\/(inicio|sobre-nosotros|propiedades-publicas|propiedad-publica)?\/?$/
  
const dashboardsPorRol = {
  [ROLES.ADMIN]: Dashboard,
  [ROLES.AGENTE]: DashboardAgente,
  [ROLES.PROPIETARIO]: DashboardPropietario,
  [ROLES.INQUILINO]: DashboardInquilino,
};

function DashboardPorRol() {
  const rol = rolActual();
  if (rol === ROLES.SUPERADMIN) return <Redirect to="/super-admin" replace />;

  const DashboardDelRol = dashboardsPorRol[rol];
  if (!DashboardDelRol) return <Redirect to="/login" replace />;

  return <DashboardDelRol />;
}

function VistaConTransicion({ children }) {
  const [location] = useLocation();
  const search = useSearch();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, [location, search]);

  return (
    <div className="view-transition" key={location}>
      {children}
    </div>
  );
}

function SoloConRol({ ruta, children }) {
  const rol = rolActual();
  if (puedeEntrar(rol, ruta)) return children;
  return <Redirect to={inicioDelRol(rol)} replace />;
}

function RutaPrivada({ path, ruta = path, component: Componente }) {
  return (
    <Route path={path}>
      <SoloConRol ruta={ruta}>
        <Componente />
      </SoloConRol>
    </Route>
  );
}

function AuthenticatedApp() {
  const [menuOpen, setMenuOpen] = useState(false);
  if (!obtenerSesion()?.token) {
    return <Redirect to="/inicio" replace />;
  }

  return (
    <div id="app-layout">
      <Header onToggleMenu={() => setMenuOpen((open) => !open)} />
      <Navbar menuOpen={menuOpen} onClose={() => setMenuOpen(false)} />
      <div id="app-content">
        <VistaConTransicion>
          <RutaPrivada path="/admin-dashboard" component={DashboardPorRol} />
          <RutaPrivada path="/dashboard" component={DashboardPorRol} />
          <RutaPrivada path="/dashboard-agente" component={DashboardAgente} />
          <RutaPrivada path="/dashboard-inquilino" component={DashboardInquilino} />
          <RutaPrivada path="/dashboard-propietario" component={DashboardPropietario} />
          <RutaPrivada path="/agentes" component={Agentes} />
          <RutaPrivada path="/inquilinos" component={Inquilinos} />
          <RutaPrivada path="/propiedad/:id" ruta="/propiedad" component={Propiedad} />
          <RutaPrivada path="/propiedades" component={Propiedades} />
          <RutaPrivada path="/propietarios" component={Propietarios} />
          <RutaPrivada path="/perfil" component={Perfil} />
          <RutaPrivada path="/reportes-agente" component={ReportesAgente} />
          <RutaPrivada path="/reportes" component={ReportesAgente} />
          <RutaPrivada path="/chat" component={Chat} />
          <RutaPrivada path="/inmobiliaria" component={Inmobiliaria} />
          <RutaPrivada path="/pagos" component={Pagos} />
          <RutaPrivada path="/cobros" component={Cobros} />
          <RutaPrivada path="/pagos-cobros" component={PagosYCobros} />
          <RutaPrivada path="/indec" component={Indec} />
          <RutaPrivada path="/mis-propiedades" component={MisPropiedades} />
          <RutaPrivada path="/super-admin" component={SuperAdmin} />
          <RutaPrivada path="/agenda" component={Agenda} />
          <RutaPrivada path="/terminos" component={Terminos} />
          <RutaPrivada path="/profesionales" component={Profesionales} />
        </VistaConTransicion>
      </div>
    </div>
  );
}
function App() {
  const [location] = useLocation();

  useEffect(() => {
    if (yaSeHizo) return;
    yaSeHizo = true;

    if (validar.includes(location)) {
      api.contVisita(idInmobi)
    }
  }, [location])

  return (
    <>
      <Switch>
        <Route path={RUTAS_LANDING}>
          <VistaConTransicion><LayoutPublico /></VistaConTransicion>
        </Route>
        <Route path="/login">
          <VistaConTransicion ><Login /></VistaConTransicion>
        </Route>
        <Route path="/terminos">{obtenerSesion()?.token ? (<AuthenticatedApp />) : (<VistaConTransicion><Terminos publico /></VistaConTransicion>)}</Route>
        <Route path="/registro">
          <VistaConTransicion ><Registro /></VistaConTransicion>
        </Route>
        <Route path="/activar">
          <VistaConTransicion ><ConfirmarRegistro /></VistaConTransicion>
        </Route>
        <Route path="/confirmar-registro">
          <VistaConTransicion ><ConfirmarRegistro /></VistaConTransicion>
        </Route>
        <Route>
          <AuthenticatedApp />
        </Route>
      </Switch>
      <ContenedorAvisos />
      <Descargador />
    </>
  );
}

export default App;
