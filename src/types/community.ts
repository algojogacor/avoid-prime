export interface ManagementMember {
  readonly id: string;
  readonly name: string;
  readonly ign: string;
  readonly roleTitle: string;
  readonly scopeLabel: string;
  readonly summary: string;
}

export interface ContentPartner {
  readonly id: string;
  readonly name: string;
  readonly handle: string;
  readonly roleTitle: string;
  readonly platformLabel: string;
  readonly summary: string;
  readonly featuredUrl: string;
  readonly featuredLabel: string;
  readonly visualSrc: string;
  readonly visualAlt: string;
}

export interface OfficialMediaAsset {
  readonly id: string;
  readonly title: string;
  readonly category: 'Tournament' | 'Recruitment' | 'Management' | 'Leadership';
  readonly description: string;
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly width: number;
  readonly height: number;
}

export interface CommunityChannel {
  readonly id: string;
  readonly label: string;
  readonly category: 'Discord' | 'Seleksi & Akademi' | 'Panitia Turnamen' | 'Sheets Publik';
  readonly description: string;
  readonly href: string;
  readonly ctaLabel: string;
}

export interface CommunityProfile {
  readonly title: string;
  readonly subtitle: string;
  readonly management: readonly ManagementMember[];
  readonly partners: readonly ContentPartner[];
  readonly channels: readonly CommunityChannel[];
  readonly mediaArchive: readonly OfficialMediaAsset[];
}
