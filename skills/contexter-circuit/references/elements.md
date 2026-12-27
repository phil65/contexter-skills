<!-- From @tscircuit/props 0.0.755 (MIT, Copyright (c) 2024 tscircuit Inc.), 9c6e491ebbf83884; written by bun vendor:circuit, don't edit by hand. -->

# Elements and their props

Lengths are numbers in mm or strings with a unit (`"0.2mm"`, `"10mil"`); `?` marks what may be left out.

### CommonComponentProps

```ts
export interface CommonComponentProps extends CommonLayoutProps {
  key?: any;
  name: string;
  pinAttributes?: Record<PinLabel, PinAttributeMap>;
  supplierPartNumbers?: SupplierPartNumbers;
  cadModel?: CadModelProp;
  children?: any;
  symbolName?: string;
  doNotPlace?: boolean;
  /**
   * This component will be drawn as part of this section e.g. "Power"
   */
  schSectionName?: string;
  /**
   * This component will be drawn as part of this sheet e.g. "Main"
   */
  schSheetName?: string;
}
```

### SubcircuitGroupProps

```ts
export interface SubcircuitGroupProps extends BaseGroupProps {
  manualEdits?: ManualEditsFileInput;
  routingDisabled?: boolean;
  defaultTraceWidth?: Distance;
  minTraceWidth?: Distance;
  nominalTraceWidth?: Distance;
  pcbRouteCache?: PcbRouteCache;

  autorouter?: AutorouterProp;
  preflightRoutingCheckPolicy?: PreflightRoutingCheckPolicy;
  exposedNets?: string[];
  exposeNets?: boolean;

  /**
   * If true, we'll automatically layout the schematic for this group. Must be
   * a subcircuit (currently). This is eventually going to be replaced with more
   * sophisticated layout options/modes and will be enabled by default.
   */
  schAutoLayoutEnabled?: boolean;

  /**
   * If true, net labels will automatically be created for complex traces
   */
  schTraceAutoLabelEnabled?: boolean;

  /** Maximum length a trace can span on the schematic */
  schMaxTraceDistance?: Distance;

  partsEngine?: PartsEngine;
}
```

### BaseGroupProps

```ts
export interface BaseGroupProps extends CommonLayoutProps, LayoutConfig {
  name?: string;
  key?: any;
  children?: any;

  pcbStyle?: PcbStyle;

  /**
   * Title to display above this group in the schematic view
   */
  schTitle?: string;

  /**
   * This group will be drawn as part of this sheet e.g. "Main"
   */
  schSheetName?: string;

  /**
   * If true, render this group as a single schematic box
   */
  showAsSchematicBox?: boolean;

  /**
   * Mapping of external pin names to internal connection targets
   */
  connections?: Connections;

  /**
   * Arrangement for pins when rendered as a schematic box
   */
  schPinArrangement?: SchematicPinArrangement;

  /**
   * Spacing between pins when rendered as a schematic box
   * @deprecated Use schPinStyle instead.
   */
  schPinSpacing?: Distance;

  /**
   * Styles to apply to individual pins in the schematic box representation
   */
  schPinStyle?: SchematicPinStyle;

  pcbWidth?: Distance;
  pcbHeight?: Distance;
  minTraceWidth?: Distance;
  nominalTraceWidth?: Distance;
  schWidth?: Distance;
  schHeight?: Distance;

  pcbLayout?: LayoutConfig;
  schLayout?: LayoutConfig;
  cellBorder?: Border | null;
  border?: Border | null;
  schPadding?: Distance;
  schPaddingLeft?: Distance;
  schPaddingRight?: Distance;
  schPaddingTop?: Distance;
  schPaddingBottom?: Distance;

  pcbPadding?: Distance;
  pcbPaddingLeft?: Distance;
  pcbPaddingRight?: Distance;
  pcbPaddingTop?: Distance;
  pcbPaddingBottom?: Distance;
  /**
   * Anchor to use when interpreting pcbX/pcbY/pcbOffsetX/pcbOffsetY relative to pcbPosition
   */
  pcbAnchorAlignment?: AutocompleteString<z.infer<typeof ninePointAnchor>>;

  /** @deprecated Use `pcbGrid` */
  grid?: boolean;
  /** @deprecated Use `pcbFlex` */
  flex?: boolean | string;

  pcbGrid?: boolean;
  pcbGridCols?: number | string;
  pcbGridRows?: number | string;
  pcbGridTemplateRows?: string;
  pcbGridTemplateColumns?: string;
  pcbGridTemplate?: string;
  pcbGridGap?: number | string;
  pcbGridRowGap?: number | string;
  pcbGridColumnGap?: number | string;

  pcbFlex?: boolean | string;
  pcbFlexGap?: number | string;
  pcbFlexDirection?: "row" | "column";
  pcbAlignItems?: "start" | "center" | "end" | "stretch";
  pcbJustifyContent?:
    | "start"
    | "center"
    | "end"
    | "stretch"
    | "space-between"
    | "space-around"
    | "space-evenly";
  pcbFlexRow?: boolean;
  pcbFlexColumn?: boolean;
  pcbGap?: number | string;
  pcbPack?: boolean;
  pcbPackGap?: number | string;

  schGrid?: boolean;
  schGridCols?: number | string;
  schGridRows?: number | string;
  schGridTemplateRows?: string;
  schGridTemplateColumns?: string;
  schGridTemplate?: string;
  schGridGap?: number | string;
  schGridRowGap?: number | string;
  schGridColumnGap?: number | string;

  schFlex?: boolean | string;
  schFlexGap?: number | string;
  schFlexDirection?: "row" | "column";
  schAlignItems?: "start" | "center" | "end" | "stretch";
  schJustifyContent?:
    | "start"
    | "center"
    | "end"
    | "stretch"
    | "space-between"
    | "space-around"
    | "space-evenly";
  schFlexRow?: boolean;
  schFlexColumn?: boolean;
  schGap?: number | string;
  schPack?: boolean;
  schMatchAdapt?: boolean;
}
```

### BoardProps `<board />`

```ts
export interface BoardProps extends Omit<
  SubcircuitGroupProps,
  "subcircuit" | "connections" | "outline"
> {
  title?: string;
  /** e.g. "NEMA17.backface". */
  mountedTo?: string;
  /** Clearance from the mounting face, e.g. "6mm". */
  mountGap?: Distance;
  /** e.g. "J_USB" or "rightedge". */
  mountRotationAnchor?: BoardMountRotationAnchor;
  /** e.g. "calc(NEMA17.wireside-90degcw)". */
  mountRotation?: string;
  /** e.g. "top_layer_toward_mount_face". */
  mountOrientation?: BoardMountOrientation;
  /** Fabricator preset, preserved as supplied. Omitted leaves the preset unset. */
  fabricatorPreset?:
    | "jlcpcb_economy"
    | "jlcpcb_standard"
    | "jlcpcb_economy_20260912"
    | "jlcpcb_standard_20260912";
  material?: "fr4" | "fr1" | "flex";
  /** Number of layers for the PCB */
  layers?: 1 | 2 | 4 | 6 | 8 | 10;
  /**
   * Whether the autorouter may generate blind and buried vias. Defaults to
   * false, which restricts newly generated vias to the full board stack.
   */
  allowBlindAndBuriedVias?: boolean;
  /**
   * Whether to route remaining unrouted connections after explicit routing phases.
   * Omitted leaves the setting unset, preserving the consumer's default behavior.
   */
  routeRemaining?: boolean;
  defaultViaTenting?:
    | boolean
    | "both_sides"
    | "top_and_bottom_tented"
    | "top_tented"
    | "bottom_tented"
    | "exposed";
  borderRadius?: Distance;
  thickness?: Distance;
  boardAnchorPosition?: Point;
  anchorAlignment?: z.infer<typeof ninePointAnchor>;
  boardAnchorAlignment?: z.infer<typeof ninePointAnchor>;
  /**
   * Points defining the board edge. Set `isCastellatedHole` on a point to
   * place a castellated plated hole centered on that location.
   *
   * @example
   * { x: "-5mm", y: 0, isCastellatedHole: true,
   *   holeDiameter: "0.8mm", padDiameter: "1.2mm",
   *   connectsTo: "net.GND" }
   */
  outline?: BoardOutlinePoint[];
  /** Color applied to both top and bottom solder masks */
  solderMaskColor?: BoardColor;
  /** Color of the top solder mask */
  topSolderMaskColor?: BoardColor;
  /** Color of the bottom solder mask */
  bottomSolderMaskColor?: BoardColor;
  /** Color applied to both top and bottom silkscreens */
  silkscreenColor?: BoardColor;
  /** Color of the top silkscreen */
  topSilkscreenColor?: BoardColor;
  /** Color of the bottom silkscreen */
  bottomSilkscreenColor?: BoardColor;
  /** Whether the board should be assembled on both sides */
  doubleSidedAssembly?: boolean;
  /** Whether vias may be placed inside PCB pads */
  isViaInPadAllowed?: boolean;
  /**
   * Whether implicit copper pours should be generated automatically. Defaults
   * to false.
   */
  automaticPoursEnabled?: boolean;
  /** Whether to stitch copper pours on the same net across layers with vias. Defaults to false. */
  enableViaStitching?: boolean;
  /** Positive center-to-center stitching via spacing in millimeters or a unit string. Omitted uses the solver default. Does not enable stitching by itself. */
  viaStitchPitch?: Distance;
  /** Whether this board should be omitted from the schematic view */
  schematicDisabled?: boolean;
  /**
   * Solder paste margin per side, in mm or a unit string, for every pad on the
   * board that does not set its own solderPasteMargin. Negative values shrink
   * the paste aperture. Omitted keeps each pad's default paste size.
   */
  defaultSolderPasteMargin?: Distance;
}
```

### SubcircuitProps `<subcircuit />`

```ts
export type SubcircuitProps = SubcircuitGroupProps;
```

### TraceProps `<trace />`

```ts
export type TraceProps = z.input<typeof traceProps>;
```

### NetProps `<net />`

```ts
export interface NetProps {
  name: string;
  connectsTo?: string | string[];
  routingPhaseIndex?: number | null;
  highlightColor?: string;
  isPowerNet?: boolean;
  isGroundNet?: boolean;
  nominalTraceWidth?: Distance;
  // Minimum edge-to-edge clearance from a trace to a different net's trace,
  // pad, or via copper on a shared layer. Numbers are mm. Use the largest
  // applicable existing minimum or requirement from either net.
  minTraceClearance?: Distance;
}
```

### NetLabelProps `<netlabel />`

```ts
export interface NetLabelProps {
  net?: string;
  connection?: string;
  connectsTo?: string | string[];
  /**
   * Render the net name along its schematic trace instead of as an anchored
   * label. Inline placement is automatic, so schematic anchor positioning
   * props are ignored.
   */
  inline?: boolean;
  schX?: number | string;
  schY?: number | string;
  schRotation?: number | string;
  anchorSide?: "left" | "top" | "right" | "bottom";
}
```

### ChipProps `<chip />`

```ts
export interface ChipPropsSU<
  PinLabel extends SchematicPinLabel = SchematicPinLabel,
> extends CommonComponentProps<PinLabel> {
  manufacturerPartNumber?: string;
  pinLabels?: PinLabelsProp<SchematicPinLabel, PinLabel>;
  /**
   * Whether to show pin aliases in the schematic
   */
  showPinAliases?: boolean;
  /**
   * Labels for PCB pins
   */
  pcbPinLabels?: Record<string, string>;
  schPinArrangement?: SchematicPortArrangement;
  /** @deprecated Use schPinArrangement instead. */
  schPortArrangement?: SchematicPortArrangement;
  pinCompatibleVariants?: PinCompatibleVariant[];
  schPinStyle?: SchematicPinStyle;
  /** @deprecated Use schPinStyle instead. */
  schPinSpacing?: Distance;
  schWidth?: Distance;
  schHeight?: Distance;
  noSchematicRepresentation?: boolean;
  /**
   * Whether to show the components from `internalCircuit` in the schematic.
   * When false, the chip's schematic box is shown instead.
   * @default false
   */
  schShowInternalCircuit?: boolean;
  /**
   * Group the displayed pin numbers of internally connected pins on the same
   * side with the same label when only one is wired or annotated. Omit to
   * display each pin separately. Physical pin numbering stays the same.
   */
  schCombineSameNamedPins?: boolean;
  internallyConnectedPins?: (string | number)[][];
  externallyConnectedPins?: string[][];
  /**
   * Pins intentionally left unconnected. This is a shorthand for marking
   * those pins as do-not-connect without repeating pinAttributes entries.
   */
  noConnect?: readonly PinLabel[] | PinLabel[];
  connections?: Connections<PinLabel>;
  spiceModel?: SpiceModelElement;
  /**
   * Functional components contained inside this physical chip package,
   * wrapped in an `<internalcircuit />` element.
   */
  internalCircuit?: InternalCircuitElement;
}
```

### ResistorProps `<resistor />`

```ts
export interface ResistorProps<
  PinLabel extends string = string,
> extends CommonComponentProps<PinLabel> {
  resistance: number | string;
  tolerance?: number | string;
  pullupFor?: string;
  pullupTo?: string;
  pulldownFor?: string;
  pulldownTo?: string;
  schOrientation?: SchematicOrientation;
  schSize?: SchematicSymbolSize;
  connections?: Connections<ResistorPinLabels>;
}
```

### CapacitorProps `<capacitor />`

```ts
export interface CapacitorProps<
  PinLabel extends string = string,
> extends CommonComponentProps<PinLabel> {
  capacitance: number | string;
  maxVoltageRating?: number | string;
  schShowRatings?: boolean;
  polarized?: boolean;
  decouplingFor?: string;
  decouplingTo?: string;
  bypassFor?: string;
  bypassTo?: string;
  /** Maximum allowed PCB trace length between this capacitor and the component it decouples */
  maxDecouplingTraceLength?: number | string;
  schOrientation?: SchematicOrientation;
  schSize?: SchematicSymbolSize;
  connections?: Connections<CapacitorPinLabels>;
}
```

### InductorProps `<inductor />`

```ts
export interface InductorProps<
  PinLabel extends string = string,
> extends CommonComponentProps<PinLabel> {
  inductance: number | string;
  maxCurrentRating?: number | string;
  schOrientation?: SchematicOrientation;
  connections?: Connections<InductorPinLabels>;
}
```

### DiodeProps `<diode />`

```ts
export interface DiodeProps<
  PinLabel extends string = string,
> extends CommonComponentProps<PinLabel> {
  pinLabels?: DiodePinLabelsProp<PinLabel>;
  connections?: {
    anode?: string | string[] | readonly string[];
    cathode?: string | string[] | readonly string[];
    pin1?: string | string[] | readonly string[];
    pin2?: string | string[] | readonly string[];
    pos?: string | string[] | readonly string[];
    neg?: string | string[] | readonly string[];
  };
  variant?: "standard" | "schottky" | "zener" | "avalanche" | "photo" | "tvs";
  standard?: boolean;
  schottky?: boolean;
  zener?: boolean;
  avalanche?: boolean;
  photo?: boolean;
  tvs?: boolean;
  schOrientation?: SchematicOrientation;
  /** Select a compact schematic symbol; omitted, default, and md retain the standard symbol. */
  schSize?: SchematicSymbolSize;
}
```

### LedProps `<led />`

```ts
export type LedProps = z.input<typeof ledProps>;
```

### TransistorProps `<transistor />`

```ts
export interface TransistorProps<
  PinLabel extends string = string,
> extends CommonComponentProps<PinLabel> {
  type: "npn" | "pnp" | "bjt" | "jfet" | "mosfet" | "igbt";
  /**
   * Physical package pins mapped to semantic terminal names (and optional aliases).
   * For MMBT3904 SOT-23: { pin1: "base", pin2: "emitter", pin3: "collector" }.
   * Use full terminal names to retain schematic and simulation semantics.
   * Omit to retain the symbol's default pin order; no package pinout is inferred.
   */
  pinLabels?: PinLabelsProp<string, PinLabel>;
  connections?: Connections<transistorPinsLabels>;
}
```

### MosfetProps `<mosfet />`

```ts
export interface MosfetProps<
  PinLabel extends string = string,
> extends CommonComponentProps<PinLabel> {
  channelType: "n" | "p";
  mosfetMode: "enhancement" | "depletion";
  /** The side of the schematic symbol where the drain port is placed. */
  symbolDrainSide?: "left" | "right" | "top" | "bottom";
  /** The side of the schematic symbol where the source port is placed. */
  symbolSourceSide?: "left" | "right" | "top" | "bottom";
  /** The side of the schematic symbol where the gate port is placed. */
  symbolGateSide?: "left" | "right" | "top" | "bottom";
  /**
   * Physical package pins mapped to terminal names.
   * For AO3400A SOT-23: { pin1: "gate", pin2: "source", pin3: "drain" }.
   * Omit to retain the default order (pin1=drain, pin2=source, pin3=gate).
   */
  pinLabels?: PinLabelsProp<string, PinLabel>;
  connections?: Connections<MosfetPinLabels>;
}
```

### CrystalProps `<crystal />`

```ts
export interface CrystalProps<
  PinLabel extends string = string,
> extends CommonComponentProps<PinLabel> {
  frequency: number | string;
  loadCapacitance: number | string;
  /** Maximum allowed PCB trace length between the crystal and its connected component */
  maxTraceLength?: number | string;
  manufacturerPartNumber?: string;
  pinVariant?: PinVariant;
  schOrientation?: SchematicOrientation;
  connections?: Connections<CrystalPinLabels>;
}
```

### ResonatorProps `<resonator />`

```ts
export interface ResonatorProps extends CommonComponentProps {
  frequency: number | string;
  loadCapacitance: number | string;
  pinVariant?: ResonatorPinVariant;
}
```

### FuseProps `<fuse />`

```ts
export interface FuseProps<
  PinLabel extends string = string,
> extends CommonComponentProps<PinLabel> {
  /**
   * Current rating of the fuse in amperes
   */
  currentRating: number | string;

  /**
   * Voltage rating of the fuse
   */
  voltageRating?: number | string;

  /**
   * Whether to show ratings on schematic
   */
  schShowRatings?: boolean;

  schOrientation?: SchematicOrientation;

  /**
   * Connections to other components
   */
  connections?: Connections<PinLabel>;
}
```

### BatteryProps `<battery />`

```ts
export interface BatteryProps<
  PinLabel extends string = string,
> extends CommonComponentProps<PinLabel> {
  capacity?: number | string;
  voltage?: number | string;
  standard?: "AA" | "AAA" | "9V" | "CR2032" | "18650" | "C";
  schOrientation?: SchematicOrientation;
  connections?: Connections<BatteryPinLabels>;
}
```

### PotentiometerProps `<potentiometer />`

```ts
export interface PotentiometerProps<
  PinLabel extends string = string,
> extends CommonComponentProps<PinLabel> {
  maxResistance: number | string;
  pinVariant?: PotentiometerPinVariant;
  connections?: Connections<PotentiometerPinLabels>;
}
```

### PushButtonProps `<pushbutton />`

```ts
export type PushButtonProps<T extends PinLabelsProp | string = string> =
  ChipProps<T>;
```

### SwitchProps `<switch />`

```ts
export interface SwitchProps extends CommonComponentProps {
  type?: "spst" | "spdt" | "dpst" | "dpdt";
  pinLabels?: PinLabelsProp<SchematicPinLabel>;
  /**
   * Pin names or aliases intentionally left unconnected. Accepts mutable or
   * readonly arrays, using the same label validation as chip noConnect.
   * Omitted or empty arrays mark no pins. Parsed labels are preserved and
   * matching source ports get do_not_connect; explicit connections are not removed.
   */
  noConnect?: readonly SchematicPinLabel[] | SchematicPinLabel[];
  isNormallyClosed?: boolean;
  spdt?: boolean;
  spst?: boolean;
  dpst?: boolean;
  dpdt?: boolean;
  simSwitchFrequency?: number | string;
  simCloseAt?: number | string;
  simOpenAt?: number | string;
  simStartClosed?: boolean;
  simStartOpen?: boolean;
  connections?: Connections<string>;
}
```

### ConnectorProps `<connector />`

```ts
export interface ConnectorProps extends ChipPropsSU {
  /**
   * Connector interface or product family, e.g. usb_c, m2, jst_ph
   */
  standard?: ConnectorStandard;

  /**
   * Number of electrical circuits in the connector
   */
  pinCount?: number;
}
```

### PinHeaderProps `<pinheader />`

```ts
export interface PinHeaderProps extends CommonComponentProps {
  /**
   * Number of pins in the header
   */
  pinCount: number;

  /**
   * Distance between pins
   */
  pitch?: number | string;

  /**
   * Schematic facing direction
   */
  schFacingDirection?: "up" | "down" | "left" | "right";

  /**
   * Whether the header is male or female
   */
  gender?: "male" | "female";

  /**
   * Mount the header on the top of the board, so it is connected to from
   * above. An alias for `layer: "top"`, which is the default.
   *
   * Which side of the board a part sits on is `layer`, and only `layer`: the
   * 3D model is always drawn top-side and consumers flip it for a bottom-layer
   * component. Prefer these names on a connector, where "which side does the
   * mating connector come from" is the question actually being asked.
   */
  connectsFromAbove?: boolean;

  /**
   * Mount the header on the underside of the board, so it is connected to from
   * below. An alias for `layer: "bottom"`.
   *
   * Not to be confused with `invert` on a footprint string, which installs a
   * header BACKWARDS on whichever side it is on — long pins through the board
   * rather than short ones.
   */
  connectsFromBelow?: boolean;

  /**
   * Whether to show pin labels in silkscreen
   */
  showSilkscreenPinLabels?: boolean;

  /**
   * Labels for PCB pins
   */
  pcbPinLabels?: Record<string, string>;

  /**
   * Whether the header has two rows of pins
   */
  doubleRow?: boolean;

  /**
   * If true, the header is a right-angle style connector
   */
  rightAngle?: boolean;

  /**
   * Orientation of the header on the PCB
   */
  pcbOrientation?: PcbOrientation;

  /**
   * Diameter of the through-hole for each pin
   */
  holeDiameter?: number | string;

  /**
   * Diameter of the plated area around each hole
   */
  platedDiameter?: number | string;

  /**
   * Labels for each pin
   */
  pinLabels?: Record<string, SchematicPinLabel> | SchematicPinLabel[];

  /**
   * Connections to other components
   */
  connections?: Connections<string>;

  /**
   * Direction the header is facing
   */
  facingDirection?: "left" | "right";

  /**
   * Pin arrangement in schematic view
   */
  schPinArrangement?: SchematicPinArrangement;

  /**
   * Schematic pin style (margins, etc)
   */
  schPinStyle?: SchematicPinStyle;

  /**
   * Schematic pin spacing
   * @deprecated Use schPinStyle instead.
   */
  schPinSpacing?: number | string;

  /**
   * Schematic width
   */
  schWidth?: number | string;

  /**
   * Schematic height
   */
  schHeight?: number | string;
}
```

### JumperProps `<jumper />`

```ts
export interface JumperProps extends CommonComponentProps {
  manufacturerPartNumber?: string;
  pinLabels?: Record<
    number | SchematicPinLabel,
    SchematicPinLabel | SchematicPinLabel[]
  >;
  schPinStyle?: SchematicPinStyle;
  /** @deprecated Use schPinStyle instead. */
  schPinSpacing?: number | string;
  schWidth?: number | string;
  schHeight?: number | string;
  schDirection?: "left" | "right";
  schPinArrangement?: SchematicPortArrangement;
  /**
   * @deprecated Use schPinArrangement instead.
   */
  schPortArrangement?: SchematicPortArrangement;
  /**
   * Labels for PCB pins
   */
  pcbPinLabels?: Record<string, string>;
  /**
   * Number of pins on the jumper (2 or 3)
   */
  pinCount?: 2 | 3;
  /**
   * Groups of pins that are internally connected
   * e.g., [["1","2"], ["2","3"]]
   */
  internallyConnectedPins?: (string | number)[][];
  /**
   * Connections to other components
   */
  connections?: Connections<string>;
}
```

### SolderJumperProps `<solderjumper />`

```ts
export interface SolderJumperProps extends JumperProps {
  /**
   * Pins that are bridged with solder by default
   */
  bridgedPins?: string[][];
  /**
   * If true, all pins are connected with cuttable traces
   */
  bridged?: boolean;
}
```

### TestpointProps `<testpoint />`

```ts
export interface TestpointProps extends CommonComponentProps {
  /**
   * The footprint variant of the testpoint either a surface pad or through-hole
   */
  footprintVariant?: "pad" | "through_hole";
  /**
   * The shape of the pad if using a pad variant
   */
  padShape?: "rect" | "circle";
  /**
   * Diameter of the copper pad (applies to both SMD pads and plated holes)
   */
  padDiameter?: number | string;
  /**
   * Diameter of the hole if using a through-hole testpoint
   */
  holeDiameter?: number | string;
  /**
   * Width of the pad when padShape is rect
   */
  width?: number | string;
  /**
   * Height of the pad when padShape is rect
   */
  height?: number | string;
  connections?: TestpointConnections;
}
```

### FootprintProps `<footprint />`

```ts
export interface FootprintProps {
  children?: any;
  name?: string;
  /**
   * The layer that the footprint is designed for. If you set this to "top"
   * then it means the children were intended to represent the top layer. If
   * the <chip /> with this footprint is moved to the bottom layer, then the
   * components will be mirrored.
   *
   * Generally, you shouldn't set this except where it can help prevent
   * confusion because you have a complex multi-layer footprint. Default is
   * "top" and this is most intuitive.
   */
  originalLayer?: LayerRef;
  /**
   * Serialized circuit JSON describing a precompiled footprint
   */
  circuitJson?: any[];
  /**
   * Can be a footprint or kicad string
   */
  src?: FootprintProp;
  /**
   * Direction a cable or mating part is attached from, in the footprint's own
   * frame -- the same frame its pads are drawn in. Directions are named for the
   * footprint as drawn in the 2D PCB view: `from_top` is +Y, `from_bottom` -Y,
   * `from_left` -X, `from_right` +X, `from_above` +Z and `from_below` -Z.
   * Cartesian spellings such as `from_y_pos` are also accepted.
   *
   * This names a side, not a motion. A receptacle on the +Y edge is `from_top`
   * because that is the side the plug comes from, even though the plug itself
   * moves in -Y as it seats.
   *
   * This is a property of the part, so it is authored without regard to where
   * the part is placed. Rotating or flipping the component rotates this with it,
   * and `pcb_component.insertion_direction` reports the result in board
   * coordinates. The two frames coincide for an unrotated top-layer part, which
   * makes the distinction easy to miss.
   */
  insertionDirection?: FootprintInsertionDirection;
  /**
   * Direction the part's enclosure opening faces, named the same way as
   * `insertionDirection` and in the same unrotated part frame.
   *
   * These are two different physical facts and a part may need both. A
   * side-actuated switch is *installed* from above and *actuated* from the side:
   * its aperture must pierce a side wall, while nothing is ever inserted into
   * it. Reusing `insertionDirection` for that would either put the opening on
   * the wrong face or overload a field documented as "the side exposing the
   * receptacle where the cable is attached".
   *
   * Like `insertionDirection`, this is a property of the part, authored without
   * regard to placement: rotating or flipping the component rotates it too, and
   * `pcb_component.cutout_aperture_direction` reports the result in board
   * coordinates.
   *
   * When absent, the aperture falls back to `insertionDirection`, which is
   * correct for every connector -- a cable enters through the opening it needs.
   */
  cutoutApertureDirection?: FootprintInsertionDirection;
}
```

### RectSmtPadProps `<smtpad />`

```ts
export interface RectSmtPadProps extends Omit<PcbLayoutProps, "pcbRotation"> {
  name?: string;
  shape: "rect";
  width: Distance;
  height: Distance;
  rectBorderRadius?: Distance;
  cornerRadius?: Distance;
  portHints?: PortHints;
  coveredWithSolderMask?: boolean;
  solderMaskMargin?: Distance;
  solderMaskMarginLeft?: Distance;
  solderMaskMarginRight?: Distance;
  solderMaskMarginTop?: Distance;
  solderMaskMarginBottom?: Distance;
  // Disable solder paste without affecting the solder mask.
  // Omitted or false preserves default paste behavior; true overrides solderPasteMargin.
  noSolderPaste?: boolean;
  solderPasteMargin?: Distance;
}
```

### CirclePlatedHoleProps `<platedhole />`

```ts
export interface CirclePlatedHoleProps extends Omit<
  PcbLayoutProps,
  "pcbRotation" | "layer"
> {
  name?: string;
  connectsTo?: string | string[];
  shape: "circle";
  holeDiameter: number | string;
  outerDiameter: number | string;
  padDiameter?: number | string;
  portHints?: PortHints;
  solderMaskMargin?: Distance;
  coveredWithSolderMask?: boolean;
}
```

### CircleHoleProps `<hole />`

```ts
export interface CircleHoleProps extends PcbLayoutProps {
  name?: string;
  shape?: "circle";
  diameter?: Distance;
  radius?: Distance;
  solderMaskMargin?: Distance;
  coveredWithSolderMask?: boolean;
}
```

### ViaProps `<via />`

```ts
export interface ViaProps extends CommonLayoutProps {
  name?: string;
  fromLayer?: LayerRefInput;
  toLayer?: LayerRefInput;
  layers?: LayerRefInput[];
  holeDiameter?: number | string;
  outerDiameter?: number | string;
  connectsTo?: string | string[];
  netIsAssignable?: boolean;
  tented?:
    | boolean
    | "both_sides"
    | "top_and_bottom_tented"
    | "top_tented"
    | "bottom_tented"
    | "exposed";
}
```

### RectCutoutProps `<cutout />`

```ts
export interface RectCutoutProps extends Omit<
  PcbLayoutProps,
  "layer" | "pcbRotation"
> {
  name?: string;
  shape: "rect";
  width: Distance;
  height: Distance;
}
```

### PcbKeepoutProps `<pcbkeepout />`

```ts
export type PcbKeepoutProps = z.input<typeof pcbKeepoutProps>;
```

### CopperPourProps `<copperpour />`

```ts
export interface CopperPourProps {
  name?: string;
  layer: LayerRefInput;
  connectsTo: string;
  /**
   * Fill with a 45-degree crosshatch (defaults: 0.25mm copper width, 1mm pitch).
   * Preserves solid copper around boundaries and connections. Defaults to false.
   */
  crosshatch?: boolean;
  /** Repeat spacing perpendicular to the hatch strips. Defaults to 1mm when crosshatch is enabled. */
  crosshatchPitch?: Distance;
  /** Copper strip width, also used for the solid rim. Defaults to 0.25mm; must be less than the pitch when crosshatch is enabled. */
  crosshatchWidth?: Distance;
  /**
   * Reserves the pour region during autorouting so unrelated traces do not
   * split it. Vias may still cross the region using antipads.
   */
  unbroken?: boolean;
  padMargin?: Distance;
  traceMargin?: Distance;
  clearance?: Distance;
  boardEdgeMargin?: Distance;
  cutoutMargin?: Distance;
  useThermalReliefs?: boolean;
  outline?: Point[];
  coveredWithSolderMask?: boolean;
}
```

### DifferentialPairProps `<differentialpair />`

```ts
export interface DifferentialPairProps {
  name?: string;
  /** Match these trace/port/bus/pair selectors as well as this element's members.
   * maxLengthSkew applies to the combined members; no tolerance is inferred. */
  lengthMatchTo?: string | string[];
  /** Minimum/maximum pad-to-pad planar length for each member. Raw numbers are mm. */
  minLength?: RouteLength;
  maxLength?: RouteLength;
  /** Nominal member length, absolute or relative to selected endpoints.
   * Requires an explicit lengthTolerance, including zero for exact matching. */
  targetLength?: RouteLength;
  /** Allowed deviation above/below targetLength, in mm. */
  lengthTolerance?: number | string;
  /** Minimum centreline spacing to traces outside this bus/pair (mm or e.g. "4w"). */
  pcbSpacingToOtherSignals?: TraceSpacing;

  /** Trace name, pin selector, or net (e.g. `net.USB_DP`) carrying the positive signal. A net includes every pad on it. */
  positiveConnection: string;
  /** Trace name, pin selector, or net (e.g. `net.USB_DM`) carrying the negative signal. A net includes every pad on it. */
  negativeConnection: string;
  /** Maximum permitted routed-length skew. Raw numbers are millimeters. */
  maxLengthSkew?: number | string;
  /** Intended differential impedance, e.g. "100±10ohm". Raw numbers are ohms. */
  targetDifferentialImpedance?: ImpedanceTarget;
  /** Inclusive minimum/maximum acceptable impedance, in ohms. May be used without a nominal target. */
  targetDifferentialImpedanceMin?: number | string;
  targetDifferentialImpedanceMax?: number | string;
  /** Edge-to-edge PCB copper gap between the pair. Raw numbers are millimeters. */
  pcbTraceGap?: number | string;
  /** Maximum length over which the pair may be routed without coupling. Raw numbers are millimeters. */
  maxUncoupledLength?: number | string;
}
```

### BusProps `<bus />`

```ts
export interface BusProps {
  name?: string;
  /** Match these trace/port/bus/pair selectors as well as this element's members.
   * maxLengthSkew applies to the combined members; no tolerance is inferred. */
  lengthMatchTo?: string | string[];
  /** Minimum/maximum pad-to-pad planar length for each member. Raw numbers are mm. */
  minLength?: RouteLength;
  maxLength?: RouteLength;
  /** Nominal member length, absolute or relative to selected endpoints.
   * Requires an explicit lengthTolerance, including zero for exact matching. */
  targetLength?: RouteLength;
  /** Allowed deviation above/below targetLength, in mm. */
  lengthTolerance?: number | string;
  /** Minimum centreline spacing between bus members, excluding declared pair partners.
   * Raw numbers are mm; "3w" means three times the larger local trace width. */
  pcbTraceSpacing?: TraceSpacing;
  /** Minimum centreline spacing to traces outside this bus/pair (mm or e.g. "4w"). */
  pcbSpacingToOtherSignals?: TraceSpacing;

  /** One or more trace names or port selectors for the connections in the bus. */
  connections: string[];
  /** If set, every trace in this bus is assigned to this autorouting phase. */
  routingPhaseIndex?: number | null;
  /** Maximum routed-length difference between bus members. Raw numbers are millimeters. */
  maxLengthSkew?: number | string;
  /** Intended single-ended impedance, e.g. "50±25ohm". Raw numbers are ohms. */
  targetImpedance?: ImpedanceTarget;
  /** Inclusive minimum/maximum acceptable impedance, in ohms. May be used without a nominal target. */
  targetImpedanceMin?: number | string;
  targetImpedanceMax?: number | string;
  /** Explicit PCB trace width for every bus member. Raw numbers are millimeters. */
  pcbTraceWidth?: number | string;
  /** PCB layers on which the bus may be routed. */
  pcbAllowedLayers?: LayerRefInput[];
  /** Preferred PCB layer for routing the bus. */
  preferredLayer?: LayerRefInput;
  /** Preferred PCB layers for routing the bus, in priority order. */
  preferredLayers?: LayerRefInput[];
}
```

### AutoroutingPhaseProps `<autoroutingphase />`

```ts
export interface AutoroutingPhaseProps extends RoutingTolerances, FanoutProps {
  key?: any;
  name?: string;
  autorouter?: AutorouterProp;
  /**
   * Custom async routing function accepting simple route JSON and returning the
   * routing result, using the same contract as autorouter.algorithmFn. Parsing
   * preserves the function unchanged. Omitted by default; no aliases or prop
   * conflicts are introduced, and existing phases require no migration.
   */
  algorithmFn?: AutorouterConfig["algorithmFn"];
  preflightRoutingCheckPolicy?: PreflightRoutingCheckPolicy;
  phaseIndex?: number;
  /**
   * Saved PCB wire/via routes using the same format as fanout pcbTracePaths.
   * Numeric distances are mm; unit strings are normalized to mm. Omitted by
   * default; an empty array is accepted. No aliases or prop conflicts are
   * introduced, and existing phases require no migration.
   */
  pcbTracePaths?: FanoutTracePath[];
  region?: {
    shape?: "rect";
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  };
  connection?: string;
  connections?: string[];
  // Reroutes traces selected by region or connection. The simplify autorouter
  // may omit a selector to simplify every existing trace in the phase.
  reroute?: boolean;
  /**
   * Select the test-point autorouter. Requires reroute=true; omitted/false leaves
   * existing routing unchanged. Optional connection(s) select traces, otherwise
   * all routed traces are selected. Conflicts with region, pcbTracePaths,
   * autorouter and algorithmFn. No alias for the unreleased pcbTestPoints object.
   */
  addTestPoints?: boolean;
  /** Test-point layer; defaults to bottom when addTestPoints is enabled. */
  testPointLayer?: "top" | "bottom";
  /** Probe pad diameter, mm or unit string; defaults to 1 mm. Must be positive. */
  testPointDiameter?: Distance;
  /** Copper edge clearance, mm or unit string; defaults to 0.2 mm. */
  testPointClearance?: Distance;
  /** Minimum probe center spacing, mm or unit string; defaults to 2.54 mm. */
  testPointMinProbeSpacing?: Distance;
  /** Maximum local trace detour, mm or unit string; defaults to 1 mm. */
  testPointMaxDetour?: Distance;
}
```

### SilkscreenTextProps `<silkscreentext />`

```ts
export type SilkscreenTextProps = z.input<typeof silkscreenTextProps>;
```

<a id="simulationeyediagramprops-simulationeyediagram"></a>

### SilkscreenPathProps `<silkscreenpath />`

```ts
export type SilkscreenPathProps = z.input<typeof silkscreenPathProps>;
```

### SilkscreenRectProps `<silkscreenrect />`

```ts
export type SilkscreenRectProps = z.input<typeof silkscreenRectProps>;
```

### SilkscreenCircleProps `<silkscreencircle />`

```ts
export type SilkscreenCircleProps = z.input<typeof silkscreenCircleProps>;
```

### CourtyardRectProps `<courtyardrect />`

```ts
export type CourtyardRectProps = z.input<typeof courtyardRectProps>;
```

### FiducialProps `<fiducial />`

```ts
export interface FiducialProps extends CommonComponentProps {
  soldermaskPullback?: Distance;
  padDiameter: Distance;
}
```

### SchematicSectionProps `<schematicsection />`

```ts
export interface SchematicSectionProps {
  displayName?: string;
  name: string;
  sectionTitleFontSize?: number | string;
}
```

### SchematicTextProps `<schematictext />`

```ts
export interface SchematicTextProps {
  schX?: Distance;
  schY?: Distance;
  text: string;
  fontSize?: number;
  anchor?: z.infer<typeof fivePointAnchor> | z.infer<typeof ninePointAnchor>;
  color?: string;
  schRotation?: number | string;
}
```
