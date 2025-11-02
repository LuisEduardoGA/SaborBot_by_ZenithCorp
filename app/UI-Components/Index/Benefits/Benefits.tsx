"use client";

export default function Benefits() {
  const Item = ({
    icon,
    title,
    desc,
  }: {
    icon: string;
    title: string;
    desc: string;
  }) => (
    <div className="feature-card flex items-center gap-3 px-3 py-5 rounded-lg bg-[var(--prim-light)] transition-all duration-300">
      <i
        className={`${icon} icon text-2xl rounded-full bg-[var(--prim-color)] px-3 py-2 text-white flex items-center justify-center`}
      ></i>
      <div className="flex flex-col">
        <h2 className="font-semibold Unbounded">{title}</h2>
        <p className="text-gray-700">{desc}</p>
      </div>
    </div>
  );

  return (
    <div className="px-[8%] lg:px-[12%] py-5">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Item
          icon="bi bi-egg-fried"
          title="Recetas auténticas"
          desc="Platillos mexicanos con sabores únicos y pasos detallados."
        />
        <Item
          icon="bi bi-funnel"
          title="Filtros dietarios"
          desc="Opciones veganas, sin gluten, sin lactosa y saludables."
        />
        <Item
          icon="bi bi-robot"
          title="Asistencia SaborBot"
          desc="Atención inmediata y consejos útiles las 24 horas de la semana."
        />
      </div>
    </div>
  );
}
