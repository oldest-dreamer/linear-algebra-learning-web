import { ChapterContent } from '../../types/curriculum';
import { getChapterMeta } from '../curriculumMap';

export const ch27Content: ChapterContent = {
  meta: getChapterMeta(27)!,
  videoEmbed: {
    title: '3Blue1Brown — Snell’s Law, Refraction & Why Light Bends Across Media',
    author: 'Grant Sanderson · 3Blue1Brown',
    embedUrl: 'https://www.youtube.com/embed/KTzGBJPuJwM',
    watchNotes:
      'Watch Grant Sanderson derive Snell’s Law n₁ sin θ₁ = n₂ sin θ₂ from wavefront phase continuity and Fermat’s principle of least time, explaining physically why a change in wave propagation speed v = c / n forces light to bend toward the normal when entering glass or water.',
    companionVideos: [
      {
        code: '3B1B OPTICS 1',
        title: 'Why Light Bends in Glass (Snell’s Law & Wavefronts)',
        videoId: 'KTzGBJPuJwM',
        embedUrl: 'https://www.youtube.com/embed/KTzGBJPuJwM',
        summary:
          'Geometric and physical derivation of refractive index n = c/v, Snell’s Law, and chromatic dispersion.',
      },
      {
        code: '3B1B OPTICS 2',
        title: 'How Wiggling Charges Create Light & Refractive Index',
        videoId: 'JZDe9DCx7Pk',
        embedUrl: 'https://www.youtube.com/embed/JZDe9DCx7Pk',
        summary:
          'Why higher-frequency blue/violet light interacts more strongly with electrons in glass than red light, producing chromatic aberration.',
      },
    ],
  },
  overview:
    'Completing Track B of Step 2, Chapter 27 unites geometry, trigonometry, and vector calculus into Physical & Geometric Optics—the mathematical engine behind every camera lens, studio lighting setup, After Effects 3D Camera, DaVinci Resolve Lens Blur / Chromatic Aberration node, and Physically Based Ray Tracer (PBR). We begin with radiometry and the Inverse-Square Law of light falloff (and its logarithmic mapping to camera f-stops), derive 3D vector reflection, Snell’s Law of refraction, Total Internal Reflection (TIR), and Schlick’s Fresnel reflectance approximation, and culminate in Thin Lens geometry: Field of View (FOV), aperture f-numbers, Hyperfocal Distance, and Circle of Confusion (CoC) bokeh mathematics.',
  learningObjectives: [
    'Apply the Inverse-Square Law $I(d) = I_0 / d^2$ to calculate light intensity falloff and convert distance changes into exact camera exposure f-stops $\\Delta\\text{Stops} = -2\\log_2(d_2 / d_1)$.',
    'Compute 3D reflected and refracted ray vectors using $\\vec{r} = \\vec{d} - 2(\\vec{d}\\cdot\\hat{n})\\hat{n}$ and Snell’s Law $n_1\\sin\\theta_1 = n_2\\sin\\theta_2$, and determine the critical angle $\\theta_c = \\arcsin(n_2/n_1)$ for Total Internal Reflection (TIR).',
    'Evaluate dielectric surface reflectance across viewing angles using Schlick’s Fresnel approximation $F(\\theta) = F_0 + (1 - F_0)(1 - \\cos\\theta)^5$ with $F_0 = \\left(\\frac{n_1 - n_2}{n_1 + n_2}\\right)^2$.',
    'Solve the Thin Lens equation $\\frac{1}{f} = \\frac{1}{d_o} + \\frac{1}{d_i}$ for image focus distance $d_i$, lateral magnification $M = -d_i / d_o$, and sensor Field of View $\\text{FOV} = 2\\arctan\\left(\\frac{W_{\\text{sensor}}}{2f}\\right)$.',
    'Calculate entrance pupil diameter $D = f / N$, Hyperfocal Distance $H = \\frac{f^2}{N\\cdot c} + f$, Near/Far Depth-of-Field limits, and out-of-focus Circle of Confusion (CoC) bokeh disc diameter.',
  ],
  sections: [
    {
      id: 'ch27-sec1',
      title: '1. Radiometry, The Inverse-Square Law (I = I₀ / d²) & Camera Exposure Stops',
      summary:
        'Why expanding spherical wavefronts cause light intensity to drop with 1/d²—and how distance maps to logarithmic f-stops.',
      paragraphs: [
        'Emit an isotropic burst of radiant power $P$ (in Watts or lumens) from a point light source in 3D space. By conservation of energy, as the light travels outward to radius $r$, that fixed power $P$ is spread uniformly over the surface area of a sphere of area $A(r) = 4\\pi r^2$. Consequently, the irradiance (power per unit area striking a surface at distance $r$) obeys the Inverse-Square Law: $I(r) = \\frac{P}{4\\pi r^2} = \\frac{I_0}{r^2}$ (where $I_0$ is the reference intensity at $r_0 = 1\\text{ m}$).',
        'Notice the dramatic consequence for cinematography and 3D lighting: doubling the distance from a key light to an actor ($1\\text{ m} \\to 2\\text{ m}$) does NOT halve the brightness—it quarters the brightness to $\\frac{1}{2^2} = \\frac{1}{4} = 25\\%$! Moving to $3\\text{ m}$ drops intensity to $\\frac{1}{9} \\approx 11.1\\%$, and moving to $4\\text{ m}$ drops intensity to $\\frac{1}{16} = 6.25\\%$.',
        'In photography, DaVinci Resolve color grading, and ACES color pipelines, light exposure is measured on a base-2 logarithmic scale of Stops (where $+1$ stop = $2\\times$ light, and $-1$ stop = $\\frac{1}{2}\\times$ light). Moving a light from distance $d_1$ to $d_2$ changes exposure by $\\Delta\\text{Stops} = \\log_2\\left(\\frac{I(d_2)}{I(d_1)}\\right) = \\log_2\\left(\\frac{d_1^2}{d_2^2}\\right) = -2\\log_2\\left(\\frac{d_2}{d_1}\\right)$. Thus, every time you double the light-to-subject distance ($d_2 = 2d_1$), you lose exactly $2\\text{ stops}$ of light! In real-time GPU shaders, point-light attenuation is implemented as $I(r) = \\frac{I_0}{r^2 + \\epsilon}$ (adding a small softening radius $\\epsilon > 0$ so $I(r)$ never divides by zero at $r = 0$).',
      ],
      keyFormulas: [
        {
          label: 'Inverse-Square Law of Irradiance & Logarithmic Exposure Stops',
          latex:
            'I(r) = \\frac{P}{4\\pi r^2} = \\frac{I_0}{r^2}, \\qquad \\Delta\\text{Stops}(d_1 \\to d_2) = -2\\log_2\\left(\\frac{d_2}{d_1}\\right)',
          explanation:
            'Doubling distance (d₂ = 2d₁) reduces intensity by a factor of 4, which corresponds to -2.0 camera f-stops; multiplying distance by √2 costs -1.0 f-stop.',
        },
      ],
      realWorldCallout: {
        domain: 'Cinematography Lighting Contrast & After Effects 3D Point Lights',
        headline: 'Why a Close Key Light Creates Dramatic Falloff While a Distant Light Looks Flat',
        body: 'Suppose Actor A stands at 1 m from a key light and Actor B stands 1 m behind them at 2 m. Actor B receives (1/2)² = 25% of the light—a massive 2-stop drop into shadow! Now move the key light back so Actor A is at 5 m and Actor B is at 6 m: Actor B receives (5/6)² ≈ 69.4% of the light (only a 0.5-stop difference), illuminating both actors evenly.',
      },
    },
    {
      id: 'ch27-sec2',
      title: '2. Vector Reflection, Snell’s Law of Refraction, Total Internal Reflection & Dispersion',
      summary:
        'Deriving exact 3D ray-tracing formulas for reflection and refraction, critical angle TIR, and chromatic aberration.',
      paragraphs: [
        'When an incident light ray with unit direction vector $\\vec{d}$ strikes a smooth optical boundary with outward unit surface normal $\\hat{n}$ at incident angle $\\theta_1$ (measured from the normal $\\hat{n}$, so $\\cos\\theta_1 = -\\vec{d}\\cdot\\hat{n} > 0$), part of the light reflects back into Medium 1 and part refracts into Medium 2.',
        'By the Law of Reflection, the reflected angle equals the incident angle ($\\theta_r = \\theta_1$). Decomposing $\\vec{d}$ into its normal projection $(\\vec{d}\\cdot\\hat{n})\\hat{n}$ and tangential component $\\vec{d} - (\\vec{d}\\cdot\\hat{n})\\hat{n}$, reflection simply reverses the normal component while keeping the tangential component unchanged: $\\vec{r} = \\vec{d} - 2(\\vec{d}\\cdot\\hat{n})\\hat{n}$ (the exact formula inside GLSL’s built-in `reflect(d, n)` function).',
        'Light travels at speed $c \\approx 3.0 \\times 10^8\\text{ m/s}$ in a vacuum, but slows down inside transparent matter to $v = c / n$, where $n \\ge 1$ is the Index of Refraction ($n_{\\text{air}} \\approx 1.00$, $n_{\\text{water}} \\approx 1.33$, $n_{\\text{glass}} \\approx 1.52$, $n_{\\text{diamond}} \\approx 2.42$). By Fermat’s Principle of Least Time, changing speed across an interface bends the transmitted ray according to Snell’s Law: $n_1\\sin\\theta_1 = n_2\\sin\\theta_2$. Defining the relative index ratio $\\eta = \\frac{n_1}{n_2}$, we have $\\sin\\theta_2 = \\eta\\sin\\theta_1$ and $\\cos\\theta_2 = \\sqrt{1 - \\eta^2(1 - \\cos^2\\theta_1)}$, yielding the 3D vector refraction formula $\\vec{t} = \\eta\\vec{d} + (\\eta\\cos\\theta_1 - \\cos\\theta_2)\\hat{n}$.',
        'What happens when light tries to exit a denser medium into a less dense medium ($n_1 > n_2$, such as glass into air or underwater looking up at the surface)? Since $\\eta = n_1 / n_2 > 1$, increasing $\\theta_1$ eventually makes $\\sin\\theta_2 = \\frac{n_1}{n_2}\\sin\\theta_1$ reach $1.0$ ($\theta_2 = 90^\\circ$, skimming parallel to the surface). This threshold occurs at the Critical Angle $\\theta_c = \\arcsin\\left(\\frac{n_2}{n_1}\\right)$. For any incident angle $\\theta_1 > \\theta_c$, $\\sin\\theta_2 > 1$ has no real solution ($1 - \\sin^2\\theta_2 < 0$ inside the square root): refraction ceases completely, and $100\\%$ of the light reflects back inside via Total Internal Reflection (TIR)! Finally, because refractive index $n(\\lambda)$ increases slightly at shorter wavelengths ($n_{\\text{violet}} > n_{\\text{red}}$, Cauchy’s dispersion equation), white light splits into an RGB spectrum—creating prism rainbows and the red/cyan fringing known as Chromatic Aberration near the edges of camera lenses.',
      ],
      keyFormulas: [
        {
          label: '3D Vector Reflection & Snell’s Law of Refraction',
          latex:
            '\\vec{r} = \\vec{d} - 2(\\vec{d}\\cdot\\hat{n})\\hat{n}, \\qquad n_1\\sin\\theta_1 = n_2\\sin\\theta_2, \\qquad \\vec{t} = \\eta\\vec{d} + \\left(\\eta\\cos\\theta_1 - \\sqrt{1 - \\eta^2(1-\\cos^2\\theta_1)}\\right)\\hat{n}',
          explanation:
            'Here d is the unit incident vector, n̂ is the unit normal pointing into Medium 1, cos θ₁ = -d·n̂, and η = n₁ / n₂.',
        },
        {
          label: 'Total Internal Reflection (TIR) Critical Angle (when n₁ > n₂)',
          latex:
            '\\sin\\theta_c = \\frac{n_2}{n_1} \\implies \\theta_c = \\arcsin\\left(\\frac{n_2}{n_1}\\right) \\quad (\\text{100\\% TIR for all } \\theta_1 > \\theta_c)',
          explanation:
            'For crown glass (n₁ = 1.52) into air (n₂ = 1.00), θ_c ≈ 41.1°; for diamond (n₁ = 2.42) into air, θ_c ≈ 24.4°, trapping light inside to create brilliant sparkle.',
        },
      ],
      realWorldCallout: {
        domain: 'DaVinci Resolve Chromatic Aberration & GLSL Ray-Tracing Shaders',
        headline: 'How Compositors Simulate Lens Chromatic Aberration with Per-Channel IOR',
        body: 'In DaVinci Resolve Fusion and custom GLSL post-processing shaders, realistic lens Chromatic Aberration is rendered by evaluating Snell refraction (or radial UV scaling) three separate times per pixel using slightly offset refractive indices: n_red = 1.510, n_green = 1.520, and n_blue = 1.532!',
      },
    },
    {
      id: 'ch27-sec3',
      title: '3. Fresnel Equations & Schlick’s Reflectance Approximation',
      summary:
        'Why every glass window, puddle, and glossy car paint becomes a 100% mirror at grazing angles.',
      paragraphs: [
        'Look straight down into a calm lake ($\theta_1 = 0^\\circ$): the water is almost completely transparent ($98\\%$ transmitted, only $2\\%$ reflected), allowing you to see pebbles on the bottom. Now crouch near the shore and look across the water at a shallow grazing angle ($\theta_1 \\to 85^\\circ$): the bottom disappears and the water surface turns into a blinding $100\\%$ mirror of the sky! Augustin-Jean Fresnel derived the exact electromagnetic equations governing what fraction $F(\\theta)$ of incident light reflects versus transmits.',
        'Because the full polarized Fresnel equations are algebraically heavy for 60 FPS shaders, Christophe Schlick (1994) introduced the famous 5th-power polynomial approximation used across every modern PBR renderer (Unreal Engine, Blender Cycles, Unity, Pixar RenderMan): $F(\\theta) = F_0 + (1 - F_0)(1 - \\cos\\theta)^5$.',
        'Here $F_0$ is the base reflectance at normal incidence ($\theta = 0^\\circ$), determined directly by the two refractive indices: $F_0 = \\left(\\frac{n_1 - n_2}{n_1 + n_2}\\right)^2$. For air ($n_1 = 1.0$) into crown glass ($n_2 = 1.5$), $F_0 = \\left(\\frac{-0.5}{2.5}\\right)^2 = 0.04 = 4\\%$. At $\\theta = 0^\\circ$, $\\cos 0^\\circ = 1$, so $F(0^\\circ) = F_0 = 4\\%$. As $\\theta \\to 90^\\circ$, $\\cos 90^\\circ \\to 0$, so $(1 - \\cos\\theta)^5 \\to 1$, driving $F(90^\\circ) = F_0 + (1 - F_0) = 1.0 = 100\\%$ mirror reflection!',
      ],
      keyFormulas: [
        {
          label: 'Schlick’s Fresnel Approximation & Normal-Incidence Reflectance F₀',
          latex:
            'F(\\theta) = F_0 + (1 - F_0)(1 - \\cos\\theta)^5, \\qquad F_0 = \\left(\\frac{n_1 - n_2}{n_1 + n_2}\\right)^2',
          explanation:
            'By conservation of energy on a lossless dielectric interface, the transmitted (refracted) fraction is simply T(θ) = 1 - F(θ).',
        },
      ],
      realWorldCallout: {
        domain: 'Physically Based Rendering (PBR) Materials in Blender, Unreal & Cinema 4D',
        headline: 'Why Every Realistic 3D Glass or Plastic Material Needs Fresnel',
        body: 'In early CGI, artists set glass reflectivity to a constant 10%, making objects look like fake soap bubbles. Adding Schlick Fresnel F(θ) keeps the center of a glass sphere clear (4% reflection) while giving its silhouette rim a crisp 100% specular highlight—the single strongest visual cue of physical realism.',
      },
    },
    {
      id: 'ch27-sec4',
      title: '4. Thin Lens Equation, FOV, Aperture f-Stops, Depth of Field & Bokeh CoC',
      summary:
        'Connecting focal length f, sensor width W, and f-number N to Field of View, Hyperfocal Distance, and Circle of Confusion blur discs.',
      paragraphs: [
        'A converging camera lens of focal length $f$ bends parallel rays from infinity to meet at the focal plane at distance $f$ behind the lens. When a subject is placed at finite object distance $d_o > f$ in front of the lens, rays from the subject converge to a sharp, real, inverted image at image distance $d_i$ behind the lens governed by the Thin Lens Equation: $\\frac{1}{f} = \\frac{1}{d_o} + \\frac{1}{d_i} \\implies d_i = \\frac{f \\cdot d_o}{d_o - f}$. The lateral magnification is $M = -\\frac{d_i}{d_o}$ (negative indicating the image on the sensor is inverted upside-down).',
        'Given a camera sensor of physical width $W_{\\text{sensor}}$ (e.g., $36\\text{ mm}$ for Full-Frame 35mm photography/cinema, or $24\\text{ mm}$ for Super35) and focal length $f$, splitting the sensor triangle into two right triangles of opposite leg $W_{\\text{sensor}} / 2$ and adjacent leg $f$ yields the exact Field of View formula: $\\text{FOV} = 2\\arctan\\left(\\frac{W_{\\text{sensor}}}{2f}\\right)$. A short $24\\text{ mm}$ lens gives a wide $73.7^\\circ$ view, a $50\\text{ mm}$ lens gives a natural $39.6^\\circ$ view, and a $135\\text{ mm}$ telephoto lens narrows the view to $15.2^\\circ$.',
        'The lens iris opening is specified by its f-Number (or f-Stop) $N = \\frac{f}{D}$, where $D = \\frac{f}{N}$ is the entrance pupil diameter. Because light-gathering area is proportional to $\\pi(D/2)^2 \\propto \\frac{1}{N^2}$, multiplying $N$ by $\\sqrt{2} \\approx 1.414$ halves the aperture area ($-1\\text{ stop}$ of exposure)—generating the standard cinema/photography f-stop sequence: `f/1.4, f/2.0, f/2.8, f/4.0, f/5.6, f/8.0, f/11, f/16`.',
        'Finally, why does a wide aperture (`f/1.4`) produce creamy out-of-focus background blur (Bokeh)? Only objects at the exact focus distance $d_o$ converge to a point on the sensor at $d_i$. An out-of-focus point light at depth $z \\neq d_o$ converges slightly in front of or behind the sensor, projecting a cone of base diameter $D = f/N$ that intersects the sensor as a circular blur disc—the Circle of Confusion (CoC)—of diameter $c_{\\text{blur}}(z) = \\frac{f^2}{N(d_o - f)} \\frac{|z - d_o|}{z}$. Setting $c_{\\text{blur}}$ equal to the maximum acceptable sharpness threshold $c_{\\text{limit}}$ (typically $0.03\\text{ mm}$ on full-frame) as $z \\to \\infty$ defines the Hyperfocal Distance $H = \\frac{f^2}{N \\cdot c_{\\text{limit}}} + f$: focusing the lens at $d_o = H$ keeps everything from $H/2$ to $\\infty$ in sharp focus!',
      ],
      keyFormulas: [
        {
          label: 'Thin Lens Equation, Magnification & Sensor Field of View (FOV)',
          latex:
            '\\frac{1}{f} = \\frac{1}{d_o} + \\frac{1}{d_i} \\implies d_i = \\frac{f d_o}{d_o - f}, \\qquad M = -\\frac{d_i}{d_o}, \\qquad \\text{FOV} = 2\\arctan\\left(\\frac{W_{\\text{sensor}}}{2f}\\right)',
          explanation:
            'Longer focal length f increases image magnification |M| and narrows the Field of View.',
        },
        {
          label: 'Bokeh Circle of Confusion (CoC) Diameter & Hyperfocal Distance H',
          latex:
            'c_{\\text{blur}}(z) = \\frac{f^2}{N(d_o - f)}\\frac{|z - d_o|}{z}, \\qquad H = \\frac{f^2}{N\\cdot c_{\\text{limit}}} + f',
          explanation:
            'Notice f² in the numerator and f-number N in the denominator: doubling focal length f quadruples background bokeh blur size, while stopping down from f/2 to f/8 quarters the bokeh blur!',
        },
      ],
      realWorldCallout: {
        domain: 'After Effects 3D Camera Settings & DaVinci Resolve Depth-Map Lens Blur',
        headline: 'How After Effects & Z-Buffer Post-Shaders Compute Per-Pixel Bokeh Radius',
        body: 'In After Effects’ 3D Camera Settings dialog, you specify Film Size (W_sensor), Focal Length (f), Focus Distance (d_o), and f-Stop (N). For every layer or Z-depth pixel at distance z, the renderer evaluates c_blur(z) = [f² / (N(d_o - f))] · |z - d_o| / z and converts millimeters into pixel blur radius r_px = (c_blur / W_sensor) × CompWidthPx!',
      },
    },
  ],
  workedExamples: [
    {
      id: 'ch27-ex1',
      title: 'Example 1: Inverse-Square Light Falloff & Camera f-Stop Compensation',
      sourceStyle: 'Cinematography & Radiometry Physics Problem',
      problemStatement:
        'A studio LED key light is initially placed at distance $d_1 = 2.0\\text{ m}$ from an interview subject, where the camera is properly exposed at aperture $N_1 = f/8.0$. The gaffer moves the key light back to $d_2 = 8.0\\text{ m}$. (a) By what fraction does the light intensity on the subject drop? (b) How many exposure stops are lost? (c) To what new f-stop $N_2$ must the cinematographer open the lens to restore the exact same exposure?',
      givenData: [
        'Initial distance $d_1 = 2.0\\text{ m}$, final distance $d_2 = 8.0\\text{ m}$, initial aperture $N_1 = f/8.0$.',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Compute Intensity Ratio via the Inverse-Square Law',
          explanation:
            'Distance increases by a factor of $d_2 / d_1 = 8.0 / 2.0 = 4$. By the Inverse-Square Law, intensity drops by $1 / 4^2$:',
          latex:
            '\\frac{I(d_2)}{I(d_1)} = \\left(\\frac{d_1}{d_2}\\right)^2 = \\left(\\frac{2.0}{8.0}\\right)^2 = \\frac{1}{16} = 6.25\\%',
        },
        {
          stepTitle: 'Step 2: Convert Intensity Drop Into Exposure Stops',
          explanation:
            'Apply $\\Delta\\text{Stops} = \\log_2(1/16) = -2\\log_2(8/2)$:',
          latex:
            '\\Delta\\text{Stops} = -2\\log_2(4) = -4.0\\text{ stops}',
        },
        {
          stepTitle: 'Step 3: Open the Lens Aperture by 4 Stops (Divide N₁ by (√2)⁴ = 4)',
          explanation:
            'Opening up by $4$ stops multiplies aperture area by $16$, which divides the f-number $N_1 = 8.0$ by $\\sqrt{16} = 4$:',
          latex:
            'N_2 = \\frac{N_1}{(\\sqrt{2})^4} = \\frac{8.0}{4} = f/2.0',
        },
      ],
      finalAnswer:
        'Intensity drops to 1/16 (6.25%), losing 4.0 stops of light; opening the lens 4 stops from f/8.0 to f/2.0 restores identical exposure.',
      takeaway:
        'Notice the clean symmetry: because both light intensity (∝ 1/d²) and aperture area (∝ 1/N²) obey inverse-square scaling, quadrupling light distance d is compensated exactly by dividing the f-number N by 4!',
    },
    {
      id: 'ch27-ex2',
      title: 'Example 2: Snell’s Law Refraction, Critical Angle TIR & Schlick Fresnel',
      sourceStyle: 'MIT 8.03 Optics & PBR Ray-Tracing Problem',
      problemStatement:
        'A light ray travels inside dense flint glass ($n_1 = 1.60$) toward a flat boundary with air ($n_2 = 1.00$). (a) If the incident angle is $\\theta_1 = 30^\\circ$, compute the refracted angle $\\theta_2$ in air. (b) Compute the critical angle $\\theta_c$ above which Total Internal Reflection (TIR) occurs. (c) Compute the normal-incidence reflectance $F_0$ and the Schlick Fresnel reflectance $F(60^\\circ)$ for light entering this glass from air.',
      givenData: [
        'Flint glass $n_{\\text{glass}} = 1.60$, air $n_{\\text{air}} = 1.00$.',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Apply Snell’s Law for θ₁ = 30° Exiting Glass Into Air',
          explanation:
            'Since $\\sin 30^\\circ = 0.5$, solve $1.60\\sin(30^\\circ) = 1.00\\sin\\theta_2$:',
          latex:
            '\\sin\\theta_2 = 1.60(0.5) = 0.80 \\implies \\theta_2 = \\arcsin(0.80) \\approx 53.13^\\circ',
        },
        {
          stepTitle: 'Step 2: Calculate the TIR Critical Angle θ_c',
          explanation:
            'Set $\\sin\\theta_2 = 1.0$ in Snell’s Law:',
          latex:
            '\\theta_c = \\arcsin\\left(\\frac{1.00}{1.60}\\right) = \\arcsin(0.625) \\approx 38.68^\\circ',
        },
        {
          stepTitle: 'Step 3: Evaluate Base Reflectance F₀ and Schlick Fresnel at θ = 60°',
          explanation:
            'Compute $F_0 = \\left(\\frac{1.0 - 1.6}{1.0 + 1.6}\\right)^2$, then plug $\\cos 60^\\circ = 0.5$ into Schlick’s formula:',
          latex:
            'F_0 = \\left(\\frac{-0.6}{2.6}\\right)^2 \\approx 0.05325\\;(5.33\\%), \\quad F(60^\\circ) = 0.05325 + (1 - 0.05325)(1 - 0.5)^5 \\approx 0.0828\\;(8.28\\%)',
        },
      ],
      finalAnswer:
        'Refracted angle θ₂ ≈ 53.13°; Critical angle θ_c ≈ 38.68°; F₀ = 5.33% and F(60°) = 8.28%.',
      takeaway:
        'Exiting a denser medium bends the ray away from the normal (30° → 53.13°) until it hits 90° at θ_c = 38.68° and flips to 100% Total Internal Reflection.',
    },
    {
      id: 'ch27-ex3',
      title: 'Example 3: Thin Lens Focus Distance d_i, Magnification M & Horizontal FOV',
      sourceStyle: 'Virtual Cinematography & 3D Camera Math Problem',
      problemStatement:
        'A full-frame cinema camera ($W_{\\text{sensor}} = 36\\text{ mm}$) is fitted with an $f = 50\\text{ mm}$ prime lens and focused on an actor’s eyes at object distance $d_o = 2.0\\text{ m} = 2000\\text{ mm}$. Compute: (a) the exact lens-to-sensor image distance $d_i$ in millimeters, (b) the lateral magnification $M$, and (c) the horizontal Field of View $\\text{FOV}$ in degrees.',
      givenData: [
        'Sensor width $W = 36\\text{ mm}$, focal length $f = 50\\text{ mm}$, object distance $d_o = 2000\\text{ mm}$.',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Solve the Thin Lens Equation for Image Distance d_i',
          explanation:
            'Substitute $f = 50\\text{ mm}$ and $d_o = 2000\\text{ mm}$ into $d_i = \\frac{f \\cdot d_o}{d_o - f}$:',
          latex:
            'd_i = \\frac{50 \\times 2000}{2000 - 50} = \\frac{100{,}000}{1950} \\approx 51.282\\text{ mm}',
        },
        {
          stepTitle: 'Step 2: Calculate Lateral Magnification M = -d_i / d_o',
          explanation:
            'Divide $-d_i$ by $d_o = 2000\\text{ mm}$:',
          latex:
            'M = -\\frac{51.282}{2000} \\approx -0.02564\\times',
        },
        {
          stepTitle: 'Step 3: Compute Horizontal Field of View (FOV)',
          explanation:
            'Evaluate $\\text{FOV} = 2\\arctan\\left(\\frac{36}{2 \\times 50}\\right) = 2\\arctan(0.36)$:',
          latex:
            '\\text{FOV} = 2\\arctan(0.36) \\approx 2(19.799^\\circ) \\approx 39.60^\\circ',
        },
      ],
      finalAnswer:
        'Sensor focus distance d_i ≈ 51.28 mm (focus rack extends 1.28 mm forward of the 50 mm infinity mark), magnification M = -0.0256×, and horizontal FOV = 39.60°.',
      takeaway:
        'Notice why focusing closer than infinity requires extending the lens barrel slightly forward: at d_o = 2 m, the image forms at 51.28 mm behind the optical center instead of 50.00 mm!',
    },
    {
      id: 'ch27-ex4',
      title: 'Example 4: Hyperfocal Distance & Bokeh Circle of Confusion Radius (f/1.8 vs. f/8)',
      sourceStyle: 'VFX Z-Depth Lens Blur Shader Problem',
      problemStatement:
        'Using the $f = 50\\text{ mm}$ full-frame camera ($W = 36\\text{ mm}$, $4\text{K}$ width $= 3840\\text{ px}$, acceptable CoC $c_{\\text{limit}} = 0.03\\text{ mm}$) focused on an actor at $d_o = 2.0\\text{ m}$ ($2000\\text{ mm}$), a city light is in the background at depth $z = 10.0\\text{ m}$ ($10{,}000\\text{ mm}$). (a) Compute the background bokeh Circle of Confusion diameter $c_{\\text{blur}}$ on the sensor (in $\\text{mm}$ and in $4\text{K}$ pixels) wide open at $N = f/1.8$. (b) How large is the bokeh disc if stopped down to $N = f/9.0$? (c) What is the Hyperfocal Distance $H$ at $f/1.8$?',
      givenData: [
        'Focal length $f = 50\\text{ mm}$, focus $d_o = 2000\\text{ mm}$, background $z = 10{,}000\\text{ mm}$.',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Evaluate Bokeh CoC Diameter at f/1.8',
          explanation:
            'Apply $c_{\\text{blur}}(z) = \\frac{f^2}{N(d_o - f)}\\frac{|z - d_o|}{z}$ with $N = 1.8$:',
          latex:
            'c_{\\text{blur}} = \\frac{50^2}{1.8(2000 - 50)} \\cdot \\frac{10{,}000 - 2000}{10{,}000} = \\frac{2500}{3510} \\times 0.80 \\approx 0.5698\\text{ mm}',
        },
        {
          stepTitle: 'Step 2: Convert Physical Sensor CoC (mm) to 4K Pixel Blur Diameter & Compare f/9.0',
          explanation:
            'On a $36\\text{ mm}$ sensor mapped to $3840\\text{ px}$, each millimeter is $3840 / 36 = 106.67\\text{ px/mm}$. Stopping down $5\\times$ from $f/1.8$ to $f/9.0$ shrinks the bokeh disc by a factor of $5$:',
          latex:
            'D_{\\text{px}}(f/1.8) = 0.5698 \\times 106.67 \\approx 60.8\\text{ px}, \\qquad D_{\\text{px}}(f/9.0) = \\frac{60.8}{5} \\approx 12.2\\text{ px}',
        },
        {
          stepTitle: 'Step 3: Compute Hyperfocal Distance H at f/1.8',
          explanation:
            'Use $H = \\frac{f^2}{N \\cdot c_{\\text{limit}}} + f$ with $c_{\\text{limit}} = 0.03\\text{ mm}$:',
          latex:
            'H = \\frac{2500}{1.8 \\times 0.03} + 50 = 46{,}296 + 50 \\approx 46{,}346\\text{ mm} \\approx 46.35\\text{ m}',
        },
      ],
      finalAnswer:
        'At f/1.8, the 10m background light renders as a 0.57 mm (60.8 px wide at 4K) bokeh disc, shrinking to 12.2 px at f/9.0; Hyperfocal Distance at f/1.8 is H ≈ 46.35 m.',
      takeaway:
        'This exact equation is how DaVinci Resolve’s Depth Blur and After Effects’ Camera Lens Blur convert a 3D Z-depth pass into physically accurate bokeh discs!',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'C++20: 3D Ray-Tracing Reflection/Refraction/Fresnel & Cinema Camera Bokeh DoF Solver',
      filename: 'optics_ray_and_dof.cpp',
      code: `#include <iostream>
#include <cmath>
#include <iomanip>
#include <optional>

struct Vec3 {
    double x, y, z;
    double dot(const Vec3& o) const { return x * o.x + y * o.y + z * o.z; }
    Vec3 operator*(double s) const { return {x * s, y * s, z * s}; }
    Vec3 operator+(const Vec3& o) const { return {x + o.x, y + o.y, z + o.z}; }
    Vec3 operator-(const Vec3& o) const { return {x - o.x, y - o.y, z - o.z}; }
};

// Exact 3D Vector Reflection: r = d - 2*(d.n)*n
Vec3 reflect3D(const Vec3& d, const Vec3& n) {
    return d - n * (2.0 * d.dot(n));
}

// 3D Snell Refraction with automatic Total Internal Reflection (TIR) detection
std::optional<Vec3> refract3D(const Vec3& d, const Vec3& n, double n1, double n2) {
    double eta = n1 / n2;
    double cosTheta1 = -d.dot(n);
    double sin2Theta2 = eta * eta * (1.0 - cosTheta1 * cosTheta1);
    if (sin2Theta2 > 1.0) {
        return std::nullopt; // Total Internal Reflection (TIR)!
    }
    double cosTheta2 = std::sqrt(1.0 - sin2Theta2);
    return d * eta + n * (eta * cosTheta1 - cosTheta2);
}

// Schlick's Fresnel Reflectance Approximation F(theta)
double fresnelSchlick(double cosTheta, double n1, double n2) {
    double r0 = (n1 - n2) / (n1 + n2);
    double F0 = r0 * r0;
    return F0 + (1.0 - F0) * std::pow(1.0 - cosTheta, 5.0);
}

// Cinema Camera Circle of Confusion (CoC) Bokeh Diameter (in mm and 4K pixels)
double computeBokehCoCMm(double fMm, double fStopN, double focusDistMm, double depthZMm) {
    double apertureD = fMm / fStopN;
    return apertureD * (std::abs(depthZMm - focusDistMm) / depthZMm) * (fMm / (focusDistMm - fMm));
}

int main() {
    std::cout << std::fixed << std::setprecision(3);
    double cocMm = computeBokehCoCMm(50.0, 1.8, 2000.0, 10000.0);
    double cocPx4K = (cocMm / 36.0) * 3840.0;
    std::cout << "50mm f/1.8 (Focus 2m, Background 10m):\\n";
    std::cout << "  Sensor Bokeh CoC = " << cocMm << " mm (" << cocPx4K << " px @ 4K)\\n";
    return 0;
}`,
      compilerNotes:
        'Compile with g++ -std=c++20 -O2 optics_ray_and_dof.cpp. Uses std::optional<Vec3> to signal Total Internal Reflection cleanly when sin²θ₂ > 1.',
      annotations: [
        {
          lines: '20-29',
          title: 'Branch-Safe 3D Snell Refraction & TIR Discriminant Test',
          explanation:
            'Checks whether sin²θ₂ = η²(1 - cos²θ₁) > 1.0 before taking the square root; if so, 100% of the ray energy goes to reflect3D().',
        },
        {
          lines: '39-42',
          title: 'Physical Circle of Confusion (CoC) Bokeh Formula',
          explanation:
            'Computes the exact blur disc diameter projected onto the camera sensor for any Z-buffer depth.',
        },
      ],
    },
    {
      language: 'python',
      label: 'Python 3: Inverse-Square Exposure Stop Calculator & Chromatic Dispersion Ray Splitter',
      filename: 'optics_camera_profiler.py',
      code: `import numpy as np

def inverse_square_stops(d1: float, d2: float) -> tuple[float, float]:
    intensity_ratio = (d1 / d2) ** 2
    delta_stops = -2.0 * np.log2(d2 / d1)
    return intensity_ratio, delta_stops

def snell_chromatic_dispersion(theta1_deg: float, n_air: float = 1.0):
    t1 = np.radians(theta1_deg)
    glass_iors = {"Red (650nm)": 1.512, "Green (550nm)": 1.520, "Violet (400nm)": 1.538}
    print(f"Incident Ray from Air at θ₁ = {theta1_deg}°:")
    for band, n2 in glass_iors.items():
        t2_deg = np.degrees(np.arcsin((n_air / n2) * np.sin(t1)))
        print(f"  {band:<15} (n={n2:.3f}) -> Refracted θ₂ = {t2_deg:.3f}°")

def cinema_camera_profile(f_mm: float, f_stop: float, focus_m: float, sensor_w_mm: float = 36.0):
    fov_deg = np.degrees(2.0 * np.arctan(sensor_w_mm / (2.0 * f_mm)))
    h_mm = (f_mm ** 2) / (f_stop * 0.03) + f_mm
    print(f"\\nCinema Lens {f_mm}mm f/{f_stop} (Focus {focus_m}m):")
    print(f"  Horizontal FOV: {fov_deg:.2f}° | Hyperfocal Distance H: {h_mm / 1000.0:.2f} m")

if __name__ == "__main__":
    ratio, stops = inverse_square_stops(2.0, 8.0)
    print(f"Moving light 2m -> 8m: Intensity = {ratio*100:.2f}% ({stops:.2f} stops)\\n")
    snell_chromatic_dispersion(50.0)
    cinema_camera_profile(50.0, 1.8, 2.0)`,
      compilerNotes:
        'Run with python3 optics_camera_profiler.py. Computes chromatic angular spread across Red/Green/Violet wavelengths and full-frame hyperfocal distance.',
      annotations: [
        {
          lines: '3-6',
          title: 'Logarithmic f-Stop Conversion from Inverse-Square Law',
          explanation:
            'Uses -2 * log2(d2 / d1) to convert any physical lamp repositioning directly into camera exposure stops.',
        },
        {
          lines: '8-14',
          title: 'Wavelength-Dependent Cauchy Dispersion',
          explanation:
            'Demonstrates why violet light (n=1.538) bends more sharply toward the normal than red light (n=1.512).',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch27-q1',
      number: 1,
      title: 'Inverse-Square Law Relative Intensity Percentage',
      category: 'Radiometry & Inverse-Square Law',
      prompt:
        'A studio key light produces $100\\%$ reference irradiance on a subject at $d_1 = 1.0\\text{ m}$. If the subject walks back to $d_2 = 5.0\\text{ m}$, what percentage (from $0$ to $100$) of the original light intensity reaches the subject?',
      placeholder: 'e.g. 4',
      expectedKeywords: ['4', '4%', '4.0'],
      acceptedAnswers: ['4', '4%', '4.0', '4.0%'],
      hint1: {
        title: 'Hint 1: Apply I(d) = I₀ / d²',
        nudge:
          'At distance d = 5 m, intensity scales by 1 / 5².',
        labActionLabel: 'Drag the Key Light to 5m in Tab 1',
      },
      hint2: {
        title: 'Hint 2: Compute 100 / 25',
        skeleton: 'Divide $100\\%$ by $5^2 = 25$.',
        latex: 'I(5) = \\frac{100\\%}{5^2} = \\frac{100\\%}{25} = 4\\%',
      },
      fullSolution: {
        explanation:
          'By the Inverse-Square Law $I(d) = I_0 / d^2$, increasing distance by $5\\times$ reduces intensity to $1 / 5^2 = 1/25 = 4\\%$.',
        latex: 'I(5.0) = \\frac{100\\%}{5^2} = 4\\%',
        finalValue: '4',
      },
    },
    {
      id: 'ch27-q2',
      number: 2,
      title: 'Camera Exposure f-Stop Loss When Doubling Light Distance',
      category: 'Exposure & f-Stops',
      prompt:
        'When a light source is moved from $d_1 = 1.5\\text{ m}$ to $d_2 = 3.0\\text{ m}$ (doubling the distance), how many camera f-stops of light are lost? Enter a positive number of stops.',
      placeholder: 'e.g. 2',
      expectedKeywords: ['2', '2.0', '-2'],
      acceptedAnswers: ['2', '2.0', '-2', '-2.0', '2 stops'],
      hint1: {
        title: 'Hint 1: Doubling Distance Quarters Intensity (1/4)',
        nudge:
          'Each exposure stop is a factor of 2 in light intensity. How many factors of 2 are in a factor of 4?',
      },
      hint2: {
        title: 'Hint 2: Evaluate 2 · log₂(3.0 / 1.5)',
        skeleton: 'Compute $2 \\log_2(2)$.',
        latex: '|\\Delta\\text{Stops}| = 2\\log_2\\left(\\frac{3.0}{1.5}\\right) = 2\\log_2(2) = 2',
      },
      fullSolution: {
        explanation:
          'Doubling distance reduces irradiance to $(1/2)^2 = 1/4$. Since each stop halves the light ($1/2^2 = 1/4$), exactly $2$ f-stops are lost.',
        latex: '\\Delta\\text{Stops} = -2\\log_2(2) = -2\\text{ stops}',
        finalValue: '2',
      },
    },
    {
      id: 'ch27-q3',
      number: 3,
      title: 'Snell’s Law Refraction Value sin(θ₂)',
      category: 'Snell’s Law of Refraction',
      prompt:
        'A light ray in air ($n_1 = 1.0$) strikes a crystal surface ($n_2 = 2.0$) at an incident angle of $\\theta_1 = 30^\\circ$ (where $\\sin 30^\\circ = 0.5$). According to Snell’s Law $n_1\\sin\\theta_1 = n_2\\sin\\theta_2$, what is the exact decimal value of $\\sin\\theta_2$?',
      placeholder: 'e.g. 0.25',
      expectedKeywords: ['0.25', '.25', '1/4'],
      acceptedAnswers: ['0.25', '.25', '1/4'],
      hint1: {
        title: 'Hint 1: Isolate sin(θ₂) = (n₁ / n₂) sin(θ₁)',
        nudge:
          'Substitute n₁ = 1.0, n₂ = 2.0, and sin(30°) = 0.5.',
      },
      hint2: {
        title: 'Hint 2: Compute (1.0 / 2.0) × 0.5',
        skeleton: 'Multiply $0.5 \\times 0.5$.',
        latex: '\\sin\\theta_2 = \\frac{1.0}{2.0}\\sin(30^\\circ) = 0.5 \\times 0.5 = 0.25',
      },
      fullSolution: {
        explanation:
          'By Snell’s Law, $\\sin\\theta_2 = \\frac{n_1}{n_2}\\sin\\theta_1 = \\frac{1.0}{2.0}(0.5) = 0.25$ (corresponding to $\\theta_2 = \\arcsin(0.25) \\approx 14.48^\\circ$).',
        latex: '\\sin\\theta_2 = \\frac{1.0(0.5)}{2.0} = 0.25',
        finalValue: '0.25',
      },
    },
    {
      id: 'ch27-q4',
      number: 4,
      title: 'Total Internal Reflection Critical Angle θ_c',
      category: 'Total Internal Reflection',
      prompt:
        'A light ray travels inside a high-index optical medium with $n_1 = 2.0$ toward a boundary with air ($n_2 = 1.0$). What is the Critical Angle $\\theta_c = \\arcsin(n_2 / n_1)$ (in degrees) above which Total Internal Reflection occurs?',
      placeholder: 'e.g. 30',
      expectedKeywords: ['30', '30.0', '30°'],
      acceptedAnswers: ['30', '30.0', '30°', '30 deg'],
      hint1: {
        title: 'Hint 1: Set Refracted Angle θ₂ = 90° (sin θ₂ = 1)',
        nudge:
          'At the critical angle, sin(θ_c) = n₂ / n₁ = 1.0 / 2.0 = 0.5.',
      },
      hint2: {
        title: 'Hint 2: Find the Angle Whose Sine Is 0.5',
        skeleton: 'Evaluate $\\arcsin(0.5)$ in degrees.',
        latex: '\\theta_c = \\arcsin\\left(\\frac{1.0}{2.0}\\right) = \\arcsin(0.5) = 30^\\circ',
      },
      fullSolution: {
        explanation:
          'Substituting $n_1 = 2.0$ and $n_2 = 1.0$ into $\\sin\\theta_c = n_2 / n_1 = 0.5$ yields $\\theta_c = \\arcsin(0.5) = 30^\\circ$.',
        latex: '\\theta_c = \\arcsin(0.5) = 30^\\circ',
        finalValue: '30',
      },
    },
    {
      id: 'ch27-q5',
      number: 5,
      title: 'Thin Lens Equation Image Distance d_i',
      category: 'Thin Lens Optics',
      prompt:
        'An object is placed at distance $d_o = 20\\text{ cm}$ in front of a converging thin lens of focal length $f = 10\\text{ cm}$ (notice the object is at $2F$). Using $\\frac{1}{f} = \\frac{1}{d_o} + \\frac{1}{d_i}$, find the image distance $d_i$ (in $\\text{cm}$).',
      placeholder: 'e.g. 20',
      expectedKeywords: ['20', '20.0'],
      acceptedAnswers: ['20', '20.0', '20 cm'],
      hint1: {
        title: 'Hint 1: Isolate 1/d_i = 1/f - 1/d_o',
        nudge:
          'When an object is placed at 2F (d_o = 2f), symmetry dictates where the real image forms!',
        labActionLabel: 'Drag the object to 2F (10 cm) in Tab 2',
      },
      hint2: {
        title: 'Hint 2: Compute d_i = (f · d_o) / (d_o - f)',
        skeleton: 'Evaluate $(10 \\times 20) / (20 - 10)$.',
        latex: 'd_i = \\frac{10 \\times 20}{20 - 10} = \\frac{200}{10} = 20\\text{ cm}',
      },
      fullSolution: {
        explanation:
          'From $\\frac{1}{d_i} = \\frac{1}{10} - \\frac{1}{20} = \\frac{1}{20}$, we obtain $d_i = 20\\text{ cm}$ (the symmetric $2F$ point where magnification $M = -1$).',
        latex: 'd_i = \\frac{10(20)}{20 - 10} = 20\\text{ cm}',
        finalValue: '20',
      },
    },
    {
      id: 'ch27-q6',
      number: 6,
      title: 'Entrance Pupil Aperture Diameter D = f / N',
      category: 'Aperture & Depth of Field',
      prompt:
        'A portrait lens has focal length $f = 80\\text{ mm}$ and is set to aperture f-stop $N = f/2.0$. What is the physical diameter $D = f / N$ of its entrance pupil (in millimeters)?',
      placeholder: 'e.g. 40',
      expectedKeywords: ['40', '40.0'],
      acceptedAnswers: ['40', '40.0', '40 mm'],
      hint1: {
        title: 'Hint 1: Recall the Definition of f-Number N = f / D',
        nudge:
          'The notation "f/2.0" literally means the entrance pupil diameter D is focal length f divided by 2.0!',
      },
      hint2: {
        title: 'Hint 2: Divide 80 mm by 2.0',
        skeleton: 'Compute $D = 80 / 2.0$.',
        latex: 'D = \\frac{f}{N} = \\frac{80\\text{ mm}}{2.0} = 40\\text{ mm}',
      },
      fullSolution: {
        explanation:
          'Dividing focal length $f = 80\\text{ mm}$ by f-number $N = 2.0$ gives an entrance pupil diameter of $D = 40\\text{ mm}$.',
        latex: 'D = \\frac{80\\text{ mm}}{2.0} = 40\\text{ mm}',
        finalValue: '40',
      },
    },
  ],
  miniProject: {
    title: 'Physically-Based Optical Ray Tracer & Cinema Camera DoF Profiler',
    tagline:
      'Build a dual optics engine that traces multi-wavelength RGB rays across dielectric boundaries (with Fresnel & TIR) and computes cinema Z-depth bokeh blur tables.',
    overview:
      'In this capstone mini-project for Step 2 Track B, you will build a C++20 or Python optical engine that (1) traces incident rays across arbitrary refractive interfaces—computing Schlick Fresnel reflectance, RGB chromatic dispersion angles, and Total Internal Reflection—and (2) profiles a virtual full-frame cinema camera, outputting FOV, Hyperfocal Distance, and a depth-to-bokeh-pixel lookup table for a 4K Z-buffer depth-of-field shader.',
    specifications: [
      'Implement Snell’s Law refraction in 2D/3D with automatic Total Internal Reflection (TIR) detection and critical angle reporting when n₁ > n₂.',
      'Implement Schlick’s Fresnel approximation F(θ) = F₀ + (1 - F₀)(1 - cos θ)⁵ and verify that F(0°) = F₀ and F(90°) = 1.0.',
      'Implement an Inverse-Square Law lighting calculator reporting both percentage intensity and camera f-stop loss ΔStops = -2 log₂(d₂/d₁).',
      'Implement a Thin-Lens Cinema Camera profiler computing Horizontal FOV, image focus distance d_i, Hyperfocal Distance H, and 4K Circle of Confusion bokeh pixel diameters across a range of scene depths.',
    ],
    cppStarterCode: `#include <iostream>
#include <cmath>
#include <iomanip>

double schlickFresnel(double thetaDeg, double n1, double n2) {
    double r0 = (n1 - n2) / (n1 + n2);
    double F0 = r0 * r0;
    double cosT = std::cos(thetaDeg * M_PI / 180.0);
    return F0 + (1.0 - F0) * std::pow(1.0 - cosT, 5.0);
}

double hyperfocalDistanceMeters(double fMm, double fStopN, double cocMm = 0.03) {
    return ((fMm * fMm) / (fStopN * cocMm) + fMm) / 1000.0;
}

int main() {
    std::cout << std::fixed << std::setprecision(2);
    std::cout << "Glass Fresnel @ 0 deg:  " << schlickFresnel(0.0, 1.0, 1.52) * 100.0 << "%\\n";
    std::cout << "Glass Fresnel @ 80 deg: " << schlickFresnel(80.0, 1.0, 1.52) * 100.0 << "%\\n";
    std::cout << "50mm f/1.8 Hyperfocal:  " << hyperfocalDistanceMeters(50.0, 1.8) << " m\\n";
    return 0;
}`,
    pythonStarterCode: `import numpy as np

def schlick_fresnel(theta_deg: float, n1: float = 1.0, n2: float = 1.52) -> float:
    f0 = ((n1 - n2) / (n1 + n2)) ** 2
    cos_t = np.cos(np.radians(theta_deg))
    return float(f0 + (1.0 - f0) * ((1.0 - cos_t) ** 5))

if __name__ == "__main__":
    for angle in [0, 45, 75, 88]:
        print(f"Angle {angle:2d}° -> Fresnel Reflectance = {schlick_fresnel(angle)*100:.2f}%")`,
    testCases: [
      {
        id: 'tc-1',
        input: 'Key light moved from d₁ = 2.0 m to d₂ = 8.0 m (initial aperture f/8.0)',
        expectedOutput: 'Intensity = 6.25% (-4.00 stops); compensated aperture = f/2.0',
        rationale: '(2/8)² = 1/16 = -4 stops; opening 4 stops from f/8 divides N by (√2)⁴ = 4.',
      },
      {
        id: 'tc-2',
        input: 'Ray in Crown Glass (n₁ = 1.52) hitting Air (n₂ = 1.00) at θ₁ = 48°',
        expectedOutput: 'Total Internal Reflection (θ₁ = 48.0° > θ_c = 41.14°), Reflectance = 100%',
        rationale: 'Critical angle is arcsin(1.00 / 1.52) = 41.14°; any steeper angle triggers 100% TIR.',
      },
      {
        id: 'tc-3',
        input: 'Full-frame (36mm) 50mm f/1.8 lens focused at 2.0 m, background light at 10.0 m',
        expectedOutput: 'Horizontal FOV = 39.60°, Sensor Bokeh CoC = 0.570 mm (60.8 px @ 4K)',
        rationale: 'Evaluates 2*arctan(36/100) and c_blur = [50² / (1.8 * 1950)] * (8000 / 10000).',
      },
    ],
    verificationChecklist: [
      {
        id: 'chk-1',
        label: 'Triggered Total Internal Reflection (TIR) in Tab 1 using the Glass → Air and Diamond → Air presets',
        verificationDetail:
          'Confirmed that exceeding θ_c = arcsin(n₂/n₁) eliminates the refracted ray and reflects 100% of the light.',
      },
      {
        id: 'chk-2',
        label: 'Enabled RGB Chromatic Dispersion Split and observed violet bending more strongly than red',
        verificationDetail:
          'Verified how wavelength-dependent refractive index n(λ) creates lens chromatic aberration.',
      },
      {
        id: 'chk-3',
        label: 'Dragged the studio key light from 1 m to 8 m and verified Inverse-Square f-stop loss',
        verificationDetail:
          'Confirmed that doubling distance from 1 m → 2 m → 4 m → 8 m loses 2 stops per doubling.',
      },
      {
        id: 'chk-4',
        label: 'Tested Focal Length (24mm..135mm) and Aperture (f/1.4..f/16) on the Thin Lens Bokeh Bench in Tab 2',
        verificationDetail:
          'Verified that longer focal lengths and wider apertures (smaller N) expand the Foreground and Background bokeh blur circles.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 27 Boss Gate: The Physical Optics, Ray-Tracing & Cinema Lens Architect',
    examinerPersona:
      'Professor Fresnel-Zeiss, Chief Optical Physicist & Cinematography Examiner who demands rigorous mastery of the Inverse-Square Law, Snell’s Law refraction & TIR, Schlick’s Fresnel approximation, and Thin-Lens Depth-of-Field mathematics.',
    syllabusTopics: [
      'Radiometry, Inverse-Square Law I(d) = I₀/d², and logarithmic camera exposure f-stops ΔStops = -2 log₂(d₂/d₁)',
      '3D vector reflection r = d - 2(d·n)n, Snell’s Law n₁sinθ₁ = n₂sinθ₂, Total Internal Reflection critical angle θ_c = arcsin(n₂/n₁), and chromatic dispersion',
      'Schlick’s Fresnel reflectance approximation F(θ) = F₀ + (1 - F₀)(1 - cosθ)⁵ and normal-incidence F₀ = ((n₁ - n₂)/(n₁ + n₂))²',
      'Thin Lens Equation 1/f = 1/d_o + 1/d_i, magnification M = -d_i/d_o, and sensor Field of View FOV = 2 arctan(W / 2f)',
      'Aperture f-stops N = f/D, Hyperfocal Distance H = f²/(N·c) + f, and Circle of Confusion (CoC) bokeh disc diameter',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Ask the student to explain physically why Total Internal Reflection (TIR) can only occur when light travels from a higher refractive index n₁ into a lower refractive index n₂ (and what happens at θ₁ > θ_c), AND why dielectric surfaces like water or glass obey Schlick’s Fresnel curve (transparent head-on yet mirror-reflective at grazing angles).',
      q2CalculationFocus:
        'Give the student BOTH (a) an Inverse-Square Law lighting distance change to calculate the new intensity percentage and exact f-stop compensation AND (b) a Snell’s Law / critical angle θ_c or Thin Lens 1/f = 1/d_o + 1/d_i calculation.',
      q3AppliedScenarioFocus:
        'Present a real-world After Effects 3D Camera / DaVinci Resolve Z-Depth Bokeh scenario: compare a 50mm f/1.4 lens against a 50mm f/5.6 lens (or a 100mm f/2.8 lens) focused on a subject at 2 m. Ask the student to calculate the entrance pupil diameter D = f/N and explain mathematically via the Circle of Confusion formula c_blur ∝ f² / N how changing focal length f versus f-number N scales background bokeh blur and Hyperfocal Distance H.',
    },
    gradingRubric: [
      'Q1 must clearly state that sin θ₂ = (n₁/n₂)sin θ₁ can only exceed 1.0 when n₁ > n₂ at θ₁ > arcsin(n₂/n₁), and explain how F(θ) = F₀ + (1-F₀)(1-cosθ)⁵ rises from F₀ at θ=0° to 100% as cosθ → 0.',
      'Q2 must show exact arithmetic for the Inverse-Square intensity ratio (d₁/d₂)², f-stop change -2 log₂(d₂/d₁), and the Snell / Thin-Lens equation.',
      'Q3 must compute entrance pupil D = f/N accurately and explain why bokeh CoC and Hyperfocal Distance scale linearly with 1/N but quadratically with focal length f².',
    ],
  },
};
