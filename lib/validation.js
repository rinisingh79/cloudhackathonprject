/**
 * Input validation helpers for CloudWise API routes.
 */

export function validateWorkload(workload) {
  if (!workload || typeof workload !== "object" || Array.isArray(workload)) {
    return { valid: false, error: "A workload JSON object is required." };
  }

  if (workload.traffic !== undefined) {
    if (!Array.isArray(workload.traffic) || workload.traffic.length !== 24) {
      return {
        valid: false,
        error: "traffic must be an array of 24 hourly request values.",
      };
    }
    const invalidPoint = workload.traffic.some(
      (v) => typeof v !== "number" || !Number.isFinite(v) || v < 0
    );
    if (invalidPoint) {
      return {
        valid: false,
        error: "All traffic values must be non-negative finite numbers.",
      };
    }
  }

  for (const field of ["storageGB", "dataOutGB"]) {
    if (workload[field] !== undefined) {
      const value = Number(workload[field]);
      if (!Number.isFinite(value) || value < 0) {
        return {
          valid: false,
          error: `${field} must be a non-negative finite number.`,
        };
      }
    }
  }

  if (workload.users !== undefined) {
    const users = Number(workload.users);
    if (!Number.isFinite(users) || users < 1) {
      return {
        valid: false,
        error: "users must be a finite number greater than or equal to 1.",
      };
    }
  }

  return { valid: true, value: workload };
}

export function validateScenarioPayload(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { valid: false, error: "A scenario JSON object is required." };
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) {
    return { valid: false, error: "A non-empty scenario name is required." };
  }
  if (name.length > 100) {
    return { valid: false, error: "Scenario name must be 100 characters or fewer." };
  }

  const workloadCheck = validateWorkload(body.workload);
  if (!workloadCheck.valid) {
    return { valid: false, error: `Invalid workload: ${workloadCheck.error}` };
  }

  if (!body.result || typeof body.result !== "object" || Array.isArray(body.result)) {
    return { valid: false, error: "A result object is required." };
  }

  return {
    valid: true,
    value: { name, workload: body.workload, result: body.result },
  };
}

export function validateScenarioId(id) {
  if (typeof id !== "string" || id.trim().length === 0 || id.length > 64) {
    return { valid: false, error: "Invalid scenario ID." };
  }
  if (!/^[a-zA-Z0-9-]+$/.test(id)) {
    return { valid: false, error: "Scenario ID contains invalid characters." };
  }
  return { valid: true, value: id };
}
