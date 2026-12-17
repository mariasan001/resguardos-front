"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import OperationalStatusBadge from "@/components/ui/OperationalStatusBadge";
import { ApiError } from "@/lib/api/errors";
import {
  ESTATUS_OPERATIVO_LABELS,
  ESTATUS_OPERATIVO_VALUES,
  normalizeEstatusOperativo,
  type EstatusOperativo,
} from "@/lib/resguardos/estatus-operativo";
import { updateEstatusOperativo } from "@/lib/services/resguardos.service";
import { notify } from "@/lib/utils/notify";
import styles from "@/features/resguardos/EstatusOperativoEditor.module.css";

interface EstatusOperativoEditorProps {
  resguardoId: number;
  value?: string | null;
  canEdit: boolean;
  hint?: string;
}

export default function EstatusOperativoEditor({
  resguardoId,
  value,
  canEdit,
  hint,
}: EstatusOperativoEditorProps) {
  const router = useRouter();
  const [current, setCurrent] = useState<EstatusOperativo>(
    normalizeEstatusOperativo(value),
  );
  const [draft, setDraft] = useState<EstatusOperativo>(
    normalizeEstatusOperativo(value),
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editDisabled, setEditDisabled] = useState(false);

  if (!canEdit || editDisabled) {
    return (
      <div className={styles.readonly}>
        <span className={styles.label}>Estatus operativo</span>
        <OperationalStatusBadge value={current} />
        {editDisabled ? (
          <p className={styles.hint}>
            No tienes permiso para cambiar esta clasificación.
          </p>
        ) : (
          <p className={styles.hint}>
            Solo se puede cambiar si el estado administrativo es Entregado o
            Modificado.
          </p>
        )}
        {hint ? <p className={styles.hint}>{hint}</p> : null}
      </div>
    );
  }

  async function save() {
    if (pending || draft === current) {
      return;
    }

    setPending(true);
    setError(null);

    try {
      const result = await updateEstatusOperativo(resguardoId, draft);
      const next = normalizeEstatusOperativo(result.estatusOperativo);
      setCurrent(next);
      setDraft(next);
      notify.success(
        "Estatus operativo actualizado",
        ESTATUS_OPERATIVO_LABELS[next],
      );
      router.refresh();
    } catch (caught) {
      if (caught instanceof ApiError) {
        if (caught.status === 401) {
          notify.error(
            "Sesión inválida",
            "Vuelve a iniciar sesión para continuar.",
          );
          router.push("/login");
          return;
        }

        if (caught.status === 403) {
          setEditDisabled(true);
          notify.error("Sin permisos", caught.message);
          return;
        }

        if (caught.status === 404) {
          notify.error("Resguardo no encontrado", caught.message);
          router.refresh();
          return;
        }

        if (caught.status === 400) {
          setError(caught.message);
          router.refresh();
          return;
        }

        setError(caught.message);
        setDraft(current);
        return;
      }

      setError("No fue posible guardar el estatus operativo. Intenta de nuevo.");
      setDraft(current);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={styles.editor}>
      <label className={styles.label} htmlFor={`estatus-operativo-${resguardoId}`}>
        Estatus operativo
      </label>
      {hint ? <p className={styles.hint}>{hint}</p> : null}
      <div className={styles.controls}>
        <select
          id={`estatus-operativo-${resguardoId}`}
          className={styles.select}
          value={draft}
          disabled={pending}
          onChange={(event) =>
            setDraft(normalizeEstatusOperativo(event.target.value))
          }
        >
          {ESTATUS_OPERATIVO_VALUES.map((option) => (
            <option key={option} value={option}>
              {ESTATUS_OPERATIVO_LABELS[option]}
            </option>
          ))}
        </select>
        <button
          type="button"
          className={styles.button}
          disabled={pending || draft === current}
          onClick={() => void save()}
        >
          {pending ? "Guardando..." : "Guardar"}
        </button>
      </div>
      {error ? <p className={styles.error}>{error}</p> : null}
    </div>
  );
}
