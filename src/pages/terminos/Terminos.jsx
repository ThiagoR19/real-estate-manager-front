import { useState } from "react";
import { Link } from "wouter";
import { sections } from "../../context/terminos.js";
import "./Terminos.css";

export default function Terminos({ publico = false }) {
  const [seccionActiva, setSeccionActiva] = useState(sections[0].id);

  return (
    <main id="terminos" className={publico ? "terminos--publico" : undefined}>
      <div className="terminos__div">
        <aside className="terminos__div-aside" id="terminos-navigation">
          <nav className="terminos__div-aside-nav" aria-label="Secciones de términos y condiciones">
            {sections.map(({ id, title, icon }) => (
              <a
                key={id}
                className="terminos__aside-nav-a"
                href={`#terminos-${id}`}
                aria-current={seccionActiva === id ? "location" : undefined}
                onClick={() => setSeccionActiva(id)}
              >
                <img src={icon} className="terminos__nav-a-img" alt="" />
                <span className="terminos__nav-a-span">{title}</span>
              </a>
            ))}
          </nav>
        </aside>

        <section className="terminos__div-section" aria-labelledby="terminos-title">
          {publico && <Link href="/login" className="terminos__volver">Volver al login</Link>}
          <header className="terminos__div-section-header">
            <h1 className="terminos__section-header-h1" id="terminos-title">
              Términos y condiciones
            </h1>
            <p className="terminos__section-header-p">
              Condiciones de uso, responsabilidad y uso de la plataforma
            </p>
          </header>

          <div
            className="terminos__div-section-div"
            role="region"
            aria-label="Contenido de términos y condiciones"
            tabIndex={0}
          >
            {sections.map(({ id, title, text }, index) => (
              <section
                key={id}
                className="terminos__section-div-section"
                id={`terminos-${id}`}
                aria-labelledby={`terminos-heading-${id}`}
                tabIndex={-1}
              >
                <span className="terminos__div-section-span" aria-hidden="true">
                  {index + 1}
                </span>
                <article className="terminos__div-section-article">
                  <h2 className="terminos__section-article-h2" id={`terminos-heading-${id}`}>
                    {title}
                  </h2>
                  <p className="terminos__section-article-p">{text}</p>
                </article>
              </section>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
