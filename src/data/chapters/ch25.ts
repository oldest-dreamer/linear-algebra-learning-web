import { ChapterContent } from '../../types/curriculum';
import { getChapterMeta } from '../curriculumMap';

export const ch25Content: ChapterContent = {
  meta: getChapterMeta(25)!,
  videoEmbed: {
    title: '3Blue1Brown — Essence of Calculus, Chapter 8: Integration and the Fundamental Theorem of Calculus',
    author: 'Grant Sanderson · 3Blue1Brown (+ Freya Holmér Companion Reference)',
    embedUrl: 'https://www.youtube.com/embed/rfG8ce4nNh0',
    watchNotes:
      'Watch Grant Sanderson demonstrate why the area under a velocity-versus-time Speed Graph accumulates into total distance traveled on the Value Graph, and switch to Freya Holmér’s reference lecture below to see De Casteljau’s algorithm, Bernstein polynomials, C¹/C² continuity, and Bezier arc-length parameterization in action.',
    companionVideos: [
      {
        code: '3B1B CALC CH. 8',
        title: 'Integration & the Fundamental Theorem of Calculus',
        videoId: 'rfG8ce4nNh0',
        embedUrl: 'https://www.youtube.com/embed/rfG8ce4nNh0',
        summary:
          'How summing thin velocity rectangles v(t)·dt recovers net displacement p(b) - p(a) and proves d/dx ∫ f(t)dt = f(x).',
      },
      {
        code: 'FREYA HOLMÉR',
        title: 'The Beauty of Bézier Curves (De Casteljau, Continuity & Arc Length)',
        videoId: 'aVwxzDHniEw',
        embedUrl: 'https://www.youtube.com/embed/aVwxzDHniEw',
        summary:
          'Visual guide to De Casteljau’s nested linear interpolation, Bernstein basis weights, C⁰/G¹/C¹/C² spline continuity, and constant-speed arc-length LUTs.',
      },
      {
        code: '3B1B CALC CH. 9',
        title: 'What Does Area Have to Do With Slope?',
        videoId: 'FnJqaIESC2s',
        embedUrl: 'https://www.youtube.com/embed/FnJqaIESC2s',
        summary:
          'Deep intuition for average values of functions and the duality between differentiation and integration.',
      },
    ],
  },
  overview:
    'In Chapter 24 we differentiated a position Value Graph p(t) to obtain its velocity Speed Graph v(t) = p\'(t). Chapter 25 reverses the arrow: given a rate of change or Speed Graph, how do we recover total accumulated change, and how do we measure the exact length of curved 2D/3D spatial motion paths? We begin with Riemann sums, the Fundamental Theorem of Calculus, analytical integration (u-substitution and integration by parts), and high-precision numerical quadrature (Simpson’s Rule O(h⁴)). We then apply these tools to the universal language of computer graphics and motion design: Cubic Bezier Splines—deriving De Casteljau’s algorithm, Bernstein polynomials, C¹/C² continuity, and the Arc-Length Integral Lookup Tables (LUTs) that power After Effects’ "Rove Across Time" and constant-speed camera rails.',
  learningObjectives: [
    'Construct Riemann sums and apply the Fundamental Theorem of Calculus ($\\int_a^b f(t)\\,dt = F(b) - F(a)$) to compute both net signed displacement and total unsigned distance traveled from an After Effects Speed Graph.',
    'Evaluate analytical integrals using the Reverse Power Rule, $u$-Substitution (reversing the Chain Rule), and Integration by Parts (reversing the Product Rule).',
    'Approximate non-elementary integrals using the Trapezoidal Rule ($O(h^2)$) and Simpson’s $1/3$ Rule ($O(h^4)$), and explain why Simpson’s Rule integrates cubic polynomials with zero error.',
    'Evaluate Cubic Bezier curves $B(t)$ and their tangent velocities $B\'(t)$ using both Bernstein basis polynomials, the $4\\times 4$ characteristic Bezier matrix, and De Casteljau’s recursive linear interpolation algorithm.',
    'Enforce $C^1$ and $G^1$ continuity across joined Bezier segments ($P_4 = 2P_3 - P_2$) and construct an Arc-Length Lookup Table ($L(t) = \\int_0^t \\|B\'(u)\\|\\,du$) to move layers at constant spatial speed.',
  ],
  sections: [
    {
      id: 'ch25-sec1',
      title: '1. Riemann Sums, Signed Area & The Fundamental Theorem of Calculus',
      summary:
        'Why the area under a Speed Graph equals total displacement, and how antiderivatives turn infinite sums into exact subtraction.',
      paragraphs: [
        'Suppose you are looking at the After Effects Speed Graph $v(t)$ of a moving camera over the time interval $[a, b]$, and you want to know the total pixel displacement $\\Delta p = p(b) - p(a)$. If velocity were constant, displacement would simply be the rectangle area $v \\cdot \\Delta t$. When $v(t)$ varies continuously along a bell or whip curve, we slice $[a, b]$ into $n$ subintervals of width $\\Delta t = \\frac{b - a}{n}$ and approximate the motion on each thin slice as constant velocity $v(t_i^*)\\,\\Delta t$.',
        'Summing these $n$ rectangles produces a Riemann Sum $\\sum_{i=1}^n f(x_i^*)\\,\\Delta x$. As the number of slices grows to infinity ($n \\to \\infty$, $\\Delta x \\to 0$), the rectangles converge to the exact Signed Area between the curve $y = f(x)$ and the horizontal axis—defined as the Definite Integral $\\int_a^b f(x)\\,dx$. Regions where $f(x) > 0$ contribute positive area (forward motion), while regions where $f(x) < 0$ contribute negative area (backward motion). Consequently, $\\int_a^b v(t)\\,dt$ measures Net Signed Displacement, whereas integrating absolute speed $\\int_a^b |v(t)|\\,dt$ measures Total Distance Traveled (odometer pixels).',
        'The Fundamental Theorem of Calculus (FTC) bridges derivatives and integrals in two parts. Part 1 states that if we define the area-accumulation function $F(x) = \\int_a^x f(t)\\,dt$, then the instantaneous rate at which area accumulates is the height of the curve itself: $F\'(x) = \\frac{d}{dx} \\int_a^x f(t)\\,dt = f(x)$. Part 2 states that if $F(x)$ is any antiderivative of $f(x)$ (meaning $F\'(x) = f(x)$), then the definite integral over $[a, b]$ is simply the net change in the antiderivative: $\\int_a^b f(x)\\,dx = F(b) - F(a)$.',
      ],
      keyFormulas: [
        {
          label: 'Definite Integral as the Limit of Riemann Sums',
          latex:
            '\\int_a^b f(x)\\,dx = \\lim_{n \\to \\infty} \\sum_{i=1}^n f(x_i^*)\\,\\Delta x, \\quad \\Delta x = \\frac{b - a}{n}',
          explanation:
            'Each thin vertical strip has height f(xᵢ*) and width Δx; taking n → ∞ sums an infinite number of infinitesimal changes.',
        },
        {
          label: 'The Fundamental Theorem of Calculus (Parts 1 & 2)',
          latex:
            '\\frac{d}{dx}\\int_a^x f(t)\\,dt = f(x) \\quad \\text{and} \\quad \\int_a^b f(x)\\,dx = F(b) - F(a) \\;\\; (\\text{where } F\'(x) = f(x))',
          explanation:
            'Differentiation and integration are inverse operations: integrating a velocity curve v(t) = p\'(t) over [a, b] recovers exact displacement p(b) - p(a).',
        },
      ],
      realWorldCallout: {
        domain: 'After Effects Speed Graph Area Conservation',
        headline: 'Why Dragging a Speed Graph Peak Higher Forces the Sides to Narrow',
        body: 'In the After Effects Speed Graph Editor, if two keyframes are fixed at p(0) = 0 px and p(1) = 500 px, the total displacement Δp = 500 px is fixed. By the Fundamental Theorem of Calculus, the area under the Speed Graph ∫₀¹ v(t) dt MUST equal 500! That is why whenever you drag the center peak of an AE Speed Graph upward to 1200 px/s, After Effects automatically pinches the left and right shoulders inward to preserve the exact total area of 500.',
      },
    },
    {
      id: 'ch25-sec2',
      title: '2. Analytical Integration (u-Sub & By Parts) vs. Numerical Quadrature (Simpson’s Rule)',
      summary:
        'Reversing the Chain and Product rules analytically, and achieving O(h⁴) numerical accuracy with parabolic Simpson panels.',
      paragraphs: [
        'Every differentiation rule from Chapter 24 has a corresponding inverse integration technique. Reversing the Power Rule gives $\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C$ (for $n \\neq -1$) and $\\int x^{-1}\\,dx = \\ln|x| + C$. Reversing the Chain Rule $\\frac{d}{dx}F(g(x)) = f(g(x))g\'(x)$ gives $u$-Substitution: setting $u = g(x)$ and $du = g\'(x)\\,dx$ transforms $\\int_a^b f(g(x))g\'(x)\\,dx = \\int_{g(a)}^{g(b)} f(u)\\,du$. Reversing the Product Rule $d(uv) = u\\,dv + v\\,du$ gives Integration by Parts: $\\int u\\,dv = uv - \\int v\\,du$.',
        'However, many of the most important integrals in computer graphics and physics—such as the Gaussian bell curve $\\int e^{-x^2}\\,dx$ or the arc length of a Cubic Bezier spline $\\int_0^1 \\sqrt{x\'(t)^2 + y\'(t)^2}\\,dt$—have NO closed-form elementary antiderivative $F(x)$! To evaluate them in software at 60 FPS, we use Numerical Quadrature.',
        'While Left and Right Riemann sums have large $O(h)$ truncation error (where $h = (b-a)/n$), connecting sample points with straight line segments yields the Trapezoidal Rule: $T_n = \\frac{h}{2}[f(x_0) + 2f(x_1) + 2f(x_2) + \\cdots + 2f(x_{n-1}) + f(x_n)]$, whose error shrinks quadratically as $O(h^2)$.',
        'Even better, if we choose an even number of subintervals $n$ and fit a smooth quadratic parabola through every consecutive trio of points $(x_{2k}, x_{2k+1}, x_{2k+2})$, we obtain Simpson’s $1/3$ Rule: $S_n = \\frac{h}{3}[f(x_0) + 4f(x_1) + 2f(x_2) + 4f(x_3) + \\cdots + 4f(x_{n-1}) + f(x_n)]$. Because the odd-degree cubic term cancels symmetrically over $[-h, h]$, Simpson’s Rule has fourth-order accuracy $O(h^4)$—and integrates any polynomial of degree $\\le 3$ with literally ZERO error!',
      ],
      keyFormulas: [
        {
          label: 'u-Substitution (Inverse Chain Rule) & Integration by Parts (Inverse Product Rule)',
          latex:
            '\\int_a^b f(g(x))g\'(x)\\,dx = \\int_{g(a)}^{g(b)} f(u)\\,du, \\qquad \\int_a^b u\\,dv = \\Big[uv\\Big]_a^b - \\int_a^b v\\,du',
          explanation:
            'Use u-substitution when an inner function’s derivative g\'(x) multiplies the integrand; use integration by parts to transfer a derivative from dv onto u.',
        },
        {
          label: 'Composite Trapezoidal Rule O(h²) & Simpson’s 1/3 Rule O(h⁴) (Even n)',
          latex:
            'S_n = \\frac{h}{3}\\Big[f(x_0) + 4f(x_1) + 2f(x_2) + 4f(x_3) + \\cdots + 2f(x_{n-2}) + 4f(x_{n-1}) + f(x_n)\\Big]',
          explanation:
            'Notice the characteristic 1, 4, 2, 4, ..., 2, 4, 1 weight pattern in Simpson’s Rule. Halving h reduces Simpson’s error by a factor of 2⁴ = 16!',
        },
      ],
      realWorldCallout: {
        domain: 'GPU Shader Audio/Motion Integrators & Bezier Length Solvers',
        headline: 'Why Game & VFX Engines Use Simpson’s Rule Instead of Riemann Sums',
        body: 'To achieve 6-digit precision on a Bezier path length, a Left Riemann sum requires over 100,000 samples, whereas composite Simpson’s Rule or Gauss-Legendre quadrature reaches the exact same 10⁻⁶ pixel precision in just 8 to 16 function evaluations—running in nanoseconds inside an interactive viewport.',
      },
    },
    {
      id: 'ch25-sec3',
      title: '3. Cubic Bezier Splines: De Casteljau’s Algorithm, Bernstein Basis & Matrix Form',
      summary:
        'How three levels of recursive linear interpolation generate every Pen Tool path, font glyph, and easing curve.',
      paragraphs: [
        'Whenever you draw a mask with the Pen Tool in After Effects or DaVinci Fusion, sculpt a vector logo in Illustrator, render a TrueType/OpenType font, or write `cubic-bezier(x1, y1, x2, y2)` in CSS, you are defining a parametric Cubic Bezier Curve $B(t) = (x(t), y(t))$ for $t \\in [0, 1]$ governed by four control points: start anchor $P_0$, outgoing tangent handle $P_1$, incoming tangent handle $P_2$, and end anchor $P_3$.',
        'In 1959, Paul de Casteljau discovered the most geometrically intuitive and numerically stable way to evaluate $B(t)$: recursive Linear Interpolation ($\\text{lerp}(A, B, t) = (1-t)A + tB$). At Level 1, lerp along the three control polygon edges to get three green points: $Q_0 = \\text{lerp}(P_0, P_1, t)$, $Q_1 = \\text{lerp}(P_1, P_2, t)$, and $Q_2 = \\text{lerp}(P_2, P_3, t)$. At Level 2, lerp between the green points to get two amber points: $R_0 = \\text{lerp}(Q_0, Q_1, t)$ and $R_1 = \\text{lerp}(Q_1, Q_2, t)$. At Level 3, one final lerp gives the point on the curve: $B(t) = \\text{lerp}(R_0, R_1, t)$!',
        'Expanding De Casteljau’s nested lerps algebraically yields the Bernstein Polynomial Form: $B(t) = (1-t)^3 P_0 + 3(1-t)^2 t P_1 + 3(1-t)t^2 P_2 + t^3 P_3 = \\sum_{i=0}^3 B_{i,3}(t) P_i$. Notice that the four Bernstein basis polynomials $B_{0,3}(t) = (1-t)^3$, $B_{1,3}(t) = 3(1-t)^2 t$, $B_{2,3}(t) = 3(1-t)t^2$, and $B_{3,3}(t) = t^3$ are non-negative on $[0, 1]$ and are the binomial expansion of $((1-t) + t)^3 = 1^3 = 1$. Because the weights always sum to $1.0$ (a Partition of Unity), the curve $B(t)$ is guaranteed to lie inside the Convex Hull of $P_0, P_1, P_2, P_3$.',
        'Collecting powers of $t$ ($1, t, t^2, t^3$) gives the Characteristic Matrix Form used in GPU vertex shaders, and differentiating term-by-term yields the tangent velocity vector $B\'(t) = 3(1-t)^2(P_1 - P_0) + 6(1-t)t(P_2 - P_1) + 3t^2(P_3 - P_2)$. Evaluating at the endpoints proves that the initial launch velocity is $B\'(0) = 3(P_1 - P_0)$ and the arrival velocity is $B\'(1) = 3(P_3 - P_2)$!',
      ],
      keyFormulas: [
        {
          label: 'Cubic Bezier Bernstein Form & Characteristic 4×4 Matrix Form',
          latex:
            'B(t) = (1-t)^3 P_0 + 3(1-t)^2 t P_1 + 3(1-t)t^2 P_2 + t^3 P_3 = \\begin{bmatrix} 1 & t & t^2 & t^3 \\end{bmatrix} \\begin{bmatrix} 1 & 0 & 0 & 0 \\\\ -3 & 3 & 0 & 0 \\\\ 3 & -6 & 3 & 0 \\\\ -1 & 3 & -3 & 1 \\end{bmatrix} \\begin{bmatrix} P_0 \\\\ P_1 \\\\ P_2 \\\\ P_3 \\end{bmatrix}',
          explanation:
            'Both De Casteljau’s nested lerps and the 4×4 matrix product evaluate the exact same cubic curve.',
        },
        {
          label: 'Cubic Bezier First Derivative (Velocity) & Endpoint Handle Tangents',
          latex:
            'B\'(t) = 3(1-t)^2(P_1 - P_0) + 6(1-t)t(P_2 - P_1) + 3t^2(P_3 - P_2) \\implies B\'(0) = 3(P_1 - P_0), \\; B\'(1) = 3(P_3 - P_2)',
          explanation:
            'The derivative of a degree-3 Bezier curve is a degree-2 (quadratic) Bezier curve formed by the 3 difference vectors 3(P₁-P₀), 3(P₂-P₁), 3(P₃-P₂).',
        },
      ],
      realWorldCallout: {
        domain: 'After Effects Pen Tool Subdivision & TrueType/SVG Rendering',
        headline: 'How De Casteljau Splits a Bezier Segment in Two Without Changing Its Shape',
        body: 'When you click the Pen Tool "+" on an existing mask path in After Effects at parameter t, how does AE insert a new vertex without deforming the curve? The intermediate De Casteljau points give the exact control points of the two sub-curves automatically: the left half uses (P₀, Q₀, R₀, B(t)) and the right half uses (B(t), R₁, Q₂, P₃)!',
      },
    },
    {
      id: 'ch25-sec4',
      title: '4. Spline Continuity (C⁰, G¹, C¹, C²), Arc-Length Integrals & Constant-Speed LUTs',
      summary:
        'Joining Bezier segments smoothly and reparameterizing t → s(t) so cameras and layers glide at uniform spatial speed.',
      paragraphs: [
        'A single Cubic Bezier curve can only bend twice (at most one S-inflection). To trace complex paths, we chain multiple Bezier segments together into a Spline: Segment 1 has control points $(P_0, P_1, P_2, P_3)$ and Segment 2 starts at $P_3$ with control points $(P_3, P_4, P_5, P_6)$. How smooth is the joint at $P_3$?',
        'Sharing the endpoint $P_3$ gives $C^0$ Positional Continuity (no gap, though there may be a sharp corner). If the incoming handle vector $P_3 - P_2$ and outgoing handle vector $P_4 - P_3$ point in the same direction (collinear handles across $P_3$, a "Smooth Point" in AE), the unit tangent direction matches, giving $G^1$ Geometric Continuity. If the handle lengths also match so $P_3 - P_2 = P_4 - P_3 \\implies P_4 = 2P_3 - P_2$, then the arrival velocity $3(P_3 - P_2)$ equals the departure velocity $3(P_4 - P_3)$, achieving $C^1$ Parametric Velocity Continuity! Matching second derivatives $B_1\'\'(1) = B_2\'\'(0)$ additionally gives $C^2$ Acceleration/Curvature Continuity.',
        'Finally, why does advancing $t$ uniformly ($t = 0.0, 0.1, 0.2, \\dots, 1.0$) along a spatial Bezier curve cause a moving layer to bunch up and slow down near short handles and rocket past long handles? Because parameter $t$ is NOT arc length! By the Pythagorean theorem, a tiny change $dt$ moves the point by distance $ds = \\sqrt{(dx)^2 + (dy)^2} = \\sqrt{x\'(t)^2 + y\'(t)^2}\\,dt = \\|B\'(t)\\|\\,dt$. Integrating $ds$ yields the Parametric Arc-Length Integral: $L(t) = \\int_0^t \\|B\'(u)\\|\\,du$.',
        'Because $\\|B\'(u)\\|$ is the square root of a 4th-degree polynomial, $L(t)$ has no elementary closed form. In production engines (and when you right-click an intermediate keyframe in After Effects and enable "Rove Across Time"), the engine builds an Arc-Length Lookup Table (`ArcLengthLUT`) using Simpson’s Rule at $N = 64$ or $128$ sample points $(t_k, s_k)$. To place an object at constant spatial speed (fraction $u \\in [0, 1]$ of total length $L$), the engine binary-searches the LUT for $s = u \\cdot L$ and linearly interpolates the exact parameter $t(s)$!',
      ],
      keyFormulas: [
        {
          label: 'C¹ Velocity Continuity Handle Mirroring Rule at Joint P₃',
          latex:
            'B_1\'(1) = B_2\'(0) \\iff 3(P_3 - P_2) = 3(P_4 - P_3) \\iff P_4 = 2P_3 - P_2',
          explanation:
            'For smooth C¹ velocity across a spline knot P₃, the outgoing handle P₄ must be the exact reflection of the incoming handle P₂ across P₃.',
        },
        {
          label: 'Parametric Arc-Length Integral & Constant-Speed Reparameterization',
          latex:
            'L(t) = \\int_0^t \\|B\'(u)\\|\\,du = \\int_0^t \\sqrt{x\'(u)^2 + y\'(u)^2}\\,du, \\quad t_{\\text{const}}(u) = L^{-1}(u \\cdot L(1))',
          explanation:
            'Inverting the cumulative arc-length function L(t) via a lookup table eliminates handle-induced speed fluctuations along spatial motion paths.',
        },
      ],
      realWorldCallout: {
        domain: 'After Effects "Rove Across Time" & DaVinci Fusion Path Animation',
        headline: 'What "Rove Across Time" Actually Computes Under the Hood',
        body: 'When you animate a layer along a multi-point Bezier mask path in After Effects, intermediate keyframes often cause jarring speed changes because each segment has a different arc length Lᵢ. Turning on "Rove Across Time" discards the intermediate keyframe timestamps and reparameterizes the entire multi-segment spline by cumulative Simpson arc length L(t), locking the layer to constant pixels-per-second speed!',
      },
    },
  ],
  workedExamples: [
    {
      id: 'ch25-ex1',
      title: 'Example 1: Fundamental Theorem of Calculus — Speed Graph to Displacement & Signed Area',
      sourceStyle: 'MIT 18.01 Calculus & After Effects Graph Editor Derivation',
      problemStatement:
        '(a) Verify via the Fundamental Theorem of Calculus that the normalized After Effects Easy-Ease Speed Graph $v(t) = 6t - 6t^2$ on $t \\in [0, 1]$ encloses an exact total displacement area of $1.0$. (b) For an oscillating velocity $v(t) = \\cos(t)$ on $t \\in [0, \\pi]$, compute both the Net Signed Displacement $\\int_0^\\pi \\cos(t)\\,dt$ and the Total Unsigned Distance Traveled $\\int_0^\\pi |\\cos(t)|\\,dt$.',
      givenData: [
        'Speed Graph $v_1(t) = 6t - 6t^2$ on $[0, 1]$.',
        'Reversing velocity $v_2(t) = \\cos(t)$ on $[0, \\pi]$.',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Integrate Easy-Ease Speed Graph v₁(t) = 6t - 6t² via FTC Part 2',
          explanation:
            'By the Reverse Power Rule, an antiderivative of $6t - 6t^2$ is $F(t) = 3t^2 - 2t^3$ (the exact Easy-Ease Value Graph!). Evaluate $F(1) - F(0)$:',
          latex:
            '\\Delta p = \\int_0^1 (6t - 6t^2)\\,dt = \\Big[3t^2 - 2t^3\\Big]_0^1 = (3 - 2) - 0 = 1.0',
        },
        {
          stepTitle: 'Step 2: Compute Net Signed Displacement for v₂(t) = cos(t) on [0, π]',
          explanation:
            'An antiderivative of $\\cos(t)$ is $\\sin(t)$. Because $\\cos(t) > 0$ on $[0, \\pi/2)$ and $\\cos(t) < 0$ on $(\\pi/2, \\pi]$, the forward and backward motion cancel:',
          latex:
            '\\text{Net Displacement} = \\int_0^\\pi \\cos(t)\\,dt = \\Big[\\sin(t)\\Big]_0^\\pi = \\sin(\\pi) - \\sin(0) = 0',
        },
        {
          stepTitle: 'Step 3: Split at Zero-Crossing t = π/2 for Total Unsigned Distance',
          explanation:
            'To measure total distance traveled, split $|\\cos(t)|$ at $t = \\pi/2$ where velocity changes sign:',
          latex:
            '\\text{Total Distance} = \\int_0^{\\pi/2} \\cos(t)\\,dt - \\int_{\\pi/2}^\\pi \\cos(t)\\,dt = (1 - 0) - (0 - 1) = 2.0',
        },
      ],
      finalAnswer:
        'Easy-Ease area = 1.0; for cos(t) on [0, π], Net Signed Displacement = 0 while Total Distance Traveled = 2.0.',
      takeaway:
        'Never confuse net displacement ∫ v(t) dt with total odometer distance ∫ |v(t)| dt when a layer reverses direction!',
    },
    {
      id: 'ch25-ex2',
      title: 'Example 2: Evaluating a Definite Integral via u-Substitution (Reversing the Chain Rule)',
      sourceStyle: 'University Calculus I Exam Problem',
      problemStatement:
        'Evaluate the exact definite integral $I = \\int_0^2 x e^{x^2}\\,dx$ by applying $u$-substitution and transforming the limits of integration.',
      givenData: [
        'Integrand $f(x) = x e^{x^2}$ on $x \\in [0, 2]$.',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Choose Inner Function u = g(x) and Compute du',
          explanation:
            'Let $u = x^2$. Differentiating gives $du = 2x\\,dx \\implies x\\,dx = \\frac{1}{2}\\,du$.',
          latex:
            'u = x^2 \\implies du = 2x\\,dx \\implies x\\,dx = \\frac{1}{2}\\,du',
        },
        {
          stepTitle: 'Step 2: Transform Integration Bounds x ∈ [0, 2] to u-Bounds',
          explanation:
            'At lower bound $x = 0$, $u(0) = 0^2 = 0$. At upper bound $x = 2$, $u(2) = 2^2 = 4$:',
          latex:
            'x = 0 \\implies u = 0; \\qquad x = 2 \\implies u = 4',
        },
        {
          stepTitle: 'Step 3: Evaluate the Transformed Integral in u',
          explanation:
            'Substitute $e^{x^2} (x\\,dx) = \\frac{1}{2} e^u\\,du$ and apply FTC Part 2:',
          latex:
            'I = \\int_0^4 \\frac{1}{2} e^u\\,du = \\frac{1}{2}\\Big[e^u\\Big]_0^4 = \\frac{e^4 - e^0}{2} = \\frac{e^4 - 1}{2} \\approx 26.799',
        },
      ],
      finalAnswer:
        'I = (e⁴ - 1) / 2 ≈ 26.799.',
      takeaway:
        'Updating the integration limits from x-values to u-values eliminates the need to substitute back into x at the end.',
    },
    {
      id: 'ch25-ex3',
      title: 'Example 3: Cubic Bezier Midpoint B(0.5) & Tangent Velocity B\'(0.5) via De Casteljau and Bernstein',
      sourceStyle: 'Computer Graphics & Spline Geometry Problem',
      problemStatement:
        'A 2D Cubic Bezier curve has control points $P_0 = (0, 0)$, $P_1 = (0, 8)$, $P_2 = (16, 8)$, and $P_3 = (16, 0)$. (a) Step through De Casteljau’s 3-level lerp algorithm to find the midpoint $B(0.5)$, and verify it against the Bernstein basis weights. (b) Compute the initial velocity vector $B\'(0)$, midpoint velocity $B\'(0.5)$, and exit velocity $B\'(1)$.',
      givenData: [
        'Control points $P_0 = (0, 0),\\; P_1 = (0, 8),\\; P_2 = (16, 8),\\; P_3 = (16, 0)$.',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Execute De Casteljau’s Algorithm at t = 0.5 (Midpoint Averages)',
          explanation:
            'At $t = 0.5$, every lerp $(1-t)A + tB$ is simply the midpoint average $\\frac{A+B}{2}$:',
          latex:
            'Q_0 = (0, 4), \\; Q_1 = (8, 8), \\; Q_2 = (16, 4) \\implies R_0 = (4, 6), \\; R_1 = (12, 6) \\implies B(0.5) = (8, 6)',
        },
        {
          stepTitle: 'Step 2: Verify with Bernstein Basis Weights at t = 0.5',
          explanation:
            'At $t = 0.5$, the four Bernstein weights are $\\left(\\frac{1}{8}, \\frac{3}{8}, \\frac{3}{8}, \\frac{1}{8}\\right)$:',
          latex:
            'B(0.5) = \\frac{1}{8}(0,0) + \\frac{3}{8}(0,8) + \\frac{3}{8}(16,8) + \\frac{1}{8}(16,0) = (8, 6)',
        },
        {
          stepTitle: 'Step 3: Compute Endpoint and Midpoint Tangent Velocities B\'(t)',
          explanation:
            'Using $B\'(t) = 3(1-t)^2(P_1-P_0) + 6(1-t)t(P_2-P_1) + 3t^2(P_3-P_2)$ (or noting that $B\'(t) = 3(R_1(t) - R_0(t))$ from De Casteljau Level 2!):',
          latex:
            'B\'(0) = 3(P_1 - P_0) = (0, 24), \\quad B\'(0.5) = 3(R_1 - R_0) = 3(8, 0) = (24, 0), \\quad B\'(1) = 3(P_3 - P_2) = (0, -24)',
        },
      ],
      finalAnswer:
        'Midpoint B(0.5) = (8, 6); velocities are B\'(0) = (0, 24), B\'(0.5) = (24, 0), and B\'(1) = (0, -24).',
      takeaway:
        'Notice the geometric shortcut: at ANY parameter t, the tangent vector B\'(t) is simply 3 times the final De Casteljau segment R₁(t) - R₀(t)!',
    },
    {
      id: 'ch25-ex4',
      title: 'Example 4: Approximating Bezier Arc Length L = ∫ ||B\'(t)|| dt with Simpson’s 1/3 Rule',
      sourceStyle: 'Numerical Methods & Game Engine Pathing Problem',
      problemStatement:
        'For the symmetric Cubic Bezier arch from Example 3 with $P_0=(0,0), P_1=(0,8), P_2=(16,8), P_3=(16,0)$, the velocity vector is $B\'(t) = \\left(48t(1-t),\\; 24(1 - 2t)\\right)$. Approximate the total spatial arc length $L = \\int_0^1 \\|B\'(t)\\|\\,dt$ using Simpson’s $1/3$ Rule with $n = 4$ subintervals ($h = 0.25$).',
      givenData: [
        'Speed function $s(t) = \\|B\'(t)\\| = \\sqrt{[48t(1-t)]^2 + [24(1-2t)]^2}$ on $t \\in [0, 1]$.',
        'Subintervals $n = 4 \\implies h = 0.25$, nodes $t_k \\in \\{0,\\; 0.25,\\; 0.50,\\; 0.75,\\; 1.0\\}$.',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Evaluate Speed s(t_k) = ||B\'(t_k)|| at the 5 Nodes',
          explanation:
            'Compute $x\'(t_k)$, $y\'(t_k)$, and $s(t_k) = \\sqrt{x\'(t_k)^2 + y\'(t_k)^2}$:',
          latex:
            's(0) = 24, \\quad s(0.25) = \\sqrt{9^2 + 12^2} = 15, \\quad s(0.5) = 24, \\quad s(0.75) = 15, \\quad s(1) = 24',
        },
        {
          stepTitle: 'Step 2: Apply Simpson’s 1/3 Rule Weights [1, 4, 2, 4, 1]',
          explanation:
            'Substitute $h = 0.25$ and the five speed values into $S_4 = \\frac{h}{3}[s_0 + 4s_1 + 2s_2 + 4s_3 + s_4]$:',
          latex:
            'L \\approx \\frac{0.25}{3}\\Big[24 + 4(15) + 2(24) + 4(15) + 24\\Big] = \\frac{0.25}{3}(216) = 18.00\\text{ px}',
        },
      ],
      finalAnswer:
        'Simpson’s Rule with n = 4 gives L ≈ 18.00 px.',
      takeaway:
        'Notice how cleanly the 3-4-5 Pythagorean triple √(9² + 12²) = 15 emerged at t = 0.25 and t = 0.75, allowing us to compute a non-elementary Bezier arc-length integral by hand!',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'C++20: Composite Simpson’s Rule, De Casteljau Bezier Evaluator & Arc-Length LUT',
      filename: 'bezier_arclength_lut.cpp',
      code: `#include <iostream>
#include <vector>
#include <cmath>
#include <iomanip>
#include <algorithm>

struct Vec2 {
    double x, y;
};

Vec2 lerp(Vec2 a, Vec2 b, double t) {
    return {(1.0 - t) * a.x + t * b.x, (1.0 - t) * a.y + t * b.y};
}

struct CubicBezier {
    Vec2 p0, p1, p2, p3;

    // De Casteljau's 3-level nested lerp evaluation
    Vec2 evalDeCasteljau(double t) const {
        Vec2 q0 = lerp(p0, p1, t);
        Vec2 q1 = lerp(p1, p2, t);
        Vec2 q2 = lerp(p2, p3, t);
        Vec2 r0 = lerp(q0, q1, t);
        Vec2 r1 = lerp(q1, q2, t);
        return lerp(r0, r1, t);
    }

    // Exact tangent velocity vector B'(t)
    Vec2 derivative(double t) const {
        double u = 1.0 - t;
        double vx = 3.0 * (u * u * (p1.x - p0.x) + 2.0 * u * t * (p2.x - p1.x) + t * t * (p3.x - p2.x));
        double vy = 3.0 * (u * u * (p1.y - p0.y) + 2.0 * u * t * (p2.y - p1.y) + t * t * (p3.y - p2.y));
        return {vx, vy};
    }

    double speed(double t) const {
        Vec2 d = derivative(t);
        return std::hypot(d.x, d.y);
    }
};

// Arc-Length Lookup Table built via composite Simpson panels
class ArcLengthLUT {
    std::vector<double> tTable;
    std::vector<double> sTable;
    double totalLength = 0.0;

public:
    explicit ArcLengthLUT(const CubicBezier& curve, int segments = 100) {
        tTable.resize(segments + 1);
        sTable.resize(segments + 1);
        tTable[0] = 0.0;
        sTable[0] = 0.0;

        for (int i = 1; i <= segments; ++i) {
            double t0 = static_cast<double>(i - 1) / segments;
            double t1 = static_cast<double>(i) / segments;
            double tm = 0.5 * (t0 + t1);
            // Simpson panel integral over [t0, t1]
            double ds = ((t1 - t0) / 6.0) * (curve.speed(t0) + 4.0 * curve.speed(tm) + curve.speed(t1));
            totalLength += ds;
            tTable[i] = t1;
            sTable[i] = totalLength;
        }
    }

    double length() const { return totalLength; }

    // Binary search + linear interpolation for constant-speed parameter t(u)
    double getTForNormalizedDistance(double u) const {
        double targetS = std::clamp(u, 0.0, 1.0) * totalLength;
        auto it = std::lower_bound(sTable.begin(), sTable.end(), targetS);
        int hi = std::max(1, static_cast<int>(it - sTable.begin()));
        int lo = hi - 1;
        double frac = (sTable[hi] > sTable[lo])
            ? (targetS - sTable[lo]) / (sTable[hi] - sTable[lo])
            : 0.0;
        return tTable[lo] + frac * (tTable[hi] - tTable[lo]);
    }
};

int main() {
    CubicBezier arch{{0.0, 0.0}, {0.0, 8.0}, {16.0, 8.0}, {16.0, 0.0}};
    ArcLengthLUT lut(arch, 128);

    std::cout << std::fixed << std::setprecision(4);
    std::cout << "Total Arc Length L = " << lut.length() << " px\\n";
    for (double u : {0.0, 0.25, 0.50, 0.75, 1.0}) {
        double tMapped = lut.getTForNormalizedDistance(u);
        Vec2 pt = arch.evalDeCasteljau(tMapped);
        std::cout << "Arc Fraction u=" << u << " -> t=" << tMapped
                  << " -> B(t)=(" << pt.x << ", " << pt.y << ")\\n";
    }
    return 0;
}`,
      compilerNotes:
        'Compile with g++ -std=c++20 -O2 bezier_arclength_lut.cpp. Implements the exact Simpson Arc-Length Lookup Table used in 2D/3D motion engines.',
      annotations: [
        {
          lines: '18-26',
          title: 'De Casteljau’s Numerically Stable Nested Lerp Tree',
          explanation:
            'Evaluates 3 levels of linear interpolations (q0..q2 -> r0..r1 -> B), avoiding power-of-t floating-point cancellation.',
        },
        {
          lines: '55-63',
          title: 'Per-Segment Simpson’s 1/3 Rule Arc-Length Accumulation',
          explanation:
            'Applies [(t₁ - t₀)/6] · [s(t₀) + 4s(tₘ) + s(t₁)] across each LUT bucket for O(h⁴) precision.',
        },
      ],
    },
    {
      language: 'python',
      label: 'Python 3: Composite Simpson Integrator & C¹ Multi-Segment Bezier Spline Builder',
      filename: 'simpson_bezier_spline.py',
      code: `import numpy as np
from typing import Callable

def simpson_integrate(f: Callable[[float], float], a: float, b: float, n: int = 100) -> float:
    if n % 2 == 1:
        n += 1
    h = (b - a) / n
    x = np.linspace(a, b, n + 1)
    y = np.array([f(val) for val in x])
    weights = np.ones(n + 1)
    weights[1:-1:2] = 4.0
    weights[2:-2:2] = 2.0
    return float((h / 3.0) * np.dot(weights, y))

def eval_cubic_bezier(P: np.ndarray, t: float) -> np.ndarray:
    u = 1.0 - t
    weights = np.array([u**3, 3*(u**2)*t, 3*u*(t**2), t**3])
    return weights @ P

def c1_mirrored_handle(p2: np.ndarray, p3: np.ndarray) -> np.ndarray:
    """Computes P4 = 2*P3 - P2 for exact C1 velocity continuity across knot P3."""
    return 2.0 * p3 - p2

if __name__ == "__main__":
    # 1. Verify FTC on AE Easy-Ease Speed Graph v(t) = 6t - 6t^2
    area = simpson_integrate(lambda t: 6.0*t - 6.0*(t**2), 0.0, 1.0, n=2)
    print(f"Simpson (n=2) area of 6t - 6t^2 on [0, 1]: {area:.8f} (Exact = 1.0)")

    # 2. C1 handle mirroring test
    P = np.array([[0.0, 0.0], [0.0, 8.0], [16.0, 8.0], [16.0, 0.0]])
    print("Midpoint B(0.5):", eval_cubic_bezier(P, 0.5))
    print("C1 Next Handle P4 = 2*P3 - P2:", c1_mirrored_handle(P[2], P[3]))`,
      compilerNotes:
        'Run with python3 simpson_bezier_spline.py. Confirms that Simpson’s Rule with just n = 2 panels integrates the degree-2/3 Easy-Ease polynomial to 8+ exact decimals.',
      annotations: [
        {
          lines: '4-13',
          title: 'Vectorized Composite Simpson’s 1/3 Quadrature',
          explanation:
            'Assigns alternating weights [1, 4, 2, 4, ..., 4, 1] and computes the O(h⁴) inner product (h/3) · wᵀy.',
        },
        {
          lines: '20-22',
          title: 'C¹ Velocity Continuity Handle Mirroring (P₄ = 2P₃ - P₂)',
          explanation:
            'Ensures B₁\'(1) = 3(P₃ - P₂) equals B₂\'(0) = 3(P₄ - P₃) across the shared anchor point P₃.',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch25-q1',
      number: 1,
      title: 'Fundamental Theorem of Calculus: Total Displacement from a Speed Graph',
      category: 'Definite Integrals & FTC',
      prompt:
        'An After Effects layer’s velocity (in $\\text{px/s}$) over the interval $t \\in [0, 2]$ seconds is given by $v(t) = 3t^2 + 4t$. Using the Fundamental Theorem of Calculus, compute the exact total displacement $\\Delta p = \\int_0^2 (3t^2 + 4t)\\,dt$ (in pixels).',
      placeholder: 'e.g. 16',
      expectedKeywords: ['16', '16.0'],
      acceptedAnswers: ['16', '16.0', '16 px'],
      hint1: {
        title: 'Hint 1: Find the Antiderivative F(t) Using the Reverse Power Rule',
        nudge:
          'The antiderivative of 3t² is t³, and the antiderivative of 4t is 2t².',
      },
      hint2: {
        title: 'Hint 2: Evaluate F(2) - F(0)',
        skeleton: 'Substitute $t = 2$ into $F(t) = t^3 + 2t^2$.',
        latex: '\\int_0^2 (3t^2 + 4t)\\,dt = \\Big[t^3 + 2t^2\\Big]_0^2',
      },
      fullSolution: {
        explanation:
          'Integrating term-by-term gives $F(t) = t^3 + 2t^2$. By FTC Part 2, $F(2) - F(0) = (2^3 + 2(2^2)) - 0 = 8 + 8 = 16\\text{ px}$.',
        latex: '\\Big[t^3 + 2t^2\\Big]_0^2 = 8 + 8 = 16\\text{ px}',
        finalValue: '16',
      },
    },
    {
      id: 'ch25-q2',
      number: 2,
      title: 'Definite Integral via u-Substitution',
      category: 'u-Substitution',
      prompt:
        'Evaluate the definite integral $\\int_0^1 6x(x^2 + 1)^2\\,dx$ using the substitution $u = x^2 + 1$.',
      placeholder: 'e.g. 7',
      expectedKeywords: ['7', '7.0'],
      acceptedAnswers: ['7', '7.0'],
      hint1: {
        title: 'Hint 1: Compute du = 2x dx and Transform the Limits',
        nudge:
          'With u = x² + 1, we have du = 2x dx, so 6x dx = 3 du. At x = 0, u = 1; at x = 1, u = 2.',
      },
      hint2: {
        title: 'Hint 2: Integrate 3u² from u = 1 to u = 2',
        skeleton: 'Evaluate $\\Big[u^3\\Big]_1^2$.',
        latex: '\\int_1^2 3u^2\\,du = \\Big[u^3\\Big]_1^2 = 2^3 - 1^3',
      },
      fullSolution: {
        explanation:
          'Setting $u = x^2 + 1$ gives $du = 2x\\,dx \\implies 6x\\,dx = 3\\,du$, with bounds $u(0) = 1$ and $u(1) = 2$. Then $\\int_1^2 3u^2\\,du = [u^3]_1^2 = 8 - 1 = 7$.',
        latex: '\\int_1^2 3u^2\\,du = 2^3 - 1^3 = 7',
        finalValue: '7',
      },
    },
    {
      id: 'ch25-q3',
      number: 3,
      title: 'Simpson’s 1/3 Rule Numerical Quadrature',
      category: 'Numerical Integration',
      prompt:
        'Use Simpson’s $1/3$ Rule with $n = 2$ subintervals ($h = 1$) to evaluate $\\int_0^2 f(x)\\,dx$ given the table values $f(0) = 1$, $f(1) = 5$, and $f(2) = 3$.',
      placeholder: 'e.g. 8',
      expectedKeywords: ['8', '8.0'],
      acceptedAnswers: ['8', '8.0'],
      hint1: {
        title: 'Hint 1: Recall Simpson’s [1, 4, 1] Panel Weights',
        nudge:
          'For n = 2 panels of width h = 1, Simpson’s Rule is (h / 3) · [f(x₀) + 4f(x₁) + f(x₂)].',
        labActionLabel: 'Select Simpson’s Rule in Tab 1',
      },
      hint2: {
        title: 'Hint 2: Substitute h = 1 and the Three Function Values',
        skeleton: 'Compute $\\frac{1}{3}[1 + 4(5) + 3]$.',
        latex: 'S_2 = \\frac{1}{3}\\Big[1 + 4(5) + 3\\Big] = \\frac{24}{3}',
      },
      fullSolution: {
        explanation:
          'Substituting $h = 1$, $f(0) = 1$, $f(1) = 5$, and $f(2) = 3$ into $S_2 = \\frac{h}{3}[f(0) + 4f(1) + f(2)]$ gives $\\frac{1}{3}(1 + 20 + 3) = \\frac{24}{3} = 8$.',
        latex: 'S_2 = \\frac{1}{3}(1 + 20 + 3) = 8',
        finalValue: '8',
      },
    },
    {
      id: 'ch25-q4',
      number: 4,
      title: 'Cubic Bezier Midpoint B(0.5) Evaluation',
      category: 'Cubic Bezier Curves',
      prompt:
        'A 1D Cubic Bezier property curve has control values $P_0 = 0$, $P_1 = 8$, $P_2 = 16$, and $P_3 = 24$. Using the midpoint Bernstein weights $\\left(\\frac{1}{8}, \\frac{3}{8}, \\frac{3}{8}, \\frac{1}{8}\\right)$ or De Casteljau’s algorithm, find $B(0.5)$.',
      placeholder: 'e.g. 12',
      expectedKeywords: ['12', '12.0'],
      acceptedAnswers: ['12', '12.0'],
      hint1: {
        title: 'Hint 1: Apply the (1/8, 3/8, 3/8, 1/8) Bernstein Weights at t = 0.5',
        nudge:
          'At t = 0.5, B(0.5) = (1/8)P₀ + (3/8)P₁ + (3/8)P₂ + (1/8)P₃.',
      },
      hint2: {
        title: 'Hint 2: Sum the Weighted Control Values',
        skeleton: 'Compute $\\frac{1}{8}(0) + \\frac{3}{8}(8) + \\frac{3}{8}(16) + \\frac{1}{8}(24)$.',
        latex: 'B(0.5) = 0 + 3 + 6 + 3',
      },
      fullSolution: {
        explanation:
          'Evaluating $\\frac{1}{8}(0) + \\frac{3}{8}(8) + \\frac{3}{8}(16) + \\frac{1}{8}(24) = 0 + 3 + 6 + 3 = 12$.',
        latex: 'B(0.5) = \\frac{0 + 24 + 48 + 24}{8} = 12',
        finalValue: '12',
      },
    },
    {
      id: 'ch25-q5',
      number: 5,
      title: 'Cubic Bezier Initial Launch Velocity B\'(0)',
      category: 'Bezier Tangents & Derivatives',
      prompt:
        'A 2D Cubic Bezier curve starts at anchor $P_0 = (10, 20)$ with first control handle $P_1 = (30, 20)$. What is the x-component of the initial tangent velocity vector $B\'(0) = 3(P_1 - P_0)$ at $t = 0$?',
      placeholder: 'e.g. 60',
      expectedKeywords: ['60', '60.0'],
      acceptedAnswers: ['60', '60.0', '(60, 0)'],
      hint1: {
        title: 'Hint 1: Recall the Endpoint Derivative Formula B\'(0) = 3(P₁ - P₀)',
        nudge:
          'At t = 0, only the first handle vector (P₁ - P₀) determines the launch velocity, scaled by degree 3.',
      },
      hint2: {
        title: 'Hint 2: Compute 3 · (30 - 10)',
        skeleton: 'Multiply the x-displacement $P_{1,x} - P_{0,x} = 20$ by $3$.',
        latex: 'B\'_x(0) = 3(30 - 10) = 60',
      },
      fullSolution: {
        explanation:
          'Since $B\'(0) = 3(P_1 - P_0) = 3(30 - 10,\\; 20 - 20) = (60, 0)$, the x-component of the initial tangent velocity is $60$.',
        latex: 'B\'(0) = 3(P_1 - P_0) = (60, 0) \\implies B\'_x(0) = 60',
        finalValue: '60',
      },
    },
    {
      id: 'ch25-q6',
      number: 6,
      title: 'C¹ Continuity Handle Mirroring Across a Bezier Spline Joint',
      category: 'Spline Continuity (C¹ / G¹)',
      prompt:
        'A Cubic Bezier segment ends at anchor $P_3 = (100, 50)$ with incoming handle $P_2 = (80, 50)$. To join a second Cubic Bezier segment at $P_3$ with exact $C^1$ velocity continuity ($B_1\'(1) = B_2\'(0)$), what must the x-coordinate of the outgoing handle $P_4 = 2P_3 - P_2$ be?',
      placeholder: 'e.g. 120',
      expectedKeywords: ['120', '120.0'],
      acceptedAnswers: ['120', '120.0', '(120, 50)'],
      hint1: {
        title: 'Hint 1: Match Incoming and Outgoing Handle Vectors',
        nudge:
          'C¹ continuity requires P₄ - P₃ = P₃ - P₂, so P₄ = 2P₃ - P₂.',
        labActionLabel: 'Toggle Lab Hints in Tab 2 to see P₄ = 2P₃ - P₂',
      },
      hint2: {
        title: 'Hint 2: Compute 2(100) - 80',
        skeleton: 'Evaluate $P_{4,x} = 2 P_{3,x} - P_{2,x}$.',
        latex: 'P_{4,x} = 2(100) - 80 = 120',
      },
      fullSolution: {
        explanation:
          'For $C^1$ continuity at knot $P_3$, the outgoing handle is the reflection of $P_2$ across $P_3$: $P_4 = 2P_3 - P_2 = 2(100, 50) - (80, 50) = (120, 50)$. Thus the x-coordinate is $120$.',
        latex: 'P_4 = 2(100, 50) - (80, 50) = (120, 50)',
        finalValue: '120',
      },
    },
  ],
  miniProject: {
    title: 'Constant-Speed Cubic Bezier Path & Simpson Arc-Length LUT Engine',
    tagline:
      'Build a C¹ multi-segment Cubic Bezier spline engine that integrates exact arc length via Simpson’s Rule and samples waypoints at constant spatial speed.',
    overview:
      'In this capstone mini-project for Chapter 25, you will build a C++20 or Python spline engine that joins two Cubic Bezier curves with automatic C¹ handle mirroring (P₄ = 2P₃ - P₂), computes the total arc length of each segment using composite Simpson’s 1/3 Rule, builds a 100-entry Arc-Length Lookup Table (LUT), and outputs 10 constant-speed spatial waypoints—comparing them against raw uniform-t spacing.',
    specifications: [
      'Implement both Bernstein polynomial evaluation and De Casteljau’s 3-level nested lerp algorithm, verifying they match to 10⁻¹².',
      'Implement exact first-derivative evaluation B\'(t) and automatic C¹ handle mirroring P₄ = 2P₃ - P₂ across spline joints.',
      'Implement composite Simpson’s 1/3 Rule to integrate L(t) = ∫₀ᵗ ||B\'(u)|| du and populate a 100-entry Arc-Length Lookup Table.',
      'Use binary search + linear interpolation on the LUT to output 10 evenly spaced waypoints along the curve and verify uniform spatial step distances.',
    ],
    cppStarterCode: `#include <iostream>
#include <vector>
#include <cmath>
#include <iomanip>

struct Vec2 { double x, y; };

Vec2 c1MirrorHandle(Vec2 p2, Vec2 p3) {
    return {2.0 * p3.x - p2.x, 2.0 * p3.y - p2.y};
}

double simpsonArcLength(Vec2 p0, Vec2 p1, Vec2 p2, Vec2 p3, int n = 100) {
    auto speed = [&](double t) {
        double u = 1.0 - t;
        double vx = 3.0 * (u*u*(p1.x-p0.x) + 2.0*u*t*(p2.x-p1.x) + t*t*(p3.x-p2.x));
        double vy = 3.0 * (u*u*(p1.y-p0.y) + 2.0*u*t*(p2.y-p1.y) + t*t*(p3.y-p2.y));
        return std::hypot(vx, vy);
    };
    double h = 1.0 / n;
    double sum = speed(0.0) + speed(1.0);
    for (int i = 1; i < n; ++i) {
        sum += (i % 2 == 1 ? 4.0 : 2.0) * speed(i * h);
    }
    return (h / 3.0) * sum;
}

int main() {
    Vec2 p0{0,0}, p1{0,8}, p2{16,8}, p3{16,0};
    Vec2 p4 = c1MirrorHandle(p2, p3);
    std::cout << "C1 Mirrored Handle P4: (" << p4.x << ", " << p4.y << ")\\n";
    std::cout << "Simpson Arc Length (n=100): " << simpsonArcLength(p0, p1, p2, p3) << " px\\n";
    return 0;
}`,
    pythonStarterCode: `import numpy as np

def c1_mirror(p2: np.ndarray, p3: np.ndarray) -> np.ndarray:
    return 2.0 * p3 - p2

def bezier_speed(P: np.ndarray, t: float) -> float:
    u = 1.0 - t
    v = 3.0 * (u*u*(P[1]-P[0]) + 2.0*u*t*(P[2]-P[1]) + t*t*(P[3]-P[2]))
    return float(np.linalg.norm(v))

if __name__ == "__main__":
    P = np.array([[0.0, 0.0], [0.0, 8.0], [16.0, 8.0], [16.0, 0.0]])
    print("Speed at t=0.5:", bezier_speed(P, 0.5))`,
    testCases: [
      {
        id: 'tc-1',
        input: 'AE Easy-Ease Speed Graph v(t) = 6t - 6t² integrated on [0, 1] with Simpson n = 2',
        expectedOutput: 'Integral = 1.000000 (0.000% error)',
        rationale: 'Simpson’s Rule is exact for all polynomials up to degree 3.',
      },
      {
        id: 'tc-2',
        input: 'Cubic Bezier P0=(0,0), P1=(0,8), P2=(16,8), P3=(16,0) at t = 0.5',
        expectedOutput: 'B(0.5) = (8.0, 6.0), B\'(0.5) = (24.0, 0.0)',
        rationale: 'Bernstein weights at t = 0.5 are [1/8, 3/8, 3/8, 1/8], and R1 - R0 = (8, 0).',
      },
      {
        id: 'tc-3',
        input: 'C¹ continuity handle P4 across joint P3=(100, 50) from incoming handle P2=(80, 50)',
        expectedOutput: 'P4 = 2*P3 - P2 = (120, 50)',
        rationale: 'Matches B₁\'(1) = 3(P₃ - P₂) = (60, 0) with B₂\'(0) = 3(P₄ - P₃) = (60, 0).',
      },
    ],
    verificationChecklist: [
      {
        id: 'chk-1',
        label: 'Compared Left/Right Riemann sums against Trapezoidal and Simpson’s Rule in Tab 1',
        verificationDetail:
          'Confirmed that Simpson’s Rule hits 0.000% error on the cubic Easy-Ease Speed curve even at n = 2.',
      },
      {
        id: 'chk-2',
        label: 'Dragged the FTC upper bound x on cos(x) to observe signed area vs. unsigned distance',
        verificationDetail:
          'Verified that F(x) = ∫₀ˣ cos(t) dt rises on [0, π/2] and decreases on [π/2, π] as velocity turns negative.',
      },
      {
        id: 'chk-3',
        label: 'Animated De Casteljau’s 3-level lerp tree across P₀, P₁, P₂, P₃ in Tab 2',
        verificationDetail:
          'Observed the 3 green Qᵢ segments, 2 amber Rᵢ segments, and active tangent velocity arrow B\'(t).',
      },
      {
        id: 'chk-4',
        label: 'Toggled Raw Uniform-t Dots vs. Arc-Length Constant-Speed LUT Dots',
        verificationDetail:
          'Confirmed that uniform-t samples bunch tightly near short handles while the Arc-Length LUT spaces dots evenly along the path.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 25 Boss Gate: The Integral Calculus & Cubic Bezier Spline Architect',
    examinerPersona:
      'Professor Holmér-Euler, Chief Spline Geometer & Integration Examiner who demands rigorous mastery of the Fundamental Theorem of Calculus, Simpson’s Rule quadrature, De Casteljau Bezier math, C¹ continuity, and constant-speed Arc-Length LUTs.',
    syllabusTopics: [
      'Riemann sums, signed displacement ∫ v(t) dt vs. unsigned distance ∫ |v(t)| dt, and the Fundamental Theorem of Calculus (Parts 1 & 2)',
      'Analytical integration via Reverse Power Rule, u-Substitution, and Integration by Parts',
      'Numerical quadrature: Trapezoidal Rule O(h²) and Simpson’s 1/3 Rule O(h⁴)',
      'Cubic Bezier curves via De Casteljau’s nested lerps, Bernstein basis polynomials, and derivative tangents B\'(0) = 3(P₁ - P₀)',
      'Spline continuity (C⁰, G¹, C¹, C²) via P₄ = 2P₃ - P₂ and constant-speed Arc-Length LUT reparameterization (Rove Across Time)',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Ask the student to explain how the Fundamental Theorem of Calculus connects the area under an After Effects Speed Graph v(t) to the displacement on the Value Graph p(t) (including the difference between net signed displacement and total distance traveled when velocity goes negative), AND why advancing t uniformly along a spatial Cubic Bezier path fails to produce constant spatial speed.',
      q2CalculationFocus:
        'Give the student BOTH (a) a definite integral to evaluate via FTC or u-substitution (or a 3-point Simpson’s Rule panel) AND (b) a Cubic Bezier calculation (evaluating B(0.5), finding endpoint velocity B\'(0) = 3(P₁ - P₀), or solving for the C¹-continuous handle P₄ = 2P₃ - P₂).',
      q3AppliedScenarioFocus:
        'Present a real-world After Effects "Rove Across Time" / game engine camera-rail scenario: explain why the Bezier arc-length integral L(t) = ∫₀ᵗ ||B\'(u)|| du requires numerical quadrature like Simpson’s Rule rather than an elementary antiderivative, and step through how an Arc-Length Lookup Table (LUT) maps desired distance fraction u ∈ [0, 1] back to the parameter t(u).',
    },
    gradingRubric: [
      'Q1 must clearly state ∫_a^b v(t) dt = p(b) - p(a), distinguish signed area from ∫ |v(t)| dt, and explain that ds/dt = ||B\'(t)|| varies with handle spacing along a Bezier curve.',
      'Q2 must show exact arithmetic for the integral / Simpson calculation and exact coordinates for the Bezier midpoint, tangent, or C¹ mirrored handle.',
      'Q3 must explain that ∫ √(x\'(t)² + y\'(t)²) dt has no closed-form antiderivative, describe building a cumulative table (t_k, s_k) via Simpson’s Rule, and explain inverting s → t via binary search + linear interpolation.',
    ],
  },
};
