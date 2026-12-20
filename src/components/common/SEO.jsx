const SITIO = "https://ingecotol.com"

// Título y datos de cada página. React los pone en el <head>; al construir quedan escritos en el HTML (scripts/prerender.js),
// así los leen Google y WhatsApp sin ejecutar la página. Lo que es igual en todas está en index.html.
export default function SEO({ title, description, ruta }) {
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      {ruta ? (
        <>
          <link rel="canonical" href={SITIO + ruta} />
          <meta property="og:url" content={SITIO + ruta} />
        </>
      ) : (
        <meta name="robots" content="noindex" />
      )}
    </>
  )
}
