import {
  siBun,
  siDocker,
  siDrizzle,
  siNeon,
  siPostgresql,
  siReact,
  siRedis,
  siTypescript,
} from "simple-icons";

export const PROOF = {
  label: "Built on tools you already trust.",
  logos: [siPostgresql, siRedis, siBun, siReact, siTypescript, siDocker, siNeon, siDrizzle],
} as const;
