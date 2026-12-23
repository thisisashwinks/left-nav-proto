"use client";

import { usePathname } from "next/navigation";
import * as React from "react";
import {
  DEFAULT_THEME,
  type Accent,
  type DockLabel,
  type ListToolbarVariant,
  type DockPosition,
  type EntryLayout,
  type GetAppPlacement,
  type FlyoutTrigger,
  type SelectedState,
  type SelectedMark,
  type L3Disclosure,
  type L2ClickAction,
  type RecentsMode,
  type RecentsReach,
  type MergedPinScope,
  type MergedPinMark,
  type MergedOverflow,
  type MergedRowDetail,
  type MergedPinOrder,
  type NavRecentsStart,
  type MergedHeading,
  type MergedAgencyRecents,
  type InboxPalette,
  type InboxBuild,
  type PanelRecentHeading,
  type AiButtonStyle,
  type AiMarkStyle,
  type DirectoryPlacement,
  type RailHover,
  type RailTileAlign,
  type PanelTabPlace,
  type PanelTabStyle,
  type PanelOpenTab,
  type CollapsedRail,
  type DirectorySelect,
  type LegacyFootControl,
  type PinMarkColour,
  type PinColumn,
  type LayoutReplaceDialog,
  type NavSections,
  type RailTileShape,
  type RailExpandedShape,
  type RailRecents,
  type RailDirectorySpot,
  type RailZoomFit,
  type LaunchpadCard,
  type PlaneGround,
  type NavSelectedFill,
  type NavWidthSet,
  type RailPinMotion,
  NAV_WIDTHS,
  type DirectoryExit,
  type RailFillMorph,
  type RailFillRest,
  type AddMenuShape,
  type AdminAccent,
  type RailSizing,
  type EditTreatment,
  type RenameAffordance,
  type PageCanvasEdge,
  type CanvasBg,
  type PageShell,
  type ScopeModel,
  type NavGeneration,
  type NavSwitchSurface,
  type TemplatePropagation,
  type LayoutModel,
  type NavColourControl,
  type RecentsPanelLayout,
  type TemplateDeleteMode,
  type TemplateConflict,
  type TemplateMenuShape,
  type PinFeedback,
  type TemplateActionHome,
  type TemplateSaveShape,
  type TemplateSaveLayout,
  type TemplateSeed,
  type TemplateMessagePlacement,
  type SubAccountSwitcher,
  type WorkspaceChevron,
  type HeaderAgencyMark,
  type AgencyWordmark,
  type AgencyPlateAlign,
  type NavIdentityAlign,
  type CollapseSpot,
  type AgencyEntry,
  type WorkspaceGlyph,
  type SelectSpot,
  type SelectLabel,
  type SelectStrip,
  type DirectoryName,
  type AddProductStyle,
  type AddProductSpot,
  type NewDotPlacement,
  type SearchMode,
  type SurfaceTheme,
  type NavDarkTone,
  type ThemeState,
  type Tint,
  launchpadResolvePosition,
  launchpadDefaultPosition,
} from "@/design/theme";
import { themeForRoute } from "@/design/route-variants";
import { chromeForVariant } from "@/components/page/header-variants";
import type {
  BuilderChromeStyle,
  CalendarViewSwitch,
  CrumbLeaf,
  CrumbTrigger,
  FlyoutShadow,
  BannerEdge,
  PlaneSeam,
  CanvasBleed,
  CanvasPad,
  CustomCodeMode,
  CodeScopeView,
  RailShade,
  AgencyPlate,
  AgencyRoute,
  RailArrangement,
  RailActiveSpot,
  RailGuestSpot,
  RailShutRecents,
  RailRecentSearch,
  AddPickerCommit,
  EmptyNavRule,
  RailDirectoryMode,
  RailToolSpot,
  RailToolsLayout,
  RailHoverZone,
  RailHoverDelay,
  RailOpenOn,
  RailHoverCue,
  RailDashFade,
  RailDashTrigger,
  ManageAgencyRow,
  AgencyBarDismissal,
  RailToolsCta,
  RailSearchGlyph,
  RailSearchField,
  ImpersonationBannerColor,
  NavTourLayouts,
  NavTourSpotlight,
  NavTourStyle,
  EmptyPins,
  BarSubMark,
  BarSwapHover,
  NavTourTheme,
  NavTourHandsOn,
  NavTourMedia,
  NavTourMediaPosition,
  NavTourRestart,
  PromoGate,
  NavTourWatch,
  NavTourWatchSpot,
  NavTourWatchStyle,
  NavTourWatchCut,
  NavTourMotion,
  NavTourHighlight,
  NavTourHighlightScope,
  NavTourApplySteps,
  NavTourStartFlow,
  NavTourLearnIcon,
  NavTourLearnOpens,
  NavTourShadow,
  NavTourLength,
  NavTourBorder,
  NavTourArrowGap,
  NavFeaturedSlot,
  NavFeaturedListRows,
  NavPromoPlacement,
  NavPromoCampaign,
  NavPromoFit,
  NavPromoIcon,
  NavPromoIconTint,
  NavPromoTagLabel,
  NavPromoTagColor,
  NavFeaturedFloatSide,
  NavFeaturedFloatCycle,
  NavFeaturedMediaKind,
  NavFeaturedLabel,
  NavFeaturedCount,
  NavFeaturedMulti,
  NavFeaturedLead,
  NavFeaturedExplainer,
  NavFeaturedPin,
  NavFeaturedPinSpot,
  NavFeaturedPinHeaderStyle,
  NavFeaturedPromo,
  NavFeaturedAgency,
  NavAskAiHome,
  NavSettingsSpot,
  NavFeaturedCycle,
  NavFeaturedViewAllLabel,
  NavFeaturedDetail,
  NavFeaturedClose,
  NavFeaturedOpens,
  NavFootSticky,
  NavFootShadow,
  NavEditSpot,
  NavFeaturedPromoBg,
  NavFeaturedMedia,
  RailRuleAlign,
  RailActiveChrome,
  CreateAccountSpot,
  RailManageGlyph,
  RailToolsEdge,
  RailTileColour,
  ActiveAgencySpot,
  WhiteLabelApproach,
  WhiteLabelLayout,
  QrPlacement,
  QrTransition,
  QrActionsSide,
  PlaneHead,
  EntryPair,
  AiDockTop,
  AiFullChrome,
  SwitchyardTry,
  RailViewAll,
  NavChevron,
  NavInk,
  NavSelectedWeight,
  RailAvatar,
  EditRadius,
  FolderCrumb,
  TableCrumb,
  CrumbDepth,
  CrumbSwitchers,
  BarHeadingScale,
  CrumbSeparator,
  TreeIcons,
  CrumbCollapse,
  CrumbStart,
  CrumbEmphasis,
  EntryRadius,
  AskRadius,
  QuickActionSpot,
  SearchBorder,
  LaunchpadTreatment,
  LaunchpadPosition,
  LaunchpadRowProgress,
  LaunchpadRowTone,
  LaunchpadCardProgress,
  NavArrangement,
  ScopedSwitch,
  CrumbIcons,
  CrumbScale,
  TreeSearchPlace,
  ProductSearchDismiss,
  SearchHeaderIcons,
  SearchRow,
  SearchReveal,
  RecordCrumbLabel,
  RecordBackPlace,
  HeaderEntrySide,
  FlyoutShape,
} from "@/design/theme";
import type {
  BuilderCanvas,
  BuilderControls,
  BuilderExit,
} from "@/components/page/header-variants";

/**
 * A tenant's own look and layout, layered over the platform theme: the
 * branded axes plus the nav-layout and search ones. Only the genuinely
 * platform-wide axis (scope model) stays out.
 */
export type AccountTheme = Partial<
  Pick<
    ThemeState,
    | "accent"
    | "tint"
    | "navTheme"
    | "navDarkTone"
    | "headerTheme"
    | "appTheme"
    | "dockLabel"
    | "dockPosition"
    | "entryLayout"
    | "getAppPlacement"
    | "agencySearch"
    | "agencyRecentTab"
    | "pinLimit"
    | "panelPinnedTab"
    | "pinPeek"
    | "panelPinnedSection"
    | "emptyPins"
    | "barSubMark"
    | "barSwapHover"
    | "pinHeadingIconAlways"
    | "railOpenOn"
    | "railHoverDelayMs"
    | "railHoverRest"
    | "railHoverCue"
    | "railActiveClickOpens"
    | "railDashSearch"
    | "railDashFade"
    | "railDashTrigger"
    | "cmdkSubAccounts"
    | "flyoutTrigger"
    | "l3Disclosure"
    | "l2ClickAction"
    | "recentsMode"
    | "recentsReach"
    | "mergedPinScope"
    | "mergedPinMark"
    | "mergedOverflow"
    | "mergedRowDetail"
    | "mergedPinOrder"
    | "mergedHeading"
    | "mergedPanelSearch"
    | "mergedAgencyRecents"
    | "mergedVisibleRows"
    | "mergedPinCap"
    | "mergedRecentFloor"
    | "mergedExpandedRows"
    | "autoCollapse"
    | "launchpad"
    | "launchpadCard"
    | "searchMode"
    | "searchTheme"
  >
> & {
  /** The hex behind the `custom` accent, from the account's brand board. */
  customAccent?: string;
  /**
   * Colours this account mixed for itself, kept as reusable tiles.
   *
   * Per account rather than platform-wide: a brand colour belongs to the tenant
   * that owns the brand, and one agency's palette accumulating in another's
   * picker would be a leak, not a convenience.
   *
   * Newest first, so a colour just mixed is the first tile in the row.
   */
  customSwatches?: string[];
};

/** The six ThemeState fields a header variant can be written to. */
export type HeaderVariantField =
  | "listHeaderVariant"
  | "recordHeaderVariant"
  | "panelHeaderVariant"
  | "deepHeaderVariant";

interface ThemeContextValue extends ThemeState {
  setAccent: (accent: Accent) => void;
  setTint: (tint: Tint) => void;
  setAppTheme: (theme: SurfaceTheme) => void;
  setNavTheme: (theme: SurfaceTheme) => void;
  setNavDarkTone: (tone: NavDarkTone) => void;
  setHeaderTheme: (theme: SurfaceTheme) => void;
  setSearchMode: (mode: SearchMode) => void;
  setSearchTheme: (theme: SurfaceTheme) => void;
  setDockLabel: (mode: DockLabel) => void;
  setDockPosition: (position: DockPosition) => void;
  setEntryLayout: (layout: EntryLayout) => void;
  setHeaderEntrySide: (side: HeaderEntrySide) => void;
  setGetAppPlacement: (placement: GetAppPlacement) => void;
  setAgencySearch: (enabled: boolean) => void;
  setAgencyRecentTab: (enabled: boolean) => void;
  setPinLimit: (limit: 5 | 10) => void;
  setPanelPinnedTab: (enabled: boolean) => void;
  setPinPeek: (enabled: boolean) => void;
  setPanelPinnedSection: (enabled: boolean) => void;
  setEmptyPins: (value: EmptyPins) => void;
  setBarSubMark: (value: BarSubMark) => void;
  setBarSwapHover: (value: BarSwapHover) => void;
  setPinHeadingIconAlways: (enabled: boolean) => void;
  setAgencyNavMark: (shown: boolean) => void;
  setSubAccountNavMark: (v: boolean) => void;
  setHeaderAgencyMark: (v: HeaderAgencyMark) => void;
  setAgencyWordmark: (v: AgencyWordmark) => void;
  setAgencyPlateAlign: (v: AgencyPlateAlign) => void;
  setNavIdentityAlign: (v: NavIdentityAlign) => void;
  setAgencyPlateSize: (n: number) => void;
  setAgencyPlateName: (v: boolean) => void;
  setNavLeftInset: (n: number) => void;
  setCollapseSpot: (v: CollapseSpot) => void;
  setAgencyEntry: (v: AgencyEntry) => void;
  setWorkspaceGlyph: (v: WorkspaceGlyph) => void;
  setSelectSpot: (v: SelectSpot) => void;
  setSelectLabel: (v: SelectLabel) => void;
  setSelectStrip: (v: SelectStrip) => void;
  setDirectoryName: (v: DirectoryName) => void;
  setAddProductStyle: (v: AddProductStyle) => void;
  setAddProductSpot: (v: AddProductSpot) => void;
  setWorkspaceChevron: (v: WorkspaceChevron) => void;
  setNavOnPlane: (on: boolean) => void;
  setNavRowRing: (on: boolean) => void;
  setNavRowShadow: (on: boolean) => void;
  setNavSelectedFill: (v: NavSelectedFill) => void;
  setNavWidthSet: (v: NavWidthSet) => void;
  setNavWidthL1: (px: number) => void;
  setNavWidthL2: (px: number) => void;
  setEditWidthFull: (on: boolean) => void;
  setRailAccountsDoor: (on: boolean) => void;
  setAccountRowMeta: (on: boolean) => void;
  setDirectoryExit: (v: DirectoryExit) => void;
  setRailFillMorph: (v: RailFillMorph) => void;
  setRailFillAgency: (on: boolean) => void;
  setRailHoldInset: (on: boolean) => void;
  setRailFillRest: (v: RailFillRest) => void;
  setAdminAccent: (v: AdminAccent) => void;
  setL3Arrange: (on: boolean) => void;
  setAddMenuShape: (v: AddMenuShape) => void;
  setPlaneGround: (v: PlaneGround) => void;
  setPinnedRowEdit: (on: boolean) => void;
  setPinnedShortcuts: (on: boolean) => void;
  setFlyoutShadow: (v: FlyoutShadow) => void;
  setBannerEdge: (v: BannerEdge) => void;
  setPlaneSeam: (v: PlaneSeam) => void;
  setCanvasBleed: (v: CanvasBleed) => void;
  setCanvasPad: (v: CanvasPad) => void;
  setCustomCodeMode: (v: CustomCodeMode) => void;
  setCodeScopeView: (v: CodeScopeView) => void;
  setRailShade: (v: RailShade) => void;
  setAgencyPlate: (v: AgencyPlate) => void;
  setRailArrangement: (v: RailArrangement) => void;
  setManageAgencyRow: (v: ManageAgencyRow) => void;
  setAgencyBarDismissal: (v: AgencyBarDismissal) => void;
  setRailToolsCta: (v: RailToolsCta) => void;
  setRailSearchGlyph: (v: RailSearchGlyph) => void;
  setRailSearchField: (v: RailSearchField) => void;
  setCreateAccountSpot: (v: CreateAccountSpot) => void;
  setRailManageGlyph: (v: RailManageGlyph) => void;
  setRailHoverZone: (v: RailHoverZone) => void;
  setRailHoverDelay: (v: RailHoverDelay) => void;
  setRailOpenOn: (v: RailOpenOn) => void;
  setRailHoverDelayMs: (v: number | null) => void;
  setRailHoverRest: (v: boolean) => void;
  setRailHoverCue: (v: RailHoverCue) => void;
  setRailActiveClickOpens: (v: boolean) => void;
  setRailDashSearch: (v: boolean) => void;
  setRailDashFade: (v: RailDashFade) => void;
  setRailDashTrigger: (v: RailDashTrigger) => void;
  setCmdkSubAccounts: (v: boolean) => void;
  setRailCollapsedSearch: (on: boolean) => void;
  setCreateAccountShut: (on: boolean) => void;
  setRailPinMotion: (v: RailPinMotion) => void;
  setRailToolsLayout: (v: RailToolsLayout) => void;
  setAgencyRowRing: (on: boolean) => void;
  setAgencyRowWord: (on: boolean) => void;
  setAgencyRowDiamond: (on: boolean) => void;
  setAgencyRowSquare: (on: boolean) => void;
  setAgencyRowMarkSize: (px: number) => void;
  setRailRuleAlign: (v: RailRuleAlign) => void;
  setTopAlignCard: (on: boolean) => void;
  setTopAlignRailNudge: (px: number) => void;
  setTopAlignCardNudge: (px: number) => void;
  setLaunchpadCardGap: (px: number) => void;
  setRailActiveChrome: (v: RailActiveChrome) => void;
  setRailActiveSpot: (v: RailActiveSpot) => void;
  setRailGuestSpot: (v: RailGuestSpot) => void;
  setRailShutRecents: (v: RailShutRecents) => void;
  setRailRecentSearch: (v: RailRecentSearch) => void;
  setAddPickerCommit: (v: AddPickerCommit) => void;
  setEmptyNavRule: (v: EmptyNavRule) => void;
  setRailDirectoryMode: (v: RailDirectoryMode) => void;
  setRailToolSpot: (v: RailToolSpot) => void;
  setRailToolsEdge: (v: RailToolsEdge) => void;
  setRailPinnedLabel: (on: boolean) => void;
  setRailRecentLabel: (on: boolean) => void;
  setRailTileColour: (v: RailTileColour) => void;
  setActiveAgencySpot: (v: ActiveAgencySpot) => void;
  setWhiteLabelApproach: (v: WhiteLabelApproach) => void;
  setWhiteLabelLayout: (v: WhiteLabelLayout) => void;
  setQrPlacement: (v: QrPlacement) => void;
  setQrBackButton: (on: boolean) => void;
  setQrCloseButton: (on: boolean) => void;
  setQrActionLabels: (on: boolean) => void;
  setQrTransition: (v: QrTransition) => void;
  setQrActionsSide: (v: QrActionsSide) => void;
  setPlaneHead: (v: PlaneHead) => void;
  setEntryPair: (v: EntryPair) => void;
  setAiDockTop: (v: AiDockTop) => void;
  setAiFullChrome: (v: AiFullChrome) => void;
  setAiFloating: (on: boolean) => void;
  setSwitchyardTry: (v: SwitchyardTry) => void;
  setRailViewAll: (v: RailViewAll) => void;
  setRecentsHeadingGlyph: (on: boolean) => void;
  setPreviewBanner: (on: boolean) => void;
  setImpersonationBannerColor: (v: ImpersonationBannerColor) => void;
  setNavTourLayouts: (v: NavTourLayouts) => void;
  setNavTourSpotlight: (v: NavTourSpotlight) => void;
  setNavTourStyle: (v: NavTourStyle) => void;
  setNavTourTheme: (v: NavTourTheme) => void;
  setNavTourHandsOn: (v: NavTourHandsOn) => void;
  setNavTourMedia: (v: NavTourMedia) => void;
  setNavTourMediaPosition: (v: NavTourMediaPosition) => void;
  setNavTourRestart: (v: NavTourRestart) => void;
  setNavTourWatch: (v: NavTourWatch) => void;
  setPromoGate: (v: PromoGate) => void;
  setNavTourWatchSpot: (v: NavTourWatchSpot) => void;
  setNavTourWatchStyle: (v: NavTourWatchStyle) => void;
  setNavTourWatchCut: (v: NavTourWatchCut) => void;
  setNavTourSearchOpen: (on: boolean) => void;
  setNavTourProductsOpen: (on: boolean) => void;
  setNavTourAskAiOpen: (on: boolean) => void;
  setNavTourMotion: (v: NavTourMotion) => void;
  setNavTourHighlight: (v: NavTourHighlight) => void;
  setNavTourHighlightScope: (v: NavTourHighlightScope) => void;
  setNavTourApplySteps: (v: NavTourApplySteps) => void;
  setNavTourLength: (v: NavTourLength) => void;
  /** Turn one step's clip on or off, for navTourMedia `pick`. */
  toggleNavTourClipStep: (id: string) => void;
  setNavTourStartFlow: (v: NavTourStartFlow) => void;
  setNavTourLearnIcon: (v: NavTourLearnIcon) => void;
  setNavTourLearnOpens: (v: NavTourLearnOpens) => void;
  setNavTourShadow: (v: NavTourShadow) => void;
  setNavTourBorder: (v: NavTourBorder) => void;
  setNavTourArrowGap: (v: NavTourArrowGap) => void;
  setNavTourLearnRow: (on: boolean) => void;
  setNavTourInEdit: (on: boolean) => void;
  setNavFeaturedSlot: (v: NavFeaturedSlot) => void;
  setNavFeaturedListRows: (v: NavFeaturedListRows) => void;
  setNavPromoPlacement: (v: NavPromoPlacement) => void;
  setNavPromoCampaign: (v: NavPromoCampaign) => void;
  setNavPromoFit: (v: NavPromoFit) => void;
  setNavPromoIcon: (v: NavPromoIcon) => void;
  setNavPromoIconTint: (v: NavPromoIconTint) => void;
  setNavPromoTagLabel: (v: NavPromoTagLabel) => void;
  setNavPromoTagColor: (v: NavPromoTagColor) => void;
  setNavFeaturedFloatSide: (v: NavFeaturedFloatSide) => void;
  setNavFeaturedFloatCycle: (v: NavFeaturedFloatCycle) => void;
  setNavFeaturedMediaKind: (v: NavFeaturedMediaKind) => void;
  setNavFeaturedLabel: (v: NavFeaturedLabel) => void;
  setNavFeaturedCount: (v: NavFeaturedCount) => void;
  setNavFeaturedMulti: (v: NavFeaturedMulti) => void;
  setNavFeaturedLead: (v: NavFeaturedLead) => void;
  setNavFeaturedExplainer: (v: NavFeaturedExplainer) => void;
  setNavFeaturedPin: (v: NavFeaturedPin) => void;
  setNavFeaturedPinSpot: (v: NavFeaturedPinSpot) => void;
  setNavFeaturedPinHeaderStyle: (v: NavFeaturedPinHeaderStyle) => void;
  setNavFeaturedPromo: (v: NavFeaturedPromo) => void;
  setNavFeaturedAgency: (v: NavFeaturedAgency) => void;
  setNavAskAiHome: (v: NavAskAiHome) => void;
  setNavSettingsSpot: (v: NavSettingsSpot) => void;
  setNavFeaturedCycle: (v: NavFeaturedCycle) => void;
  setNavFeaturedViewAll: (v: boolean) => void;
  setNavFeaturedAiCarousel: (v: boolean) => void;
  setNavFeaturedViewAllLabel: (v: NavFeaturedViewAllLabel) => void;
  setNavFeaturedDetail: (v: NavFeaturedDetail) => void;
  setNavFeaturedClose: (v: NavFeaturedClose) => void;
  setNavFeaturedOpens: (v: NavFeaturedOpens) => void;
  setNavFootSticky: (v: NavFootSticky) => void;
  setNavFootShadow: (v: NavFootShadow) => void;
  setNavEditSpot: (v: NavEditSpot) => void;
  setNavFeaturedPromoBg: (v: NavFeaturedPromoBg) => void;
  setNavFeaturedMedia: (v: NavFeaturedMedia) => void;
  setNavChevron: (v: NavChevron) => void;
  setEditRadius: (v: EditRadius) => void;
  setEditAlways: (on: boolean) => void;
  setNavInk: (v: NavInk) => void;
  setNavSelectedWeight: (v: NavSelectedWeight) => void;
  setNavSelectedIcon: (on: boolean) => void;
  setRailAvatars: (v: RailAvatar) => void;
  setFlyoutShape: (shape: FlyoutShape) => void;
  setFlyoutCardBorder: (on: boolean) => void;
  setDirectoryFlush: (on: boolean) => void;
  setPinnedShortcutEdit: (on: boolean) => void;
  setFlyoutTrigger: (trigger: FlyoutTrigger) => void;
  setSelectedState: (state: SelectedState) => void;
  setSelectedMark: (mark: SelectedMark) => void;
  setL3Disclosure: (disclosure: L3Disclosure) => void;
  setL2ClickAction: (action: L2ClickAction) => void;
  setRecentsMode: (mode: RecentsMode) => void;
  setRecentsReach: (reach: RecentsReach) => void;
  setMergedPinScope: (scope: MergedPinScope) => void;
  setMergedPinMark: (mark: MergedPinMark) => void;
  setMergedOverflow: (overflow: MergedOverflow) => void;
  setMergedRowDetail: (detail: MergedRowDetail) => void;
  setMergedPinOrder: (order: MergedPinOrder) => void;
  setNavRecentsStart: (start: NavRecentsStart) => void;
  setMergedHeading: (heading: MergedHeading) => void;
  setMergedPanelSearch: (enabled: boolean) => void;
  setMergedAgencyRecents: (source: MergedAgencyRecents) => void;
  setMergedVisibleRows: (rows: number) => void;
  setMergedPinCap: (rows: number) => void;
  setMergedRecentFloor: (rows: number) => void;
  setMergedExpandedRows: (rows: number) => void;
  setAutoCollapse: (enabled: boolean) => void;
  setScopeModel: (model: ScopeModel) => void;
  /**
   * Set several axes at once.
   *
   * For the arrangements that are a SET rather than a switch — the header
   * dropdown is eight axes that only make sense together. Calling eight
   * setters in a row would render eight times and, worse, leave the nav
   * briefly in combinations nobody designed.
   */
  applyTheme: (patch: Partial<ThemeState>) => void;
  setRailHideButton: (on: boolean) => void;
  setAgencyRoute: (v: AgencyRoute) => void;
  setNavGeneration: (generation: NavGeneration) => void;
  setNavSwitchSurface: (surface: NavSwitchSurface) => void;
  setTemplatePropagation: (propagation: TemplatePropagation) => void;
  setNavSwitchInEditCard: (enabled: boolean) => void;
  /** Whether the nav offers a dark mode at all. See ThemeState.darkMode. */
  setDarkMode: (on: boolean) => void;
  setRecentsPanelLayout: (layout: RecentsPanelLayout) => void;
  setTemplateMessagePlacement: (placement: TemplateMessagePlacement) => void;
  setTemplateDeleteMode: (mode: TemplateDeleteMode) => void;
  setTemplatePushNotice: (on: boolean) => void;
  setTemplateMenuShape: (shape: TemplateMenuShape) => void;
  setPinFeedback: (feedback: PinFeedback) => void;
  setTemplateSeed: (seed: TemplateSeed) => void;
  setTemplateSaveShape: (shape: TemplateSaveShape) => void;
  setTemplateActionHome: (home: TemplateActionHome) => void;
  setTemplateConflict: (mode: TemplateConflict) => void;
  setLayoutModel: (model: LayoutModel) => void;
  setTemplateSaasPlans: (on: boolean) => void;
  setTemplateNewProductMark: (on: boolean) => void;
  setTemplateUndo: (on: boolean) => void;
  setTemplateAccountSpread: (on: boolean) => void;
  setEditCardTemplateName: (on: boolean) => void;
  setTemplateSaveLayout: (layout: TemplateSaveLayout) => void;
  setNavColourControl: (control: NavColourControl) => void;
  setSubAccountSwitcher: (switcher: SubAccountSwitcher) => void;
  setNewDotPlacement: (placement: NewDotPlacement) => void;
  setUserMultiAccount: (enabled: boolean) => void;
  setProductDirectoryRow: (enabled: boolean) => void;
  setLayoutSwitchInEditCard: (enabled: boolean) => void;
  setLegacyNavTheme: (theme: SurfaceTheme) => void;
  setTabsInNav: (enabled: boolean) => void;
  setNavSections: (mode: NavSections) => void;
  setLayoutReplaceDialog: (mode: LayoutReplaceDialog) => void;
  setInboxPalette: (palette: InboxPalette) => void;
  setInboxBuild: (build: InboxBuild) => void;
  setStagingFixes: (fixes: string[]) => void;
  setPageTitle: (on: boolean) => void;
  setPageDescription: (on: boolean) => void;
  setPageCount: (on: boolean) => void;
  setPageHeader: (on: boolean) => void;
  setStickyDashboardBar: (on: boolean) => void;
  setNavArrangement: (v: NavArrangement) => void;
  setScopedSwitch: (v: ScopedSwitch) => void;
  setNavTreeCounts: (on: boolean) => void;
  setTreeIcons: (v: TreeIcons) => void;
  setTreeRecentsAllProducts: (on: boolean) => void;
  setCrumbShown: (on: boolean) => void;
  setCrumbHome: (on: boolean) => void;
  setCrumbSwitchers: (v: CrumbSwitchers) => void;
  setCrumbTrigger: (v: CrumbTrigger) => void;
  setCrumbSeparator: (v: CrumbSeparator) => void;
  setCrumbCompoundChild: (on: boolean) => void;
  setBuilderKeepBanner: (on: boolean) => void;
  setListShowViews: (on: boolean) => void;
  setListToolbar: (v: ListToolbarVariant) => void;
  setPageCanvas: (on: boolean) => void;
  setPageCanvasEdge: (edge: PageCanvasEdge) => void;
  setCanvasBg: (bg: CanvasBg) => void;
  setCanvasTintAllPages: (on: boolean) => void;
  setCanvasFramePadding: (on: boolean) => void;
  setPageCanvasColumns: (on: boolean) => void;
  setListShowFilters: (on: boolean) => void;
  setTreeSearchPlace: (v: TreeSearchPlace) => void;
  setProductSearchDismiss: (v: ProductSearchDismiss) => void;
  setSearchHeaderIcons: (v: SearchHeaderIcons) => void;
  setSearchRow: (v: SearchRow) => void;
  setSearchReveal: (v: SearchReveal) => void;
  setCrumbEmphasis: (v: CrumbEmphasis) => void;
  setCrumbScale: (v: CrumbScale) => void;
  setCrumbIcons: (v: CrumbIcons) => void;
  setCrumbCollapse: (v: CrumbCollapse) => void;
  setCrumbStart: (v: CrumbStart) => void;
  setRecordCrumbLabel: (v: RecordCrumbLabel) => void;
  setRecordCrumbShown: (on: boolean) => void;
  setDeepInlineCrumb: (on: boolean) => void;
  setBuilderKeepSidebar: (on: boolean) => void;
  setBuilderKeepTopBar: (on: boolean) => void;
  setBuilderControls: (v: BuilderControls) => void;
  setBuilderExit: (v: BuilderExit) => void;
  setBuilderCanvas: (v: BuilderCanvas) => void;
  setBuilderChromeStyle: (v: BuilderChromeStyle) => void;
  setBuilderToolPalette: (on: boolean) => void;
  setRecordBackButton: (on: boolean) => void;
  setRecordBackPlace: (place: RecordBackPlace) => void;
  setBarPageHeading: (on: boolean) => void;
  setBarHeadingScale: (scale: BarHeadingScale) => void;
  setCrumbLeaf: (v: CrumbLeaf) => void;
  setFolderCrumb: (v: FolderCrumb) => void;
  setTableCrumb: (v: TableCrumb) => void;
  setCrumbDepth: (v: CrumbDepth) => void;
  setRecordKeepsFolder: (v: boolean) => void;
  setCalendarViewSwitch: (style: CalendarViewSwitch) => void;
  /**
   * Picks a header shape for one page archetype.
   *
   * Writes the four page-header knobs to the variant's own answer as it goes,
   * so the variant picker and the knobs are one decision rather than two that
   * can contradict each other. The knobs stay editable afterwards.
   */
  setHeaderVariant: <K extends HeaderVariantField>(
    field: K,
    value: ThemeState[K],
  ) => void;
  setPanelRecentHeading: (heading: PanelRecentHeading) => void;
  setPinMarkColour: (colour: PinMarkColour) => void;
  setPinColumn: (column: PinColumn) => void;
  setAiButtonStyle: (style: AiButtonStyle) => void;
  setAiMark: (v: AiMarkStyle) => void;
  setDirectoryPlacement: (v: DirectoryPlacement) => void;
  setRailHover: (v: RailHover) => void;
  setRailTileAlign: (v: RailTileAlign) => void;
  setPanelTabPlace: (v: PanelTabPlace) => void;
  setPanelTabStyle: (v: PanelTabStyle) => void;
  setPanelOpenTab: (v: PanelOpenTab) => void;
  setCollapsedRail: (v: CollapsedRail) => void;
  setDirectorySelect: (v: DirectorySelect) => void;
  setEntryRadius: (v: EntryRadius) => void;
  setAskRadius: (v: AskRadius) => void;
  setQuickActionSpot: (v: QuickActionSpot) => void;
  setQuickActionsOffered: (on: boolean) => void;
  setSearchBorder: (v: SearchBorder) => void;
  setLaunchpadOffered: (on: boolean) => void;
  setLaunchpadEditSwitch: (on: boolean) => void;
  setLaunchpadTreatment: (treatment: LaunchpadTreatment) => void;
  setLaunchpadPosition: (position: LaunchpadPosition) => void;
  setLaunchpadRowDrag: (on: boolean) => void;
  setLaunchpadRowIcon: (on: boolean) => void;
  setLaunchpadRowProgress: (v: LaunchpadRowProgress) => void;
  setLaunchpadRowTone: (v: LaunchpadRowTone) => void;
  setLaunchpadCardProgress: (v: LaunchpadCardProgress) => void;
  setAttachTemplateInUse: (on: boolean) => void;
  setLegacyFootControl: (control: LegacyFootControl) => void;
  setNavSwitchButton: (enabled: boolean) => void;
  setAgencyEditNav: (enabled: boolean) => void;
  setRailTileShape: (shape: RailTileShape) => void;
  setRailExpandedShape: (shape: RailExpandedShape) => void;
  setRailRecents: (mode: RailRecents) => void;
  setRailDirectorySpot: (spot: RailDirectorySpot) => void;
  setRailZoomFit: (fit: RailZoomFit) => void;
  setLaunchpadCard: (variant: LaunchpadCard) => void;
  setEditTreatment: (treatment: EditTreatment) => void;
  setRenameAffordance: (affordance: RenameAffordance) => void;
  setRailSizing: (sizing: RailSizing) => void;
  setRailActiveBar: (enabled: boolean) => void;
  setRailMagnify: (enabled: boolean) => void;
  setPageShell: (shell: PageShell) => void;
  /**
   * What the workspace actually renders: the platform theme with the active
   * account's overrides applied. Chrome reads this; the prototype-controls
   * panel keeps reading and writing the base fields above.
   */
  effective: ThemeState;
  /** Which account's overrides are live. The shell sets it on every switch. */
  setActiveThemeAccount: (accountId: string | null) => void;
  /**
   * Whose overrides `effective` is currently merging in.
   *
   * Exposed so the prototype controls can host the account-scoped colour
   * controls — accent, custom swatches, nav surface — which are per account and
   * therefore need to know which account.
   */
  activeThemeAccount: string | null;
  accountThemeFor: (accountId: string) => AccountTheme;
  setAccountTheme: (accountId: string, patch: AccountTheme) => void;
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

export function useTheme(): ThemeContextValue {
  const ctx = React.useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used inside <ThemeProvider>");
  }
  return ctx;
}

interface ThemeProviderProps {
  children: React.ReactNode;
  initial?: ThemeState;
}

export function ThemeProvider({
  children,
  initial = DEFAULT_THEME,
}: ThemeProviderProps) {
  // Read once, at mount, so the first paint is already the arrangement the
  // link names — both on the server and on the client, which is what keeps
  // hydration quiet. Deliberately NOT an effect keyed on the path: the tuning
  // panel owns this state afterwards, and re-asserting the route's answer
  // would undo a researcher switching arrangement mid-session.
  const pathname = usePathname();
  const [state, setState] = React.useState<ThemeState>(() =>
    themeForRoute(pathname, initial),
  );
  const [accountThemes, setAccountThemes] = React.useState<
    Record<string, AccountTheme>
  >({
    // Brightpath is mid-trial — the one account still in its zero state, so
    // switching to it demos the setup guide appearing and leaving.
    brightpath: { launchpad: true },
    // Fieldstone's IA files Launchpad as the getting-started card rather than an
    // L1 row, so the card has to be on for the bucket to exist at all.
    fieldstone: { launchpad: true },
    // The agency has its own account to finish — white label, domains, billing
    // — and the Aug 25 mapping gives Launchpad an L1 row at agency scope. The
    // card is how that row reads in the nav, the same as in a sub-account.
    agency: { launchpad: true },
  });
  const [activeAccountId, setActiveAccountId] = React.useState<string | null>(
    null,
  );

  // The platform theme with the active account's own look on top. Switching
  // accounts swaps the override set, which is what makes a theme belong to a
  // tenant instead of to the browser tab.
  const activeOverride = React.useMemo(
    () => (activeAccountId && accountThemes[activeAccountId]) || {},
    [activeAccountId, accountThemes],
  );
  const effective: ThemeState = React.useMemo(
    () => settleLayoutModel(pinLight({ ...state, ...stripCustom(activeOverride) })),
    [state, activeOverride],
  );

  // The document-level axes live on <html>, which React does not own here, so
  // they are mirrored imperatively. layout.tsx renders the same defaults so the
  // first paint already matches.
  React.useEffect(() => {
    const root = document.documentElement;
    root.dataset.accent = effective.accent;
    root.dataset.appTheme = effective.appTheme;
    root.dataset.tint = effective.tint;
    /*
      On the root, not on the nav: the nav's dark tokens are declared on
      whichever element carries `data-nav-theme`, and a custom property set on
      an ANCESTOR loses to one set on the element itself. So the tone is an
      ancestor flag and the override selector pairs the two — see
      `[data-nav-dark="navy"] [data-nav-theme="dark"]` in tokens.css.
    */
    root.dataset.navDark = effective.navDarkTone;
    // On <html> because the surfaces that read it are portalled to <body>
    // and inherit nothing from the shell. See ADMIN_ACCENTS.
    root.dataset.adminAccent = effective.adminAccent;
    if (activeOverride.customAccent) {
      root.style.setProperty("--custom-accent", activeOverride.customAccent);
    }
  }, [
    effective.accent,
    effective.appTheme,
    effective.tint,
    effective.navDarkTone,
    effective.adminAccent,
    activeOverride.customAccent,
  ]);

  const value = React.useMemo<ThemeContextValue>(
    () => ({
      ...state,
      effective,
      setActiveThemeAccount: setActiveAccountId,
      activeThemeAccount: activeAccountId,
      /*
       * Stripped of its surfaces while dark mode is off.
       *
       * Two call sites read an account's override DIRECTLY rather than through
       * `effective` — the edit card's colour tool and the colours panel, both of
       * which need to know what this tenant chose rather than what the platform
       * defaults to. A stored `navTheme: "dark"` would reach them unclamped and
       * paint one account's nav dark in a build that has no dark mode.
       *
       * Stripped rather than deleted from storage: an agency that picked dark
       * before the switch was thrown gets it back when it is thrown again.
       */
      accountThemeFor: (accountId) =>
        state.darkMode
          ? (accountThemes[accountId] ?? {})
          : stripSurfaces(accountThemes[accountId] ?? {}),
      setAccountTheme: (accountId, patch) =>
        setAccountThemes((themes) => ({
          ...themes,
          [accountId]: { ...themes[accountId], ...patch },
        })),
      setAccent: (accent) => setState((s) => ({ ...s, accent })),
      setTint: (tint) => setState((s) => ({ ...s, tint })),
      setAppTheme: (appTheme) => setState((s) => ({ ...s, appTheme })),
      setNavTheme: (navTheme) => setState((s) => ({ ...s, navTheme })),
      setNavDarkTone: (navDarkTone) =>
        setState((s) => ({ ...s, navDarkTone })),
      setHeaderTheme: (headerTheme) => setState((s) => ({ ...s, headerTheme })),
      setSearchMode: (searchMode) => setState((s) => ({ ...s, searchMode })),
      setSearchTheme: (searchTheme) => setState((s) => ({ ...s, searchTheme })),
      setDockLabel: (dockLabel) => setState((s) => ({ ...s, dockLabel })),
      setDockPosition: (dockPosition) => setState((s) => ({ ...s, dockPosition })),
      setEntryLayout: (entryLayout) => setState((s) => ({ ...s, entryLayout })),
      setHeaderEntrySide: (headerEntrySide) =>
        setState((s) => ({ ...s, headerEntrySide })),
      setGetAppPlacement: (getAppPlacement) =>
        setState((s) => ({ ...s, getAppPlacement })),
      setAgencySearch: (agencySearch) =>
        setState((s) => ({ ...s, agencySearch })),
      setAgencyRecentTab: (agencyRecentTab) =>
        setState((s) => ({ ...s, agencyRecentTab })),
      setPinLimit: (pinLimit) => setState((s) => ({ ...s, pinLimit })),
      setPanelPinnedTab: (panelPinnedTab) =>
        setState((s) => ({ ...s, panelPinnedTab })),
      setPinPeek: (pinPeek) => setState((s) => ({ ...s, pinPeek })),
      setPanelPinnedSection: (panelPinnedSection) =>
        setState((s) => ({ ...s, panelPinnedSection })),
      setEmptyPins: (emptyPins) => setState((s) => ({ ...s, emptyPins })),
      setBarSubMark: (barSubMark) => setState((s) => ({ ...s, barSubMark })),
      setBarSwapHover: (barSwapHover) => setState((s) => ({ ...s, barSwapHover })),
      setPinHeadingIconAlways: (pinHeadingIconAlways) =>
        setState((s) => ({ ...s, pinHeadingIconAlways })),
      setAgencyNavMark: (agencyNavMark) =>
        setState((s) => ({ ...s, agencyNavMark })),
      setSubAccountNavMark: (subAccountNavMark) =>
        setState((s) => ({ ...s, subAccountNavMark })),
      setHeaderAgencyMark: (headerAgencyMark) =>
        setState((s) => ({ ...s, headerAgencyMark })),
      setAgencyWordmark: (agencyWordmark) =>
        setState((s) => ({ ...s, agencyWordmark })),
      setAgencyPlateAlign: (agencyPlateAlign) =>
        setState((s) => ({ ...s, agencyPlateAlign })),
      setNavIdentityAlign: (navIdentityAlign) =>
        setState((s) => ({ ...s, navIdentityAlign })),
      setAgencyPlateSize: (agencyPlateSize) =>
        setState((s) => ({ ...s, agencyPlateSize })),
      setAgencyPlateName: (agencyPlateName) =>
        setState((s) => ({ ...s, agencyPlateName })),
      setNavLeftInset: (navLeftInset) =>
        setState((s) => ({ ...s, navLeftInset })),
      setCollapseSpot: (collapseSpot) =>
        setState((s) => ({ ...s, collapseSpot })),
      setAgencyEntry: (agencyEntry) =>
        setState((s) => ({ ...s, agencyEntry })),
      setWorkspaceGlyph: (workspaceGlyph) =>
        setState((s) => ({ ...s, workspaceGlyph })),
      setSelectSpot: (selectSpot) => setState((s) => ({ ...s, selectSpot })),
      setSelectLabel: (selectLabel) => setState((s) => ({ ...s, selectLabel })),
      setSelectStrip: (selectStrip) => setState((s) => ({ ...s, selectStrip })),
      setDirectoryName: (directoryName) =>
        setState((s) => ({ ...s, directoryName })),
      setAddProductStyle: (addProductStyle) =>
        setState((s) => ({ ...s, addProductStyle })),
      setAddProductSpot: (addProductSpot) =>
        setState((s) => ({ ...s, addProductSpot })),
      setWorkspaceChevron: (workspaceChevron) =>
        setState((s) => ({ ...s, workspaceChevron })),
      setNavOnPlane: (navOnPlane) => setState((s) => ({ ...s, navOnPlane })),
      setNavRowRing: (navRowRing) => setState((s) => ({ ...s, navRowRing })),
      setNavRowShadow: (navRowShadow) =>
        setState((s) => ({ ...s, navRowShadow })),
      setNavSelectedFill: (navSelectedFill) =>
        setState((s) => ({ ...s, navSelectedFill })),
      /*
        The preset writes the two sliders with it.

        The layout reads the numbers now, so a preset that only recorded
        which button was pressed would be a control that visibly does
        nothing. Pressing one loads its pair; dragging a slider afterwards
        leaves the preset showing where you started from, which is the
        useful reading of it. Ashwin, Oct 21.
      */
      setNavWidthSet: (navWidthSet) =>
        setState((s) => ({
          ...s,
          navWidthSet,
          navWidthL1: NAV_WIDTHS[navWidthSet].l1,
          navWidthL2: NAV_WIDTHS[navWidthSet].l2,
        })),
      setNavWidthL1: (navWidthL1) => setState((s) => ({ ...s, navWidthL1 })),
      setNavWidthL2: (navWidthL2) => setState((s) => ({ ...s, navWidthL2 })),
      setEditWidthFull: (editWidthFull) =>
        setState((s) => ({ ...s, editWidthFull })),
      setRailAccountsDoor: (railAccountsDoor) =>
        setState((s) => ({ ...s, railAccountsDoor })),
      setAccountRowMeta: (accountRowMeta) =>
        setState((s) => ({ ...s, accountRowMeta })),
      setDirectoryExit: (directoryExit) =>
        setState((s) => ({ ...s, directoryExit })),
      setRailFillMorph: (railFillMorph) =>
        setState((s) => ({ ...s, railFillMorph })),
      setRailFillAgency: (railFillAgency) =>
        setState((s) => ({ ...s, railFillAgency })),
      setRailHoldInset: (railHoldInset) =>
        setState((s) => ({ ...s, railHoldInset })),
      setRailFillRest: (railFillRest) =>
        setState((s) => ({ ...s, railFillRest })),
      setAdminAccent: (adminAccent) =>
        setState((s) => ({ ...s, adminAccent })),
      setL3Arrange: (l3Arrange) => setState((s) => ({ ...s, l3Arrange })),
      setAddMenuShape: (addMenuShape) =>
        setState((s) => ({ ...s, addMenuShape })),
      setPlaneGround: (planeGround) => setState((s) => ({ ...s, planeGround })),
      setPinnedRowEdit: (pinnedRowEdit) =>
        setState((s) => ({ ...s, pinnedRowEdit })),
      setPinnedShortcuts: (pinnedShortcuts) =>
        setState((s) => ({ ...s, pinnedShortcuts })),
      setFlyoutShadow: (flyoutShadow) =>
        setState((s) => ({ ...s, flyoutShadow })),
      setBannerEdge: (bannerEdge) => setState((s) => ({ ...s, bannerEdge })),
      setPlaneSeam: (planeSeam) => setState((s) => ({ ...s, planeSeam })),
      setCanvasBleed: (canvasBleed) =>
        setState((s) => ({ ...s, canvasBleed })),
      setCanvasPad: (canvasPad) => setState((s) => ({ ...s, canvasPad })),
      setCustomCodeMode: (customCodeMode) =>
        setState((s) => ({ ...s, customCodeMode })),
      setCodeScopeView: (codeScopeView) =>
        setState((s) => ({ ...s, codeScopeView })),
      setRailShade: (railShade) => setState((s) => ({ ...s, railShade })),
      setAgencyPlate: (agencyPlate) =>
        setState((s) => ({ ...s, agencyPlate })),
      setRailArrangement: (railArrangement) =>
        setState((s) => ({ ...s, railArrangement })),
      setManageAgencyRow: (manageAgencyRow) =>
        setState((s) => ({ ...s, manageAgencyRow })),
      setRailManageGlyph: (railManageGlyph) =>
        setState((s) => ({ ...s, railManageGlyph })),
      setCreateAccountSpot: (createAccountSpot) =>
        setState((s) => ({ ...s, createAccountSpot })),
      setRailSearchGlyph: (railSearchGlyph) =>
        setState((s) => ({ ...s, railSearchGlyph })),
      setRailSearchField: (railSearchField) =>
        setState((s) => ({ ...s, railSearchField })),
      setRailToolsCta: (railToolsCta) =>
        setState((s) => ({ ...s, railToolsCta })),
      setAgencyBarDismissal: (agencyBarDismissal) =>
        setState((s) => ({ ...s, agencyBarDismissal })),
      setRailHoverZone: (railHoverZone) =>
        setState((s) => ({ ...s, railHoverZone })),
      setRailHoverDelay: (railHoverDelay) =>
        setState((s) => ({ ...s, railHoverDelay, railHoverDelayMs: null })),
      setRailOpenOn: (railOpenOn) => setState((s) => ({ ...s, railOpenOn })),
      setRailHoverDelayMs: (railHoverDelayMs) =>
        setState((s) => ({ ...s, railHoverDelayMs })),
      setRailHoverRest: (railHoverRest) =>
        setState((s) => ({ ...s, railHoverRest })),
      setRailHoverCue: (railHoverCue) =>
        setState((s) => ({ ...s, railHoverCue })),
      setRailActiveClickOpens: (railActiveClickOpens) =>
        setState((s) => ({ ...s, railActiveClickOpens })),
      setRailDashSearch: (railDashSearch) =>
        setState((s) => ({ ...s, railDashSearch })),
      setRailDashFade: (railDashFade) =>
        setState((s) => ({ ...s, railDashFade })),
      setRailDashTrigger: (railDashTrigger) =>
        setState((s) => ({ ...s, railDashTrigger })),
      setCmdkSubAccounts: (cmdkSubAccounts) =>
        setState((s) => ({ ...s, cmdkSubAccounts })),
      setRailCollapsedSearch: (railCollapsedSearch) =>
        setState((s) => ({ ...s, railCollapsedSearch })),
      setCreateAccountShut: (createAccountShut) =>
        setState((s) => ({ ...s, createAccountShut })),
      setRailPinMotion: (railPinMotion) =>
        setState((s) => ({ ...s, railPinMotion })),
      setRailToolsLayout: (railToolsLayout) =>
        setState((s) => ({ ...s, railToolsLayout })),
      setAgencyRowRing: (agencyRowRing) =>
        setState((s) => ({ ...s, agencyRowRing })),
      setAgencyRowWord: (agencyRowWord) =>
        setState((s) => ({ ...s, agencyRowWord })),
      setAgencyRowDiamond: (agencyRowDiamond) =>
        setState((s) => ({ ...s, agencyRowDiamond })),
      setAgencyRowSquare: (agencyRowSquare) =>
        setState((s) => ({ ...s, agencyRowSquare })),
      setAgencyRowMarkSize: (agencyRowMarkSize) =>
        setState((s) => ({ ...s, agencyRowMarkSize })),
      setRailRuleAlign: (railRuleAlign) =>
        setState((s) => ({ ...s, railRuleAlign })),
      setTopAlignCard: (topAlignCard) =>
        setState((s) => ({ ...s, topAlignCard })),
      setTopAlignRailNudge: (topAlignRailNudge) =>
        setState((s) => ({ ...s, topAlignRailNudge })),
      setTopAlignCardNudge: (topAlignCardNudge) =>
        setState((s) => ({ ...s, topAlignCardNudge })),
      setLaunchpadCardGap: (launchpadCardGap) =>
        setState((s) => ({ ...s, launchpadCardGap })),
      setRailActiveChrome: (railActiveChrome) =>
        setState((s) => ({ ...s, railActiveChrome })),
      setRailActiveSpot: (railActiveSpot) =>
        setState((s) => ({ ...s, railActiveSpot })),
      setRailGuestSpot: (railGuestSpot) =>
        setState((s) => ({ ...s, railGuestSpot })),
      setRailShutRecents: (railShutRecents) =>
        setState((s) => ({ ...s, railShutRecents })),
      setRailRecentSearch: (railRecentSearch) =>
        setState((s) => ({ ...s, railRecentSearch })),
      setAddPickerCommit: (addPickerCommit) =>
        setState((s) => ({ ...s, addPickerCommit })),
      setEmptyNavRule: (emptyNavRule) =>
        setState((s) => ({ ...s, emptyNavRule })),
      setRailDirectoryMode: (railDirectoryMode) =>
        setState((s) => ({ ...s, railDirectoryMode })),
      setRailToolSpot: (railToolSpot) =>
        setState((s) => ({ ...s, railToolSpot })),
      setRailToolsEdge: (railToolsEdge) =>
        setState((s) => ({ ...s, railToolsEdge })),
      setRailPinnedLabel: (railPinnedLabel) =>
        setState((s) => ({ ...s, railPinnedLabel })),
      setRailRecentLabel: (railRecentLabel) =>
        setState((s) => ({ ...s, railRecentLabel })),
      setRailTileColour: (railTileColour) =>
        setState((s) => ({ ...s, railTileColour })),
      setActiveAgencySpot: (activeAgencySpot) =>
        setState((s) => ({ ...s, activeAgencySpot })),
      setWhiteLabelApproach: (whiteLabelApproach) =>
        setState((s) => ({ ...s, whiteLabelApproach })),
      setWhiteLabelLayout: (whiteLabelLayout) =>
        setState((s) => ({ ...s, whiteLabelLayout })),
      setQrPlacement: (qrPlacement) => setState((s) => ({ ...s, qrPlacement })),
      setQrBackButton: (qrBackButton) =>
        setState((s) => ({ ...s, qrBackButton })),
      setQrCloseButton: (qrCloseButton) =>
        setState((s) => ({ ...s, qrCloseButton })),
      setQrActionLabels: (qrActionLabels) =>
        setState((s) => ({ ...s, qrActionLabels })),
      setQrTransition: (qrTransition) =>
        setState((s) => ({ ...s, qrTransition })),
      setQrActionsSide: (qrActionsSide) =>
        setState((s) => ({ ...s, qrActionsSide })),
      setPlaneHead: (planeHead) => setState((s) => ({ ...s, planeHead })),
      setEntryPair: (entryPair) => setState((s) => ({ ...s, entryPair })),
      setAiDockTop: (aiDockTop) => setState((s) => ({ ...s, aiDockTop })),
      setAiFullChrome: (aiFullChrome) =>
        setState((s) => ({ ...s, aiFullChrome })),
      setAiFloating: (aiFloating) => setState((s) => ({ ...s, aiFloating })),
      setSwitchyardTry: (switchyardTry) =>
        setState((s) => ({ ...s, switchyardTry })),
      setRailViewAll: (railViewAll) =>
        setState((s) => ({ ...s, railViewAll })),
      setRecentsHeadingGlyph: (recentsHeadingGlyph) =>
        setState((s) => ({ ...s, recentsHeadingGlyph })),
      setImpersonationBannerColor: (impersonationBannerColor) =>
        setState((s) => ({ ...s, impersonationBannerColor })),
      setNavTourLayouts: (navTourLayouts) =>
        setState((s) => ({ ...s, navTourLayouts })),
      setNavTourSpotlight: (navTourSpotlight) =>
        setState((s) => ({ ...s, navTourSpotlight })),
      setNavTourStyle: (navTourStyle) =>
        setState((s) => ({ ...s, navTourStyle })),
      setNavTourTheme: (navTourTheme) =>
        setState((s) => ({ ...s, navTourTheme })),
      setNavTourHandsOn: (navTourHandsOn) =>
        setState((s) => ({ ...s, navTourHandsOn })),
      setNavTourMedia: (navTourMedia) =>
        setState((s) => ({ ...s, navTourMedia })),
      setNavTourMediaPosition: (navTourMediaPosition) =>
        setState((s) => ({ ...s, navTourMediaPosition })),
      setNavTourRestart: (navTourRestart) =>
        setState((s) => ({ ...s, navTourRestart })),
      setNavTourWatch: (navTourWatch) =>
        setState((s) => ({ ...s, navTourWatch })),
      setPromoGate: (promoGate) => setState((s) => ({ ...s, promoGate })),
      setNavTourWatchSpot: (navTourWatchSpot) =>
        setState((s) => ({ ...s, navTourWatchSpot })),
      setNavTourWatchStyle: (navTourWatchStyle) =>
        setState((s) => ({ ...s, navTourWatchStyle })),
      setNavTourWatchCut: (navTourWatchCut) =>
        setState((s) => ({ ...s, navTourWatchCut })),
      setNavTourSearchOpen: (navTourSearchOpen) =>
        setState((s) => ({ ...s, navTourSearchOpen })),
      setNavTourProductsOpen: (navTourProductsOpen) =>
        setState((s) => ({ ...s, navTourProductsOpen })),
      setNavTourAskAiOpen: (navTourAskAiOpen) =>
        setState((s) => ({ ...s, navTourAskAiOpen })),
      setNavTourMotion: (navTourMotion) =>
        setState((s) => ({ ...s, navTourMotion })),
      setNavTourHighlight: (navTourHighlight) =>
        setState((s) => ({ ...s, navTourHighlight })),
      setNavTourHighlightScope: (navTourHighlightScope) =>
        setState((s) => ({ ...s, navTourHighlightScope })),
      setNavTourLength: (navTourLength) => setState((s) => ({ ...s, navTourLength })),
      toggleNavTourClipStep: (id) =>
        setState((s) => ({
          ...s,
          navTourClipSteps: s.navTourClipSteps.includes(id)
            ? s.navTourClipSteps.filter((x) => x !== id)
            : [...s.navTourClipSteps, id],
        })),
      setNavTourApplySteps: (navTourApplySteps) =>
        setState((s) => ({ ...s, navTourApplySteps })),
      setNavTourStartFlow: (navTourStartFlow) =>
        setState((s) => ({ ...s, navTourStartFlow })),
      setNavTourLearnIcon: (navTourLearnIcon) =>
        setState((s) => ({ ...s, navTourLearnIcon })),
      setNavTourLearnOpens: (navTourLearnOpens) =>
        setState((s) => ({ ...s, navTourLearnOpens })),
      setNavTourBorder: (navTourBorder) => setState((s) => ({ ...s, navTourBorder })),
      setNavTourArrowGap: (navTourArrowGap) => setState((s) => ({ ...s, navTourArrowGap })),
      setNavTourShadow: (navTourShadow) =>
        setState((s) => ({ ...s, navTourShadow })),
      setNavTourInEdit: (navTourInEdit) => setState((s) => ({ ...s, navTourInEdit })),
      setNavTourLearnRow: (navTourLearnRow) =>
        setState((s) => ({ ...s, navTourLearnRow })),
      setNavFeaturedSlot: (navFeaturedSlot) =>
        setState((s) => ({ ...s, navFeaturedSlot })),
      setNavFeaturedListRows: (navFeaturedListRows) =>
        setState((s) => ({ ...s, navFeaturedListRows })),
      setNavPromoPlacement: (navPromoPlacement) =>
        setState((s) => ({ ...s, navPromoPlacement })),
      setNavPromoCampaign: (navPromoCampaign) =>
        setState((s) => ({ ...s, navPromoCampaign })),
      setNavPromoFit: (navPromoFit) => setState((s) => ({ ...s, navPromoFit })),
      setNavPromoIcon: (navPromoIcon) => setState((s) => ({ ...s, navPromoIcon })),
      setNavPromoIconTint: (navPromoIconTint) => setState((s) => ({ ...s, navPromoIconTint })),
      setNavPromoTagLabel: (navPromoTagLabel) => setState((s) => ({ ...s, navPromoTagLabel })),
      setNavPromoTagColor: (navPromoTagColor) => setState((s) => ({ ...s, navPromoTagColor })),
      setNavFeaturedFloatSide: (navFeaturedFloatSide) =>
        setState((s) => ({ ...s, navFeaturedFloatSide })),
      setNavFeaturedFloatCycle: (navFeaturedFloatCycle) =>
        setState((s) => ({ ...s, navFeaturedFloatCycle })),
      setNavFeaturedMediaKind: (navFeaturedMediaKind) =>
        setState((s) => ({ ...s, navFeaturedMediaKind })),
      setNavFeaturedLabel: (navFeaturedLabel) =>
        setState((s) => ({ ...s, navFeaturedLabel })),
      setNavFeaturedCount: (navFeaturedCount) =>
        setState((s) => ({ ...s, navFeaturedCount })),
      setNavFeaturedMulti: (navFeaturedMulti) =>
        setState((s) => ({ ...s, navFeaturedMulti })),
      setNavFeaturedLead: (navFeaturedLead) =>
        setState((s) => ({ ...s, navFeaturedLead })),
      setNavFeaturedExplainer: (navFeaturedExplainer) =>
        setState((s) => ({ ...s, navFeaturedExplainer })),
      setNavFeaturedPin: (navFeaturedPin) =>
        setState((s) => ({ ...s, navFeaturedPin })),
      setNavFeaturedPinSpot: (navFeaturedPinSpot) =>
        setState((s) => ({ ...s, navFeaturedPinSpot })),
      setNavFeaturedPinHeaderStyle: (navFeaturedPinHeaderStyle) =>
        setState((s) => ({ ...s, navFeaturedPinHeaderStyle })),
      setNavFeaturedPromo: (navFeaturedPromo) =>
        setState((s) => ({ ...s, navFeaturedPromo })),
      setNavFeaturedAgency: (navFeaturedAgency) =>
        setState((s) => ({ ...s, navFeaturedAgency })),
      setNavAskAiHome: (navAskAiHome) =>
        setState((s) => ({ ...s, navAskAiHome })),
      setNavSettingsSpot: (navSettingsSpot) =>
        setState((s) => ({ ...s, navSettingsSpot })),
      setNavFeaturedCycle: (navFeaturedCycle) =>
        setState((s) => ({ ...s, navFeaturedCycle })),
      setNavFeaturedAiCarousel: (navFeaturedAiCarousel) =>
        setState((s) => ({ ...s, navFeaturedAiCarousel })),
      setNavFeaturedViewAll: (navFeaturedViewAll) =>
        setState((s) => ({ ...s, navFeaturedViewAll })),
      setNavFeaturedViewAllLabel: (navFeaturedViewAllLabel) =>
        setState((s) => ({ ...s, navFeaturedViewAllLabel })),
      setNavFeaturedDetail: (navFeaturedDetail) =>
        setState((s) => ({ ...s, navFeaturedDetail })),
      setNavFeaturedClose: (navFeaturedClose) =>
        setState((s) => ({ ...s, navFeaturedClose })),
      setNavFeaturedOpens: (navFeaturedOpens) =>
        setState((s) => ({ ...s, navFeaturedOpens })),
      setNavFootSticky: (navFootSticky) =>
        setState((s) => ({ ...s, navFootSticky })),
      setNavFootShadow: (navFootShadow) =>
        setState((s) => ({ ...s, navFootShadow })),
      setNavEditSpot: (navEditSpot) =>
        setState((s) => ({ ...s, navEditSpot })),
      setNavFeaturedPromoBg: (navFeaturedPromoBg) =>
        setState((s) => ({ ...s, navFeaturedPromoBg })),
      setNavFeaturedMedia: (navFeaturedMedia) =>
        setState((s) => ({ ...s, navFeaturedMedia })),
      setPreviewBanner: (previewBanner) =>
        setState((s) => ({ ...s, previewBanner })),
      setNavChevron: (navChevron) => setState((s) => ({ ...s, navChevron })),
      setEditRadius: (editRadius) => setState((s) => ({ ...s, editRadius })),
      setEditAlways: (editAlways) => setState((s) => ({ ...s, editAlways })),
      setNavInk: (navInk) => setState((s) => ({ ...s, navInk })),
      setNavSelectedWeight: (navSelectedWeight) =>
        setState((s) => ({ ...s, navSelectedWeight })),
      setNavSelectedIcon: (navSelectedIcon) =>
        setState((s) => ({ ...s, navSelectedIcon })),
      setRailAvatars: (railAvatars) => setState((s) => ({ ...s, railAvatars })),
      setFlyoutShape: (flyoutShape) =>
        setState((s) => ({ ...s, flyoutShape })),
      setFlyoutCardBorder: (flyoutCardBorder) =>
        setState((s) => ({ ...s, flyoutCardBorder })),
      setDirectoryFlush: (directoryFlush) =>
        setState((s) => ({ ...s, directoryFlush })),
      setPinnedShortcutEdit: (pinnedShortcutEdit) =>
        setState((s) => ({ ...s, pinnedShortcutEdit })),
      setFlyoutTrigger: (flyoutTrigger) => setState((s) => ({ ...s, flyoutTrigger })),
      setSelectedState: (selectedState) =>
        setState((s) => ({ ...s, selectedState })),
      setSelectedMark: (selectedMark) =>
        setState((s) => ({ ...s, selectedMark })),
      setL3Disclosure: (l3Disclosure) =>
        setState((s) => ({ ...s, l3Disclosure })),
      setL2ClickAction: (l2ClickAction) =>
        setState((s) => ({ ...s, l2ClickAction })),
      setRecentsMode: (recentsMode) => setState((s) => ({ ...s, recentsMode })),
      setRecentsReach: (recentsReach) =>
        setState((s) => ({ ...s, recentsReach })),
      setMergedPinScope: (mergedPinScope) =>
        setState((s) => ({ ...s, mergedPinScope })),
      setMergedPinMark: (mergedPinMark) =>
        setState((s) => ({ ...s, mergedPinMark })),
      setMergedOverflow: (mergedOverflow) =>
        setState((s) => ({ ...s, mergedOverflow })),
      setMergedRowDetail: (mergedRowDetail) =>
        setState((s) => ({ ...s, mergedRowDetail })),
      setMergedPinOrder: (mergedPinOrder) =>
        setState((s) => ({ ...s, mergedPinOrder })),
      setNavRecentsStart: (navRecentsStart) =>
        setState((s) => ({ ...s, navRecentsStart })),
      setMergedHeading: (mergedHeading) =>
        setState((s) => ({ ...s, mergedHeading })),
      setMergedPanelSearch: (mergedPanelSearch) =>
        setState((s) => ({ ...s, mergedPanelSearch })),
      setMergedAgencyRecents: (mergedAgencyRecents) =>
        setState((s) => ({ ...s, mergedAgencyRecents })),
      setMergedVisibleRows: (mergedVisibleRows) =>
        setState((s) => ({ ...s, mergedVisibleRows })),
      setMergedPinCap: (mergedPinCap) =>
        setState((s) => ({ ...s, mergedPinCap })),
      setMergedRecentFloor: (mergedRecentFloor) =>
        setState((s) => ({ ...s, mergedRecentFloor })),
      setMergedExpandedRows: (mergedExpandedRows) =>
        setState((s) => ({ ...s, mergedExpandedRows })),
      setAutoCollapse: (autoCollapse) => setState((s) => ({ ...s, autoCollapse })),
      setScopeModel: (scopeModel) => setState((s) => ({ ...s, scopeModel })),
      applyTheme: (patch) => setState((s) => ({ ...s, ...patch })),
      setRailHideButton: (railHideButton) =>
        setState((s) => ({ ...s, railHideButton })),
      setAgencyRoute: (agencyRoute) =>
        setState((s) => ({ ...s, agencyRoute })),
      setNavGeneration: (navGeneration) =>
        setState((s) => ({ ...s, navGeneration })),
      setNavSwitchSurface: (navSwitchSurface) =>
        setState((s) => ({ ...s, navSwitchSurface })),
      setTemplatePropagation: (templatePropagation) =>
        setState((s) => ({ ...s, templatePropagation })),
      setNavSwitchInEditCard: (navSwitchInEditCard) =>
        setState((s) => ({ ...s, navSwitchInEditCard })),
      setDarkMode: (darkMode) => setState((s) => ({ ...s, darkMode })),
      setRecentsPanelLayout: (recentsPanelLayout) =>
        setState((s) => ({ ...s, recentsPanelLayout })),
      setTemplateMessagePlacement: (templateMessagePlacement) =>
        setState((s) => ({ ...s, templateMessagePlacement })),
      setTemplateDeleteMode: (templateDeleteMode) =>
        setState((s) => ({ ...s, templateDeleteMode })),
      setTemplatePushNotice: (templatePushNotice) =>
        setState((s) => ({ ...s, templatePushNotice })),
      setTemplateMenuShape: (templateMenuShape) =>
        setState((s) => ({ ...s, templateMenuShape })),
      setPinFeedback: (pinFeedback) => setState((s) => ({ ...s, pinFeedback })),
      setTemplateSeed: (templateSeed) =>
        setState((s) => ({ ...s, templateSeed })),
      setTemplateSaveShape: (templateSaveShape) =>
        setState((s) => ({ ...s, templateSaveShape })),
      setTemplateActionHome: (templateActionHome) =>
        setState((s) => ({ ...s, templateActionHome })),
      setTemplateConflict: (templateConflict) =>
        setState((s) => ({ ...s, templateConflict })),
      setLayoutModel: (layoutModel) => setState((s) => ({ ...s, layoutModel })),
      setTemplateSaasPlans: (templateSaasPlans) =>
        setState((s) => ({ ...s, templateSaasPlans })),
      setTemplateNewProductMark: (templateNewProductMark) =>
        setState((s) => ({ ...s, templateNewProductMark })),
      setTemplateUndo: (templateUndo) => setState((s) => ({ ...s, templateUndo })),
      setTemplateAccountSpread: (templateAccountSpread) =>
        setState((s) => ({ ...s, templateAccountSpread })),
      setEditCardTemplateName: (editCardTemplateName) =>
        setState((s) => ({ ...s, editCardTemplateName })),
      setTemplateSaveLayout: (templateSaveLayout) =>
        setState((s) => ({ ...s, templateSaveLayout })),
      setNavColourControl: (navColourControl) =>
        setState((s) => ({ ...s, navColourControl })),
      setSubAccountSwitcher: (subAccountSwitcher) =>
        setState((s) => ({ ...s, subAccountSwitcher })),
      setNewDotPlacement: (newDotPlacement) =>
        setState((s) => ({ ...s, newDotPlacement })),
      setUserMultiAccount: (userMultiAccount) =>
        setState((s) => ({ ...s, userMultiAccount })),
      setProductDirectoryRow: (productDirectoryRow) =>
        setState((s) => ({ ...s, productDirectoryRow })),
      setLayoutSwitchInEditCard: (layoutSwitchInEditCard) =>
        setState((s) => ({ ...s, layoutSwitchInEditCard })),
      setLegacyNavTheme: (legacyNavTheme) =>
        setState((s) => ({ ...s, legacyNavTheme })),
      setTabsInNav: (tabsInNav) => setState((s) => ({ ...s, tabsInNav })),
      setNavSections: (navSections) => setState((s) => ({ ...s, navSections })),
      setLayoutReplaceDialog: (layoutReplaceDialog) =>
        setState((s) => ({ ...s, layoutReplaceDialog })),
      setInboxPalette: (inboxPalette) =>
        setState((s) => ({ ...s, inboxPalette })),
      setInboxBuild: (inboxBuild) => setState((s) => ({ ...s, inboxBuild })),
      setStagingFixes: (stagingFixes) => setState((s) => ({ ...s, stagingFixes })),
      setPageTitle: (pageTitle) => setState((s) => ({ ...s, pageTitle })),
      setPageDescription: (pageDescription) =>
        setState((s) => ({ ...s, pageDescription })),
      setPageCount: (pageCount) => setState((s) => ({ ...s, pageCount })),
      setPageHeader: (pageHeader) => setState((s) => ({ ...s, pageHeader })),
      setStickyDashboardBar: (stickyDashboardBar) =>
        setState((s) => ({ ...s, stickyDashboardBar })),
      setNavArrangement: (navArrangement) =>
        setState((s) => ({
          ...s,
          navArrangement,
          /*
           * The arrangement used to write `selectedState` on its way in — leaf
           * for the tree, trail for the flyout — and that stopped when the axis
           * grew to four values (Sep 30). Two of the four now put ancestors on
           * screen and two do not, so there is no single answer to hand over,
           * and `ends` (the current default) is a sensible mark in all of them.
           * A control that silently rewrites its neighbour is also the thing
           * that made the record header look broken; once is enough.
           */
        })),
      setScopedSwitch: (scopedSwitch) =>
        setState((s) => ({ ...s, scopedSwitch })),
      setNavTreeCounts: (navTreeCounts) =>
        setState((s) => ({ ...s, navTreeCounts })),
      setTreeIcons: (treeIcons) => setState((s) => ({ ...s, treeIcons })),
      setTreeRecentsAllProducts: (treeRecentsAllProducts) =>
        setState((s) => ({ ...s, treeRecentsAllProducts })),
      setCrumbShown: (crumbShown) => setState((s) => ({ ...s, crumbShown })),
      setCrumbHome: (crumbHome) => setState((s) => ({ ...s, crumbHome })),
      setCrumbSwitchers: (crumbSwitchers) =>
        setState((s) => ({ ...s, crumbSwitchers })),
      setCrumbTrigger: (crumbTrigger) =>
        setState((s) => ({ ...s, crumbTrigger })),
      setCrumbSeparator: (crumbSeparator) =>
        setState((s) => ({ ...s, crumbSeparator })),
      setCrumbCompoundChild: (crumbCompoundChild) =>
        setState((s) => ({ ...s, crumbCompoundChild })),
      setBuilderKeepBanner: (builderKeepBanner) =>
        setState((s) => ({ ...s, builderKeepBanner })),
      setListShowViews: (listShowViews) =>
        setState((s) => ({ ...s, listShowViews })),
      setListToolbar: (listToolbar) => setState((s) => ({ ...s, listToolbar })),
      setPageCanvas: (pageCanvas) => setState((s) => ({ ...s, pageCanvas })),
      setPageCanvasEdge: (pageCanvasEdge) =>
        setState((s) => ({ ...s, pageCanvasEdge })),
      setCanvasBg: (canvasBg) => setState((s) => ({ ...s, canvasBg })),
      setCanvasTintAllPages: (canvasTintAllPages) =>
        setState((s) => ({ ...s, canvasTintAllPages })),
      setCanvasFramePadding: (canvasFramePadding) =>
        setState((s) => ({ ...s, canvasFramePadding })),
      setPageCanvasColumns: (pageCanvasColumns) =>
        setState((s) => ({ ...s, pageCanvasColumns })),
      setListShowFilters: (listShowFilters) =>
        setState((s) => ({ ...s, listShowFilters })),
      setTreeSearchPlace: (treeSearchPlace) =>
        setState((s) => ({ ...s, treeSearchPlace })),
      setProductSearchDismiss: (productSearchDismiss) =>
        setState((s) => ({ ...s, productSearchDismiss })),
      setSearchHeaderIcons: (searchHeaderIcons) =>
        setState((s) => ({ ...s, searchHeaderIcons })),
      setSearchRow: (searchRow) => setState((s) => ({ ...s, searchRow })),
      setSearchReveal: (searchReveal) =>
        setState((s) => ({ ...s, searchReveal })),
      setCrumbEmphasis: (crumbEmphasis) =>
        setState((s) => ({ ...s, crumbEmphasis })),
      setCrumbScale: (crumbScale) => setState((s) => ({ ...s, crumbScale })),
      setCrumbIcons: (crumbIcons) => setState((s) => ({ ...s, crumbIcons })),
      setCrumbCollapse: (crumbCollapse) =>
        setState((s) => ({ ...s, crumbCollapse })),
      setCrumbStart: (crumbStart) => setState((s) => ({ ...s, crumbStart })),
      setRecordCrumbLabel: (recordCrumbLabel) =>
        setState((s) => ({ ...s, recordCrumbLabel })),
      setRecordCrumbShown: (recordCrumbShown) =>
        setState((s) => ({ ...s, recordCrumbShown })),
      setDeepInlineCrumb: (deepInlineCrumb) =>
        setState((s) => ({ ...s, deepInlineCrumb })),
      setBuilderKeepSidebar: (builderKeepSidebar) =>
        setState((s) => ({ ...s, builderKeepSidebar })),
      setBuilderKeepTopBar: (builderKeepTopBar) =>
        setState((s) => ({ ...s, builderKeepTopBar })),
      setBuilderControls: (builderControls) =>
        setState((s) => ({ ...s, builderControls })),
      setBuilderExit: (builderExit) => setState((s) => ({ ...s, builderExit })),
      setBuilderCanvas: (builderCanvas) =>
        setState((s) => ({ ...s, builderCanvas })),
      setBuilderChromeStyle: (builderChromeStyle) =>
        setState((s) => ({ ...s, builderChromeStyle })),
      setBuilderToolPalette: (builderToolPalette) =>
        setState((s) => ({ ...s, builderToolPalette })),
      setRecordBackButton: (recordBackButton) =>
        setState((s) => ({ ...s, recordBackButton })),
      setRecordBackPlace: (recordBackPlace) =>
        setState((s) => ({ ...s, recordBackPlace })),
      setBarHeadingScale: (barHeadingScale) =>
        setState((s) => ({ ...s, barHeadingScale })),
      setCrumbLeaf: (crumbLeaf) => setState((s) => ({ ...s, crumbLeaf })),
      setFolderCrumb: (folderCrumb) => setState((s) => ({ ...s, folderCrumb })),
      setTableCrumb: (tableCrumb) => setState((s) => ({ ...s, tableCrumb })),
      setCrumbDepth: (crumbDepth) => setState((s) => ({ ...s, crumbDepth })),
      setRecordKeepsFolder: (recordKeepsFolder) =>
        setState((s) => ({ ...s, recordKeepsFolder })),
      setBarPageHeading: (barPageHeading) =>
        setState((s) => ({ ...s, barPageHeading })),
      setCalendarViewSwitch: (calendarViewSwitch) =>
        setState((s) => ({ ...s, calendarViewSwitch })),
      setHeaderVariant: (field, value) =>
        setState((s) => {
          const chrome = chromeForVariant(value as string);
          return chrome
            ? {
                ...s,
                [field]: value,
                pageHeader: chrome.header,
                pageTitle: chrome.title,
                pageDescription: chrome.description,
                pageCount: chrome.count,
              }
            : { ...s, [field]: value };
        }),
      setPanelRecentHeading: (panelRecentHeading) =>
        setState((s) => ({ ...s, panelRecentHeading })),
      setPinMarkColour: (pinMarkColour) =>
        setState((s) => ({ ...s, pinMarkColour })),
      setPinColumn: (pinColumn) => setState((s) => ({ ...s, pinColumn })),
      setAiButtonStyle: (aiButtonStyle) =>
        setState((s) => ({ ...s, aiButtonStyle })),
      setAiMark: (aiMark) => setState((s) => ({ ...s, aiMark })),
      setDirectoryPlacement: (directoryPlacement) =>
        setState((s) => ({ ...s, directoryPlacement })),
      setRailHover: (railHover) => setState((s) => ({ ...s, railHover })),
      setRailTileAlign: (railTileAlign) =>
        setState((s) => ({ ...s, railTileAlign })),
      setPanelTabPlace: (panelTabPlace) =>
        setState((s) => ({ ...s, panelTabPlace })),
      setPanelTabStyle: (panelTabStyle) =>
        setState((s) => ({ ...s, panelTabStyle })),
      setPanelOpenTab: (panelOpenTab) =>
        setState((s) => ({ ...s, panelOpenTab })),
      setCollapsedRail: (collapsedRail) =>
        setState((s) => ({ ...s, collapsedRail })),
      setDirectorySelect: (directorySelect) =>
        setState((s) => ({ ...s, directorySelect })),
      setEntryRadius: (entryRadius) => setState((s) => ({ ...s, entryRadius })),
      setAskRadius: (askRadius) => setState((s) => ({ ...s, askRadius })),
      setQuickActionSpot: (quickActionSpot) =>
        setState((s) => ({ ...s, quickActionSpot })),
      setQuickActionsOffered: (quickActionsOffered) =>
        setState((s) => ({ ...s, quickActionsOffered })),
      setSearchBorder: (searchBorder) =>
        setState((s) => ({ ...s, searchBorder })),
      setLaunchpadOffered: (launchpadOffered) =>
        setState((s) => ({ ...s, launchpadOffered })),
      setLaunchpadEditSwitch: (launchpadEditSwitch) =>
        setState((s) => ({ ...s, launchpadEditSwitch })),
      /*
       * Picking a treatment takes that treatment's own default position.
       *
       * Not the old position carried across. The two axes are not independent
       * — a row cannot sit at the foot, a card cannot sit under the promos —
       * so a change can strand the position on a value that does not exist for
       * it, and the stored pair has to stay a real one or the panel draws a
       * selection that is not among its options.
       *
       * But carrying it across where it HAPPENS to be legal is worse than not
       * carrying it at all, because the names coincide and the meanings do
       * not: `top` for a card is under search and above the whole tree, and
       * `top` for a row is the first L1 row. Switching card → row and landing
       * on "top" looked like the position had been preserved when what had
       * actually happened was that two different places share a label. The
       * row's default is `promos` (Ashwin, Nov 25) and it should land there.
       * See launchpadDefaultPosition.
       */
      setLaunchpadTreatment: (launchpadTreatment) =>
        setState((s) => ({
          ...s,
          launchpadTreatment,
          launchpadPosition:
            launchpadTreatment === s.launchpadTreatment
              ? launchpadResolvePosition(launchpadTreatment, s.launchpadPosition)
              : launchpadDefaultPosition(launchpadTreatment),
        })),
      setLaunchpadPosition: (launchpadPosition) =>
        setState((s) => ({ ...s, launchpadPosition })),
      setLaunchpadRowDrag: (launchpadRowDrag) =>
        setState((s) => ({ ...s, launchpadRowDrag })),
      setLaunchpadRowIcon: (launchpadRowIcon) =>
        setState((s) => ({ ...s, launchpadRowIcon })),
      setLaunchpadRowProgress: (launchpadRowProgress) =>
        setState((s) => ({ ...s, launchpadRowProgress })),
      setLaunchpadRowTone: (launchpadRowTone) =>
        setState((s) => ({ ...s, launchpadRowTone })),
      setLaunchpadCardProgress: (launchpadCardProgress) =>
        setState((s) => ({ ...s, launchpadCardProgress })),
      setAttachTemplateInUse: (attachTemplateInUse) =>
        setState((s) => ({ ...s, attachTemplateInUse })),
      setLegacyFootControl: (legacyFootControl) =>
        setState((s) => ({ ...s, legacyFootControl })),
      setNavSwitchButton: (navSwitchButton) =>
        setState((s) => ({ ...s, navSwitchButton })),
      setAgencyEditNav: (agencyEditNav) =>
        setState((s) => ({ ...s, agencyEditNav })),
      setRailTileShape: (railTileShape) =>
        setState((s) => ({ ...s, railTileShape })),
      setRailExpandedShape: (railExpandedShape) =>
        setState((s) => ({ ...s, railExpandedShape })),
      setRailRecents: (railRecents) =>
        setState((s) => ({ ...s, railRecents })),
      setRailDirectorySpot: (railDirectorySpot) =>
        setState((s) => ({ ...s, railDirectorySpot })),
      setRailZoomFit: (railZoomFit) =>
        setState((s) => ({ ...s, railZoomFit })),
      setLaunchpadCard: (launchpadCard) =>
        setState((s) => ({ ...s, launchpadCard })),
      setEditTreatment: (editTreatment) =>
        setState((s) => ({ ...s, editTreatment })),
      setRenameAffordance: (renameAffordance) =>
        setState((s) => ({ ...s, renameAffordance })),
      setRailSizing: (railSizing) => setState((s) => ({ ...s, railSizing })),
      setRailActiveBar: (railActiveBar) =>
        setState((s) => ({ ...s, railActiveBar })),
      setRailMagnify: (railMagnify) => setState((s) => ({ ...s, railMagnify })),
      setPageShell: (pageShell) => setState((s) => ({ ...s, pageShell })),
    }),
    [state, effective, accountThemes],
  );

  return <ThemeContext value={value}>{children}</ThemeContext>;
}

/** The ThemeState slice of an override — customAccent is not a theme axis. */
/**
 * The three surfaces the new nav's chrome is painted on.
 *
 * Named once because two different clamps below have to agree on the list, and
 * a fourth surface added to one and not the other is a bug nobody would see
 * until a reviewer turned dark mode on.
 */
const NAV_SURFACES = ["appTheme", "navTheme", "headerTheme"] as const;

/**
 * Forces the nav's surfaces to light unless dark mode is switched on.
 *
 * Applied to the MERGED theme rather than to each setter, so it holds however
 * the value got there — the prototype panel, an account override, a stored
 * profile, or a future caller nobody has written yet. A setter-side guard would
 * have to be remembered at each of those.
 */
function pinLight(theme: ThemeState): ThemeState {
  if (theme.darkMode) return theme;
  return { ...theme, appTheme: "light", navTheme: "light", headerTheme: "light" };
}

/**
 * The axes `one-template` decides, forced to the answer it decides them to.
 *
 * Clamped here rather than branched on at every call site, for the same reason
 * `pinLight` is: there are a dozen surfaces reading these four fields, and a
 * model that only held where somebody remembered to check it is not a model.
 * The stored values are untouched, so switching back to `local-edits` returns
 * the panel exactly as it was left.
 *
 *  templatePropagation   `managed`. "Update this template" that reached nobody
 *                        would be a different verb.
 *  templateConflict      `silent`. There are no local changes to collide, so
 *                        the divergence surfaces have nothing to describe.
 *  templateDeleteMode    `revert`. Deleting never leaves an account on nothing;
 *                        the dialog asks where they go and the default is one
 *                        of the answers, so the standing preference is spent.
 *  layoutSwitchInEditCard  off. "My layout vs HighLevel default" IS the third
 *                        state, wearing a switch.
 */
function settleLayoutModel(theme: ThemeState): ThemeState {
  if (theme.layoutModel !== "one-template") return theme;
  return {
    ...theme,
    templatePropagation: "managed",
    templateConflict: "silent",
    templateDeleteMode: "revert",
    layoutSwitchInEditCard: false,
  };
}

/** An account override with its surface choices removed. See accountThemeFor. */
function stripSurfaces(override: AccountTheme): AccountTheme {
  const rest = { ...override };
  for (const key of NAV_SURFACES) delete rest[key];
  return rest;
}

function stripCustom(override: AccountTheme): Partial<ThemeState> {
  const rest = { ...override };
  delete rest.customAccent;
  return rest;
}
