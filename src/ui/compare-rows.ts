import type { TariffReading } from "../data/tariffs";

/** One bank's decoded dollar card readings, as the comparison tool returns them. */
export type CardCompareRow = {
  id: string;
  name: string;
  state: string;
  readings: readonly TariffReading[];
};
