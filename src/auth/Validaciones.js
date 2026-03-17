export function tienePermiso(usuario, permiso) {
  if (!permiso) return true;

  if (permiso === "OPERATIVO") {
    return Boolean(
      usuario?.classification__esoperador ||
      usuario?.classification__esayudante ||
      usuario?.classification__essupervisor ||
      usuario?.classification__esmaniobrista
    );
  }

  if (permiso === "CHECADA_OP") {
    return Number(usuario?.checadasenlineaop) === 1;
  }

  if (permiso === "CHECADA_ADMIN") {
    return Number(usuario?.checadasenlinea) === 1;
  }

  return false;
}

export function checadaPreferida(usuario) {
  const op = Number(usuario?.checadasenlineaop) === 1;
  const admin = Number(usuario?.checadasenlinea) === 1;

  if (op) return "OP";      // prioridad
  if (admin) return "ADMIN";
  return null;
}