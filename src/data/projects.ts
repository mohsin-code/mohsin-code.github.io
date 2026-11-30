// Single source for project cards (index) and /projects/<slug>/ pages (gatsby-node.ts).

export type ArchNode = { id: string; label: string; x: number; y: number; w?: number; h?: number; accent?: boolean }
// [from, to, kind] — "ctrl" draws a dashed control line, default is a datapath with moving packets
export type ArchEdge = [string, string, ("ctrl" | "data")?]

export type Section = {
  title: string
  points?: string[]
  planned?: string[] // rendered with a PLANNED badge, keep separate from completed work
  code?: { caption: string; lang: string; src: string }[]
  images?: { caption: string; src: string }[] // paths under /static, e.g. /images/winograd/wave.png
}

export type Project = {
  slug: string
  name: string
  desc: string
  tags: string[]
  repo?: string
  arch: { nodes: ArchNode[]; edges: ArchEdge[] } // diagram viewBox is 800x400
  sections: Section[] // empty sections are not rendered
}

export const projects: Project[] = [
  {
    slug: "winograd-cnn-accelerator",
    name: "Streaming Overlap Winograd Accelerator",
    desc: "An FPGA accelerator for CNN inference built on Winograd convolution, and the subject of my MASc thesis. It runs standard, strided, depthwise, pooling and fully connected layers, so it covers most CNN models.",
    tags: ["SystemVerilog", "Python", "C", "C++", "Quartus Prime", "Arria 10 SX SoC"],
    repo: "https://gitfront.io/r/mohseee/EPj53hQYJxAz/streamed-winograd-accelerator/",
    arch: {
      nodes: [
        { id: "host", label: "Host PC (PCIe x8)", x: 10, y: 40, w: 140 },
        { id: "fsm", label: "Top FSM + Sequencer", x: 330, y: 40, w: 160 },
        { id: "ddr", label: "DDR4 (HPS)", x: 10, y: 175, w: 130 },
        { id: "cdc", label: "Async FIFO CDC", x: 170, y: 175, w: 130 },
        { id: "dma", label: "DMA + Arbiter", x: 330, y: 175, w: 130 },
        { id: "buf", label: "Ping-Pong Buffers", x: 500, y: 175, w: 140 },
        { id: "line", label: "Line Buffer", x: 670, y: 175, w: 120 },
        { id: "pe", label: "Winograd PE Array", x: 500, y: 300, w: 150, accent: true },
      ],
      edges: [
        ["host", "ddr"], ["ddr", "cdc"], ["cdc", "dma"], ["dma", "buf"], ["buf", "line"], ["line", "pe"], ["pe", "dma"],
        ["fsm", "dma", "ctrl"], ["fsm", "buf", "ctrl"],
      ],
    },
    sections: [
      {
        title: "Key Idea",
        points: [
          "Neighbouring Winograd tiles share input data. An overlap-aware streaming dataflow reuses that shared data instead of fetching it again, which cuts redundant input transfers and on-chip resources.",
        ],
      },
      {
        title: "Architecture",
        points: [
          "40 SystemVerilog modules: processing-element array, sequencer, top-level FSM, DMA engine, multi-bank scratchpad buffers, line buffer and FIFOs.",
          "Parameterized by data width, Winograd configuration and maximum image size.",
          "A DMA engine and ping-pong buffers let memory transfers overlap with compute.",
          "DDR4 through the Arria 10 hard memory controller and the FPGA-to-HPS bridge. Memory is calibrated at boot by U-Boot SPL.",
          "An asynchronous FIFO and a handshake synchronizer handle the core-to-DDR4 clock crossing. A fixed-priority arbiter shares the memory port.",
          "Packaged as a Quartus Platform Designer IP component with a 512-bit Avalon-MM master.",
          "A C host interface runs PyTorch models on the hardware from a PC.",
        ],
        planned: ["PCIe Gen3 x8 host link into DDR4 at about 6 GB/s. The link is up and the datapath is being finished."],
      },
      {
        title: "Results",
        points: [
          "1.2 TOPS at 250 MHz, with 1.89 GOPS per DSP.",
          "41% fewer FPGA resources than prior published designs.",
        ],
      },
      {
        title: "Verification and Bring-Up",
        points: [
          "UVM environment with constrained-random stimulus, bus functional models for AXI and Avalon-MM, and SystemVerilog assertions.",
          "RTL verified bit-exact against PyTorch reference outputs, with 2D maps of the output vectors to locate mismatches.",
          "Automated regression in Python, Tcl and Bash that reruns every configuration from one command.",
          "Board bring-up with JTAG and Intel System Console, resolving 10+ memory, clock-crossing and addressing faults.",
        ],
      },
      {
        title: "Evidence",
        code: [
          {
            caption: "Input transform for F(2,3) and F(4,3): shift-and-add only",
            lang: "SystemVerilog",
            src: [
              "if (WINO_CONFIG == F4) begin : g_f43",
              "    assign transformed[0] = 4*d[0] - 5*d[2] + d[4];",
              "    assign transformed[1] = -4*d[1] - 4*d[2] + d[3] + d[4];",
              "    assign transformed[2] = 4*d[1] - 4*d[2] - d[3] + d[4];",
              "    assign transformed[3] = -2*d[1] - d[2] + 2*d[3] + d[4];",
              "    assign transformed[4] = 2*d[1] - d[2] - 2*d[3] + d[4];",
              "    assign transformed[5] = 4*d[1] - 5*d[3] + d[5];",
              "end else begin : g_f23",
              "    assign transformed[0] = d[0] - d[2];",
              "    assign transformed[1] = d[1] + d[2];",
              "    assign transformed[2] = d[2] - d[1];",
              "    assign transformed[3] = d[1] - d[3];",
              "end",
            ].join("\n"),
          },
          {
            caption: "Concurrent assertions from the shared SVA macro library",
            lang: "SystemVerilog",
            src: [
              "`ASSERT_NO_X(a_no_x, {M1, M2, M0_M3, result_valid})",
              "`ASSERT_IMPLY(a_fc_zero, layer_mode == NOC_MODE_FC, M1 == 0 && M2 == 0)",
              "`ASSERT_IMPLY(a_fc_valid, layer_mode == NOC_MODE_FC, result_valid == (act_en && filter_en))",
              "`ASSERT_IMPLY(a_conv_valid_needs_act, layer_mode == NOC_MODE_CONV && result_valid, act_en)",
              "`ASSERT_IMPLY(a_conv_valid_after_clear, layer_mode == NOC_MODE_CONV && clear_iacts, !result_valid)",
            ].join("\n"),
          },
        ],
        images: [
          { caption: "Top-level architecture", src: "/images/winograd/fig-top-level.png" },
          { caption: "Cluster pipeline", src: "/images/winograd/fig-cluster-pipeline.png" },
          { caption: "External read traffic: streamed vs independent tile fetch", src: "/images/winograd/traffic_measured.png" },
        ],
      },
    ],
  },
  {
    slug: "bist-systolic-ai-accelerator",
    name: "Built-In Self-Test for a Low-Power Systolic AI Accelerator",
    desc: "A test architecture for a weight-stationary systolic processing-element (PE) array, the kind of MAC array used in TPU-style AI accelerators. Based on Lee, Lee and Kang, \"A Robust Test Architecture for Low-Power AI Accelerators\" (IEEE TCAD, 2025), extended with on-chip pattern generation and response compaction so the whole test runs on chip with no external tester.",
    tags: ["Verilog-2001", "Questa", "Python", "DFT", "BIST"],
    repo: "https://github.com/mohsin-code/pe_array_test",
    arch: {
      nodes: [
        { id: "fsm", label: "BIST FSM Controller", x: 300, y: 20, w: 170 },
        { id: "lfsr", label: "64-bit Galois LFSR", x: 10, y: 175, w: 150 },
        { id: "arr", label: "ROWS×COLS PE Array", x: 195, y: 175, w: 170, accent: true },
        { id: "misr", label: "48-bit MISR", x: 405, y: 175, w: 150 },
        { id: "cmp", label: "Signature vs Golden", x: 600, y: 175, w: 180 },
        { id: "cg", label: "Glitch-free Clock Gate", x: 195, y: 310, w: 170 },
      ],
      edges: [
        ["lfsr", "arr"], ["arr", "misr"], ["misr", "cmp"],
        ["fsm", "lfsr", "ctrl"], ["fsm", "misr", "ctrl"], ["fsm", "cmp", "ctrl"], ["cg", "arr", "ctrl"],
      ],
    },
    sections: [
      {
        title: "Datapath",
        points: [
          "A parameterized ROWS x COLS systolic array.",
          "Each PE is a low-power unit with 8-bit weights and activations, a 24-bit partial sum, a delta register, an equality comparator and a bypass mux.",
          "Three gated clocks: weight, main and partial sum.",
        ],
      },
      {
        title: "Test Method",
        points: [
          "Test data travels through the normal functional paths. There are no scan chains and no changes inside the PE.",
          "Setting the weights to zero turns each MAC into a pass-through.",
          "Gating the partial-sum clock while the delta register keeps shifting forces the comparator onto the bypass path.",
          "The only control added to the array is one clock gate.",
        ],
      },
      {
        title: "On-Chip BIST",
        points: [
          "64-bit Galois LFSR pattern generator.",
          "48-bit Galois MISR response compactor. Column outputs are rotated before folding, so identical column errors do not cancel.",
          "FSM controller that compares the final signature with a golden value.",
          "Latch-based, glitch-free clock gate.",
          "41 patterns: 16 for the MAC path and 25 for the bypass path, each bypass pattern toggling one comparator bit. The full test takes 802 cycles on a 4x4 array, and the cycle count follows a closed-form formula.",
        ],
      },
      {
        title: "Verification",
        points: [
          "An independent Python golden model computes the patterns, expected responses, MISR signature and cycle count from the method alone. The RTL matches it bit for bit on 4x4, 2x3, 3x5 and 8x8 arrays.",
          "Self-checking testbenches cover the clock gate, the PE, the LFSR and MISR, normal-mode matrix-vector math and full BIST runs. The BIST also passes with randomized power-up state.",
          "Stuck-at fault campaign: 774 single stuck-at faults injected across 8 node classes at 3 PE sites. The BIST detected all 774 (100%) on 4x4 and 3x5 arrays.",
          "Coverage sweep: 68.6% coverage with 0 MAC patterns, 97.5% with 4 and 100% with 8. That means 33 patterns are enough for this fault set, down from 41.",
          "MISR aliasing test: 2,000 random single-bit errors with no aliasing.",
          "One regression script runs the full suite and records every run in a dated verification log.",
        ],
        planned: ["Transition-delay (at-speed) BIST for a 2x2 PE group, using the paper's four-phase low-switching schedule."],
      },
      {
        title: "Scope",
        points: [
          "Faults are modelled at node level, not gate level. The design has not been synthesized, and faults were injected at three representative PE sites.",
        ],
      },
    ],
  },
  {
    slug: "fused-depthwise-pointwise-accelerator",
    name: "Fused Depthwise-Pointwise Accelerator",
    desc: "An FPGA accelerator for depthwise separable convolution, the building block of efficient CNNs such as MobileNet.",
    tags: ["SystemVerilog", "Python", "Vivado", "Xilinx ZCU102"],
    repo: "https://gitfront.io/r/mohseee/gVZ3bsStXjUP/depthwise-conv-accelerator/",
    arch: {
      nodes: [
        { id: "mem", label: "IFMAP Memory", x: 10, y: 175, w: 120 },
        { id: "wmem", label: "Weight Memory", x: 10, y: 320, w: 120 },
        { id: "fsm", label: "DSC Control FSM", x: 330, y: 20, w: 140 },
        { id: "dw", label: "Depthwise PE Array", x: 165, y: 175, w: 160, accent: true },
        { id: "fuse", label: "Fused PSUM Stream", x: 360, y: 175, w: 145 },
        { id: "pw", label: "Pointwise PE Array", x: 540, y: 175, w: 160, accent: true },
        { id: "red", label: "Accumulate / ReLU", x: 540, y: 320, w: 160 },
      ],
      edges: [
        ["mem", "dw"], ["wmem", "dw"], ["wmem", "pw"], ["dw", "fuse"], ["fuse", "pw"], ["pw", "red"],
        ["fsm", "dw", "ctrl"], ["fsm", "fuse", "ctrl"], ["fsm", "pw", "ctrl"],
      ],
    },
    sections: [
      {
        title: "Key Idea",
        points: [
          "Depthwise and pointwise convolution are fused into one pipeline. Partial sums stream directly from one stage to the next and are accumulated there, so intermediate feature maps never go to memory.",
        ],
      },
      {
        title: "Result",
        points: ["Less on-chip memory traffic and lower inference latency than running the two stages separately."],
      },
      {
        title: "Evidence",
        code: [
          {
            caption: "core/adder_tree.sv: parameterized ternary reduction with remainder handling",
            lang: "SystemVerilog",
            src: [
              "for (n = 0; n < triplets; n++) begin : gen_triplets",
              "    assign tree[l+1][n] = tree[l][n*3] + tree[l][n*3+1] + tree[l][n*3+2];",
              "end",
              "",
              "if (remainder == 1) begin : gen_remainder1",
              "    assign tree[l+1][triplets] = tree[l][triplets*3];",
              "end else if (remainder == 2) begin : gen_remainder2",
              "    assign tree[l+1][triplets] = tree[l][triplets*3] + tree[l][triplets*3+1];",
              "end",
            ].join("\n"),
          },
        ],
      },
    ],
  },
  {
    slug: "truncation-posit-multiplier",
    name: "Power-Efficient Truncation-Based Posit Multiplier",
    desc: "An ASIC multiplier for posit numbers, an alternative to IEEE floating point.",
    tags: ["Verilog", "Synopsys VCS", "Design Compiler", "ASIC"],
    repo: "https://gitfront.io/r/mohseee/SbpoGpZVSCrj/power-eff-posit/",
    arch: {
      nodes: [
        { id: "a", label: "Operand A", x: 10, y: 80, w: 100 },
        { id: "b", label: "Operand B", x: 10, y: 270, w: 100 },
        { id: "exa", label: "Extract (LZD/LOD)", x: 150, y: 80, w: 140 },
        { id: "exb", label: "Extract (LZD/LOD)", x: 150, y: 270, w: 140 },
        { id: "len", label: "Mantissa Length", x: 330, y: 20, w: 140 },
        { id: "mul", label: "Truncated PP ×", x: 330, y: 140, w: 140, accent: true },
        { id: "scl", label: "Scale Add rg+exp", x: 330, y: 260, w: 140 },
        { id: "enc", label: "Normalize / Encode", x: 510, y: 200, w: 150 },
        { id: "rnd", label: "GRS Round", x: 690, y: 200, w: 100 },
      ],
      edges: [
        ["a", "exa"], ["b", "exb"], ["exa", "mul"], ["exb", "mul"], ["exa", "scl"], ["exb", "scl"],
        ["mul", "enc"], ["scl", "enc"], ["enc", "rnd"], ["exa", "len", "ctrl"], ["len", "mul", "ctrl"],
      ],
    },
    sections: [
      {
        title: "Key Idea",
        points: [
          "A posit's mantissa length changes with the value. The multiplier reads each operand's mantissa size at run time and truncates partial products it does not need.",
        ],
      },
      {
        title: "Result",
        points: [
          "7% lower dynamic power, measured after synthesis in Design Compiler.",
          "Simulated in Synopsys VCS and developed as a shared project with RTL code reviews.",
        ],
      },
      {
        title: "Evidence",
        code: [
          {
            caption: "extraction.v: regime run length from LZD/LOD, then align exponent and fraction",
            lang: "Verilog",
            src: [
              "wire [14:0] operand_ng = operand[15] ? ~operand[14:0] : operand[14:0];",
              "lzd lzd16(operand_ng, czip, vz);",
              "lod lod16(operand_ng, cone, vo);",
              "wire [4:0] rg = operand_ng[14] ? cone - 1 : -czip;",
              "wire [3:0] shift_rg = operand_ng[14] ? cone + vo : czip + vz;",
              "wire [14:0] shifted_op_neg = operand_ng << shift_rg;",
              "wire exp = shifted_op_neg[14];",
              "assign mantissa = shifted_op_neg[13:1];",
              "assign rg_exp = { rg, 1'b0 } + exp;",
            ].join("\n"),
          },
        ],
      },
    ],
  },
  {
    slug: "int8-winograd-pe",
    name: "INT8 Winograd Processing Element",
    desc: "A calibration-free INT8 arithmetic unit for Winograd F(2x2, 3x3) convolution, and the subject of a paper under review at IEEE ISCAS 2027.",
    tags: ["Verilog", "Python", "PyTorch", "Design Compiler", "Vivado", "NEXYS A7"],
    arch: {
      nodes: [
        { id: "d", label: "Input Tile d", x: 10, y: 175, w: 110 },
        { id: "g", label: "Weights g", x: 10, y: 310, w: 110 },
        { id: "w", label: "Per-Stage Bit-Widths", x: 300, y: 30, w: 170 },
        { id: "it", label: "Input Transform", x: 155, y: 175, w: 140 },
        { id: "ft", label: "Exact Filter Transform", x: 155, y: 310, w: 170 },
        { id: "ew", label: "INT8 EWMM", x: 360, y: 175, w: 120, accent: true },
        { id: "ot", label: "Output Transform", x: 520, y: 175, w: 140 },
        { id: "rs", label: "Shift Rescale + RNE", x: 520, y: 310, w: 160 },
        { id: "acc", label: "Block PSUM Accum", x: 650, y: 60, w: 140 },
      ],
      edges: [
        ["d", "it"], ["g", "ft"], ["it", "ew"], ["ft", "ew"], ["ew", "ot"], ["ot", "rs"], ["rs", "acc"],
        ["w", "it", "ctrl"], ["w", "ew", "ctrl"], ["w", "ot", "ctrl"],
      ],
    },
    sections: [
      {
        title: "Key Idea",
        points: ["Bit-widths are set stage by stage from worst-case intermediate values, so the unit needs no calibration data or retraining."],
      },
      {
        title: "Techniques",
        points: [
          "Exact integer filter transforms.",
          "Power-of-two shift rescaling.",
          "Round-to-nearest-even.",
          "Block-based partial-sum accumulation.",
        ],
      },
      {
        title: "Results",
        points: [
          "35,829 µm² area, 1.98 mW dynamic power and a 2.05 ns minimum clock period after synthesis.",
          "Top-1 accuracy within about 0.03 points of a wider-precision reference on VGG-16, ResNet-18, ResNet-50 and AlexNet (ImageNet).",
          "Compares favourably in area and power with calibration-based and training-based Winograd designs.",
        ],
      },
      {
        title: "Verification",
        points: ["A bit-exact Python model evaluated rounding modes, overflow handling and arithmetic variants on four CNNs, using ImageNet and ImageNet-V2."],
      },
    ],
  },
  {
    slug: "phase-adaptive-llm-accelerator",
    name: "Phase-Adaptive LLM Inference Accelerator (in progress)",
    desc: "A hardware accelerator for large language model inference.",
    tags: ["SystemVerilog", "Python", "Xilinx ZCU102"],
    arch: {
      nodes: [
        { id: "ddr", label: "Weights / DDR", x: 10, y: 175, w: 120 },
        { id: "ctl", label: "Phase Controller", x: 330, y: 20, w: 150 },
        { id: "pre", label: "Prefill Dataflow", x: 180, y: 95, w: 160, accent: true },
        { id: "dec", label: "Decode Dataflow", x: 180, y: 260, w: 160, accent: true },
        { id: "kv", label: "KV-Cache Memory", x: 420, y: 175, w: 150 },
        { id: "out", label: "Output Tokens", x: 630, y: 300, w: 140 },
      ],
      edges: [
        ["ddr", "pre"], ["ddr", "dec"], ["pre", "kv"], ["kv", "dec"], ["dec", "out"],
        ["ctl", "pre", "ctrl"], ["ctl", "kv", "ctrl"],
      ],
    },
    sections: [
      {
        title: "Key Idea",
        points: ["Prefill and decode use separate dataflows, built around a KV-cache memory system that reduces memory traffic between the two phases."],
      },
      {
        title: "Status",
        points: ["Analytical performance models guided the architecture."],
        planned: ["RTL implementation is under way."],
      },
    ],
  },
  {
    slug: "eda-circuit-simulator",
    name: "EDA Circuit Simulator",
    desc: "A circuit simulator, written for a graduate EDA course, that reads SPICE netlists.",
    tags: ["C", "C++", "EDA"],
    arch: {
      nodes: [
        { id: "net", label: "SPICE Netlist", x: 10, y: 100, w: 130 },
        { id: "mna", label: "Nodal Analysis", x: 175, y: 100, w: 140 },
        { id: "prima", label: "PRIMA Reduction", x: 350, y: 100, w: 150 },
        { id: "lu", label: "LU Solver", x: 540, y: 100, w: 120, accent: true },
        { id: "an", label: "DC / Transient", x: 540, y: 260, w: 140 },
        { id: "hs", label: "Check vs HSPICE", x: 320, y: 260, w: 150 },
      ],
      edges: [["net", "mna"], ["mna", "prima"], ["prima", "lu"], ["lu", "an"], ["an", "hs"]],
    },
    sections: [
      {
        title: "How It Works",
        points: [
          "Builds the circuit equations with nodal analysis and solves them with LU decomposition.",
          "PRIMA model order reduction keeps large circuits fast.",
          "Handles DC and transient analysis.",
        ],
      },
      { title: "Validation", points: ["Results checked against HSPICE."] },
    ],
  },
  {
    slug: "soil-moisture-irrigation",
    name: "Soil-Moisture Monitoring and Irrigation System",
    desc: "An end-to-end field monitoring and irrigation system (BSc final-year project).",
    tags: ["C", "ESP32", "KiCad", "Raspberry Pi", "LoRaWAN", "MQTT"],
    arch: {
      nodes: [
        { id: "sen", label: "Soil Sensors", x: 10, y: 100, w: 120 },
        { id: "valve", label: "Irrigation Valves", x: 10, y: 280, w: 140 },
        { id: "node", label: "ESP32 Nodes ×10", x: 180, y: 190, w: 140, accent: true },
        { id: "gw", label: "RPi LoRa Gateway", x: 360, y: 190, w: 150 },
        { id: "cloud", label: "MQTT / Firebase", x: 545, y: 190, w: 140 },
        { id: "dash", label: "Dashboard", x: 545, y: 320, w: 140 },
      ],
      edges: [["sen", "node"], ["node", "valve"], ["node", "gw"], ["gw", "cloud"], ["cloud", "dash"]],
    },
    sections: [
      { title: "Hardware", points: ["A custom PCB designed in KiCad, with capacitive soil-moisture sensors and motor-driven irrigation valves."] },
      { title: "Firmware", points: ["Bare-metal C on 10 ESP32 nodes, driving sensors over SPI and I2C."] },
      { title: "Network", points: ["The nodes connect over LoRaWAN to a Raspberry Pi Linux gateway, which feeds a cloud dashboard through MQTT and Firebase."] },
      { title: "Bring-Up", points: ["Board bring-up and bus-timing debug with an oscilloscope and logic analyzer."] },
    ],
  },
]
