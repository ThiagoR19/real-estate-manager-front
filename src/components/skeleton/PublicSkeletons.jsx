import "./PublicSkeletons.css";

export function PublicSkeletonBar({ className = "" }) {
  return <span className={`public-loading__bar ${className}`} aria-hidden="true" />;
}

export function PublicPropertiesSkeleton() {
  return (
    <div className="propiedades-publicas__grid" role="status" aria-label="Cargando propiedades" aria-busy="true">
      {Array.from({ length: 6 }, (_, index) => (
        <article className="propiedades-publicas__card public-loading__property-card" key={index} aria-hidden="true">
          <PublicSkeletonBar className="public-loading__card-image" />
          <div className="propiedades-publicas__card-body public-loading__card-body">
            <PublicSkeletonBar />
            <PublicSkeletonBar />
            <div className="public-loading__card-meta">
              <PublicSkeletonBar />
              <PublicSkeletonBar />
              <PublicSkeletonBar />
              <PublicSkeletonBar />
            </div>
            <PublicSkeletonBar />
          </div>
        </article>
      ))}
    </div>
  );
}

export function PublicPropertySkeleton() {
  return (
    <div className="public-loading__detail" role="status" aria-label="Cargando propiedad" aria-busy="true">
      <PublicSkeletonBar className="public-loading__detail-title" />
      <div className="propiedad-publica__layout">
        <div className="propiedad-publica__gallery-column">
          <section className="propiedad-publica__gallery" aria-hidden="true">
            <div className="propiedad-publica__gallery-main">
              <PublicSkeletonBar />
            </div>
            <div className="propiedad-publica__thumbnails">
              {Array.from({ length: 3 }, (_, index) => (
                <PublicSkeletonBar key={index} className="public-loading__thumbnail" />
              ))}
            </div>
          </section>
          <section className="propiedad-publica__stats" aria-hidden="true">
            {Array.from({ length: 4 }, (_, index) => (
              <div className="propiedad-publica__stat-card public-loading__stat" key={index}>
                <PublicSkeletonBar />
                <PublicSkeletonBar />
                <PublicSkeletonBar />
              </div>
            ))}
          </section>
        </div>
        <section className="propiedad-publica__info-card public-loading__info" aria-hidden="true">
          <div className="propiedad-publica__info-heading public-loading__price">
            <PublicSkeletonBar />
            <PublicSkeletonBar />
          </div>
          <PublicSkeletonBar />
          <div className="public-loading__description">
            <PublicSkeletonBar />
            <PublicSkeletonBar />
            <PublicSkeletonBar />
          </div>
          {Array.from({ length: 3 }, (_, index) => (
            <div className="propiedad-publica__detail-row public-loading__detail-row" key={index}>
              <PublicSkeletonBar />
              <PublicSkeletonBar />
              <PublicSkeletonBar />
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
