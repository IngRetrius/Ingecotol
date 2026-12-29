// Sin tildes y en minúsculas, para comparar lo que escribe la gente con lo que dice el catálogo.
export const plano = (texto) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/wi-fi/g, "wifi")
