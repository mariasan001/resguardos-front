import { NextResponse } from "next/server";

import { authorizeApiRequest } from "@/lib/auth/api-authorization";
import { getBackendAuthHeaders } from "@/lib/auth/backend-headers";
import { rolesForApiCapability } from "@/lib/auth/permissions";
import { getBackendBaseUrl } from "@/lib/config/env";
import {
  isEstatusOperativo,
  type EstatusOperativo,
} from "@/lib/resguardos/estatus-operativo";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

/**
 * Proxy PATCH V11. Conserva status y content-type del backend;
 * solo el 200 garantiza JSON `{ id, estatusOperativo }`.
 */
export async function PATCH(request: Request, context: RouteContext) {
  const { error } = await authorizeApiRequest(
    rolesForApiCapability("updateEstatusOperativo"),
  );

  if (error) {
    return error;
  }

  const { id } = await context.params;

  if (!id?.trim()) {
    return NextResponse.json(
      { message: "El identificador del resguardo es obligatorio." },
      { status: 400 },
    );
  }

  let estatusOperativo: EstatusOperativo;

  try {
    const payload: unknown = await request.json();

    if (
      !payload ||
      typeof payload !== "object" ||
      Array.isArray(payload) ||
      !("estatusOperativo" in payload)
    ) {
      throw new Error("Invalid payload");
    }

    const raw = String(
      (payload as { estatusOperativo?: unknown }).estatusOperativo ?? "",
    )
      .trim()
      .toUpperCase();

    if (!isEstatusOperativo(raw)) {
      return NextResponse.json(
        { message: "El estatus operativo no es válido." },
        { status: 400 },
      );
    }

    estatusOperativo = raw;
  } catch {
    return NextResponse.json(
      { message: "El cuerpo de la solicitud no es JSON válido." },
      { status: 400 },
    );
  }

  const response = await fetch(
    new URL(`/api/resguardos/${id}/estatus-operativo`, getBackendBaseUrl()),
    {
      method: "PATCH",
      cache: "no-store",
      headers: await getBackendAuthHeaders({
        "Content-Type": "application/json",
        Accept: "application/json, text/plain;q=0.9, */*;q=0.8",
      }),
      body: JSON.stringify({ estatusOperativo }),
    },
  );

  const contentType = response.headers.get("content-type") ?? "";
  const body = await response.arrayBuffer();
  const headers = new Headers();

  if (contentType) {
    headers.set("Content-Type", contentType);
  }

  return new NextResponse(body, {
    status: response.status,
    headers,
  });
}
