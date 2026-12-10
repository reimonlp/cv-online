// Generado por bdd-pipeline generate. No editar.
import { describe, it } from 'vitest';
import { createWorld, steps } from "../steps/index.ts";
import { crearRuntime } from "/home/reimon/Work/bdd-pipeline-worktrees/stable/src/acceptance/runtime.ts";

export const { loadFeature, scenario, runExecution } = crearRuntime({ describe, it, createWorld, steps });
