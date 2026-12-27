// Four strings of two LEDs and a resistor, on a ring
const STRINGS = 4;
const RING = 28;

const at = (degrees: number, radius = RING) => ({
  pcbX: radius * Math.cos((degrees * Math.PI) / 180),
  pcbY: radius * Math.sin((degrees * Math.PI) / 180),
  pcbRotation: degrees + 90,
});

export default () => (
  <board
    outline={Array.from({ length: 72 }, (_, i) => ({
      x: 39 * Math.cos((i * Math.PI) / 36),
      y: 39 * Math.sin((i * Math.PI) / 36),
    }))}
    minTraceWidth="0.25mm"
    minViaHoleDiameter="0.3mm"
    minViaPadDiameter="0.6mm"
  >
    {Array.from({ length: STRINGS }, (_, i) => {
      const a = i * 90 + 15;
      return (
        <>
          <led
            name={`D${2 * i + 1}`}
            color="orange"
            footprint="1206"
            {...at(a)}
            schX={i * 3 - 6}
            schY={4}
            connections={{ anode: "net.V5", cathode: `.D${2 * i + 2} > .anode` }}
          />
          <led
            name={`D${2 * i + 2}`}
            color="orange"
            footprint="1206"
            {...at(a + 45)}
            schX={i * 3 - 6}
            schY={3}
          />
          <resistor
            name={`R${i + 1}`}
            resistance="68"
            footprint="0603"
            {...at(a + 66)}
            schX={i * 3 - 6}
            schY={1}
            connections={{ pin1: `.D${2 * i + 2} > .cathode`, pin2: "net.OUT" }}
          />
        </>
      );
    })}
    <chip
      name="U1"
      footprint="soic8_w6.9mm_pl1.95mm_p1.27mm"
      manufacturerPartNumber="DIMMER"
      pinLabels={{
        pin1: "TOUCH",
        pin2: "NC2",
        pin3: "NC3",
        pin4: "GND",
        pin5: "GATE",
        pin6: "NC6",
        pin7: "NC7",
        pin8: "VCC",
      }}
      noConnect={["NC2", "NC3", "NC6", "NC7"]}
      pcbX={-6}
      pcbY={2}
      schX={-4}
      schY={-4}
      connections={{
        VCC: "net.V5",
        GND: "net.GND",
        GATE: "net.GATE",
        TOUCH: "net.TOUCH",
      }}
    />
    <chip
      name="Q1"
      footprint="sot23"
      manufacturerPartNumber="AO3400A"
      pinLabels={{ pin1: "G", pin2: "S", pin3: "D" }}
      pcbX={7}
      pcbY={3}
      schX={2}
      schY={-4}
      connections={{ G: "net.GATE", S: "net.GND", D: "net.OUT" }}
    />
    <capacitor
      name="C1"
      capacitance="10uF"
      footprint="1206"
      pcbX={0}
      pcbY={-9}
      schX={5}
      schY={-4}
      connections={{ pin1: "net.V5", pin2: "net.GND" }}
    />
    <pinheader
      name="J1"
      pinCount={3}
      footprint="pinrow3_p2.54mm"
      pinLabels={["V5", "GND", "TOUCH"]}
      pcbX={0}
      pcbY={12}
      schX={-9}
      schY={-4}
      connections={{ V5: "net.V5", GND: "net.GND", TOUCH: "net.TOUCH" }}
    />
    <copperpour connectsTo="net.GND" layer="bottom" />
    <silkscreentext text="EMBER" pcbX={0} pcbY={-14} fontSize="2.2mm" />
  </board>
);
