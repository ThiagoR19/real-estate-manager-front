import {
  bathIcon, bedIcon, boltIcon, calendarIcon, carIcon, dropletIcon,
  fireFlameSimpleIcon, locationDotIcon, rulerCombinedIcon, userIcon,
} from "../../../assets/icons";

const ICONOS_SERVICIOS = {
  Agua: dropletIcon,
  Gas: fireFlameSimpleIcon,
  Luz: boltIcon,
  Estacionamiento: carIcon,
};

export function CampoPropiedad({ label, children, className = "" }) {
  return (
    <label className={`propiedad-modal__field ${className}`}>
      <span className="propiedad-modal__label">{label}</span>
      {children}
    </label>
  );
}

export function DatosPrincipales({ formulario, catalogos, actualizarCampo }) {
  return (
    <section className="propiedad-modal__card propiedad-modal__card--main">
      <div className="propiedad-modal__card-heading">
        <span>1</span>
        <h3>Datos principales</h3>
      </div>
      <div className="propiedad-modal__card-body propiedad-modal__main-fields">
        <CampoPropiedad label="Nombre">
          <input
            className="propiedad-modal__plain-input"
            name="nombre"
            value={formulario.nombre}
            onChange={actualizarCampo}
            placeholder="Nombre de la propiedad"
          />
        </CampoPropiedad>
        <CampoPropiedad label="Tipo">
          <select
            className="propiedad-modal__plain-input"
            name="idTipo"
            value={formulario.idTipo}
            onChange={actualizarCampo}
          >
            {catalogos.tipos.map((type) => (
              <option key={type.id} value={type.id}>
                {type.nombre}
              </option>
            ))}
          </select>
        </CampoPropiedad>
        <CampoPropiedad label="Descripción" className="propiedad-modal__field--full">
          <div className="propiedad-modal__textarea-wrap">
            <textarea
              name="descripcion"
              value={formulario.descripcion}
              onChange={actualizarCampo}
              placeholder="Descripción de la propiedad"
            />
            <span>{formulario.descripcion.length}</span>
          </div>
        </CampoPropiedad>
        <CampoPropiedad label="Ubicación">
          <span className="propiedad-modal__input-wrap">
            <img src={locationDotIcon} alt="" />
            <input name="ubicacion" value={formulario.ubicacion} onChange={actualizarCampo} placeholder="Ubicación de la propiedad" />
          </span>
        </CampoPropiedad>
        <CampoPropiedad label="Dueño / Propietario">
          <span className="propiedad-modal__input-wrap">
            <img src={userIcon} alt="" />
            <select name="idPropietario" value={formulario.idPropietario} onChange={actualizarCampo} aria-label="Dueño o propietario">
              <option value="">Sin asignar</option>
              {(catalogos.propietarios || []).map((propietario) => (
                <option key={propietario.id} value={propietario.id}>{propietario.nombre}</option>
              ))}
            </select>
          </span>
        </CampoPropiedad>
        <CampoPropiedad label="Agente">
          <select
            className="propiedad-modal__plain-input"
            name="idAgente"
            value={formulario.idAgente}
            onChange={actualizarCampo}
          >
            <option value="">Sin asignar</option>
            {catalogos.agentes.map((agente) => (
              <option key={agente.id} value={agente.id}>
                {agente.nombre}
              </option>
            ))}
          </select>
        </CampoPropiedad>
      </div>
    </section>
  );
}

export function CaracteristicasPropiedad({ formulario, actualizarCampo }) {
  return (
    <section className="propiedad-modal__card propiedad-modal__card--features">
      <div className="propiedad-modal__card-heading">
        <span>2</span>
        <h3>Características</h3>
      </div>
      <div className="propiedad-modal__card-body propiedad-modal__feature-grid">
        {[
          ["Antigüedad", "antiguedad", calendarIcon],
          ["Habitaciones", "habitaciones", bedIcon],
          ["Superficie (m²)", "tamano", rulerCombinedIcon],
          ["Baños", "banos", bathIcon],
        ].map(([label, nombre, icon]) => (
          <CampoPropiedad label={label} key={nombre}>
            <span className="propiedad-modal__input-wrap propiedad-modal__input-wrap--counter">
              <img src={icon} alt="" />
              <input
                type="number"
                min="0"
                step={nombre === "tamano" ? "0.01" : "1"}
                name={nombre}
                value={formulario[nombre]}
                placeholder={nombre === "tamano" ? "0" : undefined}
                onChange={actualizarCampo}
              />
            </span>
          </CampoPropiedad>
        ))}
      </div>
    </section>
  );
}

export function ComercializacionPropiedad({ formulario, estados, actualizarCampo }) {
  return (
    <section className="propiedad-modal__card propiedad-modal__card--commercial">
      <div className="propiedad-modal__card-heading">
        <span>3</span>
        <h3>Comercialización</h3>
      </div>
      <div className="propiedad-modal__card-body propiedad-modal__feature-grid">
        <CampoPropiedad label="Estado">
          <select
            className="propiedad-modal__plain-input"
            name="idEstadoComercial"
            value={formulario.idEstadoComercial}
            onChange={actualizarCampo}
          >
            {estados.map((status) => (
              <option key={status.id} value={status.id}>
                {status.nombre}
              </option>
            ))}
          </select>
        </CampoPropiedad>
        <CampoPropiedad label="Precio">
          <input
            className="propiedad-modal__plain-input"
            type="number"
            min="0"
            step="0.01"
            name="precio"
            value={formulario.precio}
            placeholder="0"
            onChange={actualizarCampo}
          />
        </CampoPropiedad>
        <CampoPropiedad label="Moneda">
          <select
            className="propiedad-modal__plain-input"
            name="moneda"
            value={formulario.moneda}
            onChange={actualizarCampo}
          >
            <option value="ARS">ARS</option>
            <option value="USD">USD</option>
          </select>
        </CampoPropiedad>
        <CampoPropiedad label="Publicada">
          <input
            type="checkbox"
            name="publicada"
            checked={formulario.publicada}
            onChange={actualizarCampo}
          />
        </CampoPropiedad>
      </div>
    </section>
  );
}

export function ServiciosPropiedad({ servicios, seleccionados, alternarServicio }) {
  return (
    <section className="propiedad-modal__card propiedad-modal__card--services">
      <div className="propiedad-modal__card-heading">
        <span>5</span>
        <h3>Servicios</h3>
      </div>
      <div className="propiedad-modal__card-body propiedad-modal__services-grid">
        {servicios.map((servicio) => {
          const icon = ICONOS_SERVICIOS[servicio.nombre];
          const checked = seleccionados.includes(servicio.id);
          return (
            <label className={`propiedad-modal__service${checked ? " is-checked" : ""}${icon ? "" : " no-icon"}`} key={servicio.id}>
              <input type="checkbox" checked={checked} onChange={() => alternarServicio(servicio.id)} />
              <span className="propiedad-modal__fake-checkbox" aria-hidden="true" />
              {icon && <img src={icon} alt="" />}
              <span>{servicio.nombre}</span>
            </label>
          );
        })}
      </div>
    </section>
  );
}
