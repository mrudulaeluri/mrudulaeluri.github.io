import type { HandSpec } from "../HandDiagram";
import { seatsafe } from "./seatsafe";
import { clinicalrag } from "./clinicalrag";
import { skillledger } from "./skillledger";
import { carryover } from "./carryover";
import { rapsheet } from "./rapsheet";
import { freebie } from "./freebie";
import { ragsurvey } from "./ragsurvey";
import { patientconnect } from "./patientconnect";
import { copilot } from "./copilot";
import { commerce } from "./commerce";
import { trainserve } from "./trainserve";
import { storage } from "./storage";
import { hotel } from "./hotel";
import { market } from "./market";
import { kernel } from "./kernel";

/** Projects whose architecture is drawn by hand, by slug. The rest use the generated diagram. */
export const handDiagrams: Record<string, HandSpec> = {
  seatsafe,
  clinicalrag,
  skillledger,
  carryover,
  "rap-sheet": rapsheet,
  "freebie-radar": freebie,
  "rag-systems-survey": ragsurvey,
  patientconnect360: patientconnect,
  "enterprise-ai-copilot": copilot,
  "scalable-commerce-engine": commerce,
  "train-and-serve-llm": trainserve,
  "database-storage-engine": storage,
  "hotel-data-warehouse": hotel,
  "market-simulator": market,
  "linux-kernel-modules": kernel,
};
