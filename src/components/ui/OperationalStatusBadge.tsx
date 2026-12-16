import { getEstatusOperativoLabel } from "@/lib/resguardos/estatus-operativo";

import styles from "@/components/ui/StatusBadge.module.css";

interface OperationalStatusBadgeProps {
  value?: string | null;
}

const TONES: Record<string, string> = {
  SIN_CLASIFICAR: styles.neutral,
  PRINCIPAL: styles.active,
  ASIGNADO: styles.returned,
  PENDIENTE_ASIGNACION: styles.returned,
  PENDIENTE_BAJA: styles.cancelled,
};

export default function OperationalStatusBadge({
  value,
}: OperationalStatusBadgeProps) {
  const key = value?.trim() || "SIN_CLASIFICAR";
  const label = getEstatusOperativoLabel(key);
  const tone = TONES[key] || styles.neutral;

  return (
    <span className={`${styles.badge} ${tone}`} title={label}>
      <span className={styles.dot} aria-hidden="true" />
      {label}
    </span>
  );
}
