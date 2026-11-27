export type SectionId =
  | 'home'
  | 'about'
  | 'squad'
  | 'achievements'
  | 'matches'
  | 'community';

export interface NavItem {
  readonly id: SectionId;
  readonly label: string;
  readonly href: `#${SectionId}`;
}

export interface TimelineEvent {
  readonly id: string;
  readonly dateIso: string | null;
  readonly dateDisplay: string;
  readonly isDateVerified: boolean;
  readonly category: 'founding' | 'tournament';
  readonly title: string;
  readonly description: string;
}

export interface AudioTrack {
  readonly id: string;
  readonly title: string;
  readonly sourceAttribution: string;
  readonly srcWebm: string;
  readonly srcMp3: string;
  readonly durationSeconds: number;
  readonly optInOnly: true;
}

export interface OrganizationProfile {
  readonly name: string;
  readonly parentOrganization: string;
  readonly waveIdentity: string;
  readonly waveClarification: string;
  readonly game: string;
  readonly establishedIso: '2026-09-28';
  readonly establishedDisplay: '28 September 2026';
  readonly brandMessage: string;
  readonly motto: string;
  readonly logoSrc: string;
  readonly logoFallbackPng: string;
  readonly logoAlt: string;
  readonly heroBackdropSrc: string;
  readonly heroBackdropAlt: string;
  readonly aboutSummary: readonly string[];
  readonly communityManifesto: readonly string[];
  readonly channelStatusNote: string;
  readonly assetAttributionNote: string;
  readonly ambientAudio: AudioTrack | null;
}
