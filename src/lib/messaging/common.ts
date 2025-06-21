import { PartialHeartbeat } from "@/lib/wakatime";

export default interface ProtocolMap {
  emitHeartbeat(partialHeartbeat: PartialHeartbeat): void;
  uninject(data: unknown): void;
  error(data: ErrorEvent): void;
}
