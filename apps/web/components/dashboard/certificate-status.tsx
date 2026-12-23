
import {
  CheckCircle2,
  Clock3,
  AlertCircle,
} from "lucide-react";

import type {
  RequirementStatus,
} from "@/data/certificate";

interface CertificateStatusProps {
  status: RequirementStatus;
}

export default function CertificateStatus({
  status,
}: CertificateStatusProps) {

  const config = {
    completed: {
      label: "Completed",
      className: "bg-green-50 text-green-700",
      icon: CheckCircle2,
    },

    pending: {
      label: "Pending",
      className: "bg-gray-100 text-gray-600",
      icon: AlertCircle,
    },

    "in-review": {
      label: "In Review",
      className: "bg-amber-50 text-amber-700",
      icon: Clock3,
    },
  };

  const current = config[status];
  const Icon = current.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${current.className}`}
    >
      <Icon size={14} />
      {current.label}
    </span>
  );
}
