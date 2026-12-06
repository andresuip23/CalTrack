// Sección plana: separada por línea fina, sin fondo ni borde propio
export function Card({ children, className = '' }) {
  return <section className={`border-t border-line pt-4 ${className}`}>{children}</section>;
}
