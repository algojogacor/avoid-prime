export interface AcademyRequirement {
  readonly id: string;
  readonly label: string;
  readonly requirementValue: string;
  readonly note: string;
}

export interface AcademyStageStep {
  readonly stepNumber: string;
  readonly title: string;
  readonly description: string;
}

export interface AcademyProfile {
  readonly title: string;
  readonly slogan: string;
  readonly summary: string;
  readonly scheduleDay: string;
  readonly scheduleTime: string;
  readonly selectionFormat: string;
  readonly clanTagFormat: string;
  readonly evaluatorNote: string;
  readonly inviteUrl: string;
  readonly adminContactUrl: string;
  readonly posterSrc: string;
  readonly posterAlt: string;
  readonly requirements: readonly AcademyRequirement[];
  readonly workflowSteps: readonly AcademyStageStep[];
  readonly promotionTracks: readonly {
    readonly title: string;
    readonly destination: string;
    readonly description: string;
  }[];
}
