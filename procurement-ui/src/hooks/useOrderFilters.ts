import { useState } from 'react';
import type { OrderFilters } from '../api/orders';

export function useOrderFilters() {
  const [filters, setFilters] = useState<OrderFilters>({});

  function setStatus(status: string | undefined) {
    setFilters((prev) => ({ ...prev, status: status || undefined }));
  }

  function setDepartamento(departamento_id: number | undefined) {
    setFilters((prev) => ({ ...prev, departamento_id }));
  }

  function clearFilters() {
    setFilters({});
  }

  return { filters, setStatus, setDepartamento, clearFilters };
}
