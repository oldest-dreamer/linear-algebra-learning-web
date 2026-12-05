import { ChapterContent } from '../../types/curriculum';
import { getChapterMeta } from '../curriculumMap';

export const ch05Content: ChapterContent = {
  meta: getChapterMeta(5)!,
  videoEmbed: {
    title: 'Vectors, what even are they? | Chapter 1, Essence of Linear Algebra',
    author: '3Blue1Brown (Grant Sanderson)',
    embedUrl: 'https://www.youtube.com/embed/fNk_zzaMoSs',
    watchNotes:
      'Watch how Grant unifies the Physics view (arrows in space), the Computer Science view (ordered lists of numbers), and the Mathematician’s view (anything that can be added and scaled), then test every geometric property interactively in the Vector Sandbox below.',
  },
  overview:
    'Linear algebra is the hidden engine behind 2D/3D computer graphics, After Effects motion expressions, DaVinci Resolve RGB color space transforms, and physics engines. Before you can understand matrix transformations, eigenvectors, or singular value decomposition, you must build rock-solid geometric intuition for the fundamental building block of linear algebra: the vector. Following 3Blue1Brown’s Chapter 1 and MIT 18.06 foundations, this chapter bridges the geometric arrow rooted at the origin with its numeric coordinate column, derives Euclidean magnitude via the Pythagorean theorem, and demonstrates why normalizing a vector into a unit vector ($|\\hat{v}| = 1$) is essential for direction-independent velocities, lighting normals, and color saturation vectors.',
  learningObjectives: [
    'Contrast and unify the three perspectives on vectors: Physics (arrows with length and direction), Computer Science (ordered arrays/structs of floats), and Linear Algebra (objects closed under vector addition and scalar multiplication anchored at the origin).',
    'Interpret 2D and 3D column vectors as step-by-step coordinate instructions along the axes and visualize vector addition ($\\vec{a} + \\vec{b}$) via the tip-to-tail triangle law and parallelogram law.',
    'Explain scalar multiplication geometrically as stretching, squishing, or flipping a vector along its line of action, and verify why scaling by $c$ scales magnitude by $|c|$.',
    'Compute Euclidean magnitude $\\|\\vec{v}\\|_2$ and unit-vector normalization $\\hat{v} = \\vec{v} / \\|\\vec{v}\\|$, and apply them directly to After Effects `length()` / `normalize()` motion rigs and DaVinci Resolve 3D RGB color space.',
  ],
  sections: [
    {
      id: 'ch05-sec1',
      title: '01. Three Views of a Vector & Anchoring at the Origin',
      summary:
        'Bridging Physics arrows, CS float arrays, and Linear Algebra coordinate instructions.',
      paragraphs: [
        'Ask three specialists "What is a vector?" and you will hear three seemingly different answers. A **physicist** says a vector is an arrow pointing in space, defined entirely by its **length (magnitude)** and **direction**—you can slide it anywhere in space and it remains the same force or velocity vector. A **computer scientist** says a vector is simply an **ordered list (array or struct) of numbers**, such as `[1920.0, 1080.0]` or `[R, G, B]`, where order matters (`[3, 2]` is completely different from `[2, 3]`).',
        'A **mathematician** unifies both views by introducing a **coordinate system** with a fixed **origin $(0, 0)$**. In linear algebra, we almost always picture a vector as an **arrow whose tail is anchored at the origin $(0, 0)$**, and its coordinates—written vertically as a column inside square brackets to distinguish it from a static point—tell you **how to walk from the tail at the origin to the tip of the arrow**.',
        'For a 2D vector $\\vec{v} = \\begin{bmatrix} 3 \\\\ -2 \\end{bmatrix}$, the top number ($3$) instructs you to move $3$ units parallel to the horizontal $x$-axis (right if positive, left if negative), and the bottom number ($-2$) instructs you to move $2$ units parallel to the vertical $y$-axis (downward because of the negative sign). In 3D space ($\\mathbb{R}^3$), we add a third coordinate $z$ pointing perpendicular to the $xy$-plane, giving $\\vec{v} = \\begin{bmatrix} v_x \\\\ v_y \\\\ v_z \\end{bmatrix}$.',
      ],
      keyFormulas: [
        {
          label: '2D & 3D Column Vector Notation',
          latex: '\\vec{v}_{\\text{2D}} = \\begin{bmatrix} v_x \\\\ v_y \\end{bmatrix} \\in \\mathbb{R}^2, \\qquad \\vec{v}_{\\text{3D}} = \\begin{bmatrix} v_x \\\\ v_y \\\\ v_z \\end{bmatrix} \\in \\mathbb{R}^3',
          explanation:
            'Writing coordinates vertically as a column matrix prepares us for matrix-vector multiplication in Chapters 6–8 and MIT 18.06.',
        },
      ],
      realWorldCallout: {
        domain: 'After Effects 2D/3D Layer Properties & DaVinci Resolve RGB',
        headline: 'Every Layer Position and Every RGB Pixel Is a Vector',
        body: 'In Adobe After Effects, a 2D layer’s `transform.position` is a 2-component vector `[x, y]`, a 3D layer’s position is `[x, y, z]`, and a color value is a 4D vector `[R, G, B, A]`. In DaVinci Resolve, the 3D Vectorscope plots every pixel in your video frame as a 3D vector `[R, G, B]` inside a color cube where `[0, 0, 0]` is pure black at the origin and `[1, 1, 1]` is the neutral white/gray diagonal!',
      },
      interactivePrompt:
        'In the Vector Sandbox (Tab 1) below, drag the cyan tip of Vector A to (3, 2) and observe the blue dashed Δx = 3 and Δy = 2 coordinate steps.',
    },
    {
      id: 'ch05-sec2',
      title: '02. Vector Addition, Subtraction & Tip-to-Tail Geometry',
      summary:
        'Why component-wise addition corresponds to sliding arrows tip-to-tail and tracing displacements.',
      paragraphs: [
        'Every linear algebra operation rests on two fundamental actions: **vector addition** and **scalar multiplication**. Geometrically, how do we add $\\vec{a} + \\vec{b}$? Even though we normally anchor all vectors at the origin, to add $\\vec{a}$ and $\\vec{b}$ we temporarily **slide the tail of $\\vec{b}$ so it sits at the tip of $\\vec{a}$** without changing $\\vec{b}$’s length or direction. Then, the sum $\\vec{a} + \\vec{b}$ is the new arrow drawn from the **origin (tail of $\\vec{a}$) to the final tip of $\\vec{b}$**.',
        'Why does this tip-to-tail geometric rule match component-wise numeric addition $\\begin{bmatrix} a_x + b_x \\\\ a_y + b_y \\end{bmatrix}$? Think of each vector as a movement instruction: if you first walk $a_x$ steps right and $a_y$ steps up, and from there walk $b_x$ more steps right and $b_y$ more steps up, your net horizontal travel is simply $a_x + b_x$ and your net vertical travel is $a_y + b_y$!',
        'What about **vector subtraction** $\\vec{a} - \\vec{b}$? Numerically, it is $\\begin{bmatrix} a_x - b_x \\\\ a_y - b_y \\end{bmatrix}$, which equals $\\vec{a} + (-\\vec{b})$. Geometrically, if both $\\vec{a}$ and $\\vec{b}$ start at the origin, the difference vector $\\vec{a} - \\vec{b}$ is the exact displacement arrow that **starts at the tip of $\\vec{b}$ and points to the tip of $\\vec{a}$** ("destination minus source").',
      ],
      keyFormulas: [
        {
          label: 'Component-Wise Vector Addition & Subtraction',
          latex: '\\vec{a} + \\vec{b} = \\begin{bmatrix} a_x \\\\ a_y \\end{bmatrix} + \\begin{bmatrix} b_x \\\\ b_y \\end{bmatrix} = \\begin{bmatrix} a_x + b_x \\\\ a_y + b_y \\end{bmatrix}, \\qquad \\vec{a} - \\vec{b} = \\begin{bmatrix} a_x - b_x \\\\ a_y - b_y \\end{bmatrix}',
          explanation:
            'Remember the golden displacement rule: Target - Source = arrow pointing FROM Source TO Target.',
        },
      ],
      realWorldCallout: {
        domain: 'After Effects Aim / LookAt Rigs & Game Physics',
        headline: 'Destination Minus Source: Pointing a Camera or Layer at a Target',
        body: 'Suppose a camera or arrow layer sits at position `P_source` and you want it to aim toward a moving null object at `P_target`. The displacement vector pointing from the source to the target is always `delta = sub(P_target, P_source)` (i.e., `P_target - P_source`). Reversing the order (`P_source - P_target`) flips the arrow 180 degrees backward!',
      },
      interactivePrompt:
        'Toggle "Show Sum (A + B)" and "Show Difference (A − B)" in the Vector Sandbox below and watch the dashed amber tip-to-tail vector form the parallelogram.',
    },
    {
      id: 'ch05-sec3',
      title: '03. Scalar Multiplication & Scaling Space',
      summary:
        'How single numbers (scalars) stretch, compress, and invert vectors along their line of action.',
      paragraphs: [
        'When you multiply a vector $\\vec{v}$ by a single real number $c$, that number $c$ is called a **scalar** because its entire geometric job is to **scale** (stretch or squish) the vector. Multiplying $\\vec{v}$ by $c = 2$ stretches the arrow to twice its original length in the exact same direction. Multiplying by $c = 0.5$ compresses it to half its length.',
        'What if the scalar $c$ is **negative**, such as $c = -1.5$? The negative sign **flips the vector $180^\\circ$ into the opposite direction**, and then stretches its length by $1.5$. Throughout this scaling process, as $c$ varies over all real numbers $(-\\infty, +\\infty)$, the scaled vector $c\\vec{v}$ traces out an infinite straight line passing through the origin.',
        'Numerically, stretching an arrow from the origin by a factor of $c$ scales both legs of its coordinate right triangle by the exact same factor $c$ (by similar triangles): $c \\begin{bmatrix} v_x \\\\ v_y \\end{bmatrix} = \\begin{bmatrix} c \\cdot v_x \\\\ c \\cdot v_y \\end{bmatrix}$.',
      ],
      keyFormulas: [
        {
          label: 'Scalar Multiplication & Magnitude Homogeneity',
          latex: 'c\\vec{v} = c \\begin{bmatrix} v_x \\\\ v_y \\end{bmatrix} = \\begin{bmatrix} c v_x \\\\ c v_y \\end{bmatrix}, \\qquad \\|c\\vec{v}\\| = |c| \\cdot \\|\\vec{v}\\|',
          explanation:
            'Notice the absolute value |c|: multiplying a vector by c = -3 multiplies its length by |-3| = 3 while reversing its direction.',
        },
      ],
      realWorldCallout: {
        domain: 'DaVinci Resolve Gain / Contrast & After Effects Velocity Scaling',
        headline: 'RGB Gain Is Pure Scalar Multiplication in 3D Color Space',
        body: 'In DaVinci Resolve, turning the master **Gain** wheel multiplies every pixel’s color vector `[R, G, B]` by a positive scalar `c`: `c * [R, G, B] = [c*R, c*G, c*B]`. Geometrically, the color vector stretches radially outward from black `[0,0,0]` along the exact same hue/saturation ray, increasing luminance without shifting the color angle!',
      },
    },
    {
      id: 'ch05-sec4',
      title: '04. Euclidean Magnitude ($\\|\\vec{v}\\|$) & Unit-Vector Normalization ($\\hat{v}$)',
      summary:
        'Using the Pythagorean theorem to extract pure length and pure direction ($\|\\hat{v}\| = 1$).',
      paragraphs: [
        'A vector bundles two pieces of information together: **how far** (magnitude) and **which way** (direction). In physics, graphics shaders, and motion design, we constantly need to separate those two pieces. First, how do we compute the length—called the **Euclidean norm or magnitude $\\|\\vec{v}\\|$**—of $\\vec{v} = \\begin{bmatrix} v_x \\\\ v_y \\end{bmatrix}$? Because the horizontal step $v_x$ and vertical step $v_y$ meet at a $90^\\circ$ angle, the vector itself is the **hypotenuse of a right triangle**! By the Pythagorean theorem, $\\|\\vec{v}\\| = \\sqrt{v_x^2 + v_y^2}$ (and in 3D, $\\|\\vec{v}\\| = \\sqrt{v_x^2 + v_y^2 + v_z^2}$).',
        'Second, how do we extract **pure direction** stripped of length? We construct a **unit vector** (written with a hat, $\\hat{v}$), which is a vector pointing in the exact same direction as $\\vec{v}$ whose length is **exactly $1.0$**. Every unit vector in 2D has its tip lying directly on the **unit circle** ($x^2 + y^2 = 1$).',
        'To turn any non-zero vector $\\vec{v}$ into a unit vector $\\hat{v}$—a process called **normalization**—we simply scale $\\vec{v}$ by the reciprocal of its own magnitude: $\\hat{v} = \\frac{1}{\\|\\vec{v}\\|}\\vec{v} = \\begin{bmatrix} v_x / \\|\\vec{v}\\| \\\\ v_y / \\|\\vec{v}\\| \\end{bmatrix}$. Once you have a unit direction vector $\\hat{v}$, you can multiply it by any desired speed or distance $s$ to get a vector $s\\hat{v}$ of exact length $s$ pointing along $\\hat{v}$! (Critical safety rule: the zero vector $\\vec{0} = [0, 0]^T$ has magnitude $0$ and **cannot be normalized** because dividing by zero is undefined; production code must always guard against $\\|\\vec{v}\\| < \\epsilon$).',
      ],
      keyFormulas: [
        {
          label: 'Euclidean Norm (Magnitude) in 2D & 3D',
          latex: '\\|\\vec{v}\\|_{2} = \\sqrt{v_x^2 + v_y^2} \\quad (\\text{2D}), \\qquad \\|\\vec{v}\\|_{2} = \\sqrt{v_x^2 + v_y^2 + v_z^2} \\quad (\\text{3D})',
          explanation:
            'Because v_x^2 and v_y^2 are always non-negative, magnitude is always >= 0, and equals 0 if and only if every component is 0.',
        },
        {
          label: 'Unit-Vector Normalization & Constant-Speed Synthesis',
          latex: '\\hat{v} = \\frac{\\vec{v}}{\\|\\vec{v}\\|} \\quad (\\|\\vec{v}\\| > 0) \\implies \\|\\hat{v}\\| = 1, \\qquad \\vec{v}_{\\text{target}} = s \\cdot \\hat{v}',
          explanation:
            'Normalizing divides out the current length so that |v-hat| = 1. Multiplying by s then sets the exact new length to s.',
        },
      ],
      realWorldCallout: {
        domain: 'After Effects Expressions: length(a, b) & normalize(v)',
        headline: 'Building Proximity Falloff Rigs & Constant-Speed Homing Layers',
        body: 'After Effects has built-in vector math functions in its JavaScript expression engine: `length(vec)` returns `||vec||`, `length(pointA, pointB)` returns the Euclidean distance `||pointB - pointA||`, and `normalize(vec)` returns the unit vector `vec / length(vec)`. Whenever you animate a layer moving toward a target at a constant speed of 400 pixels/sec regardless of how far away the target is, you compute `dir = normalize(targetPos - myPos)` and step by `dir * 400 * dt`!',
      },
      interactivePrompt:
        'In the Vector Sandbox below, enable "Pythagorean & Unit Circle Hint" and verify that the green unit vector â always touches the dashed unit circle of radius 1.0 no matter how far you drag Vector A.',
    },
  ],
  workedExamples: [
    {
      id: 'ch05-ex1',
      title: 'Linear Combination & Displacement Vector Between Two Points',
      sourceStyle: 'MIT 18.06 / University Linear Algebra',
      problemStatement:
        'Given two 2D vectors $\\vec{a} = \\begin{bmatrix} 4 \\\\ -1 \\end{bmatrix}$ and $\\vec{b} = \\begin{bmatrix} -2 \\\\ 3 \\end{bmatrix}$: (a) Compute the linear combination $\\vec{w} = 2\\vec{a} - 3\\vec{b}$. (b) Find the displacement vector $\\vec{d}$ pointing FROM the tip of $\\vec{a}$ TO the tip of $\\vec{b}$, and compute the Euclidean distance between their tips.',
      givenData: ['a = [4, -1]ᵀ', 'b = [-2, 3]ᵀ'],
      steps: [
        {
          stepTitle: 'Step 1: Scale Each Vector by Its Scalar Coefficient',
          explanation: 'Multiply each component of a by 2 and each component of b by 3:',
          latex: '2\\vec{a} = 2\\begin{bmatrix} 4 \\\\ -1 \\end{bmatrix} = \\begin{bmatrix} 8 \\\\ -2 \\end{bmatrix}, \\qquad 3\\vec{b} = 3\\begin{bmatrix} -2 \\\\ 3 \\end{bmatrix} = \\begin{bmatrix} -6 \\\\ 9 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 2: Subtract Component-Wise to Find w',
          explanation: 'Subtract the x-components and y-components:',
          latex: '\\vec{w} = \\begin{bmatrix} 8 - (-6) \\\\ -2 - 9 \\end{bmatrix} = \\begin{bmatrix} 14 \\\\ -11 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 3: Compute Displacement FROM Tip of a TO Tip of b (Target - Source)',
          explanation:
            'Because the arrow starts at a (Source) and ends at b (Target), we compute d = b - a:',
          latex: '\\vec{d} = \\vec{b} - \\vec{a} = \\begin{bmatrix} -2 - 4 \\\\ 3 - (-1) \\end{bmatrix} = \\begin{bmatrix} -6 \\\\ 4 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 4: Compute Euclidean Distance ||d||',
          explanation: 'Apply the Pythagorean theorem to the components of d:',
          latex: '\\|\\vec{d}\\| = \\sqrt{(-6)^2 + 4^2} = \\sqrt{36 + 16} = \\sqrt{52} = 2\\sqrt{13} \\approx 7.211',
        },
      ],
      finalAnswer: 'w = [14, -11]ᵀ | Displacement d = [-6, 4]ᵀ | Distance = √52 ≈ 7.211',
      takeaway:
        'Notice that (-6)² = +36: squaring a negative component in the Euclidean norm always yields a positive contribution.',
    },
    {
      id: 'ch05-ex2',
      title: '3D Vector Normalization & Constant-Velocity Scaling',
      sourceStyle: '3D Graphics Engine & MIT 18.06',
      problemStatement:
        'A 3D camera in After Effects / Unreal Engine sits at $P_{\\text{cam}} = (1, 2, -4)$ and looks toward an actor at $P_{\\text{target}} = (4, -2, 8)$. (a) Find the viewing vector $\\vec{v}$ from the camera to the actor. (b) Compute the exact distance $\\|\\vec{v}\\|$. (c) Compute the normalized unit direction vector $\\hat{v}$. (d) Find the velocity vector $\\vec{u}$ of a dolly move traveling along $\\hat{v}$ at a constant speed of $26\\text{ units/sec}$.',
      givenData: ['P_cam = (1, 2, -4)', 'P_target = (4, -2, 8)', 'Desired speed s = 26 units/sec'],
      steps: [
        {
          stepTitle: 'Step 1: Compute Displacement Vector v = P_target - P_cam',
          explanation: 'Subtract camera coordinates from target coordinates:',
          latex: '\\vec{v} = \\begin{bmatrix} 4 - 1 \\\\ -2 - 2 \\\\ 8 - (-4) \\end{bmatrix} = \\begin{bmatrix} 3 \\\\ -4 \\\\ 12 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 2: Calculate 3D Euclidean Magnitude ||v||',
          explanation:
            'Recognize the classic (3, 4, 12, 13) 3D Pythagorean quadruple (since 3² + 4² = 25 = 5², and 5² + 12² = 169 = 13²):',
          latex: '\\|\\vec{v}\\| = \\sqrt{3^2 + (-4)^2 + 12^2} = \\sqrt{9 + 16 + 144} = \\sqrt{169} = 13',
        },
        {
          stepTitle: 'Step 3: Normalize v to Unit Vector v-hat',
          explanation: 'Divide each component of v by ||v|| = 13:',
          latex: '\\hat{v} = \\frac{1}{13}\\begin{bmatrix} 3 \\\\ -4 \\\\ 12 \\end{bmatrix} = \\begin{bmatrix} 3/13 \\\\ -4/13 \\\\ 12/13 \\end{bmatrix} \\approx \\begin{bmatrix} 0.2308 \\\\ -0.3077 \\\\ 0.9231 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 4: Scale Unit Vector by Desired Speed s = 26',
          explanation: 'Multiply the unit vector by 26 (note that 26 / 13 = 2):',
          latex: '\\vec{u} = 26 \\cdot \\hat{v} = 26 \\cdot \\frac{1}{13}\\begin{bmatrix} 3 \\\\ -4 \\\\ 12 \\end{bmatrix} = 2\\begin{bmatrix} 3 \\\\ -4 \\\\ 12 \\end{bmatrix} = \\begin{bmatrix} 6 \\\\ -8 \\\\ 24 \\end{bmatrix}',
        },
      ],
      finalAnswer: 'v = [3, -4, 12]ᵀ | ||v|| = 13 | v̂ = [3/13, -4/13, 12/13]ᵀ | Velocity u = [6, -8, 24]ᵀ',
      takeaway:
        'To give a vector any target length s without altering its direction, always normalize first (divide by current length) and then multiply by s.',
    },
    {
      id: 'ch05-ex3',
      title: 'After Effects Proximity Falloff Expression via Vector Distance',
      sourceStyle: 'Applied Motion Graphics Engineering',
      problemStatement:
        'An After Effects designer has a grid of icon layers and an effector null named `"Cursor"`. When an icon at `P_icon = [320, 180]` is within `R = 200` pixels of `"Cursor"` at `P_cursor = [440, 270]`, the icon’s scale should interpolate linearly from `100%` (at distance $\\ge 200$) up to `180%` (at distance $0$). Calculate the exact distance $d$ and the resulting layer scale.',
      givenData: ['P_icon = [320, 180]', 'P_cursor = [440, 270]', 'Falloff radius R = 200 px', 'Scale range: 100% to 180%'],
      steps: [
        {
          stepTitle: 'Step 1: Compute Displacement Vector Δp = P_cursor - P_icon',
          explanation: 'Find the horizontal and vertical pixel offsets:',
          latex: '\\Delta\\vec{p} = \\begin{bmatrix} 440 - 320 \\\\ 270 - 180 \\end{bmatrix} = \\begin{bmatrix} 120 \\\\ 90 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 2: Compute Euclidean Distance d = ||Δp||',
          explanation: 'By the (3, 4, 5) right triangle scaled by 30 (120 = 4×30, 90 = 3×30):',
          latex: 'd = \\sqrt{120^2 + 90^2} = \\sqrt{14400 + 8100} = \\sqrt{22500} = 150\\text{ px}',
        },
        {
          stepTitle: 'Step 3: Compute Normalized Proximity Factor t in [0, 1]',
          explanation:
            'At d = 150 px inside radius R = 200 px, the normalized closeness weight is t = 1 - (d / R):',
          latex: 't = \\text{clamp}\\!\\left(1 - \\frac{150}{200},\\; 0,\\; 1\\right) = 1 - 0.75 = 0.25',
        },
        {
          stepTitle: 'Step 4: Evaluate Final Layer Scale',
          explanation: 'Interpolate between base scale 100% and peak scale 180%:',
          latex: '\\text{Scale} = 100 + 0.25 \\times (180 - 100) = 120\\% \\implies \\begin{bmatrix} 120 \\\\ 120 \\end{bmatrix}',
        },
      ],
      finalAnswer: 'Distance d = 150 px | Closeness weight t = 0.25 | Resulting Layer Scale = [120%, 120%]',
      takeaway:
        'This exact calculation powers every proximity effector in After Effects (`length(thisLayer.position, cursor.position)`), Cavalry, and Blender Geometry Nodes.',
    },
    {
      id: 'ch05-ex4',
      title: 'DaVinci Resolve RGB Color Vector Normalization (Chromaticity Direction)',
      sourceStyle: 'Color Science & Shader Math',
      problemStatement:
        'In DaVinci Resolve’s linear 32-bit float pipeline, two pixels along a lit surface have RGB vectors $\\vec{c}_1 = [0.2, 0.4, 0.4]^T$ (in shadow) and $\\vec{c}_2 = [0.5, 1.0, 1.0]^T$ (in highlight). Prove mathematically that $\\vec{c}_1$ and $\\vec{c}_2$ share the exact same color direction (hue/saturation ratio) by computing their magnitudes and unit vectors.',
      givenData: ['c₁ = [0.2, 0.4, 0.4]ᵀ', 'c₂ = [0.5, 1.0, 1.0]ᵀ'],
      steps: [
        {
          stepTitle: 'Step 1: Compute Magnitude of Shadow Pixel c₁',
          explanation: 'Sum the squares of the RGB components of c₁:',
          latex: '\\|\\vec{c}_1\\| = \\sqrt{0.2^2 + 0.4^2 + 0.4^2} = \\sqrt{0.04 + 0.16 + 0.16} = \\sqrt{0.36} = 0.6',
        },
        {
          stepTitle: 'Step 2: Normalize c₁ to Obtain Unit Color Vector ĉ₁',
          explanation: 'Divide each channel of c₁ by 0.6:',
          latex: '\\hat{c}_1 = \\frac{1}{0.6}\\begin{bmatrix} 0.2 \\\\ 0.4 \\\\ 0.4 \\end{bmatrix} = \\begin{bmatrix} 1/3 \\\\ 2/3 \\\\ 2/3 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 3: Compute Magnitude and Unit Vector of Highlight Pixel c₂',
          explanation: 'Sum the squares of c₂ and normalize:',
          latex: '\\|\\vec{c}_2\\| = \\sqrt{0.5^2 + 1.0^2 + 1.0^2} = \\sqrt{2.25} = 1.5 \\implies \\hat{c}_2 = \\frac{1}{1.5}\\begin{bmatrix} 0.5 \\\\ 1.0 \\\\ 1.0 \\end{bmatrix} = \\begin{bmatrix} 1/3 \\\\ 2/3 \\\\ 2/3 \\end{bmatrix}',
        },
      ],
      finalAnswer: '||c₁|| = 0.6, ||c₂|| = 1.5 | Both normalize to the identical unit color vector ĉ = [1/3, 2/3, 2/3]ᵀ',
      takeaway:
        'In linear RGB space, scalar exposure changes (multiplying light by 2.5x) change the vector’s magnitude ||c|| while keeping its normalized unit vector ĉ completely invariant!',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'C++20 Vec2 / Vec3 Engine with Safe Normalization',
      filename: 'vector_math_engine.cpp',
      compilerNotes: 'Compile with: g++ -std=c++20 -O2 -Wall vector_math_engine.cpp',
      code: `#include <iostream>
#include <cmath>
#include <iomanip>

struct Vec2 {
    double x{0.0};
    double y{0.0};

    // Component-wise vector addition and subtraction
    constexpr Vec2 operator+(const Vec2& rhs) const noexcept {
        return { x + rhs.x, y + rhs.y };
    }
    constexpr Vec2 operator-(const Vec2& rhs) const noexcept {
        return { x - rhs.x, y - rhs.y };
    }
    // Scalar multiplication
    constexpr Vec2 operator*(double scalar) const noexcept {
        return { x * scalar, y * scalar };
    }

    // Squared magnitude (avoids expensive sqrt when comparing distances!)
    constexpr double length_squared() const noexcept {
        return x * x + y * y;
    }

    // Euclidean norm ||v|| = sqrt(x^2 + y^2)
    double length() const noexcept {
        return std::hypot(x, y);
    }

    // Safe unit-vector normalization: returns [0, 0] if ||v|| < epsilon
    Vec2 normalized(double eps = 1e-9) const noexcept {
        double len = length();
        if (len < eps) {
            return { 0.0, 0.0 };
        }
        return { x / len, y / len };
    }
};

// Simulates an After Effects / Game Engine constant-speed homing step
Vec2 step_toward_target(Vec2 current_pos, Vec2 target_pos, double speed, double dt) {
    Vec2 displacement = target_pos - current_pos;
    double dist = displacement.length();
    double max_step = speed * dt;

    // Prevent overshooting if already within one frame's step
    if (dist <= max_step || dist < 1e-9) {
        return target_pos;
    }
    Vec2 unit_dir = displacement.normalized();
    return current_pos + (unit_dir * max_step);
}

int main() {
    Vec2 a{ 3.0, 4.0 };
    Vec2 u = a.normalized();
    std::cout << std::fixed << std::setprecision(4)
              << "a = [" << a.x << ", " << a.y << "], ||a|| = " << a.length() << "\\n"
              << "a_hat = [" << u.x << ", " << u.y << "], ||a_hat|| = " << u.length() << "\\n";

    Vec2 next_pos = step_toward_target({0.0, 0.0}, {30.0, 40.0}, 100.0, 0.1);
    std::cout << "After 0.1s at 100 px/s toward (30,40): ["
              << next_pos.x << ", " << next_pos.y << "]\\n";
    return 0;
}`,
      annotations: [
        {
          lines: '21-29',
          title: 'length_squared() vs. std::hypot(x, y)',
          explanation:
            'In high-performance C++ engines, use `length_squared()` whenever comparing two distances (`d1^2 < R^2`) to skip the CPU square-root instruction, and use `std::hypot` when you need overflow-safe Euclidean length.',
        },
        {
          lines: '32-38',
          title: 'Zero-Vector Guard in Normalization',
          explanation:
            'Dividing `[0, 0]` by its length `0.0` produces IEEE-754 `NaN` values that poison downstream framebuffers and physics solvers. Always check `if (len < eps)` before dividing.',
        },
        {
          lines: '42-53',
          title: 'Overshoot-Free Homing Stepper',
          explanation:
            'Computes `displacement = target_pos - current_pos`, normalizes to get `unit_dir`, and steps by `unit_dir * (speed * dt)` while clamping if `dist <= max_step` so the layer never jitter-oscillates around the target.',
        },
      ],
    },
    {
      language: 'python',
      label: 'Python + NumPy Vector & After Effects Expression Equivalent',
      filename: 'vector_math_engine.py',
      compilerNotes: 'Run with: python3 vector_math_engine.py',
      code: `import math
from typing import Tuple

Vec2 = Tuple[float, float]
Vec3 = Tuple[float, float, float]

def vec2_add(a: Vec2, b: Vec2) -> Vec2:
    return (a[0] + b[0], a[1] + b[1])

def vec2_sub(a: Vec2, b: Vec2) -> Vec2:
    return (a[0] - b[0], a[1] - b[1])

def vec2_scale(v: Vec2, c: float) -> Vec2:
    return (c * v[0], c * v[1])

def vec2_length(v: Vec2) -> float:
    return math.hypot(v[0], v[1])

def vec2_normalize(v: Vec2, eps: float = 1e-9) -> Vec2:
    mag = vec2_length(v)
    if mag < eps:
        return (0.0, 0.0)
    return (v[0] / mag, v[1] / mag)

def davinci_rgb_exposure_invariant(rgb: Vec3, gain: float) -> dict:
    """Demonstrates that scalar RGB gain changes magnitude ||c|| but preserves unit chromaticity."""
    scaled = (rgb[0] * gain, rgb[1] * gain, rgb[2] * gain)
    mag_orig = math.sqrt(sum(c * c for c in rgb))
    mag_scaled = math.sqrt(sum(c * c for c in scaled))
    unit_orig = tuple(round(c / mag_orig, 4) for c in rgb)
    unit_scaled = tuple(round(c / mag_scaled, 4) for c in scaled)
    return {
        "mag_orig": round(mag_orig, 4),
        "mag_scaled": round(mag_scaled, 4),
        "unit_orig": unit_orig,
        "unit_scaled": unit_scaled,
    }

if __name__ == "__main__":
    v = (6.0, -8.0)
    u = vec2_normalize(v)
    print(f"v = {v} | ||v|| = {vec2_length(v):.2f} | v_hat = {u} | ||v_hat|| = {vec2_length(u):.2f}")
    print("DaVinci Gain Test:", davinci_rgb_exposure_invariant((0.2, 0.4, 0.4), gain=2.5))`,
      annotations: [
        {
          lines: '19-23',
          title: 'Pure Python Equivalent of After Effects normalize(v)',
          explanation:
            'Matches the exact behavior of After Effects JavaScript expression `normalize(v)`, safely returning `(0.0, 0.0)` when two layers occupy the exact same pixel coordinates.',
        },
        {
          lines: '25-36',
          title: '3D Color Space Vector Invariance',
          explanation:
            'Verifies that scaling an RGB triplet `[0.2, 0.4, 0.4]` by a linear gain scalar `2.5` scales its Euclidean norm by `2.5` while leaving its unit vector `(0.3333, 0.6667, 0.6667)` unchanged.',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch05-q1',
      number: 1,
      title: 'Euclidean Magnitude of a 2D Vector',
      category: '3Blue1Brown Ch. 1 · Fundamental Calculation',
      prompt:
        'A 2D vector has coordinates $\\vec{v} = \\begin{bmatrix} -5 \\\\ 12 \\end{bmatrix}$. What is its Euclidean magnitude $\\|\\vec{v}\\|$?',
      placeholder: 'e.g. 13',
      expectedKeywords: ['13'],
      acceptedAnswers: ['13', '13.0'],
      hint1: {
        title: 'Right Triangle on the Coordinate Grid',
        nudge:
          'Even though the x-component is negative (-5), the horizontal leg of the right triangle has length 5 and the vertical leg has length 12. Toggle the Pythagorean Hint in the Vector Sandbox above!',
      },
      hint2: {
        title: 'Pythagorean Formula Setup',
        skeleton: 'Square both components, add them, and take the square root:',
        latex: '\\|\\vec{v}\\| = \\sqrt{(-5)^2 + 12^2} = \\sqrt{25 + 144} = ?',
      },
      fullSolution: {
        explanation:
          'Using the Euclidean norm formula, ||v|| = sqrt((-5)^2 + 12^2) = sqrt(25 + 144) = sqrt(169) = 13.',
        latex: '\\|\\vec{v}\\| = \\sqrt{25 + 144} = \\sqrt{169} = 13',
        finalValue: '13',
      },
    },
    {
      id: 'ch05-q2',
      number: 2,
      title: 'Computing a Normalized Unit Vector',
      category: 'MIT 18.06 · Normalization',
      prompt:
        'Given the vector $\\vec{a} = \\begin{bmatrix} 6 \\\\ -8 \\end{bmatrix}$, compute its normalized unit vector $\\hat{a} = \\frac{\\vec{a}}{\\|\\vec{a}\\|}$. Write your answer as decimal coordinates `(x, y)`.',
      placeholder: 'e.g. (0.6, -0.8)',
      expectedKeywords: ['0.6', '-0.8'],
      acceptedAnswers: ['(0.6, -0.8)', '0.6, -0.8', '[0.6, -0.8]'],
      hint1: {
        title: 'Find the Magnitude ||a|| First',
        nudge:
          'The components 6 and -8 form a (6, 8, 10) Pythagorean right triangle. Once you know ||a||, divide both 6 and -8 by ||a||.',
      },
      hint2: {
        title: 'Divide Each Component by ||a||',
        skeleton: 'Compute the norm and scale by its reciprocal:',
        latex: '\\|\\vec{a}\\| = \\sqrt{6^2 + (-8)^2} = 10 \\implies \\hat{a} = \\begin{bmatrix} 6/10 \\\\ -8/10 \\end{bmatrix} = ?',
      },
      fullSolution: {
        explanation:
          'First compute ||a|| = sqrt(36 + 64) = sqrt(100) = 10. Dividing each component by 10 gives â = (0.6, -0.8). Check: 0.6² + (-0.8)² = 0.36 + 0.64 = 1.00.',
        latex: '\\hat{a} = \\frac{1}{10}\\begin{bmatrix} 6 \\\\ -8 \\end{bmatrix} = \\begin{bmatrix} 0.6 \\\\ -0.8 \\end{bmatrix}',
        finalValue: '(0.6, -0.8)',
      },
    },
    {
      id: 'ch05-q3',
      number: 3,
      title: 'Target Minus Source: Displacement Direction in After Effects',
      category: 'Applied After Effects · Vector Subtraction',
      prompt:
        'In an After Effects composition, an arrow layer sits at `P_arrow = [100, 450]` and needs to point toward a target null at `P_target = [250, 250]`. What is the displacement vector $\\vec{d}$ pointing **FROM** the arrow **TO** the target? Write your answer as `(dx, dy)`.',
      placeholder: 'e.g. (150, -200)',
      expectedKeywords: ['150', '-200'],
      acceptedAnswers: ['(150, -200)', '150, -200', '[150, -200]'],
      hint1: {
        title: 'Destination Minus Source Rule',
        nudge:
          'To walk from X=100 to X=250 you move +150 horizontally. To walk from Y=450 to Y=250 you move -200 vertically. Always subtract Source from Target!',
      },
      hint2: {
        title: 'Component-Wise Subtraction',
        skeleton: 'Compute P_target - P_arrow:',
        latex: '\\vec{d} = P_{\\text{target}} - P_{\\text{arrow}} = \\begin{bmatrix} 250 - 100 \\\\ 250 - 450 \\end{bmatrix} = ?',
      },
      fullSolution: {
        explanation:
          'The vector pointing from Source (P_arrow) to Target (P_target) is P_target - P_arrow = [250 - 100, 250 - 450] = (150, -200).',
        latex: '\\vec{d} = \\begin{bmatrix} 150 \\\\ -200 \\end{bmatrix}',
        finalValue: '(150, -200)',
      },
    },
    {
      id: 'ch05-q4',
      number: 4,
      title: 'Negative Scalar Multiplication & Magnitude',
      category: 'Conceptual Linear Algebra · Scaling',
      prompt:
        'A vector $\\vec{v}$ has magnitude $\\|\\vec{v}\\| = 7$. If we multiply $\\vec{v}$ by the negative scalar $c = -4$, what is the magnitude $\\|-4\\vec{v}\\|$ of the resulting vector?',
      placeholder: 'e.g. 28',
      expectedKeywords: ['28'],
      acceptedAnswers: ['28', '28.0'],
      hint1: {
        title: 'Can a Geometric Length Ever Be Negative?',
        nudge:
          'The minus sign in c = -4 reverses the arrow’s direction by 180 degrees, while the factor 4 stretches its physical length. Length is always non-negative!',
      },
      hint2: {
        title: 'Absolute Value Homogeneity Property',
        skeleton: 'Apply the norm scaling identity:',
        latex: '\\|c\\vec{v}\\| = |c| \\cdot \\|\\vec{v}\\| = |-4| \\times 7 = ?',
      },
      fullSolution: {
        explanation:
          'Magnitude is always non-negative and satisfies ||c·v|| = |c| · ||v||. Therefore ||-4v|| = |-4| * 7 = 4 * 7 = 28.',
        latex: '\\|-4\\vec{v}\\| = |-4| \\cdot 7 = 28',
        finalValue: '28',
      },
    },
    {
      id: 'ch05-q5',
      number: 5,
      title: 'Interactive Graph Lab Challenge: Harmonic Wave Amplitude & Vertical Offset',
      category: 'Interactive Lab · Graph Reading (Tab 2)',
      prompt:
        'Switch the interactive lab above to **Tab 2 ("Same Graph, Different Numbers")** for the family $y = A\\sin(Bx + C) + D$. If a wave has Amplitude $A = 2.5$ and Vertical Offset $D = -1.0$, what is the **maximum $y$-value** (peak crest) reached by the curve?',
      placeholder: 'e.g. 1.5',
      expectedKeywords: ['1.5'],
      acceptedAnswers: ['1.5', '+1.5'],
      hint1: {
        title: 'Range of the Sine Function',
        nudge:
          'No matter what B and C are, sin(Bx + C) oscillates strictly between -1 and +1. Set Wave 3 in Tab 2 to A = 2.5 and D = -1.0 to see the crest on the grid!',
      },
      hint2: {
        title: 'Substitute sin(Bx + C) = +1',
        skeleton: 'At the peak of the wave, sin(Bx + C) = 1. Compute:',
        latex: 'y_{\\max} = A(1) + D = 2.5 - 1.0 = ?',
      },
      fullSolution: {
        explanation:
          'Since the maximum value of sin(Bx + C) is +1 and A = 2.5 > 0, the peak height is y_max = A + D = 2.5 + (-1.0) = 1.5 (and the trough is -2.5 - 1.0 = -3.5).',
        latex: 'y_{\\max} = 2.5(1) - 1.0 = 1.5',
        finalValue: '1.5',
      },
    },
    {
      id: 'ch05-q6',
      number: 6,
      title: '3D Color Vector Magnitude in DaVinci Resolve',
      category: 'Applied Color Science · 3D Vectors',
      prompt:
        'In DaVinci Resolve’s 3D RGB cube, pure neutral white sits at coordinates $\\vec{w} = \\begin{bmatrix} 1 \\\\ 1 \\\\ 1 \\end{bmatrix}$. To two decimal places, what is the Euclidean length $\\|\\vec{w}\\|$ of the neutral white diagonal from pure black $[0, 0, 0]^T$ to pure white $[1, 1, 1]^T$?',
      placeholder: 'e.g. 1.73',
      expectedKeywords: ['1.73', '1.732', 'sqrt(3)'],
      acceptedAnswers: ['1.73', '1.732', 'sqrt(3)'],
      hint1: {
        title: '3D Pythagorean Theorem Across a Unit Cube',
        nudge: 'Apply the 3D Euclidean norm sqrt(R² + G² + B²) where R = 1, G = 1, and B = 1.',
      },
      hint2: {
        title: 'Evaluate sqrt(1² + 1² + 1²)',
        skeleton: 'Sum the three squared components:',
        latex: '\\|\\vec{w}\\| = \\sqrt{1^2 + 1^2 + 1^2} = \\sqrt{3} \\approx ?',
      },
      fullSolution: {
        explanation:
          'The main diagonal of the 3D unit RGB cube has length sqrt(1² + 1² + 1²) = sqrt(3) ≈ 1.732 (or 1.73 to two decimal places).',
        latex: '\\|\\vec{w}\\| = \\sqrt{3} \\approx 1.732',
        finalValue: '1.73',
      },
    },
  ],
  miniProject: {
    title: '2D Motion & Normalized Aim / Constant-Velocity Tracker',
    tagline:
      'Build an overshoot-free 2D homing velocity solver and proximity falloff effector in C++20 and Python.',
    overview:
      'In game engines and After Effects motion rigs, a common beginner bug is moving a follower toward a target by a fixed percentage of the displacement vector (`pos += (target - pos) * 0.1`), which moves fast when far away and crawls asymptotically when close. To move at an exact constant speed $s$ (in pixels/sec) and compute smooth proximity falloff weights without dividing by zero when reaching the target, you must combine vector subtraction, Euclidean magnitude, and safe unit-vector normalization.',
    specifications: [
      'Implement `compute_aim_and_step(source, target, speed, dt)` that computes displacement `d = target - source`, distance `||d||`, and safe unit direction `d_hat`.',
      'Guard against the zero-vector singularity (`||d|| < 1e-9`) so coinciding source and target positions return `d_hat = (0, 0)` instead of `NaN`.',
      'Clamp the step distance to `min(speed * dt, ||d||)` so the tracker lands cleanly on `target` without overshooting.',
      'Implement `proximity_effector_scale(dist, radius, min_scale, max_scale)` that linearly maps distances inside `[0, radius]` to `[max_scale, min_scale]`.',
    ],
    cppStarterCode: `#include <iostream>
#include <cmath>
#include <cassert>

struct Vec2 {
    double x, y;
};

struct TrackerStep {
    Vec2 displacement;
    double distance;
    Vec2 unit_dir;
    Vec2 next_pos;
};

TrackerStep compute_aim_and_step(Vec2 source, Vec2 target, double speed, double dt) {
    Vec2 disp{ target.x - source.x, target.y - source.y };
    double dist = std::hypot(disp.x, disp.y);

    if (dist < 1e-9) {
        return { disp, 0.0, {0.0, 0.0}, target };
    }

    Vec2 unit{ disp.x / dist, disp.y / dist };
    double step_len = std::min(speed * dt, dist);
    Vec2 next{ source.x + unit.x * step_len, source.y + unit.y * step_len };
    return { disp, dist, unit, next };
}

double proximity_effector_scale(double dist, double radius, double min_s, double max_s) {
    if (dist >= radius || radius <= 0.0) return min_s;
    double t = 1.0 - (dist / radius); // 1.0 at center, 0.0 at edge
    return min_s + t * (max_s - min_s);
}

int main() {
    auto s1 = compute_aim_and_step({10.0, 20.0}, {16.0, 28.0}, 50.0, 0.1);
    assert(std::abs(s1.distance - 10.0) < 1e-6);
    assert(std::abs(s1.unit_dir.x - 0.6) < 1e-6 && std::abs(s1.unit_dir.y - 0.8) < 1e-6);
    assert(std::abs(s1.next_pos.x - 13.0) < 1e-6 && std::abs(s1.next_pos.y - 24.0) < 1e-6);

    // Zero-vector safety test
    auto s2 = compute_aim_and_step({5.0, 5.0}, {5.0, 5.0}, 50.0, 0.1);
    assert(s2.distance == 0.0 && !std::isnan(s2.unit_dir.x));

    std::cout << "All 2D Motion & Normalized Aim Tracker tests passed!\\n";
    return 0;
}`,
    pythonStarterCode: `import math

def compute_aim_and_step(source: tuple, target: tuple, speed: float, dt: float) -> dict:
    dx = target[0] - source[0]
    dy = target[1] - source[1]
    dist = math.hypot(dx, dy)

    if dist < 1e-9:
        return {"disp": (0.0, 0.0), "dist": 0.0, "unit": (0.0, 0.0), "next_pos": target}

    unit = (dx / dist, dy / dist)
    step_len = min(speed * dt, dist)
    next_pos = (source[0] + unit[0] * step_len, source[1] + unit[1] * step_len)
    return {"disp": (dx, dy), "dist": dist, "unit": unit, "next_pos": next_pos}

def proximity_effector_scale(dist: float, radius: float, min_s: float = 100.0, max_s: float = 180.0) -> float:
    if dist >= radius or radius <= 0.0:
        return min_s
    t = 1.0 - (dist / radius)
    return min_s + t * (max_s - min_s)

if __name__ == "__main__":
    s1 = compute_aim_and_step((10.0, 20.0), (16.0, 28.0), speed=50.0, dt=0.1)
    assert math.isclose(s1["dist"], 10.0)
    assert math.isclose(s1["unit"][0], 0.6) and math.isclose(s1["unit"][1], 0.8)
    assert math.isclose(s1["next_pos"][0], 13.0) and math.isclose(s1["next_pos"][1], 24.0)
    print("All 2D Motion & Normalized Aim Tracker tests passed!")`,
    testCases: [
      {
        id: 'ch05-tc1',
        input: 'source=(10, 20), target=(16, 28), speed=50 px/s, dt=0.1s',
        expectedOutput: 'disp=(6, 8), dist=10.0, unit=(0.6, 0.8), next_pos=(13.0, 24.0)',
        rationale:
          'At 50 px/s over 0.1s, the tracker steps 5.0 units along unit vector (0.6, 0.8), advancing by (+3, +4) to (13, 24).',
      },
      {
        id: 'ch05-tc2',
        input: 'source=(10, 20), target=(13, 24), speed=100 px/s, dt=0.1s (Overshoot Check)',
        expectedOutput: 'dist=5.0, max_step=10.0 -> clamped to dist=5.0 -> next_pos=(13.0, 24.0)',
        rationale:
          'Because speed*dt (10.0) exceeds remaining distance (5.0), clamping step_len prevents overshooting past the target.',
      },
      {
        id: 'ch05-tc3',
        input: 'source=(5, 5), target=(5, 5) (Zero-Vector Singularity Guard)',
        expectedOutput: 'dist=0.0, unit=(0.0, 0.0), next_pos=(5.0, 5.0) with zero NaNs',
        rationale:
          'Verifies that dividing by ||d|| = 0 is safely bypassed when source and target coincide.',
      },
      {
        id: 'ch05-tc4',
        input: 'proximity_effector_scale(dist=50, radius=200, min_s=100, max_s=180)',
        expectedOutput: 't = 0.75 -> scale = 160.0%',
        rationale:
          'At 25% of the falloff radius from the cursor, closeness weight is 0.75, yielding 100 + 0.75 * 80 = 160%.',
      },
    ],
    verificationChecklist: [
      {
        id: 'ch05-chk1',
        label: 'Verified Target-Minus-Source Displacement Direction',
        verificationDetail:
          'Confirmed that displacement is computed as target - source so the unit vector points toward the target.',
      },
      {
        id: 'ch05-chk2',
        label: 'Verified Unit-Vector Normalization Invariant (||v̂|| = 1.0)',
        verificationDetail:
          'Confirmed that dividing (dx, dy) by hypot(dx, dy) produces a vector whose squared components sum to 1.0.',
      },
      {
        id: 'ch05-chk3',
        label: 'Verified Zero-Vector Division-by-Zero Guard',
        verificationDetail:
          'Confirmed that dist < 1e-9 returns (0.0, 0.0) instead of generating floating-point NaN.',
      },
      {
        id: 'ch05-chk4',
        label: 'Verified Constant-Speed Step & Overshoot Clamping',
        verificationDetail:
          'Confirmed that step length is min(speed * dt, dist) so the tracker stops cleanly at the target.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 5 Boss Gate: The Vector & Euclidean Norm Trial',
    examinerPersona:
      'Professor Sanderson-Strang — Strict Visual Linear Algebra & Motion Engineering Examiner',
    syllabusTopics: [
      'Geometric arrows rooted at the origin vs. CS ordered arrays vs. linear algebra vector axioms',
      'Tip-to-tail geometric meaning of vector addition (a + b) and displacement rule for subtraction (target - source)',
      'Geometric effect of positive, fractional, and negative scalar multiplication (c * v) and ||c*v|| = |c|*||v||',
      'Euclidean norm (magnitude) ||v|| via the Pythagorean theorem in 2D and 3D',
      'Unit-vector normalization (v_hat = v / ||v||), why ||v_hat|| = 1, and guarding against normalizing the zero vector [0, 0]',
      'Applications to After Effects length() / normalize() motion rigs and DaVinci Resolve 3D RGB color vectors',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Ask the student to explain: (1) why vector subtraction `P_target - P_source` produces an arrow pointing FROM `P_source` TO `P_target` (using tip-to-tail intuition), AND (2) what normalizing a vector (`v / ||v||`) accomplishes geometrically and why an engine or After Effects expression must check for the zero vector `[0, 0]` before normalizing.',
      q2CalculationFocus:
        'Generate two fresh, unseen 2D or 3D positions (chosen so the displacement forms a clean Pythagorean triple/quadruple such as (8, -15) -> 17, or (-9, 12) -> 15, or (2, -3, 6) -> 7). Ask the student to compute: (1) the displacement vector from Source to Target, (2) its exact Euclidean magnitude, and (3) the resulting velocity vector if an object travels along that direction at a specified constant speed s.',
      q3AppliedScenarioFocus:
        'Present an applied After Effects or DaVinci Resolve scenario: either (a) a motion designer writes `dir = normalize(thisLayer.position - target.position)` and wonders why their homing missile flies AWAY from the target and breaks with `NaN` when it starts on top of the target, OR (b) a colorist multiplies a linear RGB pixel `[0.3, 0.4, 0.0]` by a Gain scalar `2.0` and wants to know how its magnitude and normalized chromaticity vector change. Ask the student to diagnose and solve it quantitatively.',
    },
    gradingRubric: [
      'Question 1 passes ONLY if the student clearly explains the tip-to-tail / displacement logic of Target - Source AND explains that normalization produces a unit vector of length 1.0 while the zero vector has length 0 (causing division by zero / NaN).',
      'Question 2 passes ONLY if the student accurately computes the displacement vector components, the exact Euclidean norm, the unit vector, and the scaled velocity vector.',
      'Question 3 passes ONLY if the student identifies the exact bug/invariant and provides the quantitative correction.',
    ],
  },
};
