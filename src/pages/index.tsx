import * as React from "react"
import { Link, type HeadFC, type PageProps } from "gatsby"
import "../styles/portfolio.css"
import { projects } from "../data/projects"
import ArchDiagram from "../components/ArchDiagram"

const EMAIL = "mohsinshah3171@gmail.com"
const PHONE = "+1 306 380 5477"
const LINKEDIN = "https://linkedin.com/in/syed-mohsin-shah/"

const skills = [
  { title: "Languages", items: ["SystemVerilog", "Verilog", "VHDL", "C/C++", "Python", "Tcl", "Bash", "MATLAB"] },
  { title: "EDA Tools", items: ["Synopsys VCS", "Design Compiler", "QuestaSim", "Cadence Virtuoso", "Xilinx Vivado", "Intel Quartus"] },
  { title: "DV Concepts", items: ["UVM", "Self-Checking Testbenches", "CDC", "STA", "Timing Closure", "Functional Coverage"] },
  { title: "Architecture", items: ["AXI / SPI / I2C", "DMA", "NoC", "FSM Control", "Fault Tolerance", "DFT / BIST"] },
  { title: "Workflow", items: ["Git", "Linux", "Docker", "Makefile"] },
]

const experience = [
  {
    role: "Graduate Research Assistant",
    org: "Ko Lab, University of Saskatchewan · Saskatoon, SK",
    date: "Sep 2024 – Present",
    points: [
      "Designed the microarchitecture and SystemVerilog RTL of a 40-module AI inference accelerator, using 41% fewer FPGA resources than prior published designs.",
      "Built the DDR4 memory interface on an Intel Arria 10 SX SoC and a PCIe Gen3 x8 host link that moves host data into memory at about 6 GB/s.",
      "Closed timing at 250 MHz and handled the DDR4 clock domain crossing with an asynchronous FIFO and handshake synchronizer.",
      "Built a UVM environment with constrained-random stimulus, bus functional models for AXI and Avalon-MM, and SystemVerilog assertions.",
      "Verified the RTL bit-exact against software reference models and automated regression in Python, Tcl and Bash, with 2D maps that make mismatches visible at a glance.",
      "Led board bring-up, root-causing 10+ memory, clock-crossing and addressing faults over JTAG until all DDR4 read and write tests passed.",
      "Led DFT research on built-in self-test for low-power AI accelerators, implementing a 2025 IEEE TCAD test architecture in RTL.",
      "Synthesized an INT8 arithmetic datapath in Synopsys Design Compiler with PrimeTime timing sign-off.",
    ],
  },
  {
    role: "Research Collaborator",
    org: "Quarterhill (Edge AI for Transportation) · Saskatoon, SK",
    date: "May 2026 – Aug 2026",
    points: [
      "Developed the FPGA RTL for the ADC interface, FIR/IIR filtering and multi-channel timestamping of a roadside weigh-in-motion system.",
      "Defined the validation tests the system had to pass before deployment, setting acceptance criteria with the partner's firmware and system teams and running them across 10,000+ vehicle passages.",
    ],
  },
  {
    role: "Software Engineer",
    org: "Auxcube · Islamabad, Pakistan",
    date: "Mar 2024 – Oct 2024",
    points: [
      "Shipped features on two production web platforms, a listings marketplace and a lead-intelligence tool, in shared codebases with up to 11 contributors.",
    ],
  },
  {
    role: "Full-stack Developer",
    org: "K2X Tech · Peshawar, Pakistan",
    date: "Aug 2022 – Feb 2024",
    points: [
      "Led one of three production projects in a six-person team, owning a data visualization platform for an international client from requirements through deployment.",
      "Built the APIs and frontend for an energy-data platform covering 16 countries, rendering millions of records as interactive charts.",
    ],
  },
  {
    role: "Undergraduate Research Assistant",
    org: "Secured IoT Devices Lab, UET Peshawar · Peshawar, Pakistan",
    date: "Sep 2022 – Jul 2023",
    points: [
      "Built a soil-moisture monitoring and irrigation system from custom PCB to cloud dashboard, with bare-metal C firmware on ESP32 nodes.",
    ],
  },
]

const publications = [
  { title: "Streaming Overlap Dataflow for Winograd Accelerators", meta: "S. M. Shah, S.-B. Ko · Under review, IEEE TCAS-I, 2026" },
  { title: "Stage-Wise Precision for INT8 Winograd Accelerators", meta: "S. M. Shah, S.-B. Ko · Under review, IEEE ISCAS, 2027" },
]

const softSkills = [
  { title: "Leadership & Mentorship", desc: "Led one of three production projects in a six-person team (K2X Tech); mentored students as a Teaching Assistant." },
  { title: "Communication & Presentation", desc: "Presented extensively in graduate courses; liaised with international clients and stakeholders." },
  { title: "Teaching & Community", desc: "TA for Probability & Statistics (UofS, 2026) and high-school math; Microsoft Learn Student Ambassador; IEEE Student Member." },
  { title: "Volunteering", desc: "Student Wellness Center, UofS — event logistics; Media Team, University Computer Society." },
  { title: "Customer Service", desc: "POS operations, cash handling, and client-facing service, APS Stationary." },
  { title: "Cross-Functional Collaboration", desc: "3+ years of general software engineering experience (K2X, Dcube, Auxcube, The Solutioners) coordinating with product, client, and research teams." },
]

const education = [
  {
    degree: "MASc Electrical Engineering",
    org: "University of Saskatchewan",
    meta: "Sep 2024 – Sep 2026 · Thesis: Streaming Overlap Dataflow for Winograd-based CNN Accelerators for Efficient Bandwidth Usage",
  },
  {
    degree: "BSc Computer Systems Engineering",
    org: "UET Peshawar",
    meta: "Sep 2019 – Jul 2023",
  },
]

const ROLES = [
  "RTL & FPGA Design Engineer",
  "AI Accelerator Architect",
  "SystemVerilog / UVM Verification",
  "MASc Electrical Engineering",
]

function useReveal() {
  React.useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>(".reveal")
    const io = new IntersectionObserver(
      entries => entries.forEach(e => e.isIntersecting && e.target.classList.add("in")),
      { threshold: 0.12 }
    )
    els.forEach(el => io.observe(el))
    return () => io.disconnect()
  }, [])
}

function useCursorGlow() {
  React.useEffect(() => {
    const glow = document.querySelector<HTMLElement>(".cursor-glow")
    if (!glow) return
    const move = (e: MouseEvent) => {
      glow.style.left = e.clientX + "px"
      glow.style.top = e.clientY + "px"
    }
    window.addEventListener("mousemove", move)
    return () => window.removeEventListener("mousemove", move)
  }, [])
}

// typewriter cycling through ROLES
function useTypewriter() {
  const [text, setText] = React.useState("")
  React.useEffect(() => {
    let role = 0, char = 0, deleting = false, timer: ReturnType<typeof setTimeout>
    const tick = () => {
      const full = ROLES[role]
      char += deleting ? -1 : 1
      setText(full.slice(0, char))
      let delay = deleting ? 40 : 90
      if (!deleting && char === full.length) { delay = 1600; deleting = true }
      else if (deleting && char === 0) { deleting = false; role = (role + 1) % ROLES.length; delay = 400 }
      timer = setTimeout(tick, delay)
    }
    timer = setTimeout(tick, 500)
    return () => clearTimeout(timer)
  }, [])
  return text
}

const IndexPage: React.FC<PageProps> = () => {
  useReveal()
  useCursorGlow()
  const role = useTypewriter()
  return (
    <>
      <div className="cursor-glow" />
      <nav className="nav">
        <div className="wrap nav-inner">
          <div className="brand">
            SMS<span>.</span>
          </div>
          <div className="nav-links">
            <a href="#about">About</a>
            <a href="#skills">Skills</a>
            <a href="#experience">Experience</a>
            <a href="#projects">Projects</a>
            <a href="#publications">Publications</a>
            <a href="#beyond">Beyond</a>
            <a href="#contact">Contact</a>
          </div>
        </div>
      </nav>

      <header className="hero">
        <div className="wrap hero-grid">
          <div>
            <span className="eyebrow">RTL &amp; FPGA Design · AI Accelerators</span>
            <h1 className="glitch" data-text="Syed Mohsin Shah">
              Syed <span>Mohsin&nbsp;Shah</span>
            </h1>
            <p className="hero-role">
              {role}
              <span className="cursor">&nbsp;</span>
            </p>
            <p className="hero-sum">
              Graduate researcher building AI accelerators for ASIC and FPGA platforms. I design
              system-level RTL architectures and reusable digital hardware blocks, and build
              automated verification environments to validate design behavior.
            </p>
            <div className="cta-row">
              <a className="btn btn-primary" href={`mailto:${EMAIL}`}>Get in touch</a>
              <a className="btn btn-ghost" href="#projects">View projects</a>
            </div>
          </div>
          <div className="avatar-wrap">
            <img className="avatar" src="/images/me.png" alt="Syed Mohsin Shah" />
            {/* Swap inner div for <div className="avatar">[ ADD PHOTO ]<br />src/images</div> */}
          </div>
        </div>
      </header>

      <main>
        <section id="about">
          <div className="wrap">
            <div className="section-head reveal">
              <div className="k">About</div>
              <h2>What I work on</h2>
            </div>
            <p className="hero-sum" style={{ maxWidth: 760 }}>
              I focus on designing microarchitectures, integrating subsystems, ensuring timing
              closure, and verifying AI accelerators. My work spans accross performance-optimized
              designs, precision-aware arithmetic, and verification methodologies.
            </p>
          </div>
        </section>

        <section id="skills">
          <div className="wrap">
            <div className="section-head reveal">
              <div className="k">Toolbox</div>
              <h2>Skills</h2>
            </div>
            <div className="skills-grid reveal">
              {skills.map(g => (
                <div className="skill-card" key={g.title}>
                  <h3>{g.title}</h3>
                  <div className="chips">
                    {g.items.map(i => <span className="chip" key={i}>{i}</span>)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="experience">
          <div className="wrap">
            <div className="section-head reveal">
              <div className="k">Journey</div>
              <h2>Experience</h2>
            </div>
            <div className="timeline">
              {experience.map(e => (
                <div className="tl-item reveal" key={e.role + e.org}>
                  <div className="tl-top">
                    <div>
                      <div className="tl-role">{e.role}</div>
                      <div className="tl-org">{e.org}</div>
                    </div>
                    <div className="tl-date">{e.date}</div>
                  </div>
                  <ul>
                    {e.points.map((p, i) => <li key={i}>{p}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="projects">
          <div className="wrap">
            <div className="section-head reveal">
              <div className="k">Selected Work</div>
              <h2>Projects</h2>
            </div>
            <div className="proj-grid reveal">
              {projects.map(p => (
                <Link className="proj-card" to={`/projects/${p.slug}/`} key={p.slug}>
                  <div className="proj-thumb"><ArchDiagram arch={p.arch} /></div>
                  <div className="proj-body">
                    <h3>{p.name}</h3>
                    <p>{p.desc}</p>
                    <div className="proj-tags">
                      {p.tags.map(t => <span key={t}>{t}</span>)}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section id="education">
          <div className="wrap">
            <div className="section-head reveal">
              <div className="k">Background</div>
              <h2>Education</h2>
            </div>
            <div className="edu-grid reveal">
              {education.map(e => (
                <div className="edu-card" key={e.degree}>
                  <h3>{e.degree}</h3>
                  <div className="org">{e.org}</div>
                  <div className="meta">{e.meta}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="publications">
          <div className="wrap">
            <div className="section-head reveal">
              <div className="k">Research</div>
              <h2>Publications</h2>
            </div>
            <div className="edu-grid reveal">
              {publications.map(p => (
                <div className="edu-card" key={p.title}>
                  <h3>{p.title}</h3>
                  <div className="meta">{p.meta}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="beyond">
          <div className="wrap">
            <div className="section-head reveal">
              <div className="k">Beyond the Bench</div>
              <h2>Soft Skills</h2>
            </div>
            <div className="skills-grid reveal">
              {softSkills.map(s => (
                <div className="skill-card" key={s.title}>
                  <h3>{s.title}</h3>
                  <p style={{ color: "var(--muted)", fontSize: 14.5 }}>{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="contact">
          <div className="wrap reveal">
            <div className="k" style={{ color: "var(--pink)" }}>Contact</div>
            <h2>Let's build <span>something.</span></h2>
            <p>
              Open to RTL / FPGA / verification roles and research collaborations. Reach out — I
              reply fast.
            </p>
            <div className="contact-links">
              <a className="btn btn-primary" href={`mailto:${EMAIL}`}>{EMAIL}</a>
              <a className="btn btn-ghost" href={LINKEDIN} target="_blank" rel="noreferrer">LinkedIn</a>
              <a className="btn btn-ghost" href={`tel:${PHONE.replace(/\s/g, "")}`}>{PHONE}</a>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">© {new Date().getFullYear()} Syed Mohsin Shah · Saskatoon, SK</div>
      </footer>
    </>
  )
}

export default IndexPage

export const Head: HeadFC = () => (
  <>
    <html lang="en" />
    <title>Syed Mohsin Shah</title>
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta
      name="description"
      content="Syed Mohsin Shah — MASc Electrical Engineering candidate specializing in RTL and FPGA design for AI accelerators."
    />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
  </>
)
