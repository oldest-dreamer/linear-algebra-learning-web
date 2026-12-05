import { ChapterContent } from '../../types/curriculum';
import { getChapterMeta } from '../curriculumMap';

export const ch08Content: ChapterContent = {
  meta: getChapterMeta(8)!,
  overview:
    'In Chapter 7 you saw how the 2D rotation matrix R(theta) uses cos(theta) and sin(theta) to rotate the coordinate grid. In Chapter 8 we master the geometry and behavior of trigonometric and non-linear functions from the ground up: why computer graphics and calculus use radians instead of degrees, how the Unit Circle projects onto continuous sin(x), cos(x), and tan(x) waves, why programming languages provide atan2(y, x) to avoid quadrant ambiguity and division-by-zero crashes, how the four sliders A*sin(Bx + C) + D control every oscillation in After Effects and physics, why tan(x) explodes along vertical asymptotes, and how DaVinci Resolve\'s Gamma wheel uses the power curve y = x^gamma to sculpt midtones.',
  learningObjectives: [
    'Convert fluently between degrees and radians (pi rad = 180 deg), locate any angle on the Unit Circle, and explain why tan(theta) = sin(theta)/cos(theta) and why atan2(y, x) resolves full 360-degree quadrants.',
    'Analyze and graph transformed periodic waves f(x) = A*sin(Bx + C) + D (and cos/tan) by extracting Amplitude |A|, Period T = 2*pi/|B| (or pi/|B| for tan), Phase Shift -C/B, and Vertical Midline D.',
    'Compute the exact vertical asymptotes x = (pi/2 + k*pi - C)/B of transformed tangent functions and use angle-addition identities cos(alpha+beta) and sin(alpha+beta) to prove the 2D rotation matrix.',
    'Compare distinct function families on the same axes—trigonometric waves, quadratics ax^2+bx+c, exponential decay A*e^(-kx), and DaVinci Resolve gamma curves y = x^gamma on [0, 1].'
  ],
  sections: [
    {
      id: 'ch08-sec01',
      title: '1. Radians, the Unit Circle & Why Programmers Use atan2(y, x)',
      summary: 'Measuring angles by actual arc length on a radius-1 circle, projecting coordinates onto sin and cos, and solving the 2-quadrant blind spot of arctan.',
      paragraphs: [
        'Why are there $360^\\circ$ in a circle? Only because ancient Babylonian astronomers used a base-60 number system. In mathematics, physics, C++ `<cmath>`, Python `math`, and After Effects expressions, the natural unit of angle is the Radian: the actual arc length traced along the circumference of a Unit Circle (a circle of radius $r = 1$ centered at the origin). Since a circle of radius $1$ has total circumference $2\\pi r = 2\\pi$, one full revolution is $2\\pi\\text{ radians} = 360^\\circ$, and a half turn is $\\pi\\text{ radians} = 180^\\circ$.',
        'As a point $P$ travels counterclockwise around the Unit Circle $x^2 + y^2 = 1$ at angle $\\theta$ from the positive $x$-axis, its horizontal coordinate is defined as $\\cos(\\theta) = x$ and its vertical coordinate is defined as $\\sin(\\theta) = y$. By the Pythagorean Theorem on that right triangle inside the unit circle, we immediately get the most important identity in trigonometry: $\\cos^2(\\theta) + \\sin^2(\\theta) = 1$. The slope of the radius line from $(0,0)$ to $(\\cos\\theta, \\sin\\theta)$ is $\\tan(\\theta) = \\frac{\\sin(\\theta)}{\\cos(\\theta)} = \\frac{y}{x}$.',
        'Now suppose a game character or After Effects layer is at $(0,0)$ and wants to aim toward a target at $(x, y) = (-3, -3)$ in Quadrant III. If you compute $\\arctan(y/x) = \\arctan((-3)/(-3)) = \\arctan(1)$, the minus signs cancel out and `atan(1)` returns $+\\frac{\\pi}{4}$ ($+45^\\circ$ in Quadrant I)—pointing $180^\\circ$ in the exact WRONG direction! Worse, if $x = 0$, $y/x$ divides by zero! That is why every standard library provides the two-argument function `atan2(y, x)`: by passing $y$ and $x$ separately, `atan2` inspects the signs of BOTH coordinates and returns the exact unambiguous angle in $(-\\pi, \\pi]$ across all four quadrants without ever dividing by zero.'
      ],
      keyFormulas: [
        {
          label: 'Radian-Degree Conversion & Unit Circle Coordinates',
          latex: '\\theta_{\\text{rad}} = \\theta_{\\text{deg}} \\cdot \\frac{\\pi}{180^\\circ}, \\qquad (x, y) = (\\cos\\theta,\\, \\sin\\theta), \\qquad \\cos^2\\theta + \\sin^2\\theta = 1',
          explanation: 'Pi radians equals 180 degrees. On the unit circle, x is cos(theta) and y is sin(theta).'
        },
        {
          label: 'Tangent Slope & Four-Quadrant atan2(y, x)',
          latex: '\\tan(\\theta) = \\frac{\\sin\\theta}{\\cos\\theta} = \\frac{y}{x}\\; (\\cos\\theta \\neq 0), \\qquad \\operatorname{atan2}(y, x) \\in (-\\pi, \\pi]',
          explanation: 'Unlike single-argument atan(y/x) which is trapped in (-pi/2, pi/2), atan2(y, x) preserves the signs of both x and y.'
        }
      ],
      realWorldCallout: {
        domain: 'After Effects Auto-Orient Expressions & Game Engine Aiming',
        headline: 'Why Every LookAt Expression Uses Math.atan2(dy, dx)',
        body: 'In an After Effects expression to make an arrow layer point toward a target layer, writing `radToDeg(Math.atan2(dy, dx))` works across a full 360-degree orbit. Notice the argument order in C++, Python, and JavaScript: `atan2(y, x)` always takes vertical `y` FIRST and horizontal `x` SECOND (matching rise-over-run y/x).'
      },
      interactivePrompt: 'In Tab 1 (Unit Circle ↔ Wave) of the Trig & Function Lab above, drag the gold dot around all four quadrants of the Unit Circle and watch how cos(θ), sin(θ), tan(θ), and atan2(y, x) update in real time.'
    },
    {
      id: 'ch08-sec02',
      title: '2. Wave Transformations: The Four Sliders of f(x) = A sin(Bx + C) + D',
      summary: 'How Amplitude (A), Frequency/Period (B), Phase Shift (C), and Vertical Offset (D) sculpt any periodic oscillation.',
      paragraphs: [
        'When we unroll the vertical height $\\sin(x)$ of the rotating Unit Circle point as a function of angle $x$, we get the classic sine wave oscillating smoothly between $-1$ and $+1$ and repeating every $2\\pi$ radians. Likewise, unrolling the horizontal coordinate $\\cos(x)$ gives the cosine wave, which starts at its peak $\\cos(0) = 1$ (since $\\cos(x) = \\sin(x + \\frac{\\pi}{2})$, a cosine wave is literally a sine wave shifted left by $90^\\circ$).',
        'In engineering, audio synthesis, and motion graphics, we control every wave using four parameter sliders in the master equation $f(x) = A\\sin(Bx + C) + D$: (1) $|A|$ is the Amplitude—half the vertical distance from trough to peak (if $A < 0$, the wave also flips upside down); (2) $B$ is the Angular Frequency multiplier—it speeds up the internal clock by $B$, compressing the horizontal Period from $2\\pi$ to $T = \\frac{2\\pi}{|B|}$; (3) $C$ is the Phase angle—setting the inside argument $Bx + C = 0$ reveals the exact horizontal Phase Shift $x = -\\frac{C}{B}$ (positive $C$ shifts the wave LEFT); and (4) $D$ is the Vertical Offset—shifting the center midline from $y = 0$ to $y = D$ so the wave oscillates between $[D - |A|,\\; D + |A|]$.',
        'Understanding the difference between "same graph family with different numbers" (comparing two sine waves with different $A, B, C, D$) and "different graph families" (comparing $\\sin(x)$ against $\\tan(x)$ or $e^{-kx}$) is essential: changing $A, B, C, D$ stretches and slides the wave accordion-style without changing its fundamental sinusoidal wave shape.'
      ],
      keyFormulas: [
        {
          label: 'Master Sinusoidal Wave Equation & Range',
          latex: 'f(x) = A\\sin(Bx + C) + D \\implies y \\in \\big[D - |A|,\\; D + |A|\\big]',
          explanation: 'The wave oscillates symmetrically by amplitude |A| above and below the horizontal midline y = D.'
        },
        {
          label: 'Period T and Horizontal Phase Shift',
          latex: 'T_{\\sin, \\cos} = \\frac{2\\pi}{|B|}, \\qquad x_{\\text{shift}} = -\\frac{C}{B} \\quad (\\text{where } Bx + C = 0)',
          explanation: 'Doubling B halves the wavelength period T. Always factor B out of (Bx + C) = B(x + C/B) to read the true horizontal shift -C/B.'
        }
      ],
      realWorldCallout: {
        domain: 'After Effects Expressions & Procedural Motion',
        headline: 'Every Floating UI Card, Pendulum & Wave Warp Is A*sin(B*time + C) + D',
        body: 'In After Effects, writing `amp * Math.sin(freq * 2 * Math.PI * time + phase) + value` on a layer\'s Y-position creates an endlessly looping zero-keyframe hover animation. Multiplying by an exponential decay `Math.exp(-decay * time)` turns it into a realistic spring bounce!'
      },
      interactivePrompt: 'Switch to Tab 2 (Same Graph, Different Numbers) in the Lab above, overlay Wave 1, Wave 2, and Wave 3, and drag sliders A, B, C, and D with the Hint Overlay ON to see the Period bracket T and midline D.'
    },
    {
      id: 'ch08-sec03',
      title: '3. Tangent Asymptotes & Proving the 2D Rotation Matrix from Trig Identities',
      summary: 'Why division by cos(x) = 0 creates infinite vertical asymptotes every pi radians—and how angle-addition formulas prove Chapter 7\'s rotation matrix.',
      paragraphs: [
        'Unlike $\\sin(x)$ and $\\cos(x)$, which stay bounded between $[-1, 1]$ forever, the tangent function $\\tan(x) = \\frac{\\sin(x)}{\\cos(x)}$ has a denominator that repeatedly hits zero! Whenever $\\cos(x) = 0$—which happens at $x = \\frac{\\pi}{2}, \\frac{3\\pi}{2}, -\\frac{\\pi}{2}$, or generally $x = \\frac{\\pi}{2} + k\\pi$ for any integer $k \\in \\mathbb{Z}$—dividing a non-zero numerator ($\\sin = \\pm 1$) by a number approaching $0$ causes $\\tan(x)$ to shoot off to $+\\infty$ on the left and $-\\infty$ on the right. These vertical boundary lines are called Vertical Asymptotes. Furthermore, because $\\tan(x + \\pi) = \\frac{-\\sin x}{-\\cos x} = \\tan(x)$, the fundamental period of $\\tan(x)$ is $\\pi$ (half the period of $\\sin$ and $\\cos$!), so $\\tan(Bx + C)$ has period $T_{\\tan} = \\frac{\\pi}{|B|}$.',
        'To find the vertical asymptotes of any transformed tangent curve $y = A\\tan(Bx + C) + D$, simply set the inner argument equal to the standard asymptote locations: $Bx + C = \\frac{\\pi}{2} + k\\pi$, and solve for $x$: $x = \\frac{\\pi/2 + k\\pi - C}{B}$.',
        'Before leaving pure trigonometry, let\'s connect Chapter 8 directly back to Chapter 7\'s 2D rotation matrix using the Angle-Addition Identities: $\\cos(\\alpha + \\theta) = \\cos\\alpha\\cos\\theta - \\sin\\alpha\\sin\\theta$ and $\\sin(\\alpha + \\theta) = \\sin\\alpha\\cos\\theta + \\cos\\alpha\\sin\\theta$. If a vector $\\vec{v}$ starts at polar radius $r$ and angle $\\alpha$, its initial coordinates are $x = r\\cos\\alpha$ and $y = r\\sin\\alpha$. Rotating $\\vec{v}$ by angle $\\theta$ changes its angle to $\\alpha + \\theta$, so its new coordinates are $x\' = r\\cos(\\alpha + \\theta) = (r\\cos\\alpha)\\cos\\theta - (r\\sin\\alpha)\\sin\\theta = x\\cos\\theta - y\\sin\\theta$, and $y\' = r\\sin(\\alpha + \\theta) = x\\sin\\theta + y\\cos\\theta$—which is the exact matrix product $\\begin{bmatrix} \\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta \\end{bmatrix}\\begin{bmatrix} x \\\\ y \\end{bmatrix}$!'
      ],
      keyFormulas: [
        {
          label: 'Tangent Period & Vertical Asymptote Formula',
          latex: 'y = A\\tan(Bx + C) + D \\implies T_{\\tan} = \\frac{\\pi}{|B|}, \\qquad x_{\\text{asymptote}} = \\frac{\\frac{\\pi}{2} + k\\pi - C}{B} \\; (k \\in \\mathbb{Z})',
          explanation: 'Vertical asymptotes occur wherever the cosine denominator cos(Bx + C) equals zero.'
        },
        {
          label: 'Angle-Addition Identities (Algebraic Proof of 2D Rotation Matrix)',
          latex: '\\begin{aligned} \\cos(\\alpha + \\theta) &= \\cos\\alpha\\cos\\theta - \\sin\\alpha\\sin\\theta \\\\ \\sin(\\alpha + \\theta) &= \\sin\\alpha\\cos\\theta + \\cos\\alpha\\sin\\theta \\end{aligned} \\iff \\begin{bmatrix} x\' \\\\ y\' \\end{bmatrix} = \\begin{bmatrix} \\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta \\end{bmatrix}\\begin{bmatrix} x \\\\ y \\end{bmatrix}',
          explanation: 'Substituting x = r*cos(alpha) and y = r*sin(alpha) into the angle-addition formulas yields the 2x2 rotation matrix.'
        }
      ],
      realWorldCallout: {
        domain: '3D Perspective Projection Cameras (FOV = tan(theta / 2))',
        headline: 'Why a 180-Degree Field-of-View Camera Crashes the Projection Matrix',
        body: 'In OpenGL, DirectX, Unreal, and DaVinci Fusion 3D cameras, the perspective focal length is computed as f = 1 / tan(FOV / 2). As you crank the camera Field of View (FOV) toward 180 degrees (pi radians), FOV/2 approaches pi/2—hitting the vertical asymptote of tan(pi/2) and squishing the 3D frustum to zero!'
      }
    },
    {
      id: 'ch08-sec04',
      title: '4. Multi-Function Families & DaVinci Resolve Gamma Curves ($y = x^\\gamma$)',
      summary: 'Comparing periodic waves, parabolic quadratics, exponential damping envelopes, and color-grading power curves on the same coordinate canvas.',
      paragraphs: [
        'A key skill in visual mathematics and shader programming is recognizing how different function families behave when plotted together: (1) Trigonometric functions ($\\sin, \\cos$) oscillate boundedly forever; (2) Quadratic polynomials $f(x) = ax^2 + bx + c$ form a U-shaped parabola with a single vertex at $x = -\\frac{b}{2a}$ (used for constant-acceleration gravity arcs $y(t) = y_0 + v_0 t - \\frac{1}{2}gt^2$); and (3) Exponential decay $f(x) = Ae^{-kx}$ drops rapidly from $A$ at $x=0$ toward a horizontal asymptote $y = 0$ as $x \\to \\infty$.',
        'Now consider a fourth function family used every single day by colorists in DaVinci Resolve and shader artists: the Power / Gamma Curve $y = x^\\gamma$ defined on normalized pixel luminance $x \\in [0, 1]$, where $x = 0$ is pure black, $x = 1$ is pure white, and $x = 0.5$ is $50\\%$ mid-gray. Notice the mathematical magic of $0$ and $1$ under any positive exponent $\\gamma > 0$: $0^\\gamma = 0$ and $1^\\gamma = 1$! That means no matter how you turn the Gamma wheel $\\gamma$, pure black stays anchored at $0$ and pure white stays anchored at $1$ without clipping.',
        'What happens in between at mid-gray $x = 0.5$? If $\\gamma = 1$, $y = x^1 = x$ is a straight $45^\\circ$ linear diagonal. If $\\gamma < 1$ (say $\\gamma = 0.5$, square root), then $0.5^{0.5} \\approx 0.707 > 0.5$, so the curve bows UPWARD into an arch that lifts shadows and midtones while keeping highlights at $1.0$. Conversely, if $\\gamma > 1$ (say $\\gamma = 2.0$), then $0.5^2 = 0.25 < 0.5$, bowing the curve DOWNWARD to deepen midtones and add contrast!'
      ],
      keyFormulas: [
        {
          label: 'DaVinci Resolve Normalized Power / Gamma Curve on [0, 1]',
          latex: 'y = x^\\gamma \\quad (x \\in [0, 1],\\; \\gamma > 0) \\implies 0^\\gamma = 0,\\quad 1^\\gamma = 1,\\quad (0.5)^\\gamma = \\begin{cases} > 0.5 & \\text{if } \\gamma < 1 \\text{ (lifts midtones)} \\\\ < 0.5 & \\text{if } \\gamma > 1 \\text{ (darkens midtones)} \\end{cases}',
          explanation: 'Anchors black (0,0) and white (1,1) while smoothly bending intermediate midtone values.'
        },
        {
          label: 'Full Lift / Gamma / Gain Color Grading Transfer Function',
          latex: 'y = \\Big( \\text{Gain} \\cdot (x + \\text{Lift} \\cdot (1 - x)) \\Big)^{1 / \\gamma_{\\text{wheel}}}',
          explanation: 'Lift shifts the black point at x=0, Gain pivots the white point slope at x=1, and Gamma bends the midtone arch.'
        }
      ],
      realWorldCallout: {
        domain: 'DaVinci Resolve Color Wheels & sRGB / Rec.709 Display Encoding',
        headline: 'Why the Gamma Wheel Bends Midtones Without Clipping Black or White',
        body: 'In DaVinci Resolve\'s primary color wheels, Lift adds an offset weighted toward shadows, Gain multiplies the linear slope (scaling white at x=1), and Gamma adjusts the exponent in y = x^gamma. Because 0^gamma = 0 and 1^gamma = 1, a colorist can brighten a dark interview face in the midtones (x ~ 0.3–0.6) without blowing out a bright window at x = 1.0!'
      },
      interactivePrompt: 'Switch to Tab 3 (Multi-Function & Gamma Overlay) in the Lab above, drag the yellow DaVinci Gamma slider γ between 0.25 and 2.20, and watch the curve bow inside the yellow [0, 1] luminance box while (0,0) and (1,1) stay locked.'
    }
  ],
  workedExamples: [
    {
      id: 'ch08-ex01',
      title: 'Extracting Amplitude, Period, Phase Shift & Range from a Wave Equation',
      sourceStyle: 'Varsity Pre-Calculus & Engineering Signal Analysis',
      problemStatement:
        'Given the oscillating motion function $f(t) = -3\\sin\\!\\left(4t - \\pi\\right) + 2$, determine its (a) Amplitude, (b) Period $T$, (c) Horizontal Phase Shift, and (d) Minimum and Maximum output range.',
      givenData: [
        'Function: $f(t) = A\\sin(Bt + C) + D$ with $A = -3,\\; B = 4,\\; C = -\\pi,\\; D = 2$'
      ],
      steps: [
        {
          stepTitle: 'Step 1 — Amplitude and Vertical Range',
          explanation:
            'The amplitude is the absolute value $|A| = |-3| = 3$ (the negative sign reflects the wave vertically across the midline $y = D = 2$).',
          latex: '\\text{Amplitude} = |-3| = 3, \\qquad \\text{Range} = [D - |A|,\\; D + |A|] = [2 - 3,\\; 2 + 3] = [-1,\\; 5]'
        },
        {
          stepTitle: 'Step 2 — Compute the Period T',
          explanation:
            'Divide the fundamental period $2\\pi$ of sine by $|B| = 4$.',
          latex: 'T = \\frac{2\\pi}{|B|} = \\frac{2\\pi}{4} = \\frac{\\pi}{2}\\text{ radians}'
        },
        {
          stepTitle: 'Step 3 — Compute the Horizontal Phase Shift',
          explanation:
            'Set the inside argument $4t - \\pi = 0$ (or factor $4(t - \\frac{\\pi}{4})$) to find where the cycle starts.',
          latex: '4t - \\pi = 0 \\implies t_{\\text{shift}} = -\\frac{C}{B} = +\\frac{\\pi}{4}\\; (\\text{shifted right by } \\pi/4)'
        }
      ],
      finalAnswer: 'Amplitude = 3, Period T = pi/2, Phase Shift = +pi/4 (right), Range = [-1, 5].',
      takeaway: 'Never read C alone as the horizontal shift—always divide -C by B!'
    },
    {
      id: 'ch08-ex02',
      title: 'Finding the Period and Exact Vertical Asymptotes of a Transformed Tangent',
      sourceStyle: 'Trigonometric Graphs & Asymptote Analysis',
      problemStatement:
        'Find the fundamental period $T$ and the general formula for all vertical asymptotes of the function $y = 2\\tan\\!\\left(3x - \\frac{\\pi}{2}\\right)$. Also list the first two positive vertical asymptotes ($x > 0$).',
      givenData: [
        'Tangent parameters: $A = 2,\\; B = 3,\\; C = -\\frac{\\pi}{2}$'
      ],
      steps: [
        {
          stepTitle: 'Step 1 — Compute the Tangent Period T = pi / |B|',
          explanation:
            'Because $\\tan(\\theta)$ repeats every $\\pi$ radians (not $2\\pi$), divide $\\pi$ by $|B| = 3$.',
          latex: 'T = \\frac{\\pi}{|3|} = \\frac{\\pi}{3}'
        },
        {
          stepTitle: 'Step 2 — Set the Inner Argument Equal to pi/2 + k*pi',
          explanation:
            'Standard $\\tan(\\theta)$ has vertical asymptotes where $\\cos(\\theta) = 0$, namely $\\theta = \\frac{\\pi}{2} + k\\pi$ for $k \\in \\mathbb{Z}$.',
          latex: '3x - \\frac{\\pi}{2} = \\frac{\\pi}{2} + k\\pi \\implies 3x = \\pi + k\\pi = (k + 1)\\pi \\implies x = \\frac{(k+1)\\pi}{3}'
        },
        {
          stepTitle: 'Step 3 — List the First Two Positive Asymptotes',
          explanation:
            'Plug in $k = 0$ and $k = 1$ to obtain the first two positive values of $x$.',
          latex: 'k = 0 \\implies x_1 = \\frac{\\pi}{3}, \\qquad k = 1 \\implies x_2 = \\frac{2\\pi}{3}'
        }
      ],
      finalAnswer: 'Period T = pi/3; vertical asymptotes occur at x = n*pi/3 for all integers n, with first two positive asymptotes at x = pi/3 and x = 2*pi/3.',
      takeaway: 'Notice the spacing between consecutive vertical asymptotes (2pi/3 - pi/3 = pi/3) always equals the tangent period T = pi/|B|.'
    },
    {
      id: 'ch08-ex03',
      title: 'Why atan2(y, x) Beats atan(y/x) in Quadrant III',
      sourceStyle: 'Computer Graphics & Robotics Orientation Math',
      problemStatement:
        'A 2D camera at the origin $(0,0)$ needs to rotate to face an object at $(x, y) = (-3, -3)$ in Quadrant III. Compare the angle returned by single-argument $\\arctan(y/x)$ against two-argument $\\operatorname{atan2}(y, x)$ in both radians and degrees.',
      givenData: [
        'Target vector: $(x, y) = (-3, -3)$ in Quadrant III ($x < 0, y < 0$)'
      ],
      steps: [
        {
          stepTitle: 'Step 1 — Evaluate Single-Argument arctan(y / x)',
          explanation:
            'Dividing $y/x = (-3)/(-3) = +1$ destroys the two negative signs. Because $\\arctan$ only outputs angles in $(-\\frac{\\pi}{2}, \\frac{\\pi}{2})$, it assumes the point is at $(+3, +3)$ in Quadrant I.',
          latex: '\\arctan\\!\\left(\\frac{-3}{-3}\\right) = \\arctan(1) = +\\frac{\\pi}{4}\\text{ rad} = +45^\\circ \\quad (\\text{180}^\\circ \\text{ wrong!})'
        },
        {
          stepTitle: 'Step 2 — Evaluate Two-Argument atan2(y, x)',
          explanation:
            'Because `atan2(-3, -3)` sees $x < 0$ and $y < 0$, it subtracts $\\pi$ from $\\arctan(1)$ to place the angle correctly in Quadrant III.',
          latex: '\\operatorname{atan2}(-3, -3) = \\arctan(1) - \\pi = -\\frac{3\\pi}{4}\\text{ rad} = -135^\\circ \\; (\\text{or } +225^\\circ)'
        }
      ],
      finalAnswer: 'atan(y/x) gives +pi/4 (+45 deg, Quadrant I), whereas atan2(y, x) gives -3pi/4 (-135 deg / 225 deg, Quadrant III).',
      takeaway: 'Always use atan2(y, x) when converting Cartesian coordinates (x, y) into an angle.'
    },
    {
      id: 'ch08-ex04',
      title: 'DaVinci Resolve Gamma Curve Midtone Calculation',
      sourceStyle: 'Color Science & Shader Transfer Functions',
      problemStatement:
        'A colorist in DaVinci Resolve applies a pure Gamma power curve $y = x^\\gamma$ to a normalized grayscale gradient $x \\in [0, 1]$ using exponent $\\gamma = 0.5$. Compute the output luminance $y$ at (a) pure black $x = 0$, (b) deep shadow $x = 0.25$, and (c) pure white $x = 1.0$.',
      givenData: [
        'Transfer curve: $y = x^{0.5} = \\sqrt{x}$ for $x \\in [0, 1]$'
      ],
      steps: [
        {
          stepTitle: 'Step 1 — Evaluate Endpoints x = 0 and x = 1',
          explanation:
            'Zero and one raised to any positive power remain unchanged.',
          latex: 'y(0) = 0^{0.5} = 0.0, \\qquad y(1) = 1^{0.5} = 1.0'
        },
        {
          stepTitle: 'Step 2 — Evaluate Shadow Input x = 0.25',
          explanation:
            'Taking the square root of $0.25 = \\frac{1}{4}$ lifts the $25\\%$ shadow pixel all the way up to $50\\%$ mid-gray!',
          latex: 'y(0.25) = (0.25)^{0.5} = \\sqrt{0.25} = 0.50'
        }
      ],
      finalAnswer: 'y(0) = 0.0, y(0.25) = 0.50, and y(1.0) = 1.0.',
      takeaway: 'Gamma exponents gamma < 1 lift dark tones dramatically while keeping the 0.0 black floor and 1.0 white ceiling untouched.'
    }
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'C++20 Oscillator Sampler, Safe atan2 Aiming & DaVinci Gamma 1D LUT Generator',
      filename: 'trig_and_gamma.cpp',
      code: `#include <iostream>
#include <cmath>
#include <iomanip>
#include <limits>

// 1. Evaluate f(x) = A * sin(B*x + C) + D
double sampleSineWave(double x, double A, double B, double C, double D) {
    return A * std::sin(B * x + C) + D;
}

// 2. Asymptote-safe tangent sampler: returns NaN if within epsilon of cos(Bx+C) == 0
double sampleSafeTan(double x, double A, double B, double C, double D) {
    double arg = B * x + C;
    double c = std::cos(arg);
    if (std::abs(c) < 1e-6) {
        return std::numeric_limits<double>::quiet_NaN(); // Vertical asymptote!
    }
    return A * (std::sin(arg) / c) + D;
}

// 3. DaVinci Resolve Lift / Gamma / Gain evaluator on normalized x in [0, 1]
double evaluateGammaCurve(double x, double gamma) {
    double clamped = std::max(0.0, std::min(1.0, x));
    return std::pow(clamped, gamma);
}

int main() {
    std::cout << std::fixed << std::setprecision(3);

    // Quadrant III aiming check with std::atan2(y, x)
    double angleRad = std::atan2(-3.0, -3.0);
    double angleDeg = angleRad * 180.0 / M_PI;
    std::cout << "atan2(-3, -3) = " << angleRad << " rad (" << angleDeg << " deg)\\n";

    // Sample 1D Gamma LUT for gamma = 0.5
    std::cout << "DaVinci 1D Gamma LUT (gamma = 0.5):\\n";
    for (int i = 0; i <= 4; ++i) {
        double x = i * 0.25;
        std::cout << "  in=" << x << " -> out=" << evaluateGammaCurve(x, 0.5) << "\\n";
    }
    return 0;
}`,
      compilerNotes: 'Compile with: g++ -std=c++20 -O2 trig_and_gamma.cpp -o trig_and_gamma',
      annotations: [
        {
          lines: '12-19',
          title: 'Guarding Against Tangent Vertical Asymptotes',
          explanation: 'Because floating-point pi/2 has slight rounding error, checking std::abs(std::cos(arg)) < 1e-6 catches vertical asymptotes cleanly before huge spike artifacts occur.'
        },
        {
          lines: '31-33',
          title: 'Four-Quadrant std::atan2(y, x)',
          explanation: 'Passing y = -3.0 first and x = -3.0 second returns -2.356 rad (-135 deg) in Quadrant III.'
        }
      ]
    },
    {
      language: 'python',
      label: 'Python 3.12 Wave Parameter Analyzer, Asymptote Locator & Gamma LUT Profiler',
      filename: 'trig_and_gamma.py',
      code: `import math

def analyze_wave(A: float, B: float, C: float, D: float, fn_type: str = "sin") -> dict:
    period = (math.pi if fn_type == "tan" else 2 * math.pi) / abs(B)
    phase_shift = -C / B
    info = {
        "amplitude": abs(A) if fn_type != "tan" else None,
        "period_rad": round(period, 4),
        "phase_shift_rad": round(phase_shift, 4),
        "midline_D": D,
    }
    if fn_type == "tan":
        # First 3 vertical asymptotes for k = 0, 1, 2
        info["asymptotes"] = [round((math.pi / 2 + k * math.pi - C) / B, 4) for k in range(3)]
    else:
        info["range"] = (D - abs(A), D + abs(A))
    return info

def generate_gamma_lut(gamma: float, steps: int = 5) -> list[tuple[float, float]]:
    return [(round(i / (steps - 1), 2), round((i / (steps - 1)) ** gamma, 4)) for i in range(steps)]

if __name__ == "__main__":
    print("Sine wave analysis:", analyze_wave(A=-3, B=4, C=-math.pi, D=2, fn_type="sin"))
    print("Tangent asymptotes:", analyze_wave(A=2, B=3, C=-math.pi/2, D=0, fn_type="tan"))
    print("Gamma 0.5 LUT:", generate_gamma_lut(0.5))`,
      compilerNotes: 'Run with: python3 trig_and_gamma.py',
      annotations: [
        {
          lines: '3-17',
          title: 'Automated Period, Phase Shift & Asymptote Extractor',
          explanation: 'Automatically switches between 2*pi/|B| for sin/cos and pi/|B| for tan, and computes exact asymptote locations (pi/2 + k*pi - C)/B.'
        },
        {
          lines: '19-20',
          title: 'Normalized 1D Gamma Lookup Table (LUT)',
          explanation: 'Precomputing x**gamma across evenly spaced normalized steps in [0, 1] is how GPU color shaders accelerate grading via 1D textures.'
        }
      ]
    }
  ],
  practiceQuestions: [
    {
      id: 'ch08-q01',
      number: 1,
      title: 'Converting Radians to Degrees on the Unit Circle',
      category: 'Radians & Unit Circle',
      prompt:
        'Convert the radian angle $\\theta = \\frac{5\\pi}{4}\\text{ radians}$ into degrees.',
      placeholder: 'e.g. 225',
      expectedKeywords: ['225'],
      acceptedAnswers: ['225', '225 deg', '225°', '225.0'],
      hint1: {
        title: 'Hint 1 — Replace pi Radians with 180 Degrees',
        nudge: 'Since pi radians = 180 degrees, multiply 5/4 by 180 (or click the 5π/4 preset button in Tab 1 of the Trig Lab).',
        labActionLabel: 'Select 5π/4 on Unit Circle Lab'
      },
      hint2: {
        title: 'Hint 2 — Compute 5 * (180 / 4)',
        skeleton: '$\\frac{5\\pi}{4} \\cdot \\frac{180^\\circ}{\\pi} = 5 \\times 45^\\circ = ?$',
        latex: '5 \\times 45^\\circ = 225^\\circ'
      },
      fullSolution: {
        explanation:
          'Substituting pi rad = 180 deg gives (5 * 180) / 4 = 5 * 45 = 225 degrees (in Quadrant III).',
        latex: '\\frac{5\\pi}{4} \\cdot \\frac{180^\\circ}{\\pi} = 225^\\circ',
        finalValue: '225'
      }
    },
    {
      id: 'ch08-q02',
      number: 2,
      title: 'Computing the Period T of a Transformed Sine Wave',
      category: 'Wave Sliders & Period',
      prompt:
        'What is the period $T$ (in radians, expressed in terms of `pi` such as `pi/2` or as a decimal) of the wave $f(x) = 4\\sin(4x - \\pi) + 1$?',
      placeholder: 'e.g. pi/2',
      expectedKeywords: ['pi/2'],
      acceptedAnswers: ['pi/2', 'π/2', '0.5pi', '0.5*pi', '1.57', '1.571', '1.5708'],
      hint1: {
        title: 'Hint 1 — Identify the Frequency Multiplier B',
        nudge: 'In f(x) = A*sin(Bx + C) + D, only B affects the horizontal period T. Set B = 4 in Tab 2 of the Trig Lab and turn on the Hint Overlay.',
        labActionLabel: 'Show Period Bracket T in Lab'
      },
      hint2: {
        title: 'Hint 2 — Apply T = 2*pi / |B|',
        skeleton: '$T = \\frac{2\\pi}{|B|} = \\frac{2\\pi}{4} = ?$',
        latex: 'T = \\frac{2\\pi}{4} = \\frac{\\pi}{2}'
      },
      fullSolution: {
        explanation:
          'For sine and cosine waves, the period is T = 2*pi / |B|. With B = 4, T = 2*pi / 4 = pi/2 radians (~1.5708 rad).',
        latex: 'T = \\frac{2\\pi}{4} = \\frac{\\pi}{2}',
        finalValue: 'pi/2'
      }
    },
    {
      id: 'ch08-q03',
      number: 3,
      title: 'Finding the First Positive Vertical Asymptote of tan(2x)',
      category: 'Tangent Asymptotes',
      prompt:
        'The standard function $\\tan(x)$ has its first positive vertical asymptote at $x = \\frac{\\pi}{2}$. At what value of $x > 0$ (in terms of `pi`, e.g., `pi/4`) does the compressed function $y = \\tan(2x)$ have its first positive vertical asymptote?',
      placeholder: 'e.g. pi/4',
      expectedKeywords: ['pi/4'],
      acceptedAnswers: ['pi/4', 'π/4', '0.25pi', '0.25*pi', '0.785', '0.7854'],
      hint1: {
        title: 'Hint 1 — Set the Inside Argument Equal to pi/2',
        nudge: 'Tangent blows up whenever its input angle hits pi/2 (where cos = 0). Here the input angle is 2x.',
        labActionLabel: 'Highlight Tangent Asymptotes in Lab'
      },
      hint2: {
        title: 'Hint 2 — Solve 2x = pi/2',
        skeleton: '$2x = \\frac{\\pi}{2} \\implies x = ?$',
        latex: 'x = \\frac{\\pi}{4}'
      },
      fullSolution: {
        explanation:
          'Setting the inner argument 2x = pi/2 and dividing by 2 yields the first positive vertical asymptote at x = pi/4.',
        latex: '2x = \\frac{\\pi}{2} \\implies x = \\frac{\\pi}{4}',
        finalValue: 'pi/4'
      }
    },
    {
      id: 'ch08-q04',
      number: 4,
      title: 'Maximum Output Value of a Shifted Cosine Wave',
      category: 'Amplitude & Vertical Offset',
      prompt:
        'What is the maximum $y$-value reached by the wave $f(x) = -5\\cos(3x + 1) + 2$?',
      placeholder: 'Enter maximum y value',
      expectedKeywords: ['7'],
      acceptedAnswers: ['7', '7.0', '+7'],
      hint1: {
        title: 'Hint 1 — Combine the Midline D and Amplitude |A|',
        nudge: 'Cosine oscillates between -1 and +1, so -5*cos(...) oscillates between -5 and +5 around the midline D = 2.'
      },
      hint2: {
        title: 'Hint 2 — Evaluate D + |A|',
        skeleton: '$y_{\\max} = D + |A| = 2 + |-5| = ?$',
        latex: 'y_{\\max} = 2 + 5 = 7'
      },
      fullSolution: {
        explanation:
          'The wave has midline D = 2 and amplitude |A| = |-5| = 5, so its maximum value is D + |A| = 2 + 5 = 7 (reached whenever cos(3x + 1) = -1).',
        latex: 'y_{\\max} = D + |A| = 2 + |-5| = 7',
        finalValue: '7'
      }
    },
    {
      id: 'ch08-q05',
      number: 5,
      title: 'Four-Quadrant Aiming with atan2(y, x)',
      category: 'atan2 & Quadrants',
      prompt:
        'In C++, Python, or After Effects expressions, what angle in degrees (between $-180^\\circ$ and $+180^\\circ$) does `atan2(y, x)` return for the target vector $(x, y) = (0, -4)$ pointing straight down along the negative $y$-axis (so you call `atan2(-4, 0)`)?',
      placeholder: 'e.g. -90',
      expectedKeywords: ['-90'],
      acceptedAnswers: ['-90', '-90 deg', '-90°', '-90.0'],
      hint1: {
        title: 'Hint 1 — Locate (x=0, y=-4) on the Unit Circle Axes',
        nudge: 'Pointing straight down along the negative y-axis is a quarter turn clockwise from the positive x-axis.'
      },
      hint2: {
        title: 'Hint 2 — Convert -pi/2 Radians to Degrees',
        skeleton: '$\\operatorname{atan2}(-4, 0) = -\\frac{\\pi}{2}\\text{ rad} = ?^\\circ$',
        latex: '-\\frac{\\pi}{2} \\cdot \\frac{180^\\circ}{\\pi} = -90^\\circ'
      },
      fullSolution: {
        explanation:
          'Even though x = 0 would cause y/x to divide by zero in atan(y/x), atan2(-4, 0) safely identifies the negative y-axis and returns -pi/2 radians = -90 degrees.',
        latex: '\\operatorname{atan2}(-4, 0) = -\\frac{\\pi}{2}\\text{ rad} = -90^\\circ',
        finalValue: '-90'
      }
    },
    {
      id: 'ch08-q06',
      number: 6,
      title: 'DaVinci Resolve Gamma Curve Midtone Evaluation',
      category: 'Gamma Curves',
      prompt:
        'A DaVinci Resolve gamma transfer curve $y = x^\\gamma$ with exponent $\\gamma = 2.0$ is applied to an input mid-gray pixel of normalized luminance $x = 0.5$. What is the output luminance $y$?',
      placeholder: 'e.g. 0.25',
      expectedKeywords: ['0.25'],
      acceptedAnswers: ['0.25', '.25', '1/4'],
      hint1: {
        title: 'Hint 1 — Set Gamma = 2.0 in Tab 3 of the Lab',
        nudge: 'When gamma > 1, the power curve bows downward on [0, 1], darkening midtones.',
        labActionLabel: 'Inspect Gamma Curve on Tab 3'
      },
      hint2: {
        title: 'Hint 2 — Compute (0.5)^2',
        skeleton: '$y = (0.5)^{2.0} = ?$',
        latex: 'y = (0.5)^2 = 0.25'
      },
      fullSolution: {
        explanation:
          'Evaluating y = x^gamma at x = 0.5 and gamma = 2.0 gives (0.5)^2 = 0.25, darkening 50% mid-gray down to 25% while leaving black (0^2 = 0) and white (1^2 = 1) unchanged.',
        latex: 'y = (0.5)^2 = 0.25',
        finalValue: '0.25'
      }
    }
  ],
  miniProject: {
    title: 'Motion Oscillator & DaVinci Gamma Curve CLI Profiler',
    tagline: 'Build a C++20 & Python profiler that samples custom A*sin(Bx+C)+D motion curves, computes atan2 tangent headings, and generates a 10-step DaVinci Resolve 1D Gamma LUT.',
    overview:
      'Procedural animation engines (like After Effects expression evaluators) and color grading pipelines (like DaVinci Resolve 1D LUT generators) rely on fast, accurate evaluation of parameterized periodic waves, four-quadrant `atan2` headings, and normalized power curves $y = x^\\gamma$. In this mini-project, you will build a dual-purpose CLI profiler that analyzes any sinusoidal oscillator and exports a 1D Gamma Lookup Table.',
    specifications: [
      'Given user parameters (A, B, C, D), compute and print the exact Amplitude |A|, Period T = 2*pi/|B|, Phase Shift -C/B, and vertical range [D - |A|, D + |A|].',
      'Sample the oscillator over one full period and detect its peak and midline crossings.',
      'For a 2D circular/elliptical motion path (x(t) = R*cos(t), y(t) = R*sin(t)), compute the instantaneous velocity vector (vx, vy) = (-R*sin(t), R*cos(t)) and use `atan2(vy, vx)` to output the auto-orient heading angle in degrees.',
      'Generate and print a 10-step normalized 1D Gamma Lookup Table (LUT) on x in [0.0, 1.0] for any user-specified gamma exponent, confirming 0^gamma = 0 and 1^gamma = 1.'
    ],
    cppStarterCode: `#include <iostream>
#include <cmath>
#include <iomanip>

void profileOscillator(double A, double B, double C, double D) {
    double period = (2.0 * M_PI) / std::abs(B);
    double phaseShift = -C / B;
    std::cout << std::fixed << std::setprecision(3);
    std::cout << "=== Oscillator f(t) = " << A << "*sin(" << B << "t + " << C << ") + " << D << " ===\\n";
    std::cout << "Amplitude: " << std::abs(A) << " | Period T: " << period
              << " rad | Phase Shift: " << phaseShift << " rad\\n";
    std::cout << "Range: [" << (D - std::abs(A)) << ", " << (D + std::abs(A)) << "]\\n\\n";
}

void profileGammaLUT(double gamma) {
    std::cout << "=== DaVinci 1D Gamma LUT (gamma = " << gamma << ") ===\\n";
    for (int i = 0; i <= 10; ++i) {
        double x = i / 10.0;
        double y = std::pow(x, gamma);
        std::cout << "  x = " << std::setw(4) << x << " -> y = " << std::setw(6) << y << "\\n";
    }
}

int main() {
    profileOscillator(2.5, 2.0, -M_PI / 2.0, 1.0);
    profileGammaLUT(0.45);
    return 0;
}`,
    pythonStarterCode: `import math

def profile_oscillator(A: float, B: float, C: float, D: float) -> None:
    period = (2.0 * math.pi) / abs(B)
    phase_shift = -C / B
    print(f"=== Oscillator f(t) = {A}*sin({B}t + {C:.3f}) + {D} ===")
    print(f"Amplitude: {abs(A):.3f} | Period T: {period:.3f} rad | Phase Shift: {phase_shift:.3f} rad")
    print(f"Range: [{D - abs(A):.3f}, {D + abs(A):.3f}]\\n")

def profile_circular_auto_orient(radius: float = 100.0) -> None:
    print("=== Auto-Orient Heading Along Circular Path via atan2(vy, vx) ===")
    for deg in [0, 90, 180, 270]:
        t = math.radians(deg)
        vx, vy = -radius * math.sin(t), radius * math.cos(t)
        heading_deg = math.degrees(math.atan2(vy, vx))
        print(f"  Orbit angle {deg:3d} deg -> Tangent velocity ({vx:6.1f}, {vy:6.1f}) -> Heading: {heading_deg:6.1f} deg")
    print()

def profile_gamma_lut(gamma: float) -> None:
    print(f"=== DaVinci 1D Gamma LUT (gamma = {gamma}) ===")
    for i in range(11):
        x = i / 10.0
        print(f"  x = {x:4.1f} -> y = {x ** gamma:6.4f}")

if __name__ == "__main__":
    profile_oscillator(2.5, 2.0, -math.pi / 2.0, 1.0)
    profile_circular_auto_orient()
    profile_gamma_lut(0.45)`,
    testCases: [
      {
        id: 'ch08-tc01',
        input: 'Oscillator: A = 2.5, B = 2.0, C = -pi/2, D = 1.0',
        expectedOutput: 'Amplitude = 2.500 | Period T = 3.142 rad (pi) | Phase Shift = +0.785 rad (pi/4) | Range = [-1.500, 3.500]',
        rationale: 'Confirms T = 2*pi/2 = pi and horizontal phase shift -C/B = (pi/2)/2 = pi/4.'
      },
      {
        id: 'ch08-tc02',
        input: 'Auto-Orient Heading at Orbit Angle 180 deg (Leftmost Point (-R, 0) moving downward)',
        expectedOutput: 'Tangent velocity (0.0, -100.0) -> atan2(-100, 0) = -90.0 deg',
        rationale: 'At 180 deg counterclockwise, the tangent velocity points straight down (-90 deg), which atan2 handles without division by zero.'
      },
      {
        id: 'ch08-tc03',
        input: '1D Gamma LUT at Endpoints x = 0.0 and x = 1.0 for gamma = 0.45',
        expectedOutput: 'x = 0.0 -> y = 0.0000 | x = 1.0 -> y = 1.0000',
        rationale: 'Black and white endpoints remain pinned under any positive gamma exponent.'
      },
      {
        id: 'ch08-tc04',
        input: '1D Gamma LUT at Mid-Gray x = 0.5 for gamma = 0.45 vs gamma = 2.20',
        expectedOutput: 'gamma=0.45 -> y = 0.7320 (midtone lift) | gamma=2.20 -> y = 0.2176 (midtone darken)',
        rationale: 'Verifies opposite midtone curvature above and below gamma = 1.0.'
      }
    ],
    verificationChecklist: [
      {
        id: 'ch08-ck01',
        label: 'Wave Parameter & Phase Shift Extraction',
        verificationDetail: 'Verified Period T = 2*pi/|B| and Phase Shift = -C/B match the plotted wave peaks and zeroes.'
      },
      {
        id: 'ch08-ck02',
        label: 'Four-Quadrant atan2 Auto-Orient Verification',
        verificationDetail: 'Confirmed atan2(vy, vx) produces accurate headings across all 4 quadrants including vx = 0.'
      },
      {
        id: 'ch08-ck03',
        label: 'Tangent Vertical Asymptote Guard',
        verificationDetail: 'Verified safe handling of cos(Bx + C) == 0 vertical asymptotes.'
      },
      {
        id: 'ch08-ck04',
        label: 'Normalized 1D Gamma LUT Invariants',
        verificationDetail: 'Confirmed 0^gamma = 0, 1^gamma = 1, and midtone lift/darken behavior for gamma < 1 vs gamma > 1.'
      }
    ]
  },
  bossGateConfig: {
    bossTitle: 'Chapter 8 Boss Gate: Trig Graphs, Wave Sliders, Vertical Asymptotes & Gamma Curves',
    examinerPersona:
      'Professor E. Vance — Signal Processing, Motion Mathematics & Color Science Examiner. Demands exact radian expressions, careful phase-shift factoring (-C/B), and precise asymptote/atan2/gamma reasoning.',
    syllabusTopics: [
      'Radians vs. degrees (pi rad = 180 deg), Unit Circle definitions of sin, cos, tan, and four-quadrant atan2(y, x)',
      'Transformed wave parameters f(x) = A*sin(Bx + C) + D: Amplitude |A|, Period T = 2*pi/|B|, Phase Shift -C/B, and Vertical Midline D',
      'Tangent period T = pi/|B|, exact vertical asymptote equations Bx + C = pi/2 + k*pi, and angle-addition proof of 2D rotation matrices',
      'Comparing function families (trig, quadratic, exponential decay) and DaVinci Resolve gamma power curves y = x^gamma on [0, 1]'
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Ask the student to explain why single-argument atan(y/x) fails in Quadrants II and III (and when x = 0) compared to two-argument atan2(y, x), OR explain why tan(x) has vertical asymptotes every pi radians while sin(x) and cos(x) have none.',
      q2CalculationFocus:
        'Give an unseen transformed trigonometric equation f(x) = A*sin(Bx + C) + D or g(x) = A*tan(Bx + C) + D and ask the student to calculate the exact Period T, Phase Shift -C/B, and either the min/max range (for sin/cos) or the first positive vertical asymptote (for tan).',
      q3AppliedScenarioFocus:
        'Present a DaVinci Resolve gamma curve y = x^gamma or an After Effects damped oscillator A*e^(-kt)*sin(Bt) scenario and ask the student to compute the output at a specific input (e.g., x = 0.25 or 0.5) and explain why black (0) and white (1) stay pinned.'
    },
    gradingRubric: [
      'Q1 must clearly explain sign cancellation in y/x (or cos(x) = 0 division by zero for tangent asymptotes).',
      'Q2 must divide -C by B for the phase shift and use 2*pi/|B| for sin/cos or pi/|B| for tan.',
      'Q3 must compute the exact numeric value and explain the geometric behavior of the curve.'
    ]
  }
};
