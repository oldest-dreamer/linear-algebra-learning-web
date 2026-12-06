import { ChapterContent } from '../../types/curriculum';

export const ch34Content: ChapterContent = {
  meta: {
    id: 34,
    code: 'CH-34',
    title: 'Complex Numbers, Abstract Vector Spaces & Fourier Series (3Blue1Brown Ch. 16)',
    subtitle:
      "3Blue1Brown Essence of Linear Algebra Ch. 16 Capstone: The Complex Plane, Euler's Formula (e^{iθ}), 2×2 Rotation-Dilation Matrix Isomorphism, Axioms of Abstract Vector Spaces, Hermitian Inner Products & Orthogonal Fourier Series Epicycles",
    track: 'B',
    step: 3,
    prerequisites: [33],
    labType: 'complex_fourier',
    estimatedHours: 6.5,
    tags: [
      "Euler's Formula e^(iθ)",
      '2×2 Complex Matrix Isomorphism',
      '3B1B Ch. 16 Abstract Vector Spaces',
      'Fourier Epicycles & Inner Product',
    ],
    realWorldAnchor:
      'After Effects Wiggle/Oscillator Expressions, Audio Equalizers, SVG Epicycle Path Tracing & Function-Space Projections',
    waveAvailable: 17,
  },
  overview:
    'Complete the 3Blue1Brown Essence of Linear Algebra journey (Chapter 16: Abstract Vector Spaces) by generalizing linear algebra beyond arrows in ℝⁿ to the complex plane ℂ and infinite-dimensional function spaces. You will master Euler’s formula and the 2×2 real matrix isomorphism of a + bi, verify the 8 axioms of an abstract vector space, see why the derivative d/dx is a linear operator with complex exponential eigenfunctions e^{ikx}, define the Hermitian integral inner product on periodic functions, and decompose any waveform or 2D contour into rotating complex Fourier epicycles.',
  videoEmbed: {
    title: 'Abstract Vector Spaces | Essence of Linear Algebra, Chapter 16',
    author: '3Blue1Brown (Grant Sanderson)',
    embedUrl: 'https://www.youtube.com/embed/TgKwz5Ikpc8',
    watchNotes:
      'This is the official finale (Chapter 16) of 3Blue1Brown’s Essence of Linear Algebra series! Watch how Grant explains why functions live in an abstract vector space, why the derivative d/dx is a linear operator representable as a matrix, and why all linear algebra concepts (basis, dot product, eigenvectors) carry over directly to function spaces. Also watch the companion 3Blue1Brown video on Fourier Series epicycles below!',
    companionVideos: [
      {
        code: '3B1B-FOURIER',
        title: 'But what is a Fourier series? From heat flow to drawing with circles | DE4',
        videoId: 'r6sGWTCMz2k',
        embedUrl: 'https://www.youtube.com/embed/r6sGWTCMz2k',
        summary:
          'Grant Sanderson visually builds rotating complex epicycles c_k * e^(i*k*t) from the complex plane and demonstrates how the integral inner product extracts each circle’s radius and phase.',
      },
    ],
  },
  learningObjectives: [
    "Convert complex numbers between Cartesian (a + bi), Polar/Euler (r·e^{iθ}), and their isomorphic 2×2 real rotation-dilation matrix [[a, -b], [b, a]] with det(M) = |z|².",
    'Verify the 8 axioms of an Abstract Vector Space (3Blue1Brown Ch. 16) for polynomials and continuous functions, and express the derivative d/dx as a linear operator with eigenfunctions e^{ikx}.',
    'Evaluate the Hermitian Inner Product <f, g> = ∫_{-π}^{π} f(x) conj(g(x)) dx and prove why the complex harmonic basis {e^{ikx}} is mutually orthogonal (<e^{imx}, e^{inx}> = 2π δ_{mn}).',
    'Synthesize periodic waveforms and closed 2D contours from rotating Fourier epicycles Σ c_k e^{ikωt}, compare 1/k vs. 1/k² harmonic decay rates, and explain Parseval’s theorem and the ~9% Gibbs phenomenon overshoot.',
  ],
  sections: [
    {
      id: 'ch34-sec1',
      title: "1. The Complex Plane, Euler's Formula & The 2×2 Rotation-Dilation Matrix Isomorphism",
      summary:
        'Why multiplying by a + bi is identical to applying a 2×2 real rotation-dilation matrix, and how Euler’s formula turns rotation into exponentiation.',
      paragraphs: [
        'In Chapter 22 we discovered that a real $2\\times 2$ rotation matrix has no real eigenvectors because it rotates every vector in $\\mathbb{R}^2$; its eigenvalues live in the **Complex Plane $\\mathbb{C}$**. Every complex number $z = a + bi$ (with $i^2 = -1$) has two geometric representations on the 2D Argand plane: (1) **Cartesian coordinates** $(a, b) = (\\text{Re}(z), \\text{Im}(z))$ with complex conjugate $\\bar{z} = a - bi$, and (2) **Polar / Euler coordinates** with modulus (length) $r = |z| = \\sqrt{a^2 + b^2} = \\sqrt{z\\bar{z}}$ and angle $\\theta = \\text{atan2}(b, a)$. **Euler’s Formula** $e^{i\\theta} = \\cos\\theta + i\\sin\\theta$ unites exponential algebra with circular geometry: writing $z_1 = r_1 e^{i\\theta_1}$ and $z_2 = r_2 e^{i\\theta_2}$ immediately proves that multiplying two complex numbers **multiplies their lengths and adds their angles**: $z_1 z_2 = (r_1 r_2)e^{i(\\theta_1 + \\theta_2)}$.',
        'Even better, complex multiplication is literally a $2\\times 2$ real matrix transformation! Treat the complex plane as $\\mathbb{R}^2$ with basis vectors $1 = [1, 0]^T$ and $i = [0, 1]^T$, and watch where the linear map $T(w) = (a + bi)w$ sends the two basis vectors: $T(1) = a + bi = [a, b]^T$ (Column 1) and $T(i) = ai + bi^2 = -b + ai = [-b, a]^T$ (Column 2). Packing those columns into a $2\\times 2$ matrix establishes the **Matrix Isomorphism of $\\mathbb{C}$**: $a + bi \\longleftrightarrow M(a+bi) = \\begin{bmatrix} a & -b \\\\ b & a \\end{bmatrix} = r\\begin{bmatrix} \\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta \\end{bmatrix}$.',
        'Check the properties of $M(a+bi)$: its determinant is $\\det(M) = a^2 - (-b^2) = a^2 + b^2 = |z|^2 = r^2$ (the area scale factor!), its transpose $M^T = M(a - bi)$ corresponds to the complex conjugate $\\bar{z}$, and when $|z| = 1$ ($a = \\cos\\theta, b = \\sin\\theta$), $M$ is an exact orthogonal rotation matrix ($M^T M = I$).',
      ],
      keyFormulas: [
        {
          label: "Euler's Formula & Polar Multiplication Rule",
          latex:
            'e^{i\\theta} = \\cos\\theta + i\\sin\\theta, \\qquad (r_1 e^{i\\theta_1})(r_2 e^{i\\theta_2}) = (r_1 r_2)e^{i(\\theta_1 + \\theta_2)}',
          explanation:
            'As time t advances, the unit phasor e^{iωt} spins around the unit circle at angular speed ω, projecting cos(ωt) on the real axis and sin(ωt) on the imaginary axis.',
        },
        {
          label: '2×2 Real Matrix Isomorphism of Complex Numbers',
          latex:
            'a + bi \\longleftrightarrow M(a+bi) = \\begin{bmatrix} a & -b \\\\ b & a \\end{bmatrix}, \\qquad \\det(M) = a^2 + b^2 = |z|^2',
          explanation:
            'Multiplying two complex numbers produces the exact same result as multiplying their 2×2 real rotation-dilation matrices.',
        },
      ],
      realWorldCallout: {
        domain: '2D Physics, Audio DSP & AC Circuit Phasors',
        headline: 'Why Engineers Replace Trig Identities like cos(α + β) with Complex Exponentials e^{i(α+β)}',
        body: 'Instead of memorizing messy trigonometric sum-of-angles identities when combining oscillating waves or rotating 2D rigid bodies, engineers write e^{i(α+β)} = e^{iα}·e^{iβ} = (cos α + i sin α)(cos β + i sin β). Expanding the product immediately hands you cos(α+β) = cos α cos β - sin α sin β in the real part and sin(α+β) = sin α cos β + cos α sin β in the imaginary part!',
      },
    },
    {
      id: 'ch34-sec2',
      title: '2. Abstract Vector Spaces (3Blue1Brown Chapter 16): Why Functions Are Vectors',
      summary:
        'Grant Sanderson’s Chapter 16 capstone: the 8 axioms of an abstract vector space, polynomials as coordinate vectors, and the derivative d/dx as a linear matrix operator.',
      paragraphs: [
        'In **Essence of Linear Algebra Chapter 16 (*Abstract Vector Spaces*)**, Grant Sanderson poses the ultimate unifying question of linear algebra: *Why do mathematicians call continuous functions $f(x)$, polynomials $p(x)$, and quantum wavefunctions "vectors"?* Because every theorem we proved in Chapters 5 through 24—linear independence, span, basis, rank, nullspace, dot products, orthogonality, and eigenvectors—depends **not** on vectors being arrows in space, but solely on **8 foundational axioms** governing vector addition ($\\vec{u} + \\vec{v}$) and scalar multiplication ($c\\vec{v}$)!(1) Associativity $\\vec{u}+(\\vec{v}+\\vec{w})=(\\vec{u}+\\vec{v})+\\vec{w}$; (2) Commutativity $\\vec{u}+\\vec{v}=\\vec{v}+\\vec{u}$; (3) Additive Identity $\\vec{0}$ ($f(x) + 0 = f(x)$); (4) Additive Inverse $-\\vec{v}$; (5) Scalar Compatibility $a(b\\vec{v})=(ab)\\vec{v}$; (6) Scalar Identity $1\\vec{v}=\\vec{v}$; (7) Vector Distributivity $a(\\vec{u}+\\vec{v})=a\\vec{u}+a\\vec{v}$; and (8) Scalar Distributivity $(a+b)\\vec{v}=a\\vec{v}+b\\vec{v}$.',
        'Consider the space $\\mathcal{P}_3$ of all cubic polynomials $p(x) = c_0 + c_1 x + c_2 x^2 + c_3 x^3$. Choosing the monomial basis $\\{1, x, x^2, x^3\\}$ lets us represent every cubic polynomial as a 4D column vector $[c_0, c_1, c_2, c_3]^T$! Now consider the calculus derivative operator $L = \\frac{d}{dx}$. Because $\\frac{d}{dx}(\\alpha f(x) + \\beta g(x)) = \\alpha \\frac{df}{dx} + \\beta \\frac{dg}{dx}$, **the derivative is a linear transformation**! Seeing where $\\frac{d}{dx}$ sends each basis polynomial ($\\frac{d}{dx}(1)=0$, $\\frac{d}{dx}(x)=1$, $\\frac{d}{dx}(x^2)=2x$, $\\frac{d}{dx}(x^3)=3x^2$) gives the exact $4\\times 4$ matrix of the derivative operator in the monomial basis.',
        'What are the **eigenvectors (eigenfunctions)** of the derivative operator $L = \\frac{d}{dx}$ in the infinite-dimensional vector space of smooth functions? An eigenvector satisfies $L(f) = \\lambda f$, meaning $\\frac{d}{dx}f(x) = \\lambda f(x)$. The unique solutions are exponential functions $f(x) = e^{\\lambda x}$! Specifically, for purely imaginary eigenvalues $\\lambda = ik$, the complex harmonic wave $e^{ikx}$ is an eigenfunction of differentiation: $\\frac{d}{dx}(e^{ikx}) = (ik)e^{ikx}$. Taking the derivative of a pure harmonic simply multiplies it by $ik$ (scaling its amplitude by $|k|$ and rotating its phase by $+90^\\circ$)!',
      ],
      keyFormulas: [
        {
          label: '4×4 Matrix of the Derivative Operator d/dx on Cubic Polynomial Basis {1, x, x², x³}',
          latex:
            '\\frac{d}{dx} \\begin{bmatrix} c_0 \\\\ c_1 \\\\ c_2 \\\\ c_3 \\end{bmatrix} = \\begin{bmatrix} 0 & 1 & 0 & 0 \\\\ 0 & 0 & 2 & 0 \\\\ 0 & 0 & 0 & 3 \\\\ 0 & 0 & 0 & 0 \\end{bmatrix} \\begin{bmatrix} c_0 \\\\ c_1 \\\\ c_2 \\\\ c_3 \\end{bmatrix} = \\begin{bmatrix} c_1 \\\\ 2c_2 \\\\ 3c_3 \\\\ 0 \\end{bmatrix}',
          explanation:
            'Notice that the nullspace (kernel) of d/dx is spanned by [1, 0, 0, 0]^T — the constant polynomials whose derivative is zero!',
        },
        {
          label: 'Complex Harmonics as Eigenfunctions of Differentiation',
          latex:
            '\\frac{d}{dx}\\bigl(e^{ikx}\\bigr) = (ik)e^{ikx}, \\qquad \\frac{d^2}{dx^2}\\bigl(e^{ikx}\\bigr) = -k^2 e^{ikx}',
          explanation:
            'In the Fourier harmonic basis, differential equations turn into simple algebraic multiplication by ik or -k²!',
        },
      ],
      realWorldCallout: {
        domain: 'Differential Equations, Physics Engines & Image Sharpening',
        headline: 'Why the Fourier Basis Diagonalizes the Derivative and Heat/Wave Equations',
        body: 'In Chapter 22 we diagonalized matrices A = V Λ V⁻¹ by changing into the eigenvector basis. Because e^{ikx} are the eigenvectors of d/dx and d²/dx², transforming a PDE (like heat diffusion, fluid flow, or wave propagation) into the Fourier basis diagonalizes the derivative operator into simple scalar multiplication by -k²!',
      },
    },
    {
      id: 'ch34-sec3',
      title: '3. Hermitian Inner Products, Orthogonal Function Bases & Fourier Series Epicycles',
      summary:
        'How the integral inner product <f, g> = ∫ f(x) conj(g(x)) dx makes {e^{ikx}} an orthogonal basis, turning Fourier Series into a simple dot-product projection.',
      paragraphs: [
        'To project a function $f(x)$ onto basis functions the same way we projected 3D vectors onto orthonormal axes in Chapter 21, we need an **Inner Product (Dot Product)** on our function space $L^2[-\\pi, \\pi]$. For two real vectors $\\vec{u}, \\vec{v}$, $\\vec{u}\\cdot\\vec{v} = \\sum u_k v_k$. For complex-valued functions on $[-\\pi, \\pi]$, we replace the discrete sum over index $k$ with a continuous integral over $x$, and we take the **complex conjugate** of the second function so that the squared norm $\\|f\\|^2 = \\langle f, f \\rangle = \\int_{-\\pi}^{\\pi} |f(x)|^2\\,dx$ is always real and non-negative. This is the **Hermitian Inner Product**: $\\langle f, g \\rangle = \\int_{-\\pi}^{\\pi} f(x)\\,\\overline{g(x)}\\,dx$.',
        'Now compute the Hermitian inner product of two complex harmonics $e^{imx}$ and $e^{inx}$ for integers $m, n \\in \\mathbb{Z}$: $\\langle e^{imx}, e^{inx} \\rangle = \\int_{-\\pi}^{\\pi} e^{imx} e^{-inx}\\,dx = \\int_{-\\pi}^{\\pi} e^{i(m-n)x}\\,dx$. When $m = n$, the integrand is $e^0 = 1$, which integrates to $2\\pi$. When $m \\neq n$, $e^{i(m-n)x} = \\cos((m-n)x) + i\\sin((m-n)x)$ oscillates through an exact non-zero integer number of full periods over $[-\\pi, \\pi]$, so its positive and negative lobes cancel to **exact zero**! Thus $\\{e^{ikx}\\}_{k=-\\infty}^{\\infty}$ is an **orthogonal basis** for periodic functions on $[-\\pi, \\pi]$ with $\\langle e^{imx}, e^{inx} \\rangle = 2\\pi\\delta_{mn}$.',
        'Because the basis $\\{e^{ikx}\\}$ is orthogonal, finding the $k$-th coordinate $c_k$ in the **Complex Fourier Series** $f(x) = \\sum_{k=-\\infty}^{\\infty} c_k e^{ikx}$ requires zero matrix inversion—just a single orthogonal projection formula: $c_k = \\frac{\\langle f, e^{ikx} \\rangle}{\\langle e^{ikx}, e^{ikx} \\rangle} = \\frac{1}{2\\pi}\\int_{-\\pi}^{\\pi} f(x)e^{-ikx}\\,dx$! Physically, multiplying $f(x)$ by $e^{-ikx}$ winds the graph of $f(x)$ around the origin in the complex plane at frequency $k$, and the integral divided by $2\\pi$ finds the **center of mass** of that wound-up curve (3Blue1Brown’s signature visual insight!). In synthesis, each term $c_k e^{ik\\omega t}$ is a **rotating circle (epicycle)** of radius $|c_k|$ and angular speed $k\\omega$. Discontinuous step functions (Square/Sawtooth waves) have coefficients that decay slowly as $\\mathcal{O}(1/k)$ and exhibit the **$\\approx 8.95\\%$ Gibbs Phenomenon overshoot** right next to the jump, whereas continuous Triangle waves decay rapidly as $\\mathcal{O}(1/k^2)$ with zero overshoot.',
      ],
      keyFormulas: [
        {
          label: 'Hermitian Inner Product & Harmonic Orthogonality on [-π, π]',
          latex:
            '\\langle f, g \\rangle = \\int_{-\\pi}^{\\pi} f(x)\\,\\overline{g(x)}\\,dx, \\qquad \\langle e^{imx}, e^{inx} \\rangle = \\int_{-\\pi}^{\\pi} e^{i(m-n)x}\\,dx = 2\\pi\\delta_{mn}',
          explanation:
            'Distinct integer frequencies m != n are 100% perpendicular (orthogonal) in function space!',
        },
        {
          label: 'Complex Fourier Projection Coefficient & Parseval’s Energy Theorem',
          latex:
            'c_k = \\frac{1}{2\\pi}\\int_{-\\pi}^{\\pi} f(x)e^{-ikx}\\,dx, \\qquad \\frac{1}{2\\pi}\\int_{-\\pi}^{\\pi} |f(x)|^2\\,dx = \\sum_{k=-\\infty}^{\\infty} |c_k|^2',
          explanation:
            'Parseval’s theorem is the infinite-dimensional Pythagorean theorem: the squared length of vector f(x) equals the sum of squares of its orthogonal harmonic projections |c_k|².',
        },
      ],
      realWorldCallout: {
        domain: 'After Effects Expressions, Audio Synthesizers & Vector Path Compression',
        headline: 'How 20 Rotating Complex Epicycles Can Draw Any Closed 2D Logo or Motion Path',
        body: 'In Tab 2 of the Complex & Fourier Lab, switch to "2D Closed Star Contour". Any closed 2D motion path (x(t), y(t)) in After Effects is a periodic complex function z(t) = x(t) + i·y(t). By combining positive frequencies (counter-clockwise circles k > 0) and negative frequencies (clockwise circles k < 0), just a handful of complex numbers c_k compress an entire 2D illustration into a smooth, infinitely differentiable formula!',
      },
    },
  ],
  workedExamples: [
    {
      id: 'ch34-ex1',
      title: 'Example 1: Polar Multiplication & 2×2 Real Matrix Isomorphism in ℂ',
      sourceStyle: 'Visual Complex Analysis (Needham) & 3Blue1Brown Linear Algebra',
      problemStatement:
        'Given two complex numbers $z_1 = 1 + \\sqrt{3}\\,i$ and $z_2 = \\sqrt{3} + i$: (a) Express $z_1$ and $z_2$ in Euler polar form $r e^{i\\theta}$ and compute their product $z_1 z_2$. (b) Write the $2\\times 2$ real rotation-dilation matrices $M(z_1)$ and $M(z_2)$, multiply them as $2\\times 2$ matrices, and verify that $\\det(M(z_1)M(z_2)) = |z_1 z_2|^2$.',
      givenData: [
        'z_1 = 1 + √3 i (a_1 = 1, b_1 = √3)',
        'z_2 = √3 + i (a_2 = √3, b_2 = 1)',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Convert z₁ and z₂ to Euler Polar Form and Multiply',
          explanation:
            'Both have modulus $r = \\sqrt{1^2 + (\\sqrt{3})^2} = \\sqrt{4} = 2$. Their angles are $\\theta_1 = \\arctan(\\sqrt{3}/1) = 60^\\circ$ ($\\pi/3$) and $\\theta_2 = \\arctan(1/\\sqrt{3}) = 30^\\circ$ ($\\pi/6$).',
          latex:
            'z_1 = 2e^{i\\cdot 60^\\circ}, \\quad z_2 = 2e^{i\\cdot 30^\\circ} \\implies z_1 z_2 = (2\\cdot 2)e^{i(60^\\circ + 30^\\circ)} = 4e^{i\\cdot 90^\\circ} = \\mathbf{4i}',
        },
        {
          stepTitle: 'Step 2: Multiply the 2×2 Real Isomorphic Matrices M(z₁) and M(z₂)',
          explanation:
            'Form $M(a+bi) = \\begin{bmatrix} a & -b \\\\ b & a \\end{bmatrix}$ for each and multiply:',
          latex:
            'M(z_1)M(z_2) = \\begin{bmatrix} 1 & -\\sqrt{3} \\\\ \\sqrt{3} & 1 \\end{bmatrix}\\begin{bmatrix} \\sqrt{3} & -1 \\\\ 1 & \\sqrt{3} \\end{bmatrix} = \\begin{bmatrix} 0 & -4 \\\\ 4 & 0 \\end{bmatrix} = M(0 + 4i), \\quad \\det = 0 - (-16) = \\mathbf{16} = |4i|^2',
        },
      ],
      finalAnswer:
        '(a) z₁·z₂ = 4e^{i·90°} = 4i; (b) M(z₁)M(z₂) = [[0, -4], [4, 0]] = M(4i) with det = 16.',
      takeaway:
        'A 60° rotation-dilation of scale 2 followed by a 30° rotation-dilation of scale 2 produces a 90° rotation-dilation of scale 4 (area scale 4² = 16).',
    },
    {
      id: 'ch34-ex2',
      title: 'Example 2: Representing a Linear Differential Operator as a Matrix on Polynomial Space',
      sourceStyle: '3Blue1Brown Essence of Linear Algebra Chapter 16 (Abstract Vector Spaces)',
      problemStatement:
        'In the 3-dimensional abstract vector space $\\mathcal{P}_2$ of quadratic polynomials $p(x) = c_0 + c_1 x + c_2 x^2$ with ordered basis $\\mathcal{B} = \\{1, x, x^2\\}$, consider the linear operator $T(p) = \\frac{d^2 p}{dx^2} + 3\\frac{dp}{dx}$. (a) Find the $3\\times 3$ transformation matrix $[T]_{\\mathcal{B}}$ by applying $T$ to each basis vector $1, x, x^2$. (b) Use matrix multiplication $[T]_{\\mathcal{B}}\\vec{c}$ to evaluate $T(2 + 5x + 4x^2)$.',
      givenData: [
        'Ordered polynomial basis B = {b_0(x) = 1, b_1(x) = x, b_2(x) = x²}',
        'Linear operator T(p) = p\'\'(x) + 3 p\'(x)',
        'Input polynomial p(x) = 2 + 5x + 4x² -> coordinate vector c = [2, 5, 4]^T',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Evaluate T on Each Basis Polynomial to Form the 3 Columns of [T]_B',
          explanation:
            '$T(1) = 0 + 3(0) = 0 \\to [0, 0, 0]^T$; $T(x) = 0 + 3(1) = 3 \\to [3, 0, 0]^T$; $T(x^2) = 2 + 3(2x) = 2 + 6x \\to [2, 6, 0]^T$.',
          latex:
            '[T]_{\\mathcal{B}} = \\begin{bmatrix} 0 & 3 & 2 \\\\ 0 & 0 & 6 \\\\ 0 & 0 & 0 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 2: Multiply [T]_B by Coordinate Vector c = [2, 5, 4]^T',
          explanation:
            'Matrix multiplication computes the derivative combination purely via linear algebra:',
          latex:
            '\\begin{bmatrix} 0 & 3 & 2 \\\\ 0 & 0 & 6 \\\\ 0 & 0 & 0 \\end{bmatrix}\\begin{bmatrix} 2 \\\\ 5 \\\\ 4 \\end{bmatrix} = \\begin{bmatrix} 3(5) + 2(4) \\\\ 6(4) \\\\ 0 \\end{bmatrix} = \\begin{bmatrix} 23 \\\\ 24 \\\\ 0 \\end{bmatrix} \\implies T(p) = \\mathbf{23 + 24x}',
        },
      ],
      finalAnswer:
        '(a) [T]_B = [[0, 3, 2], [0, 0, 6], [0, 0, 0]]; (b) T(2 + 5x + 4x²) = 23 + 24x.',
      takeaway:
        'Once you choose a basis for an abstract vector space, any linear operator (including calculus derivatives!) turns into standard matrix-vector multiplication.',
    },
    {
      id: 'ch34-ex3',
      title: 'Example 3: Deriving Square-Wave Complex Fourier Epicycles via Hermitian Projection',
      sourceStyle: '3Blue1Brown Fourier Series & MIT 18.065 Spectral Methods',
      problemStatement:
        'An odd $2\\pi$-periodic unit square wave is defined on $[-\\pi, \\pi)$ by $f(x) = -1$ for $x \\in [-\\pi, 0)$ and $f(x) = +1$ for $x \\in [0, \\pi)$. (a) Compute the complex Fourier projection coefficients $c_k = \\frac{1}{2\\pi}\\int_{-\\pi}^{\\pi} f(x)e^{-ikx}\\,dx$ for all $k \\neq 0$. (b) Write the real sine series amplitudes $b_k$ and compute what percentage of total signal energy is captured by just the first two non-zero harmonics ($k = \\pm 1, \\pm 3$) using Parseval’s Theorem.',
      givenData: [
        'f(x) = -1 on [-π, 0) and +1 on [0, π); mean value c_0 = 0',
        'Total normalized signal energy (1/2π) ∫_{-π}^{π} |f(x)|² dx = 1.0',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Evaluate the Hermitian Inner Product Integral for c_k',
          explanation:
            'Because $f(x)$ is an odd function ($f(-x) = -f(x)$), its product with the even part $\\cos(kx)$ integrates to $0$, leaving only $-i\\sin(kx)$:',
          latex:
            'c_k = \\frac{1}{2\\pi}\\int_0^{\\pi} (-2i\\sin(kx))\\,dx = \\frac{-i}{\\pi}\\left[\\frac{-\\cos(kx)}{k}\\right]_0^{\\pi} = \\frac{-i(1 - (-1)^k)}{\\pi k} = \\begin{cases} \\frac{-2i}{\\pi k} & k\\text{ odd} \\\\ 0 & k\\text{ even} \\end{cases}',
        },
        {
          stepTitle: 'Step 2: Convert to Real Sine Amplitudes b_k and Evaluate 2-Term Parseval Energy',
          explanation:
            'Combining $c_k e^{ikx} + c_{-k}e^{-ikx} = \\frac{-2i}{\\pi k}(2i\\sin(kx)) = \\frac{4}{\\pi k}\\sin(kx)$ gives $b_k = \\frac{4}{\\pi k}$ and $|c_{\\pm k}| = \\frac{2}{\\pi k}$ for odd $k$. Summing $|c_k|^2$ over $k \\in \\{\\pm 1, \\pm 3\\}$:',
          latex:
            'E_{1,3} = 2|c_1|^2 + 2|c_3|^2 = 2\\left(\\frac{2}{\\pi}\\right)^2 + 2\\left(\\frac{2}{3\\pi}\\right)^2 = \\frac{8}{\\pi^2}\\left(1 + \\frac{1}{9}\\right) = \\frac{80}{9\\pi^2} \\approx \\mathbf{0.9006 \\; (90.06\\%)}',
        },
      ],
      finalAnswer:
        '(a) c_k = -2i / (πk) for odd k (|c_k| = 2/(πk)) and 0 for even k; (b) b_k = 4/(πk), and just the fundamental (k=±1) + 3rd harmonic (k=±3) capture 90.06% of the square wave’s total energy!',
      takeaway:
        'Orthogonal projection extracts the exact best-fit least-squares approximation at every harmonic truncation order N without ever recalculating earlier coefficients!',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'C++20: Complex 2×2 Matrix Isomorphism & Numerical Fourier Series Integrator',
      filename: 'complex_fourier_projection.cpp',
      compilerNotes: 'Compile with: g++ -std=c++20 -O3 complex_fourier_projection.cpp -o complex_fourier',
      code: `#include <iostream>
#include <complex>
#include <vector>
#include <cmath>
#include <iomanip>

using Complex = std::complex<double>;
constexpr double PI = 3.14159265358979323846;

// Compute complex Fourier coefficient c_k = (1 / 2pi) * integral_{-pi}^{pi} f(x) e^{-ikx} dx
template <typename Func>
Complex computeFourierCk(Func f, int k, int numSamples = 2000) {
    double dx = (2.0 * PI) / numSamples;
    Complex sum(0.0, 0.0);
    for (int i = 0; i < numSamples; ++i) {
        double x = -PI + (i + 0.5) * dx; // Midpoint rule on [-pi, pi]
        Complex basis_conj(std::cos(-k * x), std::sin(-k * x)); // e^{-ikx}
        sum += f(x) * basis_conj * dx;
    }
    return sum / (2.0 * PI);
}

int main() {
    // 1. Verify 2x2 Matrix Isomorphism of z = 3 + 4i: det(M) = a^2 + b^2 = |z|^2
    Complex z(3.0, 4.0);
    double detM = z.real() * z.real() + z.imag() * z.imag();
    std::cout << std::fixed << std::setprecision(4);
    std::cout << "|3 + 4i| = " << std::abs(z) << " | det(M) = " << detM << "\\n";

    // 2. Project a Square Wave f(x) = sgn(x) onto complex harmonics e^{ikx}
    auto squareWave = [](double x) -> Complex {
        return Complex(x >= 0.0 ? 1.0 : -1.0, 0.0);
    };

    std::cout << "\\nSquare Wave Complex Fourier Spectrum |c_k|:\\n";
    for (int k = 1; k <= 5; ++k) {
        Complex ck = computeFourierCk(squareWave, k);
        double b_k = -2.0 * ck.imag(); // Real sine coefficient b_k = 4 / (pi * k) for odd k
        std::cout << "k=" << k << ": |c_k|=" << std::abs(ck)
                  << " | b_k=" << b_k
                  << " (exact 4/(pi*k)=" << (k % 2 == 1 ? 4.0 / (PI * k) : 0.0) << ")\\n";
    }
    return 0;
}`,
      annotations: [
        {
          lines: '11-20',
          title: 'Hermitian Inner Product Projection Integral',
          explanation:
            'Midpoint Riemann integration of f(x) * e^{-ikx} / (2*pi) extracts the exact complex amplitude and phase of the k-th rotating epicycle.',
        },
        {
          lines: '24-27',
          title: '2×2 Rotation-Dilation Matrix Determinant Identity',
          explanation:
            'For M = [[a, -b], [b, a]], det(M) = a^2 + b^2 equals the squared modulus |z|^2 = 25.',
        },
        {
          lines: '35-41',
          title: 'Even Harmonic Cancellation & Odd 1/k Decay',
          explanation:
            'For an odd square wave, even harmonics integrate to 0 by symmetry while odd harmonics match 4/(pi*k).',
        },
      ],
    },
    {
      language: 'python',
      label: 'Python / NumPy: Complex Epicycle Trajectory Synthesizer & Parseval Energy Verification',
      filename: 'fourier_epicycles_parseval.py',
      compilerNotes: 'Run with: python3 fourier_epicycles_parseval.py (requires numpy)',
      code: `import numpy as np

def fourier_coefficients(f_samples: np.ndarray, max_k: int) -> dict:
    """
    Compute complex Fourier coefficients c_k for k in [-max_k, max_k]
    using the discrete Hermitian inner product on [-pi, pi).
    """
    M = len(f_samples)
    x = np.linspace(-np.pi, np.pi, M, endpoint=False)
    coeffs = {}
    for k in range(-max_k, max_k + 1):
        # Inner product <f, e^{ikx}> / (2*pi) = mean(f(x) * e^{-ikx})
        coeffs[k] = np.mean(f_samples * np.exp(-1j * k * x))
    return coeffs

if __name__ == "__main__":
    M = 4096
    x = np.linspace(-np.pi, np.pi, M, endpoint=False)
    # Square wave on [-pi, pi): -1 on [-pi, 0), +1 on [0, pi)
    f = np.where(x >= 0.0, 1.0, -1.0)

    coeffs = fourier_coefficients(f, max_k=15)
    time_energy = np.mean(np.abs(f) ** 2)
    freq_energy = sum(np.abs(ck) ** 2 for ck in coeffs.values())

    print(f"Fundamental |c_1| = {np.abs(coeffs[1]):.4f} (exact 2/pi = {2/np.pi:.4f})")
    print(f"3rd Harmonic |c_3| = {np.abs(coeffs[3]):.4f} (exact 2/(3pi) = {2/(3*np.pi):.4f})")
    print(f"Parseval Energy: Time={time_energy:.4f} vs 15-Harmonic Sum={freq_energy:.4f}")`,
      annotations: [
        {
          lines: '11-13',
          title: 'Vectorized Hermitian Inner Product in NumPy',
          explanation:
            'Because the interval length is 2*pi, the normalized integral (1/2pi) * integral f(x) e^{-ikx} dx is simply the average value np.mean(f * np.exp(-1j * k * x)).',
        },
        {
          lines: '23-24',
          title: "Parseval's Theorem Verification",
          explanation:
            'Summing |c_k|^2 across k in [-15, 15] captures over 97.8% of the square wave total energy (1.0000).',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch34-q1',
      number: 1,
      title: 'Determinant of the 2×2 Complex Matrix Isomorphism',
      category: 'Complex Plane & Matrices',
      prompt:
        'The complex number $z = 3 + 4i$ is represented by the $2\\times 2$ real rotation-dilation matrix $M(z) = \\begin{bmatrix} 3 & -4 \\\\ 4 & 3 \\end{bmatrix}$. What is the determinant $\\det(M(z)) = |z|^2$?',
      placeholder: 'Enter determinant value (e.g., 25)',
      expectedKeywords: ['25'],
      acceptedAnswers: ['25', '25.0'],
      hint1: {
        title: 'Relate Determinant to Squared Modulus |z|²',
        nudge: 'For M = [[a, -b], [b, a]], det(M) = a*a - (-b)*b = a² + b².',
        labActionLabel: 'Check the 2×2 Matrix Isomorphism Box in Tab 1',
      },
      hint2: {
        title: 'Compute 3² + 4²',
        skeleton: 'Substitute a = 3 and b = 4 into a² + b².',
        latex: '\\det(M) = 3^2 + 4^2 = 9 + 16',
      },
      fullSolution: {
        explanation:
          'The determinant of the 2×2 matrix representation of z = a + bi is a² + b² = |z|². For z = 3 + 4i, det(M) = 3² + 4² = 9 + 16 = 25.',
        latex: '\\det\\begin{bmatrix} 3 & -4 \\\\ 4 & 3 \\end{bmatrix} = 3(3) - (-4)(4) = 25',
        finalValue: '25',
      },
    },
    {
      id: 'ch34-q2',
      number: 2,
      title: 'Polar Complex Multiplication Angle Addition',
      category: "Euler's Formula",
      prompt:
        'Using Euler’s polar form $z = r e^{i\\theta}$, if $z_1 = 2 e^{i\\cdot 35^\\circ}$ and $z_2 = 3 e^{i\\cdot 55^\\circ}$, what is the angle $\\theta$ (in degrees) of their product $z_1 \\cdot z_2$?',
      placeholder: 'Enter angle in degrees (e.g., 90)',
      expectedKeywords: ['90'],
      acceptedAnswers: ['90', '90 deg', '90°', '90.0'],
      hint1: {
        title: 'Multiply Moduli, Add Angles',
        nudge: 'By exponent laws, e^{iθ₁} * e^{iθ₂} = e^{i(θ₁ + θ₂)}.',
        labActionLabel: 'Drag z₁ to 35° and z₂ to 55° in Tab 1',
      },
      hint2: {
        title: 'Add θ₁ and θ₂',
        skeleton: 'Compute θ = 35° + 55°.',
        latex: '\\theta = 35^\\circ + 55^\\circ = 90^\\circ',
      },
      fullSolution: {
        explanation:
          'Multiplying two complex numbers in polar form multiplies their lengths (2 * 3 = 6) and adds their angles (35° + 55° = 90°), landing at 6e^{i·90°} = 6i on the positive imaginary axis.',
        latex: 'z_1 z_2 = (2\\cdot 3)e^{i(35^\\circ + 55^\\circ)} = 6e^{i\\cdot 90^\\circ}',
        finalValue: '90',
      },
    },
    {
      id: 'ch34-q3',
      number: 3,
      title: 'Hermitian Orthogonality Integral of Pure Harmonics',
      category: 'Function Space Inner Product',
      prompt:
        'Evaluate the Hermitian inner product $\\langle e^{i\\cdot 3x}, e^{i\\cdot 5x} \\rangle = \\int_{-\\pi}^{\\pi} e^{i\\cdot 3x} e^{-i\\cdot 5x}\\,dx$ between the $m=3$ and $n=5$ complex harmonic basis functions over $[-\\pi, \\pi]$.',
      placeholder: 'Enter numerical integral value (e.g., 0)',
      expectedKeywords: ['0'],
      acceptedAnswers: ['0', '0.0', 'zero'],
      hint1: {
        title: 'Distinct Harmonics Are Mutually Orthogonal',
        nudge:
          'Combine the exponents: e^{i(3-5)x} = e^{-2ix} = cos(2x) - i*sin(2x). What is the integral of a full integer number of cosine and sine cycles over [-π, π]?',
        labActionLabel: 'Open the Math Hint Overlay on Tab 2',
      },
      hint2: {
        title: 'Apply <e^{imx}, e^{inx}> = 2π δ_{mn}',
        skeleton: 'Since m = 3 and n = 5 are distinct (m ≠ n), the Kronecker delta δ_{3,5} is 0.',
        latex: '\\int_{-\\pi}^{\\pi} e^{i(3-5)x}\\,dx = \\int_{-\\pi}^{\\pi} e^{-2ix}\\,dx = 0',
      },
      fullSolution: {
        explanation:
          'Because m = 3 and n = 5 are distinct integers, e^{i(3-5)x} = e^{-2ix} completes exactly 2 full periods over [-π, π], so both its real (cosine) and imaginary (sine) integrals cancel to 0.',
        latex: '\\langle e^{i3x}, e^{i5x} \\rangle = 2\\pi\\delta_{3,5} = 0',
        finalValue: '0',
      },
    },
    {
      id: 'ch34-q4',
      number: 4,
      title: 'Square Wave 3rd Harmonic Sine Amplitude',
      category: 'Fourier Series',
      prompt:
        'An odd unit square wave $f(x) = \\text{sgn}(\\sin x)$ has the real Fourier sine series $f(x) = \\sum_{k=1,3,5,\\dots}^{\\infty} \\frac{4}{\\pi k}\\sin(kx)$. If the fundamental amplitude ($k=1$) is $b_1 = \\frac{4}{\\pi} \\approx 1.2732$, what is the ratio $\\frac{b_1}{b_3}$ of the fundamental amplitude $b_1$ to the 3rd harmonic amplitude $b_3$?',
      placeholder: 'Enter ratio b1 / b3 (e.g., 3)',
      expectedKeywords: ['3'],
      acceptedAnswers: ['3', '3.0', 'three'],
      hint1: {
        title: 'Inspect the 1/k Harmonic Decay Rate',
        nudge:
          'For a square wave, odd harmonic amplitudes scale inversely with frequency index k: b_k = b_1 / k.',
        labActionLabel: 'Select Square Wave in Tab 2 Spectrum Chart',
      },
      hint2: {
        title: 'Divide b₁ = 4/π by b₃ = 4/(3π)',
        skeleton: 'Compute (4 / π) / (4 / (3π)).',
        latex: '\\frac{b_1}{b_3} = \\frac{4/\\pi}{4/(3\\pi)} = 3',
      },
      fullSolution: {
        explanation:
          'Since b_k = 4/(πk) for odd k, the 3rd harmonic amplitude is b_3 = 4/(3π) = b_1 / 3, so the ratio b_1 / b_3 equals 3.',
        latex: '\\frac{b_1}{b_3} = \\frac{4/\\pi}{4/(3\\pi)} = 3',
        finalValue: '3',
      },
    },
    {
      id: 'ch34-q5',
      number: 5,
      title: 'Eigenvalue of the Derivative Operator on Complex Harmonics',
      category: 'Abstract Vector Spaces',
      prompt:
        'In the abstract vector space of smooth functions, the derivative operator $L = \\frac{d}{dx}$ acts on the exponential function $f(x) = e^{4x}$ as $L(e^{4x}) = \\lambda e^{4x}$. What is the eigenvalue $\\lambda$?',
      placeholder: 'Enter eigenvalue λ (e.g., 4)',
      expectedKeywords: ['4'],
      acceptedAnswers: ['4', '4.0', '+4'],
      hint1: {
        title: 'Differentiate e^{4x} with Respect to x',
        nudge:
          'An eigenfunction of d/dx is a function whose derivative is a scalar multiple λ of itself.',
        labActionLabel: 'Review Section 2 (3Blue1Brown Ch. 16 Derivative Operator)',
      },
      hint2: {
        title: 'Apply the Chain Rule',
        skeleton: 'd/dx (e^{4x}) = 4 * e^{4x}.',
        latex: '\\frac{d}{dx}\\bigl(e^{4x}\\bigr) = 4 e^{4x} \\implies \\lambda = 4',
      },
      fullSolution: {
        explanation:
          'Differentiating f(x) = e^{4x} yields 4e^{4x} = 4f(x), proving that e^{4x} is an eigenfunction of d/dx with eigenvalue λ = 4.',
        latex: '\\frac{d}{dx}e^{4x} = 4e^{4x} \\implies \\lambda = 4',
        finalValue: '4',
      },
    },
  ],
  miniProject: {
    title: 'Complex Epicycle Harmonic Decomposition & Parseval Energy Engine',
    tagline:
      'Build a numerical Hermitian inner-product Fourier analyzer that extracts rotating complex epicycles from any waveform and verifies Parseval’s energy theorem.',
    overview:
      'In this capstone mini-project for 3Blue1Brown Chapter 16, you will implement a function-space orthogonal projection engine. Given a periodic signal sampled over [-π, π), your code will evaluate the Hermitian inner product <f, e^{ikx}> / (2π) to extract complex epicycle coefficients c_k = |c_k|e^{iφ_k}, reconstruct the signal at any angle x using a truncated epicycle chain, and verify Parseval’s theorem comparing time-domain energy to frequency-domain harmonic magnitudes.',
    specifications: [
      'Implement the normalized Hermitian inner product c_k = (1 / 2π) ∫_{-π}^{π} f(x) e^{-ikx} dx using N = 2000+ midpoint samples over [-π, π).',
      'Extract the complex epicycle magnitudes |c_k| and real sine coefficients b_k = -2·Im(c_k) for an odd unit square wave f(x) = sgn(x) across harmonics k = 1, 2, 3, 4, 5.',
      'Synthesize the N-harmonic complex epicycle sum f_N(x) = Σ_{k=-N}^{N} c_k e^{ikx} at x = π/2.',
      'Compute the Parseval energy fraction (Σ_{k=-N}^{N} |c_k|²) / ((1/2π) ∫ |f(x)|² dx) for N = 5 and verify that it matches the theoretical energy ratio.',
    ],
    cppStarterCode: `#include <iostream>
#include <complex>
#include <vector>
#include <cmath>
#include <iomanip>

using Complex = std::complex<double>;
constexpr double PI = 3.14159265358979323846;

// TODO: Compute c_k = (1 / 2*pi) * integral_{-pi}^{pi} f(x) * e^{-ikx} dx
Complex computeCk(int k, int M = 4000) {
    Complex sum(0.0, 0.0);
    // Midpoint integration over [-pi, pi) for odd square wave f(x) = (x >= 0 ? 1.0 : -1.0)
    return sum;
}

int main() {
    std::cout << std::fixed << std::setprecision(4);
    double parsevalEnergy = 0.0;
    Complex reconAtHalfPi(0.0, 0.0);

    for (int k = -5; k <= 5; ++k) {
        Complex ck = computeCk(k);
        parsevalEnergy += std::norm(ck); // |c_k|^2
        Complex e_ikx(std::cos(k * (PI / 2.0)), std::sin(k * (PI / 2.0)));
        reconAtHalfPi += ck * e_ikx;
    }

    std::cout << "|c_1|=" << std::abs(computeCk(1))
              << ", |c_2|=" << std::abs(computeCk(2))
              << ", |c_3|=" << std::abs(computeCk(3)) << "\\n";
    std::cout << "f_5(pi/2)=" << reconAtHalfPi.real()
              << ", Parseval_5=" << parsevalEnergy << "\\n";
    return 0;
}`,
    pythonStarterCode: `import numpy as np

def analyze_square_wave(N_harmonics: int = 5, M_samples: int = 4000):
    """
    Compute complex Fourier coefficients c_k for k in [-N, N] of f(x) = sgn(x) on [-pi, pi).
    """
    x = (np.arange(M_samples) + 0.5) * (2.0 * np.pi / M_samples) - np.pi
    f = np.where(x >= 0.0, 1.0, -1.0)

    # TODO: Compute dictionary of c_k = mean(f * exp(-1j * k * x)) for k in [-N_harmonics, N_harmonics]
    coeffs = {k: 0.0j for k in range(-N_harmonics, N_harmonics + 1)}

    # Reconstruct at x = pi / 2 and sum Parseval energy
    recon_half_pi = sum(coeffs[k] * np.exp(1j * k * (np.pi / 2.0)) for k in coeffs).real
    parseval_energy = sum(np.abs(coeffs[k]) ** 2 for k in coeffs)
    return coeffs, recon_half_pi, parseval_energy

if __name__ == "__main__":
    coeffs, recon, energy = analyze_square_wave(5)
    print(f"|c_1|={np.abs(coeffs[1]):.4f}, |c_2|={np.abs(coeffs[2]):.4f}, |c_3|={np.abs(coeffs[3]):.4f}")
    print(f"f_5(pi/2)={recon:.4f}, Parseval_5={energy:.4f}")`,
    testCases: [
      {
        id: 'tc1',
        input: 'Harmonic magnitudes for k = 1, 2, 3 on unit square wave f(x) = sgn(x)',
        expectedOutput: '|c_1|=0.6366, |c_2|=0.0000, |c_3|=0.2122',
        rationale:
          'For complex two-sided spectrum, |c_k| = |b_k|/2 = 2/(πk) for odd k (2/π ≈ 0.6366, 2/(3π) ≈ 0.2122) and 0 for even k.',
      },
      {
        id: 'tc2',
        input: '5-harmonic epicycle synthesis evaluated at midpoint x = π/2',
        expectedOutput: 'f_5(pi/2)=1.1035',
        rationale:
          'At x = π/2, sin(kπ/2) alternates +1, -1, +1 for k = 1, 3, 5, giving (4/π)(1 - 1/3 + 1/5) = (4/π)(13/15) ≈ 1.1035.',
      },
      {
        id: 'tc3',
        input: 'Parseval energy captured by harmonics k ∈ [-5, 5]',
        expectedOutput: 'Parseval_5=0.9331',
        rationale:
          'Summing 2*(2/(πk))² = 8/(π²k²) over k = 1, 3, 5 captures (8/π²)(1 + 1/9 + 1/25) ≈ 0.9331 (93.31% of total square-wave energy).',
      },
    ],
    verificationChecklist: [
      {
        id: 'vc1',
        label: 'Proper Complex Conjugation e^{-ikx} in Hermitian Inner Product',
        verificationDetail:
          'The basis function e^{ikx} is conjugated to e^{-ikx} inside the projection integral so positive rotating frequencies are isolated cleanly.',
      },
      {
        id: 'vc2',
        label: 'Two-Sided Complex Epicycle Summation (k from -N to +N)',
        verificationDetail:
          'Combining conjugate pairs c_k e^{ikx} + c_{-k} e^{-ikx} cancels imaginary parts for real signals while preserving rotating epicycle geometry.',
      },
      {
        id: 'vc3',
        label: "Parseval's Identity Energy Conservation Check",
        verificationDetail:
          'Sum of squared complex magnitudes Σ |c_k|² converges monotonically toward the time-domain mean square energy 1.0.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 34 Boss Gate: The Abstract Function Space & Fourier Epicycle Master',
    examinerPersona:
      'Professor Grant-Style Harmonic Analyst, Chair of Abstract Linear Algebra & Spectral Theory',
    syllabusTopics: [
      "Complex plane geometry, Euler's formula e^{iθ} = cos(θ) + i·sin(θ), and the 2×2 rotation-dilation matrix isomorphism [[a, -b], [b, a]]",
      '3Blue1Brown Chapter 16 axioms of an Abstract Vector Space and why continuous functions and polynomials are vectors',
      'Linear operators on function spaces (such as the derivative d/dx) and why e^{ikx} are eigenfunctions of d/dx',
      'Hermitian inner product <f, g> = ∫ f(x) conj(g(x)) dx and orthogonality of complex harmonics <e^{imx}, e^{inx}> = 2π δ_{mn}',
      'Fourier Series as orthogonal projections onto {e^{ikx}}, rotating epicycles, 1/k vs. 1/k² harmonic decay, and the Gibbs phenomenon',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Explain Grant Sanderson’s (3Blue1Brown Ch. 16) core insight: what qualifies a set of functions as an abstract vector space, why must the inner product of complex functions conjugate the second argument (<f, g> = ∫ f(x) conj(g(x)) dx), and how does harmonic orthogonality turn computing a 100-term Fourier Series into 100 independent 1D projections instead of a coupled linear system?',
      q2CalculationFocus:
        'Compute the determinant and polar form of a 2×2 complex rotation-dilation matrix M(a+bi), evaluate a Hermitian inner product integral between two harmonics e^{imx} and e^{inx}, OR calculate the harmonic amplitude ratio and Parseval energy contribution for a square or triangle wave.',
      q3AppliedScenarioFocus:
        'Contrast the Fourier frequency spectrum and epicycle convergence of a discontinuous Square Wave (O(1/k) decay + ~9% Gibbs overshoot) against a continuous Triangle Wave (O(1/k²) decay), and explain how combining positive and negative frequencies k ∈ [-N, N] allows rotating complex epicycles to trace arbitrary closed 2D contours z(t) = x(t) + i·y(t).',
    },
    gradingRubric: [
      'Conceptual clarity connecting finite-dimensional orthogonal projection (Ch. 21) to infinite-dimensional function-space Fourier inner products.',
      'Accurate complex arithmetic using Euler’s formula e^{iθ}, the 2×2 matrix isomorphism [[a, -b], [b, a]], and Hermitian conjugation.',
      'Physical and mathematical explanation of harmonic decay rates (O(1/k) vs. O(1/k²)) and the Gibbs phenomenon near jump discontinuities.',
    ],
  },
};
