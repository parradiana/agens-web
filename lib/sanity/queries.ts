import { groq } from 'next-sanity'

// Solo se publican los trabajos con los datos que las páginas necesitan para renderizar:
// el panel los exige, pero un documento cargado por API o a medio migrar podría no tenerlos
const COMPLETE_WORK = `_type == "work" && defined(slug.current) && defined(brand) && defined(title.es) && defined(title.en)`

// Home - trabajos destacados para la grilla
export const FEATURED_WORKS_QUERY = groq`
  *[${COMPLETE_WORK} && featured == true] | order(coalesce(order, 9999) asc, _createdAt desc) {
    "slug": slug.current,
    brand,
    title,
    date,
    accentColor,
    heroVideoUrl,
    portadaUrl,
    previewUrl
  }
`

// /works - listado completo
export const ALL_WORKS_QUERY = groq`
  *[${COMPLETE_WORK}] | order(coalesce(order, 9999) asc, _createdAt desc) {
    "slug": slug.current,
    brand,
    title,
    date,
    accentColor,
    portadaUrl,
    previewUrl
  }
`

// /works/[id] - detalle completo de un trabajo
export const WORK_DETAIL_QUERY = groq`
  *[${COMPLETE_WORK} && slug.current == $slug][0] {
    "slug": slug.current,
    brand,
    title,
    date,
    heroVideoUrl,
    caseVideoUrl,
    portadaUrl,
    racionalImageUrl,
    racionalText,
    quote,
    galeriaUrls,
    stillsUrls,
    fichaTecnica[] {
      _key,
      role,
      names
    }
  }
`

// Para el footer/nav del detalle: otros trabajos (excluyendo el actual)
export const OTHER_WORKS_QUERY = groq`
  *[${COMPLETE_WORK} && slug.current != $slug] | order(coalesce(order, 9999) asc, _createdAt desc) {
    "slug": slug.current,
    brand,
    title,
    previewUrl
  }
`

// Todos los slugs (para generateStaticParams)
export const WORK_SLUGS_QUERY = groq`
  *[${COMPLETE_WORK}] {
    "slug": slug.current
  }
`

// Page por slug
export const pageBySlugQuery = groq`
  *[_type == "page" && slug.current == $slug][0] {
    _id,
    title,
    body,
    seo
  }
`
