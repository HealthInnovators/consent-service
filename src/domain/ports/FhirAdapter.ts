import { ConsentRecord } from "../models/Consent.js";

export interface FhirAdapter {
  toFhir(consent: ConsentRecord): any;
  fromFhir(resource: any): ConsentRecord;
}
