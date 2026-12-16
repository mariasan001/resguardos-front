import { describe, expect, it } from "vitest";

import {
  canEditEstatusOperativo,
  filtrarPorEstatusOperativo,
  getEstatusOperativoLabel,
  normalizeEstatusOperativo,
  parseFiltroEstatusOperativo,
} from "@/lib/resguardos/estatus-operativo";

describe("estatus operativo", () => {
  it("normaliza valores faltantes a SIN_CLASIFICAR", () => {
    expect(normalizeEstatusOperativo(undefined)).toBe("SIN_CLASIFICAR");
    expect(normalizeEstatusOperativo("OTRO")).toBe("SIN_CLASIFICAR");
    expect(normalizeEstatusOperativo("PRINCIPAL")).toBe("PRINCIPAL");
  });

  it("expone etiquetas de negocio", () => {
    expect(getEstatusOperativoLabel("PENDIENTE_ASIGNACION")).toBe(
      "Pendiente de asignación",
    );
  });

  it("filtra en cliente sin tocar el listado completo", () => {
    const filas = [
      { id: 1, estatusOperativo: "PRINCIPAL" },
      { id: 2, estatusOperativo: "PRINCIPAL" },
      { id: 3, estatusOperativo: "PENDIENTE_BAJA" },
    ];

    expect(filtrarPorEstatusOperativo(filas, "PRINCIPAL")).toHaveLength(2);
    expect(filtrarPorEstatusOperativo(filas, "TODOS")).toHaveLength(3);
  });

  it("solo permite editar en entregado o modificado", () => {
    expect(canEditEstatusOperativo(1)).toBe(true);
    expect(canEditEstatusOperativo(2)).toBe(true);
    expect(canEditEstatusOperativo(3)).toBe(false);
    expect(canEditEstatusOperativo(null)).toBe(false);
  });

  it("parsea el filtro de URL", () => {
    expect(parseFiltroEstatusOperativo(undefined)).toBe("TODOS");
    expect(parseFiltroEstatusOperativo("ASIGNADO")).toBe("ASIGNADO");
    expect(parseFiltroEstatusOperativo("invalid")).toBe("TODOS");
  });
});
