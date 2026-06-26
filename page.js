'use client';

import { useState, useEffect } from 'react';
import { defaultData } from '@/data/defaultData';

// Tag color mapping
function getTagClass(tag) {
  const map = {
    'Popular': 'tag-popular',
    'Vegetariana': 'tag-vegetariana',
    'Picante': 'tag-picante',
    'Tradicional': 'tag-tradicional',
    'Clásica': 'tag-clasica',
    'Saludable': 'tag-saludable',
    'Especial': 'tag-especial',
    'Nuevo': 'tag-nuevo',
    'Fría': 'tag-fria',
    'Caliente': 'tag-caliente',
    'Soda': 'tag-soda',
    'Natural': 'tag-natural',
    'Completo': 'tag-completo',
  };
  return map[tag] || 'tag-default';
}

function formatWhatsAppLink(phone) {
  return `https://wa.me/503${phone.replace(/-/g, '')}`;
}

export default function HomePage() {
  const [data, setData] = useState(defaultData);
  const [activeTab, setActiveTab] = useState('pupusas');
  const [menuKey, setMenuKey] = useState(0);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('pupuseria_data');
      if (stored) {
        const parsed = JSON.parse(stored);
        setData({ ...defaultData, ...parsed });
      }
    } catch (e) {
      console.log('Using default data');
    }
  }, []);

  // Scroll animation observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    document.querySelectorAll('.animate-on-scroll').forEach((el) => {
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setMenuKey((prev) => prev + 1);
  };

  const tabConfig = [
    { key: 'pupusas', label: '🫓 Pupusas', emoji: '🫓' },
    { key: 'desayunoCena', label: '🍳 Desayuno y Cena', emoji: '🍳' },
    { key: 'almuerzo', label: '🍽️ Almuerzo', emoji: '🍽️' },
    { key: 'bebidas', label: '🥤 Bebidas', emoji: '🥤' },
  ];

  const currentItems = data[activeTab] || [];

  return (
    <>
      {/* HERO SECTION */}
      <header className="hero" id="hero">
        <div className="hero-bg-decoration"></div>
        <div className="hero-content">
          <span className="hero-badge animate-hero" style={{ animationDelay: '0.2s' }}>
            🇸🇻 Sabor 100% Salvadoreño
          </span>
          <h1 className="hero-title animate-hero" style={{ animationDelay: '0.4s' }}>
            {data.info.nombre}
          </h1>
          <p className="hero-subtitle animate-hero" style={{ animationDelay: '0.6s' }}>
            {data.info.slogan}
          </p>
          <div className="hero-buttons animate-hero" style={{ animationDelay: '0.8s' }}>
            <button className="hero-btn hero-btn-primary" onClick={() => scrollTo('menu')}>
              🍽️ Ver Menú
            </button>
            <a
              href={formatWhatsAppLink(data.info.telefonos[0])}
              className="hero-btn hero-btn-secondary"
              target="_blank"
              rel="noopener noreferrer"
            >
              📱 Pedir por WhatsApp
            </a>
          </div>
        </div>
        <div className="hero-scroll-indicator" onClick={() => scrollTo('menu')}>
          <span>▼</span>
        </div>
      </header>

      {/* MENU SECTION */}
      <main>
        <section className="section" id="menu">
          <div className="container">
            <h2 className="section-title animate-on-scroll">Nuestro Menú</h2>
            <p className="section-subtitle animate-on-scroll">
              Preparado con los ingredientes más frescos y el sazón que nos caracteriza
            </p>

            <div className="menu-tabs-container animate-on-scroll">
              {tabConfig.map((tab) => (
                <button
                  key={tab.key}
                  className={`menu-tab ${activeTab === tab.key ? 'active' : ''}`}
                  onClick={() => handleTabChange(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="menu-tab-content" key={menuKey}>
              <div className="menu-grid">
                {currentItems.filter(item => item.disponible !== false).map((item, index) => (
                  <div
                    key={item.id}
                    className={`menu-card ${!item.disponible ? 'unavailable' : ''}`}
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <div className="menu-card-header">
                      <h3 className="menu-card-name">{item.nombre}</h3>
                      <span className="menu-card-price">${item.precio.toFixed(2)}</span>
                    </div>
                    {item.descripcion && (
                      <p className="menu-card-description">{item.descripcion}</p>
                    )}
                    {item.etiquetas && item.etiquetas.length > 0 && (
                      <div className="menu-card-tags">
                        {item.etiquetas.map((tag) => (
                          <span key={tag} className={`menu-tag ${getTagClass(tag)}`}>
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              {currentItems.length === 0 && (
                <div className="menu-empty">
                  <p>🍽️ Próximamente agregaremos opciones a esta sección</p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* SCHEDULE SECTION */}
        <section className="section schedule" id="horarios">
          <div className="container">
            <h2 className="section-title animate-on-scroll">Horarios de Atención</h2>
            <p className="section-subtitle animate-on-scroll">
              Te esperamos con las pupusas recién hechas
            </p>

            <div className="schedule-grid">
              {data.horarios.map((horario, index) => (
                <div
                  key={index}
                  className={`schedule-card animate-on-scroll ${horario.cerrado ? 'closed' : ''}`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="schedule-day">
                    📅 {horario.dias}
                  </div>
                  {horario.cerrado ? (
                    <span className="schedule-closed-badge">❌ CERRADO</span>
                  ) : (
                    <div className="schedule-shifts">
                      {horario.turnos.map((turno, i) => (
                        <div key={i} className="schedule-shift">
                          <span className="schedule-shift-name">{turno.nombre}</span>
                          <span className="schedule-shift-time">
                            {turno.inicio} — {turno.fin}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CONTACT SECTION */}
        <section className="section contact" id="contacto">
          <div className="container">
            <h2 className="section-title animate-on-scroll" style={{ color: 'white' }}>
              Contáctanos
            </h2>
            <p className="section-subtitle animate-on-scroll" style={{ color: 'rgba(255,255,255,0.7)' }}>
              Haz tu pedido por WhatsApp y te lo tenemos listo
            </p>

            <div className="contact-content">
              <div className="contact-phones">
                {data.info.telefonos.map((tel, index) => (
                  <a
                    key={index}
                    href={formatWhatsAppLink(tel)}
                    className="contact-phone-card animate-on-scroll"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ animationDelay: `${index * 0.15}s` }}
                  >
                    <div className="contact-phone-icon">📱</div>
                    <div className="contact-phone-number">{tel}</div>
                    <div className="contact-phone-label">WhatsApp / Llamar</div>
                    <div className="whatsapp-btn-small">
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                      </svg>
                      Enviar mensaje
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="footer">
        <div className="container">
          <p>© 2026 {data.info.nombre}. Todos los derechos reservados.</p>
          <p style={{ marginTop: '8px', fontSize: '0.85rem' }}>
            Hecho con <span className="footer-heart">❤️</span> y mucho amor
          </p>
        </div>
      </footer>

      {/* WHATSAPP FLOATING BUTTON */}
      <a
        href={formatWhatsAppLink(data.info.telefonos[0])}
        className="whatsapp-float"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contactar por WhatsApp"
      >
        <svg viewBox="0 0 24 24" fill="white">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
      </a>
    </>
  );
}
