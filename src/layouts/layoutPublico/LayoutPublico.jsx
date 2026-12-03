import { useCallback, useEffect, useState } from "react";
import { Route, Switch } from "wouter";
import { EncabezadoPublico, Footer, NavegacionPortada, mostrarAviso } from "../../components";
import GestionTarjetaPropiedad from "../../components/propiedad/GestionTarjetaPropiedad.jsx";
import useInmobiliariaGestion from "../../hooks/useInmobiliariaGestion.js";
import { Inicio, PropiedadesPublicas, PropiedadPublica, SobreNosotros } from "../../pages/index.js";
import { api } from "../../services/api";
import "./LayoutPublico.css";

export default function LayoutPublico() {
  const [estado, setEstado] = useState({ inmobiliaria: null, cargando: true });
  const [accionPropiedad, setAccionPropiedad] = useState(null);
  const [revisionPropiedades, setRevisionPropiedades] = useState(0);
  const idInmobiliaria = useInmobiliariaGestion();
  const cerrarAccion = useCallback(() => setAccionPropiedad(null), []);
  const { inmobiliaria, cargando } = estado;
  const logo = cargando ? undefined : inmobiliaria?.urlLogo || '';
  const gestion = {
    idInmobiliaria,
    alEditar: (propiedad) => setAccionPropiedad({ tipo: "editar", propiedad }),
    alEliminar: (propiedad) => setAccionPropiedad({ tipo: "eliminar", propiedad }),
  };

  useEffect(() => {
    let activo = true;
    api.infoInmobiliaria()
      .then((inmobiliaria) => activo && setEstado({ inmobiliaria, cargando: false }))
      .catch((error) => {
        console.error(error);
        if (activo) {
          setEstado({ inmobiliaria: null, cargando: false });
          mostrarAviso({ tipo: "error", titulo: "No se pudo cargar la inmobiliaria", mensaje: error.message });
        }
      });
    return () => {
      activo = false;
    };
  }, []);

  const navegacion = <NavegacionPortada URLLogo={logo} />;
  const encabezado = <EncabezadoPublico logo={logo} />;

  return (
    <div className="LayoutPublico">
      <Switch>
        <Route path="/sobre-nosotros">
          <SobreNosotros cargando={cargando} datos={inmobiliaria} navegacion={navegacion} />
        </Route>
        <Route path="/propiedades-publicas">
          {encabezado}
          <PropiedadesPublicas gestion={gestion} revisionPropiedades={revisionPropiedades} />
        </Route>
        <Route path="/propiedad-publica">
          {encabezado}
          <PropiedadPublica />
        </Route>
        <Route path={/^\/(?:inicio)?\/?$/}>
          <Inicio cargando={cargando} datos={inmobiliaria} navegacion={navegacion}
            gestion={gestion} revisionPropiedades={revisionPropiedades} />
        </Route>
      </Switch>
      {accionPropiedad && idInmobiliaria != null && idInmobiliaria === accionPropiedad.propiedad.idInmobiliaria && (
        <GestionTarjetaPropiedad
          key={`${accionPropiedad.tipo}-${accionPropiedad.propiedad.id}`}
          accion={accionPropiedad}
          alCerrar={cerrarAccion}
          alCambiar={() => setRevisionPropiedades((actual) => actual + 1)}
        />
      )}
      <Footer anios={inmobiliaria?.aniosExperiencia} URLLogo={logo} inmobiliaria={inmobiliaria?.nombre} />
    </div>
  );
}
