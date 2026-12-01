import "./PageSkeleton.css";

function Bar({ round = false }) {
  return (
    <span className={`page-skeleton__bar${round ? " page-skeleton__bar--round" : ""}`} />
  );
}

function Intro({ action = false }) {
  return (
    <div className="page-skeleton__intro">
      <div>
        <Bar />
        <Bar />
      </div>
      {action && <Bar />}
    </div>
  );
}

function TableSkeleton({ title, columns, filters = 0 }) {
  return (
    <main
      id={title}
      className="page-skeleton page-skeleton--list"
      aria-busy="true"
      aria-label={`Cargando ${title}`}
      role="status"
    >
      <Intro />
      <div className="page-skeleton__summary">
        {Array.from({ length: 4 }, (_, index) => (
          <div className="page-skeleton__summary-card" key={index}>
            <Bar round />
            <div>
              <Bar />
              <Bar />
            </div>
          </div>
        ))}
      </div>
      <div className="page-skeleton__toolbar">
        <Bar />
        {Array.from({ length: filters }, (_, index) => (
          <Bar key={index} />
        ))}
        <Bar />
      </div>
      <div className={`page-skeleton__panel page-skeleton__table${columns === 5 ? " page-skeleton__table--cinco-columnas" : ""}`}>
        <div className="page-skeleton__table-row page-skeleton__table-head">
          {Array.from({ length: columns }, (_, index) => (
            <Bar key={index} />
          ))}
        </div>
        {Array.from({ length: 6 }, (_, row) => (
          <div className="page-skeleton__table-row" key={row}>
            {Array.from({ length: columns }, (_, column) => (
              <div className="page-skeleton__cell" key={column}>
                {column === 0 && <Bar round />}
                <div>
                  <Bar />
                  <Bar />
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </main>
  );
}

function PropertiesSkeleton() {
  return Array.from({ length: 6 }, (_, index) => (
    <div className="propiedades__card propiedades__card--skeleton" key={index} aria-hidden="true">
      <div className="propiedades__card-image">
        <Bar />
      </div>
      <div className="propiedades__card-content">
        <div className="propiedades__card-title"><Bar /></div>
        <div className="propiedades__card-location"><Bar /></div>
        <div className="propiedades__card-metrics">
          <Bar />
          <Bar />
        </div>
        <div className="propiedades__card-actions">
          <Bar />
          <Bar />
        </div>
      </div>
    </div>
  ));
}

function PropertySkeleton() {
  return (
    <main
      id="propiedad"
      className="page-skeleton page-skeleton--property"
      aria-busy="true"
      aria-label="Cargando propiedad"
      role="status"
    >
      <div className="propiedad__page" aria-hidden="true">
        <div className="propiedad__title-row">
          <Bar />
          <Bar />
        </div>
        <div className="propiedad__layout">
          <div className="propiedad__left-column">
            <div className="propiedad__gallery">
              <div className="propiedad__gallery-main">
                <Bar />
              </div>
              <div className="propiedad__gallery-thumbnails">
                {Array.from({ length: 3 }, (_, index) => (
                  <div className="propiedad__thumbnail" key={index}>
                    <Bar />
                  </div>
                ))}
              </div>
            </div>
            <div className="propiedad__stats">
              {Array.from({ length: 4 }, (_, index) => (
                <div className="propiedad__stat-card" key={index}>
                  <Bar />
                  <Bar />
                  <Bar round />
                </div>
              ))}
            </div>
          </div>
          <div className="propiedad__right-column">
            <div className="propiedad__info-card">
              <Bar />
              <div className="page-skeleton__property-description">
                <Bar />
                <Bar />
                <Bar />
              </div>
              <div className="propiedad__details">
                {Array.from({ length: 7 }, (_, index) => (
                  <div className="propiedad__detail-row" key={index}>
                    <Bar />
                    <Bar />
                    <Bar />
                  </div>
                ))}
              </div>
            </div>
            <div className="propiedad__due-card">
              <Bar />
              <div className="propiedad__due-grid">
                {Array.from({ length: 4 }, (_, index) => (
                  <Bar key={index} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function IndecSkeleton() {
  return (
    <main
      id="indec"
      className="page-skeleton page-skeleton--list"
      aria-busy="true"
      aria-label="Cargando porcentajes del INDEC"
      role="status"
    >
      <Intro action />
      <div className="page-skeleton__panel page-skeleton__indec">
        {Array.from({ length: 9 }, (_, index) => (
          <div className="page-skeleton__indec-row" key={index}>
            <Bar />
            <Bar />
          </div>
        ))}
      </div>
    </main>
  );
}

function DashboardSkeleton({ tipo }) {
  const cardCount = tipo === "inquilino" || tipo === "propietario" ? 3 : 4;
  const id =
    tipo === "agente"
      ? "dashboard-agente"
      : tipo === "inquilino"
        ? "dashboard-inquilino"
        : undefined;
  const extraClass =
    tipo === "administrador"
      ? " dashboard-page"
      : tipo === "propietario"
        ? " dashboard-propietario"
        : "";

  return (
    <main
      id={id}
      className={`page-skeleton page-skeleton--dashboard page-skeleton--${tipo}${extraClass}`}
      aria-busy="true"
      aria-label="Cargando dashboard"
      role="status"
    >
      <Intro action={tipo === "administrador" || tipo === "agente"} />
      <div className="page-skeleton__dashboard-grid">
        {Array.from({ length: cardCount }, (_, index) => (
          <div className="page-skeleton__panel page-skeleton__dashboard-card" key={index}>
            <Bar />
            <div className="page-skeleton__dashboard-lines">
              {Array.from({ length: index === 1 ? 4 : 3 }, (_, row) => (
                <div className="page-skeleton__dashboard-line" key={row}>
                  <Bar round={index !== 1} />
                  <div>
                    <Bar />
                    <Bar />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

function ChatSkeleton() {
  return (
    <main
      id="chat"
      className="chat-page page-skeleton page-skeleton--chat"
      aria-busy="true"
      aria-label="Cargando conversaciones"
      role="status"
    >
      <div className="page-skeleton__chat-layout">
        <div className="page-skeleton__panel page-skeleton__chat-sidebar">
          <Bar />
          <Bar />
          {Array.from({ length: 6 }, (_, index) => (
            <div className="page-skeleton__dashboard-line" key={index}>
              <Bar round />
              <div>
                <Bar />
                <Bar />
              </div>
            </div>
          ))}
        </div>
        <div className="page-skeleton__panel page-skeleton__chat-thread">
          <div className="page-skeleton__dashboard-line">
            <Bar round />
            <div>
              <Bar />
              <Bar />
            </div>
          </div>
          <div className="page-skeleton__chat-messages">
            <Bar />
            <Bar />
            <Bar />
          </div>
          <Bar />
        </div>
      </div>
    </main>
  );
}

function AgendaSkeleton() {
  return (
    <main
      id="agenda"
      className="page-skeleton page-skeleton--agenda"
      aria-busy="true"
      aria-label="Cargando agenda"
      role="status"
    >
      <div className="page-skeleton__agenda-layout">
        <div className="page-skeleton__agenda-top">
          <Bar />
          <Bar />
          <Bar />
        </div>
        <div className="page-skeleton__panel page-skeleton__calendar">
          <Bar />
          <div className="page-skeleton__calendar-grid">
            {Array.from({ length: 15 }, (_, index) => (
              <Bar key={index} />
            ))}
          </div>
        </div>
        <div className="page-skeleton__panel page-skeleton__upcoming">
          <Bar />
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index}>
              <Bar />
              <Bar />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

function SuperAdminSkeleton() {
  return (
    <main
      id="super-admin"
      className="page-skeleton page-skeleton--super-admin"
      aria-busy="true"
      aria-label="Cargando panel administrativo"
      role="status"
    >
      <aside className="page-skeleton__super-sidebar">
        <Bar />
      </aside>
      <section className="page-skeleton__super-content">
        <Intro action />
        <div className="page-skeleton__summary">
          {Array.from({ length: 3 }, (_, index) => (
            <div className="page-skeleton__summary-card" key={index}>
              <Bar round />
              <div>
                <Bar />
                <Bar />
              </div>
            </div>
          ))}
        </div>
        <div className="page-skeleton__panel page-skeleton__super-list">
          {Array.from({ length: 5 }, (_, index) => (
            <div className="page-skeleton__dashboard-line" key={index}>
              <Bar round />
              <div>
                <Bar />
                <Bar />
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

export default function PageSkeleton({ variant, title }) {
  if (variant === "table") {
    return (
      <TableSkeleton
        title={title}
        columns={title === "agentes" ? 5 : 7}
        filters={title === "inquilinos" ? 3 : title === "agentes" ? 1 : 0}
      />
    );
  }
  if (variant === "properties") return <PropertiesSkeleton />;
  if (variant === "property") return <PropertySkeleton />;
  if (variant === "indec") return <IndecSkeleton />;
  if (variant === "dashboard") return <DashboardSkeleton tipo={title} />;
  if (variant === "chat") return <ChatSkeleton />;
  if (variant === "agenda") return <AgendaSkeleton />;
  if (variant === "super-admin") return <SuperAdminSkeleton />;
  return null;
}
