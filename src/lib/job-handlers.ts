import { AppError } from "./errors";
import { runOnboardStall } from "./stall";

export type JobPayload = Record<string, unknown>;

export async function runJobHandler(type: string, payload: JobPayload): Promise<{ message: string }> {
  if (type === "ONBOARD_STALL") {
    const actorId = typeof payload.requestedBy === "string" ? payload.requestedBy : null;
    const result = await runOnboardStall(actorId);
    return { message: result.message };
  }

  throw new AppError("No handler is registered for " + type + ". Registered handlers: ONBOARD_STALL.");
}
