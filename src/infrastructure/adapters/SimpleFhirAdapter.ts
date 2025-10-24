import { FhirAdapter } from "../../domain/ports/FhirAdapter.js";
import { ConsentRecord } from "../../domain/models/Consent.js";

export class SimpleFhirAdapter implements FhirAdapter {
  toFhir(consent: ConsentRecord): any {
    return {
      resourceType: "Consent",
      id: consent.fhirConsentId || consent.id,
      status: consent.status,
      scope: { text: consent.scope.purpose },
      category: consent.scope.dataTypes.map((dt) => ({ text: dt })),
      patient: { reference: `Patient/${consent.party.patientId}` },
      performer: consent.party.doctorId ? [{ reference: `Practitioner/${consent.party.doctorId}` }] : undefined,
      dateTime: consent.createdAt,
      period: { start: consent.scope.from, end: consent.scope.to },
      extension: [
        { url: "http://abdm.gov.in/artifactId", valueString: consent.abdmArtifactId || "" },
      ],
      meta: { lastUpdated: consent.updatedAt },
    };
  }
  fromFhir(resource: any): ConsentRecord {
    const id = resource.id;
    const patientRef = resource.patient?.reference || "Patient/unknown";
    const doctorRef = resource.performer?.[0]?.reference;
    const abdmExt = resource.extension?.find((e: any) => e.url.includes("artifactId"));
    return {
      id,
      status: resource.status,
      createdAt: resource.dateTime,
      updatedAt: resource.meta?.lastUpdated || resource.dateTime,
      abdmArtifactId: abdmExt?.valueString,
      fhirConsentId: id,
      scope: {
        purpose: resource.scope?.text || "",
        dataTypes: (resource.category || []).map((c: any) => c.text).filter(Boolean),
        from: resource.period?.start,
        to: resource.period?.end,
      },
      party: {
        patientId: patientRef.replace("Patient/", ""),
        doctorId: doctorRef ? doctorRef.replace("Practitioner/", "") : undefined,
      },
    };
  }
}
