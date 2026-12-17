"use client";

import { Check, Hash, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import OperationalStatusBadge from "@/components/ui/OperationalStatusBadge";
import styles from "@/features/resguardos/row-actions/ResguardoEstatusOperativoModal.module.css";
import { ApiError } from "@/lib/api/errors";
import {
  canEditEstatusOperativo,
  ESTATUS_OPERATIVO_LABELS,
  ESTATUS_OPERATIVO_VALUES,
  normalizeEstatusOperativo,
  type EstatusOperativo,
} from "@/lib/resguardos/estatus-operativo";
import { updateEstatusOperativo } from "@/lib/services/resguardos.service";
import { notify } from "@/lib/utils/notify";

interface ResguardoEstatusOperativoModalProps {
  open: boolean;
  resguardoId?: number;
  inventario?: string;
  idEstadoResguardo?: number | null;
  estatusOperativo?: string | null;
  onClose: () => void;
}

const OPTION_HELP: Record<EstatusOperativo, string> = {
  SIN_CLASIFICAR: "Aún no se define cómo se usa el equipo.",
  PRINCIPAL: "Equipo principal del titular. Puede haber varios.",
  ASIGNADO: "Otra persona usa el equipo. No requiere más datos.",
  PENDIENTE_ASIGNACION: "Todavía falta asignar el equipo.",
  PENDIENTE_BAJA: "Clasificación previa a baja. No ejecuta la baja.",
};

const OPTION_TONES: Record<EstatusOperativo, string> = {
  SIN_CLASIFICAR: "#64748b",
  PRINCIPAL: "#1f8f5f",
  ASIGNADO: "#b7791f",
  PENDIENTE_ASIGNACION: "#b7791f",
  PENDIENTE_BAJA: "#d1435b",
};

export default function ResguardoEstatusOperativoModal({
  open,
  resguardoId,
  inventario,
  idEstadoResguardo,
  estatusOperativo,
  onClose,
}: ResguardoEstatusOperativoModalProps) {
  const router = useRouter();
  const canEdit = canEditEstatusOperativo(idEstadoResguardo);
  const initial = normalizeEstatusOperativo(estatusOperativo);
  const [current, setCurrent] = useState<EstatusOperativo>(initial);
  const [draft, setDraft] = useState<EstatusOperativo>(initial);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editDisabled, setEditDisabled] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    const next = normalizeEstatusOperativo(estatusOperativo);
    setCurrent(next);
    setDraft(next);
    setError(null);
    setPending(false);
    setEditDisabled(false);
  }, [open, estatusOperativo]);

  if (!open || typeof document === "undefined" || !resguardoId) {
    return null;
  }

  const editable = canEdit && !editDisabled;
  const inventoryLabel = inventario?.trim() || `Resguardo ${resguardoId}`;

  async function save() {
    if (!resguardoId || !editable || pending || draft === current) {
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
      onClose();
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
          onClose();
          return;
        }

        setError(caught.message);
        if (caught.status >= 500) {
          setDraft(current);
        }
        return;
      }

      setError("No fue posible guardar el estatus operativo. Intenta de nuevo.");
      setDraft(current);
    } finally {
      setPending(false);
    }
  }

  return createPortal(
    <div className={styles.overlay} role="presentation">
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="estatus-operativo-modal-title"
      >
        <header className={styles.header}>
          <span className={styles.headerAccent} aria-hidden="true" />
          <div className={styles.headerCopy}>
            <span className={styles.kicker}>Clasificación del equipo</span>
            <h3 id="estatus-operativo-modal-title" className={styles.title}>
              Estatus operativo
            </h3>
            <p className={styles.subtitle}>
              Define cómo se utiliza este equipo. Es independiente del estado
              administrativo.
            </p>
            <span className={styles.inventory}>
              <Hash size={13} strokeWidth={2.2} aria-hidden="true" />
              {inventoryLabel}
            </span>
          </div>
          <button
            type="button"
            className={styles.closeButton}
            aria-label="Cerrar"
            onClick={onClose}
          >
            <X size={16} strokeWidth={2} />
          </button>
        </header>

        <div className={styles.body}>
          <div className={styles.currentRow}>
            <span className={styles.currentLabel}>Actual</span>
            <OperationalStatusBadge value={current} />
          </div>

          {editable ? (
            <div className={styles.options} role="radiogroup" aria-label="Opciones">
              {ESTATUS_OPERATIVO_VALUES.map((option) => {
                const selected = draft === option;

                return (
                  <button
                    key={option}
                    type="button"
                    className={styles.option}
                    role="radio"
                    aria-checked={selected}
                    data-selected={selected || undefined}
                    disabled={pending}
                    onClick={() => setDraft(option)}
                  >
                    <span
                      className={styles.optionDot}
                      style={{ ["--tone" as string]: OPTION_TONES[option] }}
                      aria-hidden="true"
                    />
                    <span className={styles.optionCopy}>
                      <span className={styles.optionTitle}>
                        {ESTATUS_OPERATIVO_LABELS[option]}
                      </span>
                      <span className={styles.optionHelp}>
                        {OPTION_HELP[option]}
                      </span>
                    </span>
                    {selected ? (
                      <Check
                        className={styles.check}
                        size={16}
                        strokeWidth={2.4}
                        aria-hidden="true"
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className={styles.locked}>
              {editDisabled
                ? "No tienes permiso para cambiar esta clasificación."
                : "Solo se puede cambiar si el estado administrativo es Entregado o Modificado."}
            </div>
          )}

          {error ? <p className={styles.error}>{error}</p> : null}
        </div>

        <footer className={styles.footer}>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={onClose}
            disabled={pending}
          >
            Cancelar
          </button>
          {editable ? (
            <button
              type="button"
              className={styles.primaryButton}
              disabled={pending || draft === current}
              onClick={() => void save()}
            >
              {pending ? "Guardando..." : "Guardar cambios"}
            </button>
          ) : null}
        </footer>
      </div>
    </div>,
    document.body,
  );
}
