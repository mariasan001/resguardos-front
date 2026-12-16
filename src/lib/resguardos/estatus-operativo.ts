export const ESTATUS_OPERATIVO_LABELS = {
  SIN_CLASIFICAR: "Sin clasificar",
  PRINCIPAL: "Principal",
  ASIGNADO: "Asignado",
  PENDIENTE_ASIGNACION: "Pendiente de asignación",
  PENDIENTE_BAJA: "Pendiente de baja",
} as const;

export type EstatusOperativo = keyof typeof ESTATUS_OPERATIVO_LABELS;

export type FiltroEstatusOperativo = EstatusOperativo | "TODOS";

export const ESTATUS_OPERATIVO_VALUES = Object.keys(
  ESTATUS_OPERATIVO_LABELS,
) as EstatusOperativo[];

export function isEstatusOperativo(value: unknown): value is EstatusOperativo {
  return (
    typeof value === "string" &&
    value in ESTATUS_OPERATIVO_LABELS
  );
}

/** Normaliza el valor de la API; si falta o es inválido, usa Sin clasificar. */
export function normalizeEstatusOperativo(
  value?: string | null,
): EstatusOperativo {
  if (isEstatusOperativo(value)) {
    return value;
  }

  return "SIN_CLASIFICAR";
}

export function getEstatusOperativoLabel(value?: string | null) {
  return ESTATUS_OPERATIVO_LABELS[normalizeEstatusOperativo(value)];
}

export function parseFiltroEstatusOperativo(
  value?: string | null,
): FiltroEstatusOperativo {
  if (!value || value === "TODOS") {
    return "TODOS";
  }

  return isEstatusOperativo(value) ? value : "TODOS";
}

export function filtrarPorEstatusOperativo<
  T extends { estatusOperativo?: string | null },
>(filas: T[], filtro: FiltroEstatusOperativo) {
  if (filtro === "TODOS") {
    return filas;
  }

  return filas.filter(
    (fila) => normalizeEstatusOperativo(fila.estatusOperativo) === filtro,
  );
}

/** Solo ADMIN puede editar cuando el estado administrativo es Entregado o Modificado. */
export function canEditEstatusOperativo(idEstadoResguardo?: number | null) {
  return idEstadoResguardo === 1 || idEstadoResguardo === 2;
}
