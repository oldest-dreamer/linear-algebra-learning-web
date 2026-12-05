import { ChapterContent } from '../../types/curriculum';
import { getChapterMeta } from '../curriculumMap';

export const ch26Content: ChapterContent = {
  meta: getChapterMeta(26)!,
  videoEmbed: {
    title: '3Blue1Brown — Differential Equations Overview: Pendulums, Springs & Phase Space',
    author: 'Grant Sanderson · 3Blue1Brown',
    embedUrl: 'https://www.youtube.com/embed/p_di4Zn4wz4',
    watchNotes:
      'Watch Grant Sanderson introduce Ordinary Differential Equations (ODEs) through physical oscillators, phase-space velocity fields, and finite-step Euler trajectories—showing visually why naive Explicit Euler steps spiral outward in phase space and inject artificial energy.',
    companionVideos: [
      {
        code: '3B1B ODE CH. 1',
        title: 'Differential Equations, Studying the Unsolvable',
        videoId: 'p_di4Zn4wz4',
        embedUrl: 'https://www.youtube.com/embed/p_di4Zn4wz4',
        summary:
          'Phase-space trajectories (x, v), damped harmonic oscillators, and why numerical ODE solvers are essential when air drag or nonlinear forces couple the equations.',
      },
      {
        code: 'MIT 18.03',
        title: 'Second-Order Linear ODEs: Underdamped, Critically Damped & Overdamped Springs',
        videoId: 'c33_06k0-pU',
        embedUrl: 'https://www.youtube.com/embed/c33_06k0-pU',
        summary:
          'How the characteristic polynomial mr² + cr + k = 0 divides spring motion into oscillatory bounce (ζ < 1), critical snap (ζ = 1), and sluggish creep (ζ > 1).',
      },
    ],
  },
  overview:
    'With differentiation (Chapter 24) and integration (Chapter 25) in our toolkit, we now cross into the heart of physical simulation, procedural animation, and modern UI engineering: Newtonian Mechanics and Differential Equations. Every particle system in Blender or DaVinci Fusion, every inertial bounce expression in After Effects, and every interruptible gesture animation in iOS, Android, and React Spring is governed by Newton’s Second Law F = ma. In Chapter 26, we derive 2D projectile kinematics from direct integration, add quadratic aerodynamic air drag and terminal velocity, analyze Hooke’s Law damped harmonic springs (mẍ + cẋ + kx = 0) across all three damping regimes (ζ < 1, ζ = 1, ζ > 1), and prove why real-time software uses Semi-Implicit (Symplectic) Euler and RK4 instead of Explicit Euler.',
  learningObjectives: [
    'Derive the vector SUVAT kinematics equations ($\\vec{v} = \\vec{v}_0 + \\vec{a}t$ and $\\vec{p} = \\vec{p}_0 + \\vec{v}_0 t + \\frac{1}{2}\\vec{a}t^2$) by integrating constant acceleration, and calculate 2D projectile apex height, flight time, and range $R = \\frac{v_0^2\\sin(2\\theta)}{g}$.',
    'Formulate Newton’s Second Law ($\\sum \\vec{F} = m\\vec{a}$) with quadratic aerodynamic drag ($\\vec{F}_d = -c_d |\\vec{v}|\\vec{v}$) and derive the exact Terminal Velocity $v_t = \\sqrt{mg / c_d}$.',
    'Solve the damped harmonic oscillator ODE ($m\\ddot{x} + c\\dot{x} + kx = 0$) in terms of natural frequency $\\omega_0 = \\sqrt{k/m}$, critical damping $c_{\\text{crit}} = 2\\sqrt{mk}$, and damping ratio $\\zeta = \\frac{c}{2\\sqrt{mk}}$.',
    'Classify and tune spring systems across Underdamped ($\\zeta < 1$, After Effects inertial bounce), Critically Damped ($\\zeta = 1$, fastest zero-overshoot UI snap), and Overdamped ($\\zeta > 1$) regimes.',
    'Explain mathematically why Explicit Euler artificially amplifies spring energy by $(1 + \\omega_0^2 \\Delta t^2)$ per step, and implement stable Semi-Implicit (Symplectic) Euler and 4th-Order Runge-Kutta (RK4) integrators with fixed timesteps.',
  ],
  sections: [
    {
      id: 'ch26-sec1',
      title: '1. Vector Kinematics from Calculus & 2D Projectile Ballistics',
      summary:
        'Integrating acceleration twice to obtain the SUVAT equations and proving why 45° maximizes vacuum range.',
      paragraphs: [
        'In Chapter 24 we defined velocity as the derivative of position ($\\vec{v}(t) = \\vec{p}^{\\,\\prime}(t)$) and acceleration as the derivative of velocity ($\\vec{a}(t) = \\vec{v}^{\\,\\prime}(t) = \\vec{p}^{\\,\\prime\\prime}(t)$). By the Fundamental Theorem of Calculus (Chapter 25), reversing those derivatives via integration allows us to predict the future trajectory of any moving object from its forces and initial conditions!',
        'When an object moves under a constant acceleration vector $\\vec{a}$ (such as uniform gravity $\\vec{a} = (0, -g)$ near a planet’s surface), integrating $\\vec{v}^{\\,\\prime}(t) = \\vec{a}$ from $0$ to $t$ yields $\\vec{v}(t) - \\vec{v}_0 = \\int_0^t \\vec{a}\\,du = \\vec{a}t$, or $\\vec{v}(t) = \\vec{v}_0 + \\vec{a}t$. Integrating a second time gives the position vector: $\\vec{p}(t) = \\vec{p}_0 + \\int_0^t (\\vec{v}_0 + \\vec{a}u)\\,du = \\vec{p}_0 + \\vec{v}_0 t + \\frac{1}{2}\\vec{a}t^2$. Eliminating $t$ between the 1D equations yields the time-independent kinematics identity $v^2 = v_0^2 + 2a(p - p_0)$.',
        'For a 2D projectile launched from the origin $(0,0)$ at speed $v_0$ and angle $\\theta$, the initial velocity components are $v_{x0} = v_0\\cos\\theta$ and $v_{y0} = v_0\\sin\\theta$. In a vacuum ($a_x = 0, a_y = -g$), horizontal motion has constant speed $x(t) = (v_0\\cos\\theta)t$, while vertical motion follows the parabola $y(t) = (v_0\\sin\\theta)t - \\frac{1}{2}gt^2$.',
        'At the highest point of the trajectory (the Apex), vertical velocity vanishes: $v_y(t_{\\text{apex}}) = v_0\\sin\\theta - g t_{\\text{apex}} = 0 \\implies t_{\\text{apex}} = \\frac{v_0\\sin\\theta}{g}$. Substituting $t_{\\text{apex}}$ into $y(t)$ gives the Apex Height $H = \\frac{v_0^2 \\sin^2\\theta}{2g}$. By symmetry, the projectile hits the ground ($y = 0$) at total flight time $T_{\\text{flight}} = 2 t_{\\text{apex}} = \\frac{2v_0\\sin\\theta}{g}$. Multiplying horizontal speed $v_0\\cos\\theta$ by $T_{\\text{flight}}$ and applying the trigonometric double-angle identity $2\\sin\\theta\\cos\\theta = \\sin(2\\theta)$ gives the Horizontal Range formula: $R = \\frac{v_0^2 \\sin(2\\theta)}{g}$. Since $\\sin(2\\theta)$ reaches its maximum value of $1$ when $2\\theta = 90^\\circ$, a launch angle of $\\theta = 45^\\circ$ maximizes range in a vacuum!',
      ],
      keyFormulas: [
        {
          label: 'Constant-Acceleration Vector Kinematics (Derived via FTC Integration)',
          latex:
            '\\vec{v}(t) = \\vec{v}_0 + \\vec{a}t, \\qquad \\vec{p}(t) = \\vec{p}_0 + \\vec{v}_0 t + \\frac{1}{2}\\vec{a}t^2, \\qquad v^2 = v_0^2 + 2\\vec{a}\\cdot(\\vec{p} - \\vec{p}_0)',
          explanation:
            'Integrating constant acceleration once produces linear velocity; integrating a second time produces a parabolic position trajectory.',
        },
        {
          label: '2D Vacuum Projectile Apex Time, Apex Height & Horizontal Range',
          latex:
            't_{\\text{apex}} = \\frac{v_0\\sin\\theta}{g}, \\qquad H = \\frac{v_0^2\\sin^2\\theta}{2g}, \\qquad R = \\frac{v_0^2\\sin(2\\theta)}{g}',
          explanation:
            'Because sin(2θ) = sin(180° - 2θ), complementary launch angles such as 30° and 60° land at the exact same vacuum range R!',
        },
      ],
      realWorldCallout: {
        domain: 'After Effects CC Particle World, Trapcode Particular & Game Physics',
        headline: 'Why Vacuum Particle Emmitters Evaluate Closed-Form Parabolas in Vertex Shaders',
        body: 'When a GPU particle system emits 1,000,000 sparks with zero air resistance, it does not need to step frame-by-frame: the vertex shader simply evaluates p(t) = p₀ + v₀t + ½gt² directly for any timestamp t, enabling instant timeline scrubbing backward or forward to any frame in O(1) time!',
      },
    },
    {
      id: 'ch26-sec2',
      title: '2. Newton’s Second Law (F = ma), Quadratic Air Drag & Terminal Velocity',
      summary:
        'Adding realistic aerodynamic drag F_d = -c_d |v|v and solving for the terminal speed where gravity and drag balance.',
      paragraphs: [
        'Why do real-world raindrops, skydivers, and particle debris follow an asymmetric trajectory that drops steeply near the end instead of a symmetric vacuum parabola? Newton’s Second Law states that the net force acting on a body equals mass times acceleration: $\\sum \\vec{F} = m\\vec{a} = m\\frac{d\\vec{v}}{dt}$. In an atmosphere, a moving projectile experiences both downward gravity $\\vec{F}_g = (0, -mg)$ and an aerodynamic Drag Force $\\vec{F}_d$ pointing strictly opposite to the velocity vector $\\vec{v}$.',
        'At very low speeds or in thick viscous fluids (Stokes regime), drag is proportional to velocity: $\\vec{F}_{d,\\text{lin}} = -b\\vec{v}$. At everyday speeds in air (bullets, sports balls, falling debris), the object must push aside a column of air whose mass scales with $|\vec{v}|$ and impart momentum scaling with $|\vec{v}|$, producing Quadratic Aerodynamic Drag: $\\vec{F}_d = -\\frac{1}{2}\\rho C_d A |\\vec{v}|\\vec{v} = -c_d |\\vec{v}|\\vec{v}$, where $c_d = \\frac{1}{2}\\rho C_d A$ combines air density $\\rho$, drag coefficient $C_d$, and cross-sectional area $A$.',
        'Notice how $\\vec{F}_d = -c_d |\\vec{v}|\\vec{v} = -c_d \\sqrt{v_x^2 + v_y^2}\\,(v_x, v_y)$ couples the horizontal and vertical differential equations: $m\\dot{v}_x = -c_d\\sqrt{v_x^2 + v_y^2}\\,v_x$ and $m\\dot{v}_y = -mg - c_d\\sqrt{v_x^2 + v_y^2}\\,v_y$. Because of the square root coupling, 2D quadratic drag has no closed-form analytical trajectory and must be integrated numerically via RK4 or Semi-Implicit Euler.',
        'However, for an object falling straight down ($v_x = 0, v = |v_y|$), the upward drag force $c_d v^2$ grows rapidly until it exactly balances downward gravity $mg$. At that moment, net force $\\sum F_y = c_d v_t^2 - mg = 0$, acceleration drops to zero ($\\dot{v}_y = 0$), and the object falls at constant Terminal Velocity: $v_t = \\sqrt{\\frac{mg}{c_d}}$!',
      ],
      keyFormulas: [
        {
          label: '2D Coupled Newton’s Second Law with Quadratic Air Drag',
          latex:
            'm\\frac{d\\vec{v}}{dt} = m\\vec{g} - c_d |\\vec{v}|\\vec{v} \\implies \\begin{cases} \\dot{v}_x = -\\frac{c_d}{m}\\sqrt{v_x^2 + v_y^2}\\,v_x \\\\ \\dot{v}_y = -g - \\frac{c_d}{m}\\sqrt{v_x^2 + v_y^2}\\,v_y \\end{cases}',
          explanation:
            'Because speed |v| = √(vx² + vy²) appears in both equations, fast vertical motion increases horizontal drag and vice versa.',
        },
        {
          label: 'Terminal Velocity Under Quadratic Drag (Net Force = 0)',
          latex:
            'F_{\\text{net}} = mg - c_d v_t^2 = 0 \\implies v_t = \\sqrt{\\frac{mg}{c_d}} = \\sqrt{\\frac{2mg}{\\rho C_d A}}',
          explanation:
            'Quadrupling an object’s mass m doubles its terminal velocity v_t, while quadrupling its parachute area A halves its terminal velocity.',
        },
      ],
      realWorldCallout: {
        domain: 'VFX Debris Simulations & Ballistics',
        headline: 'Why Maximum Range With Air Drag Occurs Below 45° (Typically 32°–38°)',
        body: 'In Tab 1 of the Physics Lab above, increase the drag coefficient c_d and compare θ = 45° against θ = 35°. With quadratic air drag, a 45° shot spends too much time aloft losing horizontal momentum to air resistance; flattening the trajectory to ~35° reaches the target faster and achieves a longer horizontal range!',
      },
    },
    {
      id: 'ch26-sec3',
      title: '3. Hooke’s Law & Damped Harmonic Springs (mẍ + cẋ + kx = 0)',
      summary:
        'Mastering the single most important differential equation in animation, physics, and UI design across ζ < 1, ζ = 1, and ζ > 1.',
      paragraphs: [
        'Attach a mass $m$ to a spring of stiffness $k$ (in $\\text{N/m}$) and a viscous shock absorber of damping coefficient $c$ (in $\\text{N}\\cdot\\text{s/m}$). When displaced by $x$ from its equilibrium position ($x = 0$), Hooke’s Law pulls it back with restoring force $F_s = -kx$, while the damper resists motion with force $F_d = -c\\dot{x}$. Substituting $\\sum F = -kx - c\\dot{x}$ into Newton’s Second Law $m\\ddot{x} = \\sum F$ produces the canonical Second-Order Linear Homogeneous ODE: $m\\ddot{x} + c\\dot{x} + kx = 0$.',
        'Dividing by $m$ gives $\\ddot{x} + \\frac{c}{m}\\dot{x} + \\frac{k}{m}x = 0$. To make the physical behavior transparent, we define two fundamental parameters: the undamped Natural Angular Frequency $\\omega_0 = \\sqrt{\\frac{k}{m}}$ (in $\\text{rad/s}$) and the dimensionless Damping Ratio $\\zeta = \\frac{c}{2\\sqrt{mk}} = \\frac{c}{c_{\\text{crit}}}$, where $c_{\\text{crit}} = 2\\sqrt{mk}$ is the Critical Damping Coefficient. In these variables, the ODE takes the universal form $\\ddot{x} + 2\\zeta\\omega_0\\dot{x} + \\omega_0^2 x = 0$.',
        'Substituting the exponential trial solution $x(t) = e^{rt}$ yields the characteristic equation $r^2 + 2\\zeta\\omega_0 r + \\omega_0^2 = 0$, whose roots are $r = -\\zeta\\omega_0 \\pm \\omega_0\\sqrt{\\zeta^2 - 1}$. The sign of the discriminant $\\zeta^2 - 1$ splits all spring motion into three distinct physical regimes:',
        '1. Underdamped ($0 \\le \\zeta < 1$, i.e., $c < 2\\sqrt{mk}$): The roots are complex conjugates $r = -\\zeta\\omega_0 \\pm i\\omega_d$, where $\\omega_d = \\omega_0\\sqrt{1 - \\zeta^2}$ is the Damped Frequency. By Euler’s formula, the mass oscillates back and forth across equilibrium inside an exponential decay envelope: $x(t) = e^{-\\zeta\\omega_0 t}(A\\cos(\\omega_d t) + B\\sin(\\omega_d t))$. This is the exact mathematical formula behind After Effects’ Inertial Bounce expression!',
        '2. Critically Damped ($\\zeta = 1$, i.e., $c = 2\\sqrt{mk}$): The discriminant vanishes, producing a repeated real root $r = -\\omega_0$ and solution $x(t) = (C_1 + C_2 t)e^{-\\omega_0 t}$. Critical damping is the "Goldilocks boundary" of UI engineering: it returns to equilibrium in the shortest possible time without oscillating or overshooting!',
        '3. Overdamped ($\\zeta > 1$, i.e., $c > 2\\sqrt{mk}$): Two distinct negative real roots $r_1, r_2 < 0$ produce $x(t) = C_1 e^{r_1 t} + C_2 e^{r_2 t}$. The heavy damping acts like thick molasses, causing the mass to creep slowly back to rest.',
      ],
      keyFormulas: [
        {
          label: 'Damped Harmonic Oscillator ODE, Natural Frequency & Damping Ratio',
          latex:
            'm\\ddot{x} + c\\dot{x} + kx = 0 \\iff \\ddot{x} + 2\\zeta\\omega_0\\dot{x} + \\omega_0^2 x = 0, \\quad \\omega_0 = \\sqrt{\\frac{k}{m}}, \\quad \\zeta = \\frac{c}{2\\sqrt{mk}}, \\quad c_{\\text{crit}} = 2\\sqrt{mk}',
          explanation:
            'Natural frequency ω₀ controls how fast the spring wants to vibrate; damping ratio ζ = c / c_crit controls whether it bounces (ζ < 1) or snaps cleanly (ζ = 1).',
        },
        {
          label: 'Closed-Form Solutions Across the Three Damping Regimes',
          latex:
            'x(t) = \\begin{cases} e^{-\\zeta\\omega_0 t}\\left(A\\cos(\\omega_d t) + B\\sin(\\omega_d t)\\right), & \\zeta < 1 \\text{ (Underdamped, } \\omega_d = \\omega_0\\sqrt{1-\\zeta^2}\\text{)} \\\\ (C_1 + C_2 t)e^{-\\omega_0 t}, & \\zeta = 1 \\text{ (Critically Damped)} \\\\ C_1 e^{r_1 t} + C_2 e^{r_2 t}, & \\zeta > 1 \\text{ (Overdamped)} \\end{cases}',
          explanation:
            'For initial displacement x(0) = x₀ and initial velocity v(0) = v₀ at ζ = 1, the constants are simply C₁ = x₀ and C₂ = v₀ + ω₀x₀.',
        },
      ],
      realWorldCallout: {
        domain: 'After Effects Inertial Bounce vs. iOS / React Spring Critically Damped UI',
        headline: 'Why Fixed-Duration Cubic Beziers Fail on Interruptible Touch Gestures',
        body: 'When a user flicks a card on an iPhone or React web app and catches it mid-flight to flick it a second time, a traditional CSS cubic-bezier(x1,y1,x2,y2) resets to a new duration and causes a jarring velocity discontinuity. Instead, iOS CoreAnimation, Android Jetpack Compose, and React Spring model every UI view as a Critically Damped Spring (ζ = 1): when interrupted mid-flight, the spring simply plugs the view’s current position x₀ and current finger velocity v₀ into x(t) = (x₀ + (v₀ + ω₀x₀)t)e^(-ω₀t), preserving 100% smooth C¹ velocity continuity!',
      },
    },
    {
      id: 'ch26-sec4',
      title: '4. Numerical ODE Integration: Why Explicit Euler Explodes & Semi-Implicit Euler / RK4 Win',
      summary:
        'Proving the phase-space energy blowup of Explicit Euler and implementing Symplectic Euler and 4th-Order Runge-Kutta.',
      paragraphs: [
        'In an interactive game or physics simulation where external forces (user mouse drags, collisions, wind, quadratic drag) change every frame, we cannot rely on a static closed-form formula—we must advance state $(x_n, v_n) \\to (x_{n+1}, v_{n+1})$ across discrete time steps $\\Delta t$. How we order just two lines of code determines whether our simulation runs stably forever or explodes to infinity!',
        'Consider an undamped spring ($\\ddot{x} = -\\omega_0^2 x$, so $a_n = -\\omega_0^2 x_n$). The naive textbook method is Explicit (Forward) Euler, which updates both position and velocity using the OLD state at step $n$: $x_{n+1} = x_n + v_n\\Delta t$ and $v_{n+1} = v_n - \\omega_0^2 x_n\\Delta t$. What happens to the total mechanical energy $E_n = \\frac{1}{2}m v_n^2 + \\frac{1}{2}k x_n^2$ after one step? Substituting $x_{n+1}$ and $v_{n+1}$ reveals an alarming identity: $E_{n+1} = (1 + \\omega_0^2 \\Delta t^2) E_n$! Because the update matrix $M_{\\text{exp}} = \\begin{bmatrix} 1 & \\Delta t \\\\ -\\omega_0^2\\Delta t & 1 \\end{bmatrix}$ has determinant $\\det(M_{\\text{exp}}) = 1 + \\omega_0^2\\Delta t^2 > 1$, Explicit Euler artificially pumps energy into the spring on every single frame, causing the oscillation amplitude to spiral outward exponentially!',
        'Now look at the one-line fix used in almost every real-time physics engine (Box2D, Bullet, PhysX, Unity): Semi-Implicit (Symplectic) Euler. First update velocity using current acceleration: $v_{n+1} = v_n + a_n\\Delta t$. Second, update position using the NEW velocity $v_{n+1}$: $x_{n+1} = x_n + v_{n+1}\\Delta t$. Its update matrix is $M_{\\text{symp}} = \\begin{bmatrix} 1 - \\omega_0^2\\Delta t^2 & \\Delta t \\\\ -\\omega_0^2\\Delta t & 1 \\end{bmatrix}$, whose determinant is $\\det(M_{\\text{symp}}) = (1 - \\omega_0^2\\Delta t^2) + \\omega_0^2\\Delta t^2 = 1$! By Liouville’s theorem and Chapter 20’s determinant area-scaling law, a determinant of exactly $1.0$ preserves phase-space area, keeping the oscillation bounded forever (for $\\omega_0\\Delta t < 2$).',
        'When high trajectory accuracy is required (such as orbital mechanics, ballistics with drag, or stiff cloth), we use 4th-Order Runge-Kutta (RK4), which evaluates the derivative at four trial points across the interval ($k_1$ at start, $k_2$ and $k_3$ at the midpoint, $k_4$ at the end) and combines them with Simpson-like weights $\\frac{\\Delta t}{6}(k_1 + 2k_2 + 2k_3 + k_4)$ to achieve $O(\\Delta t^4)$ global accuracy. Finally, always decouple physics steps from monitor refresh rate using a Fixed-Timestep Accumulator (`fixedDt = 1.0 / 60.0`) so a 144 Hz monitor and a 30 Hz laptop produce the exact same deterministic physics!',
      ],
      keyFormulas: [
        {
          label: 'Explicit Euler (Energy Blowup det > 1) vs. Semi-Implicit Symplectic Euler (Area-Preserving det = 1)',
          latex:
            '\\text{Explicit: } \\begin{cases} x_{n+1} = x_n + v_n\\Delta t \\\\ v_{n+1} = v_n + a(x_n)\\Delta t \\end{cases} (\\det = 1 + \\omega_0^2\\Delta t^2) \\qquad \\text{Symplectic: } \\begin{cases} v_{n+1} = v_n + a(x_n)\\Delta t \\\\ x_{n+1} = x_n + v_{n+1}\\Delta t \\end{cases} (\\det = 1)',
          explanation:
            'Simply updating v_(n+1) before x_(n+1) changes the phase-space Jacobian determinant from 1 + ω₀²Δt² to 1.0, preventing spring explosion!',
        },
        {
          label: '4th-Order Runge-Kutta (RK4) State Update O(Δt⁴)',
          latex:
            '\\vec{y}_{n+1} = \\vec{y}_n + \\frac{\\Delta t}{6}\\left(\\vec{k}_1 + 2\\vec{k}_2 + 2\\vec{k}_3 + \\vec{k}_4\\right)',
          explanation:
            'Notice that when the derivative f(t, y) depends only on time t, RK4 reduces to Simpson’s 1/3 Rule from Chapter 25!',
        },
      ],
      realWorldCallout: {
        domain: 'Game Loop Architecture & Deterministic Physics Replay',
        headline: 'Why Using Frame Delta-Time Directly in Physics Breaks Gameplay on Fast Monitors',
        body: 'If a game steps Explicit or Semi-Implicit Euler using raw variable frame time dt = 1/30s during a lag spike vs. dt = 1/240s on a gaming monitor, jump heights and spring damping change noticeably—and high stiffness k with a lag-spike dt = 0.1s can satisfy ω₀·dt > 2, exploding the ragdoll off the screen! Production engines accumulate real elapsed time and step the physics solver in fixed slices of Δt = 1/60s or 1/120s.',
      },
    },
  ],
  workedExamples: [
    {
      id: 'ch26-ex1',
      title: 'Example 1: 2D Projectile Flight Time, Apex Height & Range From Calculus',
      sourceStyle: 'MIT 8.01 Classical Mechanics Problem',
      problemStatement:
        'A projectile is launched from ground level $(0,0)$ at initial speed $v_0 = 50\\text{ m/s}$ and angle $\\theta = 36.87^\\circ$ (so $\\cos\\theta = 0.8$ and $\\sin\\theta = 0.6$) under gravity $g = 10\\text{ m/s}^2$ (neglecting air drag). Compute: (a) initial velocity components $(v_{x0}, v_{y0})$, (b) time to reach the apex $t_{\\text{apex}}$ and maximum height $H$, and (c) total flight time $T$ and horizontal range $R$.',
      givenData: [
        'Launch speed $v_0 = 50\\text{ m/s}$, $\\cos\\theta = 0.8$, $\\sin\\theta = 0.6$, $g = 10\\text{ m/s}^2$.',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Resolve Initial Velocity into Horizontal and Vertical Components',
          explanation:
            'Multiply $v_0 = 50$ by $\\cos\\theta = 0.8$ and $\\sin\\theta = 0.6$:',
          latex:
            'v_{x0} = 50(0.8) = 40\\text{ m/s}, \\qquad v_{y0} = 50(0.6) = 30\\text{ m/s}',
        },
        {
          stepTitle: 'Step 2: Find Apex Time (v_y = 0) and Apex Height H',
          explanation:
            'Set vertical velocity $v_y(t) = 30 - 10t = 0 \\implies t_{\\text{apex}} = 3.0\\text{ s}$, then evaluate $y(3.0)$:',
          latex:
            't_{\\text{apex}} = \\frac{30}{10} = 3.0\\text{ s}, \\qquad H = y(3.0) = 30(3.0) - \\frac{1}{2}(10)(3.0)^2 = 90 - 45 = 45\\text{ m}',
        },
        {
          stepTitle: 'Step 3: Compute Total Flight Time T and Horizontal Range R',
          explanation:
            'By parabolic symmetry, total flight time is $T = 2 t_{\\text{apex}} = 6.0\\text{ s}$, and horizontal range is $R = v_{x0} T$:',
          latex:
            'T = 2(3.0) = 6.0\\text{ s}, \\qquad R = 40\\text{ m/s} \\times 6.0\\text{ s} = 240\\text{ m}',
        },
      ],
      finalAnswer:
        'Apex time = 3.0 s, Apex height H = 45 m, Total flight time T = 6.0 s, and Horizontal range R = 240 m.',
      takeaway:
        'In a vacuum, horizontal motion x(t) = v_x0 t and vertical motion y(t) = v_y0 t - ½gt² are independent, linked only by the shared time variable t.',
    },
    {
      id: 'ch26-ex2',
      title: 'Example 2: Quadratic Aerodynamic Drag & Terminal Velocity Derivation',
      sourceStyle: 'University Physics & Aerodynamics Problem',
      problemStatement:
        'A $2.0\\text{ kg}$ camera drone payload falls vertically under Earth gravity $g = 9.81\\text{ m/s}^2$ with a quadratic aerodynamic drag coefficient $c_d = 0.08\\text{ kg/m}$ (so upward drag magnitude is $F_d = c_d v^2$). (a) Calculate its terminal velocity $v_t$. (b) What is its instantaneous downward acceleration $a$ at the moment its downward speed reaches half of terminal velocity ($v = 0.5 v_t$)?',
      givenData: [
        'Mass $m = 2.0\\text{ kg}$, $g = 9.81\\text{ m/s}^2$, $c_d = 0.08\\text{ kg/m}$.',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Set Net Force to Zero to Solve for Terminal Velocity v_t',
          explanation:
            'At terminal velocity, downward weight $mg$ equals upward quadratic drag $c_d v_t^2$:',
          latex:
            'mg - c_d v_t^2 = 0 \\implies v_t = \\sqrt{\\frac{mg}{c_d}} = \\sqrt{\\frac{2.0 \\times 9.81}{0.08}} = \\sqrt{245.25} \\approx 15.66\\text{ m/s}',
        },
        {
          stepTitle: 'Step 2: Evaluate Instantaneous Acceleration at v = 0.5 v_t',
          explanation:
            'Because drag scales quadratically with $v^2$, at half terminal speed ($v = \\frac{1}{2}v_t$) the drag force is $\\left(\\frac{1}{2}\\right)^2 = \\frac{1}{4}$ of weight $mg$!',
          latex:
            'a = \\frac{mg - c_d(0.5 v_t)^2}{m} = \\frac{mg - 0.25 mg}{m} = 0.75 g = 0.75(9.81) \\approx 7.36\\text{ m/s}^2',
        },
      ],
      finalAnswer:
        'Terminal velocity v_t ≈ 15.66 m/s; at v = 0.5 v_t, downward acceleration is 0.75g ≈ 7.36 m/s².',
      takeaway:
        'Because drag is quadratic (∝ v²), at 50% of terminal velocity the drag force is only 25% of weight, leaving 75% of gravitational acceleration still active.',
    },
    {
      id: 'ch26-ex3',
      title: 'Example 3: Complete Damped Spring Analysis (ω₀, c_crit, ζ, ω_d) & Closed-Form Solution',
      sourceStyle: 'MIT 18.03 Differential Equations & UI Physics Problem',
      problemStatement:
        'A spring-mass-damper system has mass $m = 2\\text{ kg}$, stiffness $k = 50\\text{ N/m}$, and damping $c = 12\\text{ N}\\cdot\\text{s/m}$, released from rest ($v(0) = 0$) at initial displacement $x(0) = 10\\text{ cm}$. (a) Compute natural frequency $\\omega_0$, critical damping $c_{\\text{crit}}$, damping ratio $\\zeta$, and damped frequency $\\omega_d$. (b) Write the exact closed-form trajectory $x(t)$. (c) What damping value $c$ would make the spring Critically Damped ($\\zeta = 1$)?',
      givenData: [
        'Parameters $m = 2\\text{ kg}$, $k = 50\\text{ N/m}$, $c = 12\\text{ N}\\cdot\\text{s/m}$, $x(0) = 10$, $v(0) = 0$.',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Compute Natural Frequency ω₀, Critical Damping c_crit, and Damping Ratio ζ',
          explanation:
            'Apply $\\omega_0 = \\sqrt{k/m}$, $c_{\\text{crit}} = 2\\sqrt{mk}$, and $\\zeta = c / c_{\\text{crit}}$:',
          latex:
            '\\omega_0 = \\sqrt{\\frac{50}{2}} = 5\\text{ rad/s}, \\quad c_{\\text{crit}} = 2\\sqrt{2(50)} = 20\\text{ N}\\cdot\\text{s/m}, \\quad \\zeta = \\frac{12}{20} = 0.60 < 1\\text{ (Underdamped)}',
        },
        {
          stepTitle: 'Step 2: Compute Damped Oscillation Frequency ω_d',
          explanation:
            'Use $\\omega_d = \\omega_0\\sqrt{1 - \\zeta^2}$ with $\\omega_0 = 5$ and $\\zeta = 0.6$:',
          latex:
            '\\omega_d = 5\\sqrt{1 - 0.6^2} = 5\\sqrt{0.64} = 5(0.8) = 4\\text{ rad/s}',
        },
        {
          stepTitle: 'Step 3: Solve for Initial Condition Constants A and B in x(t)',
          explanation:
            'Here $\\zeta\\omega_0 = 0.6(5) = 3$, so $x(t) = e^{-3t}(A\\cos(4t) + B\\sin(4t))$. From $x(0) = 10$ we get $A = 10$. From $v(0) = -3A + 4B = 0$ we get $B = \\frac{3}{4}A = 7.5$:',
          latex:
            'x(t) = e^{-3t}\\left(10\\cos(4t) + 7.5\\sin(4t)\\right)\\text{ cm}',
        },
      ],
      finalAnswer:
        'ω₀ = 5 rad/s, c_crit = 20 N·s/m, ζ = 0.60 (Underdamped), ω_d = 4 rad/s, and x(t) = e^(-3t)[10cos(4t) + 7.5sin(4t)]. Setting c = 20 N·s/m achieves Critical Damping (ζ = 1).',
      takeaway:
        'Notice the 3-4-5 right triangle relationship among the decay rate ζω₀ = 3, damped frequency ω_d = 4, and natural frequency ω₀ = 5: (ζω₀)² + ω_d² = ω₀²!',
    },
    {
      id: 'ch26-ex4',
      title: 'Example 4: Proving Explicit Euler Energy Blowup vs. Semi-Implicit Euler Stability',
      sourceStyle: 'Simulation Engineering & Numerical Analysis Proof',
      problemStatement:
        'An undamped spring with $m = 1$, $k = 4$ ($\\omega_0 = 2\\text{ rad/s}$, acceleration $a = -4x$) starts at $x_0 = 1.0,\\; v_0 = 0.0$ with initial mechanical energy $E_0 = \\frac{1}{2}v_0^2 + \\frac{1}{2}(4)x_0^2 = 2.0\\text{ J}$. Step forward by ONE time step of $\\Delta t = 0.5\\text{ s}$ using (a) Explicit Euler and (b) Semi-Implicit (Symplectic) Euler, and compare the resulting state $(x_1, v_1)$ and mechanical energy $E_1$.',
      givenData: [
        'Undamped spring $a(x) = -4x$, initial state $(x_0, v_0) = (1, 0)$, step $\\Delta t = 0.5$, initial energy $E_0 = 2.0\\text{ J}$.',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Execute One Step of Explicit Euler (Uses Old v₀ for x₁)',
          explanation:
            'At $n = 0$, $a_0 = -4(1) = -4$. Explicit Euler computes $x_1 = x_0 + v_0\\Delta t$ and $v_1 = v_0 + a_0\\Delta t$:',
          latex:
            'x_1 = 1 + 0(0.5) = 1.0, \\quad v_1 = 0 + (-4)(0.5) = -2.0 \\implies E_1 = \\frac{1}{2}(-2)^2 + \\frac{1}{2}(4)(1)^2 = 2 + 2 = 4.0\\text{ J}',
        },
        {
          stepTitle: 'Step 2: Verify the Explicit Euler Energy Amplification Factor (1 + ω₀²Δt²)',
          explanation:
            'With $\\omega_0 = 2$ and $\\Delta t = 0.5$, $(1 + \\omega_0^2\\Delta t^2) = 1 + 4(0.25) = 2.0$, so Explicit Euler DOUBLED the total energy in a single step ($E_1 = 2 E_0 = 4.0\\text{ J}$)!',
          latex:
            'E_1 = (1 + \\omega_0^2\\Delta t^2)E_0 = (1 + 2^2 \\cdot 0.5^2)(2.0) = 4.0\\text{ J (100\\% artificial energy gain!)}',
        },
        {
          stepTitle: 'Step 3: Execute One Step of Semi-Implicit (Symplectic) Euler (Updates v₁ First)',
          explanation:
            'Semi-Implicit Euler first computes $v_1 = v_0 + a_0\\Delta t = -2.0$, and then uses $v_1$ to update $x_1 = x_0 + v_1\\Delta t$:',
          latex:
            'v_1 = -2.0, \\quad x_1 = 1.0 + (-2.0)(0.5) = 0.0 \\implies E_1 = \\frac{1}{2}(-2)^2 + \\frac{1}{2}(4)(0)^2 = 2.0\\text{ J} = E_0',
        },
      ],
      finalAnswer:
        'After 1 step (Δt = 0.5 s), Explicit Euler gives (x₁, v₁) = (1, -2) with energy E₁ = 4.0 J (doubled!), whereas Semi-Implicit Euler gives (x₁, v₁) = (0, -2) with energy E₁ = 2.0 J (exact conservation!).',
      takeaway:
        'Swapping the order of two lines of code—updating velocity before position—turns an unstable, exploding spring into a symplectic, energy-conserving oscillator.',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'C++20: Critically-Damped Interruptible UI Spring, AE Inertial Bounce & RK4 vs. Symplectic Euler',
      filename: 'physics_spring_integrators.cpp',
      code: `#include <iostream>
#include <cmath>
#include <iomanip>

struct SpringState {
    double x;
    double v;
};

// 1. Semi-Implicit (Symplectic) Euler Step (Updates v FIRST, then x)
SpringState stepSemiImplicitEuler(SpringState s, double m, double c, double k, double dt) {
    double a = (-c * s.v - k * s.x) / m;
    double vNext = s.v + a * dt;
    double xNext = s.x + vNext * dt;
    return {xNext, vNext};
}

// 2. 4th-Order Runge-Kutta (RK4) Step O(dt^4)
SpringState stepRK4(SpringState s, double m, double c, double k, double dt) {
    auto accel = [&](double x, double v) { return (-c * v - k * x) / m; };

    double k1x = s.v;
    double k1v = accel(s.x, s.v);

    double k2x = s.v + 0.5 * dt * k1v;
    double k2v = accel(s.x + 0.5 * dt * k1x, s.v + 0.5 * dt * k1v);

    double k3x = s.v + 0.5 * dt * k2v;
    double k3v = accel(s.x + 0.5 * dt * k2x, s.v + 0.5 * dt * k2v);

    double k4x = s.v + dt * k3v;
    double k4v = accel(s.x + dt * k3x, s.v + dt * k3v);

    return {
        s.x + (dt / 6.0) * (k1x + 2.0 * k2x + 2.0 * k3x + k4x),
        s.v + (dt / 6.0) * (k1v + 2.0 * k2v + 2.0 * k3v + k4v)
    };
}

// 3. Exact Analytical Critically-Damped UI Spring (zeta = 1, c = 2*sqrt(m*k))
SpringState evalCriticallyDampedUI(double t, double x0, double v0, double omega0) {
    double env = std::exp(-omega0 * t);
    double c1 = x0;
    double c2 = v0 + omega0 * x0;
    double x = (c1 + c2 * t) * env;
    double v = (c2 - omega0 * (c1 + c2 * t)) * env;
    return {x, v};
}

int main() {
    double m = 1.0, k = 36.0;
    double omega0 = std::sqrt(k / m);          // 6.0 rad/s
    double cCrit = 2.0 * std::sqrt(m * k);     // 12.0 N*s/m (zeta = 1.0)

    SpringState rkState{100.0, 0.0};
    double dt = 0.05;

    std::cout << std::fixed << std::setprecision(4);
    std::cout << "=== Critically Damped UI Spring (zeta = 1.0, omega0 = 6.0) ===\\n";
    for (int step = 0; step <= 10; ++step) {
        double t = step * dt;
        auto exact = evalCriticallyDampedUI(t, 100.0, 0.0, omega0);
        std::cout << "t=" << t << "s | RK4 x=" << rkState.x
                  << " | Exact x=" << exact.x
                  << " | Error=" << std::abs(rkState.x - exact.x) << "\\n";
        rkState = stepRK4(rkState, m, cCrit, k, dt);
    }
    return 0;
}`,
      compilerNotes:
        'Compile with g++ -std=c++20 -O2 physics_spring_integrators.cpp. Compares RK4 numerical integration against the closed-form Critically Damped UI Spring equation.',
      annotations: [
        {
          lines: '11-16',
          title: 'Symplectic Euler Velocity-First Update Order',
          explanation:
            'Computes vNext = s.v + a * dt and immediately uses vNext to advance xNext = s.x + vNext * dt, keeping phase-space determinant det(J) = 1.',
        },
        {
          lines: '41-48',
          title: 'Interruptible Critically-Damped UI Spring Closed Form',
          explanation:
            'Takes arbitrary current displacement x0 and mid-gesture velocity v0 and smoothly snaps to 0 with zero overshoot.',
        },
      ],
    },
    {
      language: 'python',
      label: 'Python 3: 2D Projectile With Quadratic Air Drag & Euler Energy Drift Benchmark',
      filename: 'projectile_and_spring_sim.py',
      code: `import numpy as np

def simulate_projectile_drag(v0: float, angle_deg: float, g: float = 9.81, cd: float = 0.02, dt: float = 0.02):
    theta = np.radians(angle_deg)
    vx, vy = v0 * np.cos(theta), v0 * np.sin(theta)
    x, y, t = 0.0, 0.0, 0.0
    max_y = 0.0

    while y >= 0.0 or t == 0.0:
        v_mag = np.hypot(vx, vy)
        ax = -cd * v_mag * vx
        ay = -g - cd * v_mag * vy
        # Semi-Implicit Euler step
        vx += ax * dt
        vy += ay * dt
        x += vx * dt
        y += vy * dt
        t += dt
        max_y = max(max_y, y)

    vac_range = (v0 ** 2) * np.sin(2.0 * theta) / g
    print(f"Launch {v0} m/s @ {angle_deg}° -> Vacuum Range: {vac_range:.2f} m | Drag Range: {x:.2f} m | Drag Apex: {max_y:.2f} m")

def compare_euler_energy_after_100_steps(omega0: float = 4.0, dt: float = 0.05, steps: int = 100):
    # Undamped oscillator x'' + omega0^2 * x = 0
    x_exp, v_exp = 1.0, 0.0
    x_sym, v_sym = 1.0, 0.0
    e0 = 0.5 * (omega0 ** 2) * (x_exp ** 2)

    for _ in range(steps):
        # Explicit Euler
        x_exp, v_exp = x_exp + v_exp * dt, v_exp - (omega0 ** 2) * x_exp * dt
        # Symplectic Euler
        v_sym = v_sym - (omega0 ** 2) * x_sym * dt
        x_sym = x_sym + v_sym * dt

    e_exp = 0.5 * (v_exp ** 2) + 0.5 * (omega0 ** 2) * (x_exp ** 2)
    e_sym = 0.5 * (v_sym ** 2) + 0.5 * (omega0 ** 2) * (x_sym ** 2)
    print(f"Initial Energy E0 = {e0:.3f} J")
    print(f"After {steps} steps: Explicit Euler E = {e_exp:.3f} J (Blowup!) | Symplectic Euler E = {e_sym:.3f} J")

if __name__ == "__main__":
    simulate_projectile_drag(50.0, 45.0)
    simulate_projectile_drag(50.0, 36.0)
    compare_euler_energy_after_100_steps()`,
      compilerNotes:
        'Run with python3 projectile_and_spring_sim.py. Demonstrates both quadratic drag range reduction and Explicit Euler’s (1 + ω₀²Δt²)¹⁰⁰ energy explosion.',
      annotations: [
        {
          lines: '10-16',
          title: 'Coupled Quadratic Aerodynamic Drag Evaluation',
          explanation:
            'Computes v_mag = √(vx² + vy²) each step so the drag force -cd * |v| * v opposes the instantaneous velocity vector.',
        },
        {
          lines: '31-35',
          title: 'Side-by-Side Explicit vs. Symplectic Euler Comparison',
          explanation:
            'After 100 steps at ω₀ = 4, dt = 0.05, Explicit Euler inflates mechanical energy by (1.04)¹⁰⁰ ≈ 50.5× while Symplectic Euler stays locked near E₀.',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch26-q1',
      number: 1,
      title: '2D Vacuum Projectile Maximum Apex Height',
      category: '2D Projectile Kinematics',
      prompt:
        'A projectile is launched from ground level with initial vertical velocity component $v_{y0} = 20\\text{ m/s}$ under gravity $g = 10\\text{ m/s}^2$ (neglecting air drag). What is the maximum apex height $H$ (in meters) reached by the projectile?',
      placeholder: 'e.g. 20',
      expectedKeywords: ['20', '20.0'],
      acceptedAnswers: ['20', '20.0', '20 m'],
      hint1: {
        title: 'Hint 1: Find Apex Time Where v_y(t) = v_y0 - g·t = 0',
        nudge:
          'At the apex, vertical velocity is 0, so t_apex = v_y0 / g = 20 / 10 = 2 seconds.',
      },
      hint2: {
        title: 'Hint 2: Apply H = v_y0² / (2g)',
        skeleton: 'Compute $20^2 / (2 \\times 10)$.',
        latex: 'H = \\frac{v_{y0}^2}{2g} = \\frac{20^2}{2(10)}',
      },
      fullSolution: {
        explanation:
          'The projectile reaches its apex at $t_{\\text{apex}} = v_{y0}/g = 20/10 = 2\\text{ s}$, reaching height $H = \\frac{v_{y0}^2}{2g} = \\frac{400}{20} = 20\\text{ m}$.',
        latex: 'H = \\frac{20^2}{2(10)} = 20\\text{ m}',
        finalValue: '20',
      },
    },
    {
      id: 'ch26-q2',
      number: 2,
      title: 'Quadratic Air Drag Terminal Velocity Calculation',
      category: 'Newton’s Laws & Air Drag',
      prompt:
        'A falling body of mass $m = 5\\text{ kg}$ experiences downward gravity $g = 10\\text{ m/s}^2$ and upward quadratic aerodynamic drag $F_d = c_d v^2$ with $c_d = 0.5\\text{ kg/m}$. What is its terminal velocity $v_t = \\sqrt{mg / c_d}$ (in $\\text{m/s}$)?',
      placeholder: 'e.g. 10',
      expectedKeywords: ['10', '10.0'],
      acceptedAnswers: ['10', '10.0', '10 m/s'],
      hint1: {
        title: 'Hint 1: Balance Weight mg Against Quadratic Drag c_d v_t²',
        nudge:
          'At terminal velocity, net force is zero: mg = c_d v_t².',
        labActionLabel: 'Check Terminal Velocity in Tab 1',
      },
      hint2: {
        title: 'Hint 2: Compute √(5 · 10 / 0.5)',
        skeleton: 'Substitute $m = 5, g = 10, c_d = 0.5$ into $\\sqrt{mg / c_d}$.',
        latex: 'v_t = \\sqrt{\\frac{5 \\times 10}{0.5}} = \\sqrt{100}',
      },
      fullSolution: {
        explanation:
          'Setting $mg - c_d v_t^2 = 0$ yields $v_t = \\sqrt{\\frac{mg}{c_d}} = \\sqrt{\\frac{50}{0.5}} = \\sqrt{100} = 10\\text{ m/s}$.',
        latex: 'v_t = \\sqrt{\\frac{50}{0.5}} = 10\\text{ m/s}',
        finalValue: '10',
      },
    },
    {
      id: 'ch26-q3',
      number: 3,
      title: 'Computing Critical Damping c_crit for a Zero-Overshoot UI Spring',
      category: 'Critically Damped Springs (ζ = 1)',
      prompt:
        'You are tuning a React / iOS UI card spring with mass $m = 1\\text{ kg}$ and spring stiffness $k = 64\\text{ N/m}$. What exact damping coefficient $c_{\\text{crit}} = 2\\sqrt{mk}$ (in $\\text{N}\\cdot\\text{s/m}$) achieves Critical Damping ($\\zeta = 1.0$) so the card snaps to its target in minimum time with zero overshoot?',
      placeholder: 'e.g. 16',
      expectedKeywords: ['16', '16.0'],
      acceptedAnswers: ['16', '16.0'],
      hint1: {
        title: 'Hint 1: Set the Characteristic Discriminant c² - 4mk = 0',
        nudge:
          'Critical damping (ζ = 1) occurs at the exact boundary c_crit = 2√(mk).',
        labActionLabel: 'Test Critical Damping in Tab 2',
      },
      hint2: {
        title: 'Hint 2: Evaluate 2 · √(1 · 64)',
        skeleton: 'Take the square root of $64$ and multiply by $2$.',
        latex: 'c_{\\text{crit}} = 2\\sqrt{1 \\times 64} = 2(8)',
      },
      fullSolution: {
        explanation:
          'The critical damping coefficient is $c_{\\text{crit}} = 2\\sqrt{mk} = 2\\sqrt{1 \\times 64} = 2(8) = 16\\text{ N}\\cdot\\text{s/m}$.',
        latex: 'c_{\\text{crit}} = 2\\sqrt{64} = 16',
        finalValue: '16',
      },
    },
    {
      id: 'ch26-q4',
      number: 4,
      title: 'Calculating the Dimensionless Damping Ratio ζ',
      category: 'Damped Harmonic Oscillators',
      prompt:
        'A spring system has mass $m = 4\\text{ kg}$, stiffness $k = 25\\text{ N/m}$, and damping coefficient $c = 10\\text{ N}\\cdot\\text{s/m}$. Compute its dimensionless damping ratio $\\zeta = \\frac{c}{2\\sqrt{mk}}$.',
      placeholder: 'e.g. 0.5',
      expectedKeywords: ['0.5', '.5', '1/2'],
      acceptedAnswers: ['0.5', '.5', '0.50', '1/2'],
      hint1: {
        title: 'Hint 1: First Compute Critical Damping 2√(mk)',
        nudge:
          'Here m · k = 4 · 25 = 100, so 2√(mk) = 2√100 = 20.',
      },
      hint2: {
        title: 'Hint 2: Divide c = 10 by c_crit = 20',
        skeleton: 'Compute $\\zeta = 10 / 20$.',
        latex: '\\zeta = \\frac{c}{2\\sqrt{mk}} = \\frac{10}{2\\sqrt{100}} = \\frac{10}{20}',
      },
      fullSolution: {
        explanation:
          'With $m = 4$ and $k = 25$, $c_{\\text{crit}} = 2\\sqrt{4 \\times 25} = 20$. Dividing $c = 10$ by $20$ gives $\\zeta = 0.5$ (Underdamped bouncy regime since $\\zeta < 1$).',
        latex: '\\zeta = \\frac{10}{20} = 0.5',
        finalValue: '0.5',
      },
    },
    {
      id: 'ch26-q5',
      number: 5,
      title: 'Undamped Natural Angular Frequency ω₀',
      category: 'Harmonic Motion',
      prompt:
        'An undamped spring has mass $m = 2\\text{ kg}$ and stiffness $k = 18\\text{ N/m}$. What is its natural angular frequency $\\omega_0 = \\sqrt{k / m}$ (in $\\text{rad/s}$)?',
      placeholder: 'e.g. 3',
      expectedKeywords: ['3', '3.0'],
      acceptedAnswers: ['3', '3.0', '3 rad/s'],
      hint1: {
        title: 'Hint 1: Divide Stiffness k by Mass m Inside the Square Root',
        nudge:
          'Natural angular frequency is ω₀ = √(k / m).',
      },
      hint2: {
        title: 'Hint 2: Evaluate √(18 / 2)',
        skeleton: 'Compute $\\sqrt{9}$.',
        latex: '\\omega_0 = \\sqrt{\\frac{18}{2}} = \\sqrt{9} = 3',
      },
      fullSolution: {
        explanation:
          'Substituting $k = 18$ and $m = 2$ gives $\\omega_0 = \\sqrt{18 / 2} = \\sqrt{9} = 3\\text{ rad/s}$.',
        latex: '\\omega_0 = \\sqrt{\\frac{18}{2}} = 3\\text{ rad/s}',
        finalValue: '3',
      },
    },
    {
      id: 'ch26-q6',
      number: 6,
      title: 'Explicit Euler Single-Step Energy Amplification Factor',
      category: 'Numerical ODE Integrators',
      prompt:
        'An undamped spring with natural frequency $\\omega_0 = 2\\text{ rad/s}$ and initial mechanical energy $E_0 = 10\\text{ J}$ is stepped forward by one step of size $\\Delta t = 0.5\\text{ s}$ using Explicit (Forward) Euler. Using the energy growth identity $E_1 = (1 + \\omega_0^2 \\Delta t^2) E_0$, what is the new mechanical energy $E_1$ (in Joules)?',
      placeholder: 'e.g. 20',
      expectedKeywords: ['20', '20.0'],
      acceptedAnswers: ['20', '20.0', '20 J'],
      hint1: {
        title: 'Hint 1: Evaluate the Jacobian Determinant Factor 1 + ω₀²Δt²',
        nudge:
          'With ω₀ = 2 and Δt = 0.5, the product ω₀ · Δt = 1.0.',
      },
      hint2: {
        title: 'Hint 2: Multiply E₀ = 10 by (1 + 1²)',
        skeleton: 'Compute $(1 + 2^2 \\times 0.5^2) \\times 10$.',
        latex: 'E_1 = (1 + 4 \\times 0.25) \\times 10 = 2 \\times 10',
      },
      fullSolution: {
        explanation:
          'Because Explicit Euler amplifies undamped spring energy by $(1 + \\omega_0^2\\Delta t^2) = 1 + (2)^2(0.5)^2 = 2.0$, a single step doubles the energy from $E_0 = 10\\text{ J}$ to $E_1 = 20\\text{ J}$.',
        latex: 'E_1 = (1 + 2^2 \\cdot 0.5^2)(10\\text{ J}) = 20\\text{ J}',
        finalValue: '20',
      },
    },
  ],
  miniProject: {
    title: 'Multi-Integrator Physics & Critically-Damped Spring Motion Engine',
    tagline:
      'Benchmark Explicit Euler, Semi-Implicit Symplectic Euler, and 4th-Order Runge-Kutta (RK4) on 2D aerodynamic ballistics and damped harmonic springs.',
    overview:
      'In this capstone mini-project for Chapter 26, you will build a C++20 or Python physics simulation benchmark that runs (1) a 2D projectile under gravity and quadratic air drag until ground impact, and (2) an undamped and critically-damped harmonic spring across Explicit Euler, Semi-Implicit Euler, and RK4—measuring exact position drift and mechanical energy conservation over 1,000 steps.',
    specifications: [
      'Implement a 2D projectile solver with quadratic aerodynamic drag F_d = -c_d |v| v and compare its range and apex against the ideal vacuum formulas.',
      'Implement a damped spring solver supporting Explicit Euler, Semi-Implicit (Symplectic) Euler, and 4th-Order Runge-Kutta (RK4).',
      'Compare numerical trajectories against the exact closed-form analytical solutions for Underdamped (ζ < 1) and Critically Damped (ζ = 1) springs.',
      'Log total mechanical energy E = ½mv² + ½kx² over 1,000 steps on an undamped spring (c = 0) to prove Symplectic Euler and RK4 stability versus Explicit Euler blowup.',
    ],
    cppStarterCode: `#include <iostream>
#include <cmath>
#include <iomanip>

struct State { double x, v; };

double springEnergy(State s, double m, double k) {
    return 0.5 * m * s.v * s.v + 0.5 * k * s.x * s.x;
}

int main() {
    double m = 1.0, k = 16.0, dt = 0.05; // omega0 = 4 rad/s
    State expS{1.0, 0.0}, symS{1.0, 0.0};

    for (int i = 0; i < 100; ++i) {
        // Explicit Euler
        double aExp = (-k * expS.x) / m;
        expS = {expS.x + expS.v * dt, expS.v + aExp * dt};

        // Semi-Implicit (Symplectic) Euler
        double aSym = (-k * symS.x) / m;
        double vNext = symS.v + aSym * dt;
        symS = {symS.x + vNext * dt, vNext};
    }

    std::cout << std::fixed << std::setprecision(3);
    std::cout << "After 100 steps (E0 = 8.000 J):\\n";
    std::cout << "  Explicit Euler Energy:     " << springEnergy(expS, m, k) << " J\\n";
    std::cout << "  Semi-Implicit Euler Energy: " << springEnergy(symS, m, k) << " J\\n";
    return 0;
}`,
    pythonStarterCode: `import numpy as np

def critical_damping_coeff(m: float, k: float) -> float:
    return 2.0 * np.sqrt(m * k)

def terminal_velocity(m: float, g: float, cd: float) -> float:
    return float(np.sqrt((m * g) / cd))

if __name__ == "__main__":
    print("c_crit (m=1, k=64):", critical_damping_coeff(1.0, 64.0))
    print("v_t (m=5, g=10, cd=0.5):", terminal_velocity(5.0, 10.0, 0.5))`,
    testCases: [
      {
        id: 'tc-1',
        input: '2D Vacuum Projectile: v₀ = 50 m/s, θ = 36.87° (cos=0.8, sin=0.6), g = 10 m/s²',
        expectedOutput: 'Apex time = 3.0 s, Apex height = 45.0 m, Flight time = 6.0 s, Range = 240.0 m',
        rationale: 'v_x0 = 40 m/s, v_y0 = 30 m/s; H = 30²/20 = 45 m and R = 40 × 6 = 240 m.',
      },
      {
        id: 'tc-2',
        input: 'Damped Spring: m = 2 kg, k = 50 N/m, c = 12 N·s/m',
        expectedOutput: 'ω₀ = 5.0 rad/s, c_crit = 20.0 N·s/m, ζ = 0.60 (Underdamped), ω_d = 4.0 rad/s',
        rationale: 'ζ = 12 / (2√100) = 0.60 < 1, and ω_d = 5√(1 - 0.36) = 4.0 rad/s.',
      },
      {
        id: 'tc-3',
        input: 'Undamped Spring (m=1, k=4, ω₀=2) stepped 1 tick of Δt = 0.5 s from (x₀=1, v₀=0, E₀=2 J)',
        expectedOutput: 'Explicit Euler E₁ = 4.0 J (+100% blowup); Semi-Implicit Euler E₁ = 2.0 J (conserved)',
        rationale: 'Explicit Euler multiplies energy by (1 + ω₀²Δt²) = 2.0, while Symplectic Euler updates v₁ first.',
      },
    ],
    verificationChecklist: [
      {
        id: 'chk-1',
        label: 'Compared the Ideal Vacuum Parabola against the Quadratic Air Drag trajectory in Tab 1',
        verificationDetail:
          'Confirmed that quadratic drag F_d = -c_d |v| v shortens range, lowers apex height, and creates an asymmetric descent toward terminal velocity.',
      },
      {
        id: 'chk-2',
        label: 'Tested all 4 spring regimes (Underdamped ζ < 1, Critically Damped ζ = 1, Overdamped ζ > 1, Undamped ζ = 0) in Tab 2',
        verificationDetail:
          'Verified that ζ = 1 (c = 2√(mk)) settles to equilibrium in minimum time without overshooting.',
      },
      {
        id: 'chk-3',
        label: 'Observed Explicit Euler Energy Blowup on the Undamped (ζ = 0) preset vs. Semi-Implicit Euler & RK4',
        verificationDetail:
          'Confirmed that Explicit Euler spirals outward while Semi-Implicit Euler and RK4 track the exact analytical cosine wave.',
      },
      {
        id: 'chk-4',
        label: 'Toggled the Lab Hints to inspect the exponential decay envelope ±x₀ e^(-ζω₀t)',
        verificationDetail:
          'Verified how the product of e^(-ζω₀t) and cos(ω_d t) governs After Effects Inertial Bounce.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 26 Boss Gate: The Newtonian Kinematics, Damped Spring & ODE Integrator Architect',
    examinerPersona:
      'Professor Hooke-Verlet, Chief Physics Engine Architect & Mechanics Examiner who demands rigorous mastery of projectile ballistics, quadratic drag terminal velocity, damped harmonic spring regimes (ζ < 1, = 1, > 1), and symplectic ODE integration.',
    syllabusTopics: [
      'Calculus derivation of SUVAT kinematics and 2D projectile apex height, flight time, and range R = v₀²sin(2θ)/g',
      'Newton’s Second Law with quadratic aerodynamic drag F_d = -c_d |v|v and terminal velocity v_t = √(mg/c_d)',
      'Damped harmonic oscillator ODE mẍ + cẋ + kx = 0, natural frequency ω₀ = √(k/m), critical damping c_crit = 2√(mk), and damping ratio ζ',
      'Physical behavior of Underdamped (ζ < 1, AE bounce), Critically Damped (ζ = 1, iOS/React UI snap), and Overdamped (ζ > 1) springs',
      'Numerical ODE integration: why Explicit Euler amplifies spring energy by (1 + ω₀²Δt²) vs. Semi-Implicit (Symplectic) Euler and RK4',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Ask the student to explain the three damping regimes of mẍ + cẋ + kx = 0 in terms of the damping ratio ζ = c / (2√(mk)) (comparing After Effects underdamped inertial bounce against critically damped UI springs), AND explain mathematically why Explicit Euler causes an undamped spring to explode while Semi-Implicit (Symplectic) Euler conserves bounded energy.',
      q2CalculationFocus:
        'Give the student BOTH (a) a 2D projectile or quadratic-drag terminal velocity calculation (v_t = √(mg/c_d)) AND (b) a damped spring system with specific (m, k, c) values to calculate natural frequency ω₀, critical damping c_crit = 2√(mk), damping ratio ζ, and damped frequency ω_d = ω₀√(1 - ζ²).',
      q3AppliedScenarioFocus:
        'Present a real-world UI animation or game-physics scenario: a developer animates an interruptible touch-gesture card or camera rig using a spring with given m and k, and notices it either bounces endlessly when using Explicit Euler with variable frame-rate dt, or overshoots the target. Ask the student to prescribe the exact critical damping coefficient c_crit, the symplectic velocity-first update order, and a fixed-timestep accumulator loop.',
    },
    gradingRubric: [
      'Q1 must clearly define ζ < 1 (oscillatory overshoot), ζ = 1 (fastest zero-overshoot settle at c = 2√(mk)), and ζ > 1 (sluggish exponential creep), and explain that Symplectic Euler updates v_(n+1) BEFORE x_(n+1) so the phase-space Jacobian determinant equals 1 instead of 1 + ω₀²Δt².',
      'Q2 must show exact arithmetic for terminal velocity / projectile kinematics and exact values for ω₀, c_crit, ζ, and ω_d.',
      'Q3 must compute c_crit = 2√(mk), write out the Semi-Implicit Euler update order (v first, then x) or RK4, and explain why a fixed timestep Δt prevents variable-FPS instability.',
    ],
  },
};
