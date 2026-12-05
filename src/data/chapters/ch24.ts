import { ChapterContent } from '../../types/curriculum';
import { getChapterMeta } from '../curriculumMap';

export const ch24Content: ChapterContent = {
  meta: getChapterMeta(24)!,
  videoEmbed: {
    title: '3Blue1Brown — Essence of Calculus, Chapter 2: The Paradox of the Derivative',
    author: 'Grant Sanderson · 3Blue1Brown',
    embedUrl: 'https://www.youtube.com/embed/9vKqVkMQHKk',
    watchNotes:
      'Watch Grant Sanderson resolve the apparent paradox of "instantaneous speed at a single point in time" by shrinking the time interval dt → 0, and see why the slope of a position-versus-time Value Graph directly generates the velocity-versus-time Speed Graph.',
    companionVideos: [
      {
        code: '3B1B CALC CH. 2',
        title: 'The Paradox of the Derivative',
        videoId: '9vKqVkMQHKk',
        embedUrl: 'https://www.youtube.com/embed/9vKqVkMQHKk',
        summary:
          'How secant slopes Δp/Δt over finite time steps converge to the exact tangent slope dp/dt as Δt → 0.',
      },
      {
        code: '3B1B CALC CH. 3',
        title: 'Derivative Formulas Through Geometry',
        videoId: 'S0_qX4VJhMQ',
        embedUrl: 'https://www.youtube.com/embed/S0_qX4VJhMQ',
        summary:
          'Visual geometric proofs of the Power Rule d(xⁿ)/dx = nxⁿ⁻¹ and trigonometric derivatives.',
      },
      {
        code: '3B1B CALC CH. 4',
        title: 'Visualizing the Chain Rule and Product Rule',
        videoId: 'YG15m2VwSjA',
        embedUrl: 'https://www.youtube.com/embed/YG15m2VwSjA',
        summary:
          'Why d(uv) = u·dv + v·du represents the expanding boundary of a rectangle and how nested transformations multiply derivatives.',
      },
    ],
  },
  overview:
    'Linear algebra describes how static spaces transform; differential calculus describes how quantities evolve continuously in time and space. In Chapter 24, we build the rigorous foundation of limits, continuity, and the derivative—and immediately connect them to the After Effects Graph Editor. You will see that the After Effects Value Graph p(t) and Speed Graph v(t) = |p\'(t)| are not two independent tools: the Speed Graph is literally the derivative of the Value Graph! Mastering limits, the Power/Product/Quotient/Chain rules, critical extrema (p\'(t) = 0), and concavity/acceleration (p\'\'(t)) gives you mathematical command over every easing curve, overshoot bounce, and physics expression.',
  learningObjectives: [
    'Evaluate limits $\\lim_{x \\to a} f(x)$, verify continuity, and resolve $0/0$ indeterminate forms via algebraic factoring and conjugation.',
    'Derive and interpret the derivative $f\'(x) = \\lim_{h \\to 0} \\frac{f(x+h)-f(x)}{h}$ as the geometric limit of secant slopes and as instantaneous physical velocity.',
    'Apply the Power Rule, Product Rule, Quotient Rule, and Chain Rule to polynomials, exponentials, and damped harmonic motion expressions $x(t) = A e^{-\\gamma t}\\sin(\\omega t)$.',
    'Analyze first and second derivatives ($f\'(t)$ and $f\'\'(t)$) to locate stationary turnaround points ($f\'(t) = 0$), local extrema, concavity, and inflection points ($f\'\'(t) = 0$).',
    'Translate fluently between the After Effects Value Graph $p(t)$ and Speed Graph $v(t) = |p\'(t)|$, proving why Easy Ease ($p(t) = 3t^2 - 2t^3$) reaches a peak speed of $1.5\\times$ the average velocity at $t = 0.5$.',
  ],
  sections: [
    {
      id: 'ch24-sec1',
      title: '1. Limits, Continuity & Resolving 0/0 Indeterminate Forms',
      summary:
        'Why calculus examines what a function approaches near x = a rather than its value at x = a.',
      paragraphs: [
        'If a camera layer in After Effects is photographed at a single frozen frame $t = t_0$, zero time passes ($\\Delta t = 0$) and zero distance is traveled ($\\Delta x = 0$). Dividing $\\Delta x / \\Delta t$ directly at a single instant yields the meaningless indeterminate expression $0 / 0$. Calculus resolves this paradox through the concept of a Limit: instead of setting $\\Delta t = 0$, we ask what finite number the ratio $\\Delta x / \\Delta t$ approaches as $\\Delta t$ gets arbitrarily close to $0$ without ever equaling $0$.',
        'Formally, we write $\\lim_{x \\to a} f(x) = L$ if we can make $f(x)$ as close as we wish to $L$ (within any tolerance $\\epsilon > 0$) simply by choosing $x$ sufficiently close to $a$ ($0 < |x - a| < \\delta$), explicitly ignoring $x = a$ itself. Because $x$ can approach $a$ from the left ($x \\to a^-$) or from the right ($x \\to a^+$), the two-sided limit $\\lim_{x \\to a} f(x) = L$ exists if and only if both one-sided limits exist and agree: $\\lim_{x \\to a^-} f(x) = \\lim_{x \\to a^+} f(x) = L$.',
        'A function $f(x)$ is Continuous at $x = a$ when there is no hole, jump, or vertical asymptote at $x = a$—that is, when $f(a)$ is defined, $\\lim_{x \\to a} f(x)$ exists, and $\\lim_{x \\to a} f(x) = f(a)$. When substituting $x = a$ into a rational quotient produces the indeterminate form $\\frac{0}{0}$ (a removable hole, such as $f(x) = \\frac{x^2 - 1}{x - 1}$ at $x = 1$), the factor $(x - a)$ is vanishing in both numerator and denominator. Factoring and canceling $(x - 1)$ for all $x \\neq 1$ simplifies $\\frac{(x-1)(x+1)}{x-1} = x + 1$, revealing that $\\lim_{x \\to 1} \\frac{x^2 - 1}{x - 1} = 1 + 1 = 2$ even though $f(1)$ itself is undefined!',
      ],
      keyFormulas: [
        {
          label: 'Existence of a Two-Sided Limit & Continuity at x = a',
          latex:
            '\\lim_{x \\to a} f(x) = L \\iff \\lim_{x \\to a^-} f(x) = \\lim_{x \\to a^+} f(x) = L; \\quad \\text{Continuous} \\iff \\lim_{x \\to a} f(x) = f(a)',
          explanation:
            'A limit depends ONLY on the behavior of f(x) for x near a (x ≠ a); continuity additionally requires the point f(a) itself to plug the hole.',
        },
        {
          label: 'Resolving 0/0 Removable Discontinuities by Algebraic Factoring',
          latex:
            '\\lim_{x \\to a} \\frac{x^2 - a^2}{x - a} = \\lim_{x \\to a} \\frac{(x - a)(x + a)}{x - a} = \\lim_{x \\to a} (x + a) = 2a',
          explanation:
            'Because x → a guarantees x ≠ a, dividing numerator and denominator by the non-zero factor (x - a) is 100% algebraically exact.',
        },
      ],
      realWorldCallout: {
        domain: 'After Effects Hold Keyframes vs. Continuous Bezier Interpolation',
        headline: 'Why Toggle Hold Keyframes Create Jump Discontinuities',
        body: 'In After Effects, switching a keyframe at t = 1.0s to "Toggle Hold" forces p(t) to stay constant at 100 px for t < 1.0 and jump instantaneously to 400 px at t = 1.0. Because the left-hand limit (100) does not equal the right-hand limit (400), p(t) has a Jump Discontinuity at t = 1.0—and an infinite velocity spike!',
      },
    },
    {
      id: 'ch24-sec2',
      title: '2. The Derivative: Secant-to-Tangent Limit & Local Linearization',
      summary:
        'Defining f\'(x) from the difference quotient and approximating smooth curves locally by their tangent lines.',
      paragraphs: [
        'Given a continuous position function $f(x)$, the average rate of change over the finite interval $[x, x + h]$ is the Difference Quotient $\\frac{\\Delta y}{\\Delta x} = \\frac{f(x + h) - f(x)}{h}$. Geometrically, this ratio is the slope of the Secant Line passing through the two points $P(x, f(x))$ and $Q(x + h, f(x + h))$ on the graph.',
        'As we slide the step size $h = \\Delta x \\to 0$, point $Q$ glides along the curve toward point $P$, and the secant line pivots smoothly into the Tangent Line at $P$. The Derivative $f\'(x)$ (also written in Leibniz notation as $\\frac{df}{dx}$ or $\\frac{dy}{dx}$) is defined as the limit of this difference quotient: $f\'(x) = \\lim_{h \\to 0} \\frac{f(x + h) - f(x)}{h}$, provided the limit exists.',
        'Rearranging $\\frac{f(x + \\Delta x) - f(x)}{\\Delta x} \\approx f\'(x)$ gives the fundamental First-Order Taylor Linearization: $f(x + \\Delta x) \\approx f(x) + f\'(x)\\,\\Delta x$. Zooming in closely on any differentiable curve makes it indistinguishable from a straight line of slope $f\'(x)$! Conversely, if a graph has a sharp corner or kink (such as an un-damped floor bounce $y(t) = |t - 1|$ at impact time $t = 1$), the incoming slope ($-1$) does not match the outgoing slope ($+1$), so the two-sided limit does not exist and the function is Non-Differentiable at the corner.',
      ],
      keyFormulas: [
        {
          label: 'Limit Definition of the Derivative (First Principles)',
          latex:
            'f\'(x) = \\frac{df}{dx} = \\lim_{h \\to 0} \\frac{f(x + h) - f(x)}{h}',
          explanation:
            'Every differentiation rule in calculus comes from expanding f(x + h) - f(x), canceling the factor h in the denominator, and taking h → 0.',
        },
        {
          label: 'Tangent Line Equation & Local Linear Approximation',
          latex:
            'L(x) = f(x_0) + f\'(x_0)(x - x_0), \\quad f(x_0 + \\Delta x) \\approx f(x_0) + f\'(x_0)\\,\\Delta x',
          explanation:
            'Near x₀, the change in output Δy is approximately the derivative f\'(x₀) times the small change in input Δx.',
        },
      ],
      realWorldCallout: {
        domain: 'Motion Blur Shutter Vectors & Numerical Finite Differences',
        headline: 'How After Effects velocityAtTime(t) Approximates Derivatives',
        body: 'When an After Effects expression evaluates transform.position.velocityAtTime(t) on a procedural wiggle() or expression-driven path, the engine computes a symmetric central difference [p(t + h) - p(t - h)] / (2h) with a sub-frame step h ≈ 10⁻⁴ seconds, directly evaluating the limit definition of the derivative to determine motion-blur streak length and angle!',
      },
    },
    {
      id: 'ch24-sec3',
      title: '3. Differentiation Rules (Power, Product, Quotient, Chain) & Concavity f\'\'(x)',
      summary:
        'Mastering the four structural differentiation rules and interpreting velocity f\'(t), acceleration f\'\'(t), and jerk f\'\'\'(t).',
      paragraphs: [
        'Rather than computing $\\lim_{h \\to 0}$ from scratch for every function, four structural differentiation rules allow us to differentiate any analytic formula instantaneously. First, the Power Rule states that $\\frac{d}{dx}[x^n] = n x^{n-1}$ for any real exponent $n$. Geometrically (as 3Blue1Brown demonstrates), nudging the side of an $x \\times x$ square by $dx$ adds two thin strips of area $x \\cdot dx$ plus a tiny corner $(dx)^2$ that vanishes in the ratio $d(x^2)/dx = 2x$. By linearity, $\\frac{d}{dx}[c f(x) + g(x)] = c f\'(x) + g\'(x)$.',
        'Second, when two varying functions are multiplied, $\\frac{d}{dx}[u(x)v(x)]$ is NOT $u\'(x)v\'(x)$! Imagine a rectangle of width $u(x)$ and height $v(x)$: nudging $x$ by $dx$ expands the area by a right strip $v \\cdot du$ plus a top strip $u \\cdot dv$, giving the Product Rule: $(uv)\' = u\'v + uv\'$. Dividing $u(x)/v(x)$ yields the Quotient Rule: $\\left(\\frac{u}{v}\\right)\' = \\frac{u\'v - uv\'}{v^2}$.',
        'Third, when one function is nested inside another—such as a time-remapped composition or a frequency-scaled wave $y = f(g(x))$—the Chain Rule says that rates of change multiply along the chain: $\\frac{dy}{dx} = \\frac{dy}{dg} \\cdot \\frac{dg}{dx} = f\'(g(x)) \\cdot g\'(x)$. Combined with the fundamental transcendental derivatives $\\frac{d}{dx}[e^x] = e^x$, $\\frac{d}{dx}[\\ln x] = \\frac{1}{x}$, $\\frac{d}{dx}[\\sin x] = \\cos x$, and $\\frac{d}{dx}[\\cos x] = -\\sin x$, the Chain and Product rules differentiate any motion-graphics oscillator (e.g., $\\frac{d}{dt}[e^{-\\gamma t}\\sin(\\omega t)] = -\\gamma e^{-\\gamma t}\\sin(\\omega t) + \\omega e^{-\\gamma t}\\cos(\\omega t)$).',
        'Finally, differentiating $f\'(x)$ a second time produces the Second Derivative $f\'\'(x) = \\frac{d^2 f}{dx^2}$, which measures the rate of change of the slope—physically Acceleration $a(t) = v\'(t) = p\'\'(t)$ and geometrically Concavity. Where $f\'\'(x) > 0$, the graph bends upward (Concave Up $\\cup$, accelerating); where $f\'\'(x) < 0$, the graph bends downward (Concave Down $\\cap$, decelerating); and points where $f\'\'(x) = 0$ and changes sign are Inflection Points—the exact moments of peak speed!',
      ],
      keyFormulas: [
        {
          label: 'Power, Product, Quotient & Chain Rules',
          latex:
            '\\frac{d}{dx}[x^n] = nx^{n-1}, \\quad (uv)\' = u\'v + uv\', \\quad \\left(\\frac{u}{v}\\right)\' = \\frac{u\'v - uv\'}{v^2}, \\quad \\frac{d}{dx}f(g(x)) = f\'(g(x))g\'(x)',
          explanation:
            'These four rules, together with linearity, form the complete algebraic toolkit of differential calculus.',
        },
        {
          label: 'Kinematics Hierarchy: Position, Velocity, Acceleration & Inflection Points',
          latex:
            'v(t) = p\'(t), \\quad a(t) = v\'(t) = p\'\'(t); \\quad \\text{Peak Speed occurs at Inflection Point } p\'\'(t^*) = 0',
          explanation:
            'Because acceleration a(t) = p\'\'(t) is the derivative of velocity v(t), the maximum of the Speed Graph occurs precisely at the inflection point of the Value Graph!',
        },
      ],
      realWorldCallout: {
        domain: 'After Effects Inertial Bounce Expressions',
        headline: 'Why Damped Harmonic Motion Uses Both Product Rule and Chain Rule',
        body: 'The most famous After Effects expression—inertial keyframe overshoot p(t) = v₀ · sin(ωt) / (ω · e^(γt))—is a product of an exponential decay envelope e^(-γt) and a composite sine wave sin(ωt). Computing its velocity and peak overshoot frame requires applying the Product Rule to e^(-γt)·sin(ωt) and the Chain Rule to the inner frequencies (-γt) and (ωt).',
      },
    },
    {
      id: 'ch24-sec4',
      title: '4. After Effects Graph Editor Mathematics: Value Graph p(t) ↔ Speed Graph |p\'(t)|',
      summary:
        'Proving the exact mathematical bridge between Bezier handles on the Value Graph and the bell/whip curves of the Speed Graph.',
      paragraphs: [
        'Open the Graph Editor in Adobe After Effects and right-click to switch between "Edit Value Graph" and "Edit Speed Graph." Many motion designers treat these as two unrelated modes, yet they are bound by an exact calculus identity: if the Value Graph plots property value $p(t)$ (in pixels, degrees, or percent) versus time $t$ (in seconds), then the Speed Graph plots $v(t) = |p\'(t)|$ (in pixels/sec, degrees/sec, or percent/sec)—the instantaneous derivative of the Value Graph!',
        'Let us prove why pressing `F9` (Easy Ease) transforms a straight-line Value Graph into an S-curve and transforms a flat Speed Graph into a parabolic bell curve. Suppose a layer moves $\\Delta P = 500\\text{ px}$ over $T = 1\\text{ s}$. With Linear keyframes, $p_{\\text{lin}}(t) = 500t$, so its derivative is the constant horizontal line $p\'_{\\text{lin}}(t) = 500\\text{ px/s}$. When you apply Easy Ease (`F9`), you force the tangent slopes at both endpoints $t = 0$ and $t = 1$ to be horizontal: $p\'(0) = 0$ and $p\'(1) = 0$, while keeping $p(0) = 0$ and $p(1) = 500$.',
        'What is the unique cubic polynomial $p(t) = at^3 + bt^2 + ct + d$ satisfying those four boundary conditions? From $p(0) = 0$ and $p\'(0) = 0$ we immediately get $d = 0$ and $c = 0$. From $p(1) = a + b = 500$ and $p\'(1) = 3a + 2b = 0$, we obtain $a = -1000$ and $b = 1500$, or in normalized form: $p(t) = 500(3t^2 - 2t^3)$ (the exact Smoothstep polynomial used in GLSL shaders and AE!).',
        'Now differentiate $p(t) = 500(3t^2 - 2t^3)$ using the Power Rule to obtain the After Effects Speed Graph: $v(t) = p\'(t) = 500(6t - 6t^2) = 3000t(1 - t)$. Look at that formula: $v(t) = 3000t(1 - t)$ is a downward-opening parabola (bell curve) that starts at $v(0) = 0$, ends at $v(1) = 0$, and reaches its maximum at the inflection point $p\'\'(t) = 500(6 - 12t) = 0 \\implies t = 0.5\\text{ s}$, where the peak speed is $v(0.5) = 3000(0.5)(0.5) = 750\\text{ px/s}$—exactly $1.5\\times$ the average linear speed of $500\\text{ px/s}$! Moreover, pulling the incoming tangent influence handle toward $100\\%$ in AE shifts the inflection point earlier ($t^* \\to 0.2$), creating a "Snappy Whip" curve whose peak speed spikes above $2.5\\times$ average velocity.',
      ],
      keyFormulas: [
        {
          label: 'Cubic Hermite / Easy-Ease Value Graph & Derived Speed Graph',
          latex:
            'p(t) = \\Delta P(3t^2 - 2t^3) \\implies v(t) = p\'(t) = 6\\Delta P\\, t(1 - t), \\quad v_{\\max} = v(0.5) = 1.5\\,\\Delta P',
          explanation:
            'Differentiating the S-curve Value Graph p(t) = 3t² - 2t³ yields the parabolic Speed Graph v(t) = 6t(1 - t) whose midpoint peak is 1.5× the average speed.',
        },
        {
          label: 'General Cubic Hermite Segment with Endpoint Velocities v₀ and v₁',
          latex:
            'p(t) = (v_0 + v_1 - 2)t^3 + (3 - 2v_0 - v_1)t^2 + v_0 t, \\quad p\'(t) = 3(v_0 + v_1 - 2)t^2 + 2(3 - 2v_0 - v_1)t + v_0',
          explanation:
            'Every two-keyframe interval in the Value Graph is a cubic polynomial controlled by the outgoing slope v₀ = p\'(0) and incoming slope v₁ = p\'(1).',
        },
      ],
      realWorldCallout: {
        domain: 'After Effects Graph Editor Overshoot & Turnaround Extrema',
        headline: 'Why Every Overshoot on the Value Graph Touches Zero on the Speed Graph',
        body: 'When you pull a Value Graph handle above the target keyframe value so the layer overshoots from 0 px to 573 px before settling back to 500 px, what does the Speed Graph show at the exact instant of maximum overshoot? Because a smooth maximum has a flat horizontal tangent p\'(t*) = 0, the Speed Graph v(t) = |p\'(t)| plunges down and touches 0 px/s in a sharp V-bounce at the exact frame the layer reverses direction!',
      },
    },
  ],
  workedExamples: [
    {
      id: 'ch24-ex1',
      title: 'Example 1: Deriving f\'(x) from First Principles (Limit Definition h → 0)',
      sourceStyle: 'University Calculus I & 3Blue1Brown Chapter 2 Proof',
      problemStatement:
        'Using the limit definition of the derivative $f\'(x) = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}$, prove from first principles that the derivative of $f(x) = 3x^2 - 2x^3$ is $f\'(x) = 6x - 6x^2$, and evaluate the instantaneous slope at $x = 0.5$.',
      givenData: [
        'Cubic easing function $f(x) = 3x^2 - 2x^3$.',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Expand f(x + h) Using Binomial Expansions',
          explanation:
            'Substitute $(x + h)$ into $3(x + h)^2 - 2(x + h)^3$ and expand both powers:',
          latex:
            'f(x+h) = 3(x^2 + 2xh + h^2) - 2(x^3 + 3x^2 h + 3x h^2 + h^3) = (3x^2 - 2x^3) + (6x - 6x^2)h + (3 - 6x)h^2 - 2h^3',
        },
        {
          stepTitle: 'Step 2: Subtract f(x) and Divide by h (for h ≠ 0)',
          explanation:
            'Subtract $f(x) = 3x^2 - 2x^3$ from $f(x+h)$ so the $O(1)$ terms cancel, then divide every remaining term by $h$:',
          latex:
            '\\frac{f(x+h) - f(x)}{h} = \\frac{(6x - 6x^2)h + (3 - 6x)h^2 - 2h^3}{h} = (6x - 6x^2) + (3 - 6x)h - 2h^2',
        },
        {
          stepTitle: 'Step 3: Take the Limit as h → 0 and Evaluate at x = 0.5',
          explanation:
            'As $h \\to 0$, all higher-order terms still containing $h$ vanish, leaving the exact derivative:',
          latex:
            'f\'(x) = \\lim_{h \\to 0} \\left[(6x - 6x^2) + (3 - 6x)h - 2h^2\\right] = 6x - 6x^2 \\implies f\'(0.5) = 6(0.5) - 6(0.25) = 1.5',
        },
      ],
      finalAnswer:
        'f\'(x) = 6x - 6x² and f\'(0.5) = 1.5.',
      takeaway:
        'In the difference quotient [f(x+h)-f(x)]/h, the linear coefficient of h is the exact derivative f\'(x), while all O(h²) and O(h³) terms vanish in the limit h → 0.',
    },
    {
      id: 'ch24-ex2',
      title: 'Example 2: Product Rule & Chain Rule on an After Effects Damped Spring Expression',
      sourceStyle: 'Applied Motion Graphics & Differential Calculus Problem',
      problemStatement:
        'An After Effects layer’s horizontal displacement after hitting a keyframe at $t = 0$ is governed by the damped harmonic oscillation $x(t) = 100 e^{-2t} \\sin(6t)$ (in pixels). (a) Compute the exact velocity function $v(t) = x\'(t)$ using the Product Rule and Chain Rule. (b) Find the initial launch velocity $v(0)$ at $t = 0$, and find the earliest positive time $t^* > 0$ at which the layer reaches its peak overshoot ($v(t^*) = 0$).',
      givenData: [
        'Position $x(t) = 100 e^{-2t} \\sin(6t)$ for $t \\ge 0$.',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Identify Factors u(t) and w(t) and Apply the Chain Rule to Each',
          explanation:
            'Let $u(t) = 100 e^{-2t}$ and $w(t) = \\sin(6t)$. By the Chain Rule, $u\'(t) = 100 e^{-2t} \\cdot (-2) = -200 e^{-2t}$, and $w\'(t) = \\cos(6t) \\cdot 6 = 6\\cos(6t)$.',
          latex:
            'u\'(t) = -200 e^{-2t}, \\quad w\'(t) = 6\\cos(6t)',
        },
        {
          stepTitle: 'Step 2: Combine via the Product Rule x\'(t) = u\'w + uw\'',
          explanation:
            'Factor out $100 e^{-2t}$ to obtain a clean expression for instantaneous velocity $v(t)$:',
          latex:
            'v(t) = x\'(t) = -200 e^{-2t}\\sin(6t) + 600 e^{-2t}\\cos(6t) = 100 e^{-2t}\\left(6\\cos(6t) - 2\\sin(6t)\\right)',
        },
        {
          stepTitle: 'Step 3: Evaluate Initial Velocity v(0) and Peak Overshoot Time v(t*) = 0',
          explanation:
            'At $t = 0$, $v(0) = 100(1)(6(1) - 0) = 600\\text{ px/s}$. To find the peak overshoot time $t^*$, set $v(t^*) = 0$. Since $100 e^{-2t} > 0$ never equals zero, we set $6\\cos(6t^*) - 2\\sin(6t^*) = 0 \\implies \\tan(6t^*) = 3$:',
          latex:
            '\\tan(6t^*) = 3 \\implies t^* = \\frac{\\arctan(3)}{6} \\approx \\frac{1.2490}{6} \\approx 0.2082\\text{ s}',
        },
      ],
      finalAnswer:
        'v(t) = 100e^(-2t)[6cos(6t) - 2sin(6t)], initial velocity v(0) = 600 px/s, and peak overshoot occurs at t* = arctan(3)/6 ≈ 0.2082 seconds.',
      takeaway:
        'Because the exponential factor e^(-γt) is strictly positive, the stationary turnaround points x\'(t) = 0 of a damped spring occur whenever tan(ωt) = ω / γ!',
    },
    {
      id: 'ch24-ex3',
      title: 'Example 3: Overshoot Peak & Inflection Point Analysis of an After Effects Value Curve',
      sourceStyle: 'After Effects Graph Editor Calculus Derivation',
      problemStatement:
        'An animator drags the outgoing tangent handle on the After Effects Value Graph so that a layer moving from $p(0) = 0\\text{ px}$ to $p(1) = 500\\text{ px}$ follows the cubic curve $p(t) = 500(t^3 - 3t^2 + 3t)$ on $t \\in [0, 1]$? Wait—let’s examine an explicit overshoot curve $p(t) = 500(2t^3 - 5t^2 + 4t)$ on $t \\in [0, 1]$, which satisfies $p(0) = 0$, $p(1) = 500$, outgoing velocity $p\'(0) = 2000\\text{ px/s}$, and incoming velocity $p\'(1) = 0\\text{ px/s}$. Find: (a) the Speed Graph formula $p\'(t)$, (b) the exact time $t^* \\in (0, 1)$ and pixel position $p(t^*)$ of maximum overshoot, and (c) the inflection point where acceleration $p\'\'(t) = 0$.',
      givenData: [
        'Value Graph curve $p(t) = 500(2t^3 - 5t^2 + 4t)$ on $t \\in [0, 1]$.',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Differentiate p(t) to Obtain Velocity p\'(t) and Acceleration p\'\'(t)',
          explanation:
            'Apply the Power Rule term-by-term to $p(t)$ and $p\'(t)$:',
          latex:
            'p\'(t) = 500(6t^2 - 10t + 4) = 1000(3t^2 - 5t + 2), \\quad p\'\'(t) = 1000(6t - 5)',
        },
        {
          stepTitle: 'Step 2: Locate Stationary Points Where p\'(t) = 0',
          explanation:
            'Factor the quadratic $3t^2 - 5t + 2 = (3t - 2)(t - 1) = 0$. The roots are $t = 1$ (the final keyframe) and $t^* = \\frac{2}{3}\\text{ s}$ (the interior overshoot turnaround peak!):',
          latex:
            'p\'(t) = 1000(3t - 2)(t - 1) = 0 \\implies t^* = \\frac{2}{3}\\text{ s}, \\quad p\\left(\\frac{2}{3}\\right) = 500\\left(\\frac{16}{27} - \\frac{20}{9} + \\frac{8}{3}\\right) = \\frac{14{,}000}{27} \\approx 518.52\\text{ px}',
        },
        {
          stepTitle: 'Step 3: Locate the Inflection Point Where Acceleration p\'\'(t) = 0',
          explanation:
            'Set $p\'\'(t) = 1000(6t - 5) = 0 \\implies t_{\\text{infl}} = \\frac{5}{6} \\approx 0.833\\text{ s}$, which is the instant of fastest backward settle speed between $t = 2/3$ and $t = 1$:',
          latex:
            'p\'\'(t_{\\text{infl}}) = 0 \\implies t_{\\text{infl}} = \\frac{5}{6}\\text{ s}, \\quad p\'\\left(\\frac{5}{6}\\right) = -83.33\\text{ px/s}',
        },
      ],
      finalAnswer:
        'Overshoot peak occurs at t* = 2/3 s with maximum position p(2/3) = 518.52 px (overshooting 500 px by 18.52 px), and the inflection point occurs at t = 5/6 s.',
      takeaway:
        'Whenever p\'(t) changes sign from positive to negative inside (0, 1), the Value Graph overshoots its target keyframe and the Speed Graph |p\'(t)| bounces off 0 px/s at t*!',
    },
    {
      id: 'ch24-ex4',
      title: 'Example 4: Computing After Effects Speed Graph Peak Velocity from Keyframe Distance & Duration',
      sourceStyle: 'Production Motion Design & Shader Math Problem',
      problemStatement:
        'A UI title card animates across a 4K composition from $x_0 = 200\\text{ px}$ at frame $0$ ($t = 0\\text{ s}$) to $x_1 = 1700\\text{ px}$ at frame $36$ ($t = 0.60\\text{ s}$ at $60\\text{ fps}$) using standard symmetric Easy Ease (`F9`). (a) What is the average velocity $v_{\\text{avg}}$ in $\\text{px/s}$? (b) Using the chain-scaled Easy Ease curve $p(t) = x_0 + \\Delta x\\left(3(t/T)^2 - 2(t/T)^3\\right)$, find the exact peak speed $v_{\\max}$ on the After Effects Speed Graph at $t = 0.30\\text{ s}$ and the initial acceleration $a(0)$ in $\\text{px/s}^2$.',
      givenData: [
        'Displacement $\\Delta x = 1700 - 200 = 1500\\text{ px}$.',
        'Duration $T = 36 / 60 = 0.60\\text{ s}$.',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Compute Average Velocity v_avg = Δx / T',
          explanation:
            'Divide total pixel displacement by duration in seconds:',
          latex:
            'v_{\\text{avg}} = \\frac{\\Delta x}{T} = \\frac{1500\\text{ px}}{0.60\\text{ s}} = 2500\\text{ px/s}',
        },
        {
          stepTitle: 'Step 2: Apply the Chain Rule With Normalized Time u = t / T',
          explanation:
            'Let $u = t / T$ so $\\frac{du}{dt} = \\frac{1}{T}$. Differentiating $p(t) = x_0 + \\Delta x(3u^2 - 2u^3)$ with respect to $t$ introduces a factor of $1/T$ for velocity and $1/T^2$ for acceleration:',
          latex:
            'v(t) = \\frac{dp}{dt} = \\frac{\\Delta x}{T}(6u - 6u^2), \\quad a(t) = \\frac{d^2 p}{dt^2} = \\frac{\\Delta x}{T^2}(6 - 12u)',
        },
        {
          stepTitle: 'Step 3: Evaluate Peak Speed at Midpoint u = 0.5 (t = 0.30 s) and Initial Acceleration at u = 0',
          explanation:
            'Substitute $u = 0.5$ into $v(t)$ and $u = 0$ into $a(t)$:',
          latex:
            'v_{\\max} = v(0.30) = 2500 \\times 1.5 = 3750\\text{ px/s}, \\quad a(0) = \\frac{1500}{(0.60)^2} \\times 6 = 25{,}000\\text{ px/s}^2',
        },
      ],
      finalAnswer:
        'Average velocity = 2500 px/s, Speed Graph peak velocity at frame 18 (t = 0.30 s) = 3750 px/s, and initial launch acceleration a(0) = 25,000 px/s².',
      takeaway:
        'Notice how the Chain Rule du/dt = 1/T explains why compressing an animation into half the time doubles the peak Speed Graph velocity (∝ 1/T) and quadruples the acceleration (∝ 1/T²)!',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'C++20: Central Finite-Difference Derivative & After Effects Value/Speed Graph Solver',
      filename: 'ae_calculus_speed_solver.cpp',
      code: `#include <iostream>
#include <cmath>
#include <iomanip>
#include <functional>

// Second-order accurate central difference f'(x) ≈ [f(x+h) - f(x-h)] / (2h)
double centralDifference(const std::function<double(double)>& f, double x, double h = 1e-5) {
    return (f(x + h) - f(x - h)) / (2.0 * h);
}

// Cubic Hermite Value Graph p(t), Velocity p'(t), and Acceleration p''(t) on t in [0, T]
struct AeKeyframeSample {
    double timeSec;
    double positionPx;
    double signedVelocityPxPerSec;
    double speedGraphPxPerSec;
    double accelPxPerSec2;
};

AeKeyframeSample evaluateAeHermiteSegment(
    double t, double durationSec, double startPx, double endPx,
    double outVelPxPerSec, double inVelPxPerSec
) {
    double deltaP = endPx - startPx;
    double u = t / durationSec; // normalized time in [0, 1]

    // Normalized endpoint tangents with respect to u
    double v0 = (outVelPxPerSec * durationSec) / deltaP;
    double v1 = (inVelPxPerSec * durationSec) / deltaP;

    double a = v0 + v1 - 2.0;
    double b = 3.0 - 2.0 * v0 - v1;
    double c = v0;

    double pNorm = ((a * u + b) * u + c) * u;
    double dp_du = (3.0 * a * u + 2.0 * b) * u + c;
    double d2p_du2 = 6.0 * a * u + 2.0 * b;

    double pos = startPx + deltaP * pNorm;
    double vel = (deltaP / durationSec) * dp_du;
    double acc = (deltaP / (durationSec * durationSec)) * d2p_du2;

    return {t, pos, vel, std::abs(vel), acc};
}

int main() {
    std::cout << std::fixed << std::setprecision(2);
    std::cout << "=== After Effects Easy Ease (0 -> 500 px over 1.0s) ===\\n";
    for (int step = 0; step <= 4; ++step) {
        double t = step * 0.25;
        auto sample = evaluateAeHermiteSegment(t, 1.0, 0.0, 500.0, 0.0, 0.0);
        std::cout << "t=" << sample.timeSec << "s | Value p(t)=" << sample.positionPx
                  << " px | Speed |p'(t)|=" << sample.speedGraphPxPerSec
                  << " px/s | Accel p''(t)=" << sample.accelPxPerSec2 << " px/s^2\\n";
    }
    return 0;
}`,
      compilerNotes:
        'Compile with g++ -std=c++20 -O2 ae_calculus_speed_solver.cpp. Uses Horner’s scheme for cubic polynomial evaluation and applies the Chain Rule factors 1/T and 1/T² for physical velocity and acceleration.',
      annotations: [
        {
          lines: '7-9',
          title: 'O(h²) Symmetric Central Difference Derivative',
          explanation:
            'Evaluating [f(x+h) - f(x-h)] / (2h) cancels the O(h²) Taylor error term, giving 10+ digits of precision at h = 10⁻⁵—matching After Effects velocityAtTime(t).',
        },
        {
          lines: '27-41',
          title: 'Chain-Rule Scaling Between Normalized u = t/T and Physical Time t',
          explanation:
            'Because u = t / durationSec, differentiating with respect to physical time t multiplies dp/du by (1 / durationSec) and d²p/du² by (1 / durationSec²).',
        },
      ],
    },
    {
      language: 'python',
      label: 'Python 3: Symbolic & Numerical Secant-to-Tangent Convergence & Overshoot Root Finder',
      filename: 'calculus_speed_graph.py',
      code: `import numpy as np

def secant_convergence_table(x0: float = 0.35) -> None:
    f = lambda x: 3.0 * (x ** 2) - 2.0 * (x ** 3)
    df_exact = 6.0 * x0 - 6.0 * (x0 ** 2)
    print(f"Exact derivative f'({x0}) = {df_exact:.6f}")
    for h in [0.5, 0.1, 0.01, 0.001, 0.0001]:
        secant_slope = (f(x0 + h) - f(x0)) / h
        err = abs(secant_slope - df_exact)
        print(f"  h = {h:<7.4f} -> Secant Δy/Δx = {secant_slope:.6f} (|Error| = {err:.6f})")

def analyze_ae_overshoot_curve(v0: float = 4.0, v1: float = 0.0, dist_px: float = 500.0) -> None:
    # p(t) = dist_px * [a*t^3 + b*t^2 + c*t] on t in [0, 1]
    a = v0 + v1 - 2.0
    b = 3.0 - 2.0 * v0 - v1
    c = v0

    # Roots of p'(t) = 3*a*t^2 + 2*b*t + c = 0
    roots = np.roots([3.0 * a, 2.0 * b, c])
    interior_roots = [r.real for r in roots if np.isreal(r) and 0.001 < r.real < 0.999]
    for r in interior_roots:
        p_peak = dist_px * (((a * r + b) * r + c) * r)
        print(f"Overshoot turnaround p'(t*)=0 at t* = {r:.4f}s -> Peak Value = {p_peak:.2f} px")

if __name__ == "__main__":
    secant_convergence_table()
    analyze_ae_overshoot_curve()`,
      compilerNotes:
        'Run with python3 calculus_speed_graph.py. Verifies O(h) forward-difference convergence and locates interior stationary points where p\'(t) = 0.',
      annotations: [
        {
          lines: '7-10',
          title: 'Secant Difference Quotient Convergence as h → 0',
          explanation:
            'Shrinking h by a factor of 10 reduces the forward difference error |m_sec - f\'(x₀)| by a factor of 10.',
        },
        {
          lines: '19-23',
          title: 'Algebraic Critical-Point Finder for Overshoot Keyframes',
          explanation:
            'Solves the quadratic derivative 3at² + 2bt + c = 0 to find the exact frame where the layer stops and reverses direction.',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch24-q1',
      number: 1,
      title: 'Resolving a 0/0 Removable Discontinuity Limit',
      category: 'Limits & Continuity',
      prompt:
        'Evaluate the exact limit $\\lim_{x \\to 3} \\frac{x^2 - 9}{x - 3}$ by factoring out the removable hole at $x = 3$.',
      placeholder: 'e.g. 6',
      expectedKeywords: ['6', '6.0'],
      acceptedAnswers: ['6', '6.0'],
      hint1: {
        title: 'Hint 1: Factor the Difference of Squares in the Numerator',
        nudge:
          'Write x² - 9 as (x - 3)(x + 3). Because the limit considers x approaching 3 with x ≠ 3, you can cancel (x - 3).',
      },
      hint2: {
        title: 'Hint 2: Substitute x = 3 Into the Simplified Expression',
        skeleton: 'Cancel $(x - 3)$ and evaluate $x + 3$ at $x = 3$.',
        latex: '\\lim_{x \\to 3} \\frac{(x - 3)(x + 3)}{x - 3} = \\lim_{x \\to 3} (x + 3)',
      },
      fullSolution: {
        explanation:
          'For all $x \\neq 3$, $\\frac{x^2 - 9}{x - 3} = \\frac{(x-3)(x+3)}{x-3} = x + 3$. Taking the limit as $x \\to 3$ gives $3 + 3 = 6$.',
        latex: '\\lim_{x \\to 3} (x + 3) = 6',
        finalValue: '6',
      },
    },
    {
      id: 'ch24-q2',
      number: 2,
      title: 'Power Rule Instantaneous Velocity Evaluation',
      category: 'Power Rule Differentiation',
      prompt:
        'A layer’s vertical position follows $y(t) = 4t^3 - 5t^2 + 6t + 10$ (in pixels). Compute the instantaneous velocity $y\'(t)$ at $t = 2$ seconds (in $\\text{px/s}$).',
      placeholder: 'e.g. 34',
      expectedKeywords: ['34', '34.0'],
      acceptedAnswers: ['34', '34.0'],
      hint1: {
        title: 'Hint 1: Differentiate Term-by-Term Using the Power Rule',
        nudge:
          'Remember d/dt(t³) = 3t², d/dt(t²) = 2t, d/dt(6t) = 6, and d/dt(10) = 0.',
      },
      hint2: {
        title: 'Hint 2: Evaluate y\'(t) = 12t² - 10t + 6 at t = 2',
        skeleton: 'Substitute $t = 2$ into $12t^2 - 10t + 6$.',
        latex: 'y\'(2) = 12(2)^2 - 10(2) + 6',
      },
      fullSolution: {
        explanation:
          'Differentiating $y(t)$ gives $y\'(t) = 12t^2 - 10t + 6$. Evaluating at $t = 2$ yields $12(4) - 10(2) + 6 = 48 - 20 + 6 = 34\\text{ px/s}$.',
        latex: 'y\'(2) = 48 - 20 + 6 = 34\\text{ px/s}',
        finalValue: '34',
      },
    },
    {
      id: 'ch24-q3',
      number: 3,
      title: 'Chain Rule on a Harmonic Wave Oscillator',
      category: 'Chain Rule',
      prompt:
        'Let $f(x) = \\sin(4x)$. Using the Chain Rule, evaluate the exact derivative $f\'(0)$ at $x = 0$.',
      placeholder: 'e.g. 4',
      expectedKeywords: ['4', '4.0'],
      acceptedAnswers: ['4', '4.0'],
      hint1: {
        title: 'Hint 1: Differentiate the Outer Sine and Multiply by the Inner Derivative',
        nudge:
          'The derivative of sin(u) is cos(u) · u\'. Here u = 4x, so u\' = 4.',
      },
      hint2: {
        title: 'Hint 2: Evaluate 4·cos(4x) at x = 0',
        skeleton: 'Recall that $\\cos(0) = 1$.',
        latex: 'f\'(x) = 4\\cos(4x) \\implies f\'(0) = 4\\cos(0)',
      },
      fullSolution: {
        explanation:
          'By the Chain Rule, $f\'(x) = \\cos(4x) \\cdot \\frac{d}{dx}(4x) = 4\\cos(4x)$. At $x = 0$, $f\'(0) = 4\\cos(0) = 4(1) = 4$.',
        latex: 'f\'(0) = 4\\cos(0) = 4',
        finalValue: '4',
      },
    },
    {
      id: 'ch24-q4',
      number: 4,
      title: 'After Effects Easy Ease Speed Graph Peak Velocity',
      category: 'After Effects Graph Editor Math',
      prompt:
        'An After Effects layer moves $\\Delta P = 600\\text{ px}$ over $T = 1.0\\text{ second}$ using standard Easy Ease $p(t) = 600(3t^2 - 2t^3)$. What is the peak speed $v_{\\max} = p\'(0.5)$ (in $\\text{px/s}$) at the top of the Speed Graph bell curve at $t = 0.5\\text{ s}$?',
      placeholder: 'e.g. 900',
      expectedKeywords: ['900', '900.0'],
      acceptedAnswers: ['900', '900.0', '900 px/s'],
      hint1: {
        title: 'Hint 1: Differentiate p(t) = 600(3t² - 2t³)',
        nudge:
          'The Speed Graph is v(t) = p\'(t) = 600(6t - 6t²). Alternatively, recall that symmetric Easy Ease always peaks at 1.5× the average velocity!',
        labActionLabel: 'Inspect Easy Ease in Tab 2',
      },
      hint2: {
        title: 'Hint 2: Evaluate v(0.5) = 600 · (6(0.5) - 6(0.25))',
        skeleton: 'Multiply $600 \\times 1.5$.',
        latex: 'v(0.5) = 600\\left(6(0.5) - 6(0.5)^2\\right) = 600(1.5)',
      },
      fullSolution: {
        explanation:
          'Differentiating $p(t) = 600(3t^2 - 2t^3)$ yields $v(t) = 3600t(1 - t)$. At the midpoint $t = 0.5$, $v(0.5) = 3600(0.25) = 900\\text{ px/s}$ ($1.5\\times$ the average velocity of $600\\text{ px/s}$).',
        latex: 'v(0.5) = 1.5 \\times \\frac{600\\text{ px}}{1.0\\text{ s}} = 900\\text{ px/s}',
        finalValue: '900',
      },
    },
    {
      id: 'ch24-q5',
      number: 5,
      title: 'Locating the Inflection Point Where Concavity Changes',
      category: 'Second Derivative & Concavity',
      prompt:
        'For the cubic motion curve $f(t) = t^3 - 6t^2 + 9t$, find the exact time $t$ at which the inflection point occurs ($f\'\'(t) = 0$, where acceleration switches from negative to positive).',
      placeholder: 'e.g. 2',
      expectedKeywords: ['2', '2.0'],
      acceptedAnswers: ['2', '2.0', 't = 2'],
      hint1: {
        title: 'Hint 1: Compute f\'(t) and then f\'\'(t)',
        nudge:
          'First differentiate f(t) to get f\'(t) = 3t² - 12t + 9, then differentiate a second time to get f\'\'(t).',
      },
      hint2: {
        title: 'Hint 2: Solve f\'\'(t) = 6t - 12 = 0',
        skeleton: 'Set $6t - 12 = 0$ and solve for $t$.',
        latex: 'f\'\'(t) = 6t - 12 = 0 \\implies t = 2',
      },
      fullSolution: {
        explanation:
          'We have $f\'(t) = 3t^2 - 12t + 9$ and $f\'\'(t) = 6t - 12$. Setting $f\'\'(t) = 0$ gives $6t - 12 = 0 \\implies t = 2$.',
        latex: 'f\'\'(t) = 6t - 12 = 0 \\implies t = 2',
        finalValue: '2',
      },
    },
    {
      id: 'ch24-q6',
      number: 6,
      title: 'Product Rule Evaluation on an Exponential Ramp',
      category: 'Product Rule',
      prompt:
        'Let $g(t) = t \\cdot e^t$. Using the Product Rule, evaluate $g\'(0)$ at $t = 0$.',
      placeholder: 'e.g. 1',
      expectedKeywords: ['1', '1.0'],
      acceptedAnswers: ['1', '1.0'],
      hint1: {
        title: 'Hint 1: Apply (uv)\' = u\'v + uv\' with u = t and v = eᵗ',
        nudge:
          'Since u\' = 1 and v\' = eᵗ, the derivative is g\'(t) = 1·eᵗ + t·eᵗ = (1 + t)eᵗ.',
      },
      hint2: {
        title: 'Hint 2: Substitute t = 0 into (1 + t)eᵗ',
        skeleton: 'Recall that $e^0 = 1$.',
        latex: 'g\'(0) = (1 + 0)e^0',
      },
      fullSolution: {
        explanation:
          'By the Product Rule, $g\'(t) = (1)e^t + t(e^t) = (1 + t)e^t$. Evaluating at $t = 0$ yields $g\'(0) = (1 + 0)(1) = 1$.',
        latex: 'g\'(0) = (1 + 0)e^0 = 1',
        finalValue: '1',
      },
    },
  ],
  miniProject: {
    title: 'After Effects Value & Speed Graph Easing Solver & Critical-Point Analyzer',
    tagline:
      'Build a 60 FPS keyframe calculus engine that converts Value Graph tangents into Speed Graph curves, detects overshoot turnaround frames, and computes acceleration & inflection points.',
    overview:
      'In this capstone mini-project for Chapter 24, you will build a C++20 or Python keyframe calculus engine that takes any two-keyframe interval with arbitrary outgoing/incoming tangent slopes, synthesizes the exact cubic Hermite Value Graph p(t), derives the analytical Speed Graph |p\'(t)| and acceleration p\'\'(t), and automatically detects whether and when the layer overshoots its target keyframe.',
    specifications: [
      'Implement a numerical central-difference evaluator [f(x+h) - f(x-h)] / (2h) and compare its accuracy against forward differences [f(x+h) - f(x)] / h across step sizes h = 0.1 down to 10⁻⁵.',
      'Implement a cubic Hermite Value-to-Speed Graph evaluator supporting arbitrary duration T, pixel displacement ΔP, and endpoint velocities v₀, v₁.',
      'Automatically solve the quadratic derivative equation p\'(t) = 0 to detect interior overshoot extrema t* ∈ (0, T) and report the peak overshoot distance in pixels.',
      'Solve p\'\'(t) = 0 to report the exact inflection time and maximum speed along the keyframe interval.',
    ],
    cppStarterCode: `#include <iostream>
#include <cmath>
#include <iomanip>

struct EasingAnalysis {
    double midSpeedPxPerSec;
    double inflectionTimeSec;
    bool hasOvershoot;
    double overshootTimeSec;
    double overshootPeakPx;
};

EasingAnalysis analyzeHermiteEasing(double deltaPx, double v0Norm, double v1Norm) {
    double a = v0Norm + v1Norm - 2.0;
    double b = 3.0 - 2.0 * v0Norm - v1Norm;
    double c = v0Norm;

    // Velocity at t = 0.5
    double midVel = deltaPx * (0.75 * a + b + c);
    // Inflection point 6*a*t + 2*b = 0
    double tInfl = (std::abs(a) > 1e-6) ? (-b / (3.0 * a)) : 0.5;

    // Check interior root of 3*a*t^2 + 2*b*t + c = 0
    bool overshoot = false;
    double tPeak = 0.0, pPeak = deltaPx;
    double A = 3.0 * a, B = 2.0 * b, C = c;
    double disc = B * B - 4.0 * A * C;
    if (std::abs(A) > 1e-6 && disc >= 0.0) {
        double r1 = (-B - std::sqrt(disc)) / (2.0 * A);
        if (r1 > 0.01 && r1 < 0.99) {
            overshoot = true;
            tPeak = r1;
            pPeak = deltaPx * (((a * r1 + b) * r1 + c) * r1);
        }
    }
    return {std::abs(midVel), tInfl, overshoot, tPeak, pPeak};
}

int main() {
    auto easy = analyzeHermiteEasing(500.0, 0.0, 0.0);
    std::cout << "Easy Ease Midpoint Speed: " << easy.midSpeedPxPerSec
              << " px/s | Inflection t = " << easy.inflectionTimeSec << "s\\n";
    return 0;
}`,
    pythonStarterCode: `import numpy as np

def analyze_hermite_segment(delta_px: float, v0_norm: float, v1_norm: float):
    a = v0_norm + v1_norm - 2.0
    b = 3.0 - 2.0 * v0_norm - v1_norm
    c = v0_norm

    mid_speed = abs(delta_px * (0.75 * a + b + c))
    t_infl = -b / (3.0 * a) if abs(a) > 1e-6 else 0.5
    return mid_speed, t_infl

if __name__ == "__main__":
    print("Easy Ease (500 px):", analyze_hermite_segment(500.0, 0.0, 0.0))`,
    testCases: [
      {
        id: 'tc-1',
        input: 'Easy Ease: ΔP = 500 px, T = 1.0 s, v₀ = 0, v₁ = 0',
        expectedOutput: 'Speed Graph peak = 750.0 px/s at inflection point t = 0.50 s (no overshoot)',
        rationale: 'Differentiating 500(3t² - 2t³) gives 3000t(1 - t), which peaks at 750 px/s at t = 0.5.',
      },
      {
        id: 'tc-2',
        input: 'Overshoot curve: ΔP = 500 px, T = 1.0 s, v₀ = 4.0 (2000 px/s), v₁ = 0.0',
        expectedOutput: 'Overshoot turnaround p\'(t*) = 0 at t* = 0.6667 s with peak position p(2/3) = 518.52 px',
        rationale: 'p\'(t) = 1000(3t - 2)(t - 1) vanishes at t* = 2/3 s before reversing back to 500 px at t = 1.',
      },
      {
        id: 'tc-3',
        input: 'Secant slope of f(x) = 3x² - 2x³ at x₀ = 0.5 as h → 0.001',
        expectedOutput: 'Secant slope = 1.4980 vs. exact tangent slope f\'(0.5) = 1.5000 (error = 0.0020)',
        rationale: 'Because f\'\'(0.5) = 0 at the inflection point, the secant error shrinks even faster at x₀ = 0.5!',
      },
    ],
    verificationChecklist: [
      {
        id: 'chk-1',
        label: 'Dragged h = Δx from 1.5 down to 0.001 in Tab 1 and verified secant-to-tangent convergence',
        verificationDetail:
          'Confirmed that the difference quotient [f(x₀+h) - f(x₀)]/h converges to the exact derivative f\'(x₀) plotted on the lower graph.',
      },
      {
        id: 'chk-2',
        label: 'Tested the removable hole preset (x² - 1)/(x - 1) near x = 1',
        verificationDetail:
          'Verified that even though f(1) has an open hole, the left and right limits approach 2 and the slope approaches 1.',
      },
      {
        id: 'chk-3',
        label: 'Compared Linear, Easy Ease, Whip-In, Smooth-Out, and Overshoot Bounce in Tab 2',
        verificationDetail:
          'Observed the 60 FPS motion preview alongside the synchronized Value Graph p(t) and Speed Graph |p\'(t)|.',
      },
      {
        id: 'chk-4',
        label: 'Verified that overshoot peaks on the Value Graph align with v(t) = 0 bounces on the Speed Graph',
        verificationDetail:
          'Confirmed that whenever the Value Graph reaches a local maximum and reverses direction, its horizontal tangent forces the Speed Graph to touch 0 px/s.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 24 Boss Gate: The Differential Calculus & After Effects Graph Architect',
    examinerPersona:
      'Professor Sanderson-Keyframe, Chief Motion Physicist & Calculus Examiner who demands rigorous mastery of limits, first-principles derivatives, the Power/Product/Chain rules, and the exact mathematical duality between After Effects Value and Speed Graphs.',
    syllabusTopics: [
      'Two-sided limits, continuity, and resolving 0/0 removable discontinuities via factoring',
      'First-principles derivative definition f\'(x) = lim_{h→0} [f(x+h)-f(x)]/h and local linear approximation',
      'Power Rule, Product Rule, Quotient Rule, and Chain Rule (including damped harmonic motion e^(-γt)sin(ωt))',
      'First and second derivative analysis: critical points f\'(t) = 0, concavity f\'\'(t), and inflection points f\'\'(t) = 0',
      'After Effects Value Graph p(t) ↔ Speed Graph |p\'(t)| duality, Easy Ease 1.5× peak speed proof, and overshoot turnaround points',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Ask the student to explain why direct substitution at a single instant yields 0/0, how the secant-to-tangent limit h → 0 resolves the paradox of instantaneous velocity, AND why the After Effects Speed Graph is literally the absolute derivative |p\'(t)| of the Value Graph (including what happens on the Speed Graph when a layer overshoots a keyframe and reverses direction).',
      q2CalculationFocus:
        'Give the student a concrete derivative calculation requiring either (a) the Product Rule + Chain Rule on an oscillating/exponential expression OR (b) finding the critical turnaround time p\'(t*) = 0 and inflection point p\'\'(t) = 0 of a cubic motion polynomial.',
      q3AppliedScenarioFocus:
        'Present a real-world After Effects Graph Editor scenario: a layer travels a given pixel distance ΔP over duration T seconds using symmetric Easy Ease p(t) = ΔP(3(t/T)² - 2(t/T)³). Ask the student to derive the peak Speed Graph velocity in px/s at the midpoint t = T/2 and explain via the Chain Rule what happens to the peak velocity and acceleration if the animator halves the duration T.',
    },
    gradingRubric: [
      'Q1 must clearly connect the difference quotient limit lim_{h→0} [p(t+h)-p(t)]/h to the slope of the Value Graph and explain why a flat turnaround tangent p\'(t*) = 0 on an overshoot curve touches 0 px/s on the Speed Graph.',
      'Q2 must demonstrate accurate application of the Product/Chain/Power rules and exact algebra for solving f\'(t) = 0 and f\'\'(t) = 0.',
      'Q3 must show that symmetric Easy Ease peaks at 1.5 × (ΔP / T) at the midpoint inflection point, and explain via the Chain Rule (du/dt = 1/T) why halving T doubles peak velocity and quadruples acceleration.',
    ],
  },
};
