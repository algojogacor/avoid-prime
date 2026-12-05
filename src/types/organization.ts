export type AppRoutePath =
  | '/'
  | '/divisions'
  | '/tournament'
  | '/academy'
  | '/community';

export type DivisionId = 'prime' | 'impact' | 'nova' | 'academy';

export type SectionId =
  | 'home'
  | 'divisions'
  | 'tournament'
  | 'academy'
  | 'community'
  | 'about'
  | 'squad'
  | 'achievements'
  | 'matches';

export interface NavItem {
  readonly id: string;
  readonly label: string;
  readonly href: AppRoutePath;
  readonly badge?: string;
}

export interface TimelineEvent {
  readonly id: string;
  readonly dateIso: string | null;
  readonly dateDisplay: string;
  readonly isDateVerified: boolean;
  readonly category: 'founding' | 'tournament' | 'organization';
  readonly divisionId?: DivisionId;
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
  readonly primeMotto: string;
  readonly logoSrc: string;
  readonly logoFallbackPng: string;
  readonly logoAlt: string;
  readonly primeLogoSrc: string;
  readonly primeLogoFallbackPng: string;
  readonly tournamentLogoSrc: string;
  readonly heroBackdropSrc: string;
  readonly heroBackdropAlt: string;
  readonly discordUrl: string;
  readonly academyGroupUrl: string;
  readonly tournamentAdminUrl: string;
  readonly roomCardSheetUrl: string;
  readonly aboutSummary: readonly string[];
  readonly communityManifesto: readonly string[];
  readonly channelStatusNote: string;
  readonly assetAttributionNote: string;
  readonly ambientAudio: AudioTrack | null;
}
