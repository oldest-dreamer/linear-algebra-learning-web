import { ChapterContent } from '../../types/curriculum';
import { getChapterMeta } from '../curriculumMap';

export const ch22Content: ChapterContent = {
  meta: getChapterMeta(22)!,
  videoEmbed: {
    title: 'Eigenvectors and eigenvalues | Chapter 14, Essence of linear algebra',
    author: '3Blue1Brown (Grant Sanderson) + MIT 18.06 Unit III (Prof. Gilbert Strang)',
    embedUrl: 'https://www.youtube.com/embed/PFDu9oVAE-g',
    watchNotes:
      'Watch Grant Sanderson (3Blue1Brown) visualize eigenvectors as the special vectors that refuse to get knocked off their span line during a linear transformation ($A\\vec{v} = \\lambda\\vec{v}$). Use the reference cards below to switch between Chapter 13 (Change of Basis $B^{-1}AB$), Chapter 14 (Eigenvectors & Eigenvalues), and Chapter 15 (The Quick $2\\times 2$ Mean-Product Eigenvalue Trick)!',
    companionVideos: [
      {
        code: '3B1B-EOLA-14',
        title: 'Eigenvectors and eigenvalues | Chapter 14, Essence of linear algebra',
        videoId: 'PFDu9oVAE-g',
        embedUrl: 'https://www.youtube.com/embed/PFDu9oVAE-g',
        summary:
          'Visualizes eigenvectors as the invariant axes of a transformation and shows why diagonalizing into an eigenbasis (S⁻¹AS = Λ) turns matrix powers into simple scalar powers.',
      },
      {
        code: '3B1B-EOLA-13',
        title: 'Change of basis | Chapter 13, Essence of linear algebra',
        videoId: 'P2LTAUO1TdA',
        embedUrl: 'https://www.youtube.com/embed/P2LTAUO1TdA',
        summary:
          'Explains how B translates custom basis coordinates into standard coordinates, B⁻¹ translates back, and B⁻¹AB expresses any transformation in a new coordinate language.',
      },
      {
        code: '3B1B-EOLA-15',
        title: 'A quick trick for computing eigenvalues | Chapter 15, Essence of linear algebra',
        videoId: 'e50Bj7jn9IQ',
        embedUrl: 'https://www.youtube.com/embed/e50Bj7jn9IQ',
        summary:
          'Derives the instant 2×2 Mean-Product formula λ = m ± √(m² - p) from the trace mean m = (a+d)/2 and determinant product p = ad - bc.',
      },
    ],
  },
  overview:
    'Now we unite **3Blue1Brown Chapters 13, 14 & 15** (*Change of Basis*, *Eigenvectors and Eigenvalues*, and *A Quick Trick for Computing Eigenvalues*) with **MIT 18.06 Linear Algebra Unit III (Professor Gilbert Strang, Lectures 21–24)**. First, you will master **Change of Basis**: why a vector is a geometric arrow while coordinates are merely a language relative to a basis $B = [\\vec{b}_1 \\mid \\vec{b}_2]$, how $B\\vec{v}_B = \\vec{v}_{\\text{std}}$ and $\\vec{v}_B = B^{-1}\\vec{v}_{\\text{std}}$ translate vectors, and why the matrix sandwich **$A_B = B^{-1} A B$** (matrix similarity) translates a linear transformation into custom coordinates. Then we ask: *What is the absolute best coordinate basis $S$ in which to view a matrix $A$?* The answer is the **Eigenbasis**! You will see why **eigenvectors** ($A\\vec{v} = \\lambda\\vec{v}$) are the special vectors that stay on their own span line, why $\\det(A - \\lambda I) = 0$ finds the eigenvalues, how **Trace ($\\sum \\lambda_i = \\text{tr}(A)$)** and **Determinant ($\\prod \\lambda_i = \\det(A)$)** unlock **3Blue1Brown\'s Instant $2 \\times 2$ Mean-Product Trick** ($\\lambda = m \\pm \\sqrt{m^2 - p}$), and how **Diagonalization $A = S\\Lambda S^{-1}$** powers fast matrix powers $A^k = S\\Lambda^k S^{-1}$, Fibonacci numbers, **Markov Chains / Google PageRank** steady states ($\\lambda_1 = 1$), and differential equations $\\frac{d\\vec{u}}{dt} = A\\vec{u}$.',
  learningObjectives: [
    'Translate vector coordinates between a custom basis $B = [\\vec{b}_1 \\mid \\dots \\mid \\vec{b}_n]$ and the standard basis via $\\vec{v}_{\\text{std}} = B[\\vec{v}]_B$ and $[\\vec{v}]_B = B^{-1}\\vec{v}_{\\text{std}}$, and translate linear transformations via the similarity sandwich $A_B = B^{-1} A B$ (3Blue1Brown Ch. 13).',
    'Interpret eigenvectors geometrically as vectors that remain on their own span under $A$ ($A\\vec{v} = \\lambda\\vec{v}$), derive $(A - \\lambda I)\\vec{v} = \\vec{0} \\implies \\det(A - \\lambda I) = 0$, and extract eigenvectors from the Null Space $N(A - \\lambda I)$ (3Blue1Brown Ch. 14 + MIT 18.06 Lecture 21).',
    'Apply the Trace and Determinant eigenvalue invariants ($\\lambda_1 + \\dots + \\lambda_n = \\text{tr}(A)$ and $\\lambda_1 \\cdots \\lambda_n = \\det(A)$) and compute $2 \\times 2$ eigenvalues at a glance using 3Blue1Brown Ch. 15\'s Mean-Product Shortcut $\\lambda = m \\pm \\sqrt{m^2 - p}$ where $m = \\text{tr}(A)/2$ and $p = \\det(A)$.',
    'Diagnose 3D rotation axes ($\\lambda = 1$ eigenvector), 2D rotations with complex conjugate eigenvalues ($m^2 < p$), and defective shear matrices where geometric multiplicity ($\\dim N(A - \\lambda I)$) is strictly less than algebraic multiplicity.',
    'Diagonalize matrices with $n$ independent eigenvectors into $A = S\\Lambda S^{-1}$ (or $\\Lambda = S^{-1}AS$), compute high powers $A^k = S\\Lambda^k S^{-1}$ and difference equations $\\vec{u}_k = A^k \\vec{u}_0 = c_1 \\lambda_1^k \\vec{x}_1 + \\dots + c_n \\lambda_n^k \\vec{x}_n$, and find Markov steady-state vectors ($\\lambda_1 = 1$) and Power Iteration dominant eigenpairs.',
  ],
  sections: [
    {
      id: 'ch22-sec1',
      title: '1. Change of Basis & The Matrix Similarity Sandwich (B^-1 A B — 3B1B Ch. 13)',
      summary:
        'Multiplying by B translates custom-basis coordinates [v]_B into our standard coordinate language; multiplying by B^-1 translates back, and the 3-step sandwich B^-1 A B expresses any transformation A inside Basis B.',
      paragraphs: [
        'In 3Blue1Brown\'s *Essence of Linear Algebra* (Chapter 13), Grant Sanderson contrasts **our** standard grid ($\\hat{i} = (1,0)^T,\\; \\hat{j} = (0,1)^T$) with a friend **Jennifer\'s** custom basis vectors $\\vec{b}_1 = (2, 1)^T$ and $\\vec{b}_2 = (-1, 1)^T$. When Jennifer writes coordinates $[\\vec{v}]_B = (-1, 2)^T$, she means the geometric vector $-1\\vec{b}_1 + 2\\vec{b}_2$. How do we translate between her coordinate language and ours? Stack $\\vec{b}_1$ and $\\vec{b}_2$ as the columns of the **Change-of-Basis Matrix $B = [\\vec{b}_1 \\mid \\vec{b}_2]$**:\n1. **From Basis $B$ to Standard Basis (Multiply by $B$):** Since matrix-vector multiplication takes linear combinations of columns, multiplying Jennifer\'s coordinates $[\\vec{v}]_B$ by $B$ outputs the exact same vector in **our** standard language:\n   $$\\vec{v}_{\\text{std}} = B [\\vec{v}]_B$$\n2. **From Standard Basis to Basis $B$ (Multiply by $B^{-1}$):** Playing the translation in reverse converts our standard coordinates into Jennifer\'s coordinates:\n   $$[\\vec{v}]_B = B^{-1} \\vec{v}_{\\text{std}}$$',
        '**How Do We Translate a Linear Transformation Matrix $A$ Into Basis $B$? ($A_B = B^{-1} A B$):**\nSuppose we know the $2 \\times 2$ matrix $A$ for a transformation (say, a $90^\\circ$ counter-clockwise rotation $A = \\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix}$) in our standard coordinate system. What matrix $A_B$ represents that **exact same geometric transformation** in Jennifer\'s coordinate language? Follow a vector $[\\vec{v}]_B$ through three steps from **right to left**:\n$$[A\\vec{v}]_B = \\underbrace{B^{-1}}_{\\text{3. Back to } B} \\; \\underbrace{A}_{\\text{2. Transform in Std}} \\; \\underbrace{B}_{\\text{1. To Std}} [\\vec{v}]_B \\implies A_B = B^{-1} A B$$\nConversely, if an artist specifies a transformation $M_B$ that is easy to write in custom basis $B$ (such as stretching by $2\\times$ along $\\vec{b}_1$ or reflecting across $\\vec{b}_1$, where $M_B = \\begin{bmatrix} 1 & 0 \\\\ 0 & -1 \\end{bmatrix}$), its matrix in standard coordinates is the reverse sandwich:\n$$A = B M_B B^{-1}$$',
        '**Similar Matrices Represent the Same Geometric Action:**\nTwo matrices $A$ and $A_B = B^{-1}AB$ are called **similar matrices**. Because they describe the *same underlying geometric transformation* viewed from two different coordinate systems, they share every coordinate-independent geometric invariant:\n$$\\det(B^{-1}AB) = \\det(B^{-1})\\det(A)\\det(B) = \\det(A), \\qquad \\text{tr}(B^{-1}AB) = \\text{tr}(A B B^{-1}) = \\text{tr}(A)$$\nand, as we will prove shortly, **similar matrices have the exact same eigenvalues**!',
      ],
      keyFormulas: [
        {
          label: 'Vector Coordinate Translation Between Custom Basis B = [b_1 | b_2] and Standard Basis',
          latex: '\\vec{v}_{\\text{std}} = B [\\vec{v}]_B, \\qquad [\\vec{v}]_B = B^{-1} \\vec{v}_{\\text{std}}',
          explanation:
            'The columns of B are the custom basis vectors expressed in standard coordinates.',
        },
        {
          label: 'The Change-of-Basis Transformation Sandwich (Matrix Similarity)',
          latex: 'A_B = B^{-1} A B \\quad \\Longleftrightarrow \\quad A = B A_B B^{-1}',
          explanation:
            'Reading right-to-left: B translates input coordinates from Basis B to Standard, A applies the transformation in Standard, and B^-1 translates the result back to Basis B.',
        },
      ],
      realWorldCallout: {
        domain: 'After Effects Parent/Child Layer Hierarchies, 3D Camera Space & DaVinci Color Spaces',
        headline: 'Why Every Local-Space Rotation in After Effects & DaVinci Grading Node Is B^-1 A B',
        body: 'When you rotate a child layer around a skewed parent layer in After Effects—or apply an RGB lift/gain matrix inside ACEScg space when your timeline is Rec.709 in DaVinci Resolve—the engine executes the Change-of-Basis sandwich $B^{-1} A B$: convert into the target space, apply the operation, and convert back!',
      },
      interactivePrompt:
        'Open Tab 2 ("Change of Basis Translator (B⁻¹AB)") in the EigenBasisLab above, drag the custom basis vectors b₁ and b₂, and click through Steps 1, 2, and 3 to watch the right-to-left translation sandwich live!',
    },
    {
      id: 'ch22-sec2',
      title: '2. Eigenvectors, Eigenvalues & 3Blue1Brown’s Mean-Product Trick (Ch. 14–15)',
      summary:
        'An eigenvector v stays on its own span line under transformation A (Av = lambda v), which requires det(A - lambda I) = 0; for 2x2 matrices, the trace mean m and determinant product p yield lambda = m +/- sqrt(m^2 - p) instantly.',
      paragraphs: [
        'In 3Blue1Brown Chapter 14, we watch a linear transformation $A$ warp 2D space. Almost every vector gets knocked off the line it spans. However, certain special nonzero vectors **stay locked on their own span line**—the matrix $A$ merely stretches, shrinks, or flips them by a scalar factor $\\lambda$:\n$$A\\vec{v} = \\lambda\\vec{v} \\quad (\\vec{v} \\neq \\vec{0})$$\n- $\\vec{v}$ is an **eigenvector** of $A$ (any nonzero multiple $c\\vec{v}$ on that same line is also an eigenvector).\n- $\\lambda$ is the **eigenvalue**—the signed stretch/squish factor along that eigenline.',
        '**How Do We Find Eigenvalues Algebraically? ($\\det(A - \\lambda I) = 0$):**\nRewrite $A\\vec{v} = \\lambda\\vec{v}$ by inserting the identity matrix $I$ so both terms are matrices multiplying $\\vec{v}$:\n$$A\\vec{v} = (\\lambda I)\\vec{v} \\implies (A - \\lambda I)\\vec{v} = \\vec{0}$$\nWe need a **nonzero** vector $\\vec{v}$ in the Null Space $N(A - \\lambda I)$! As we learned in Chapters 19 and 20, a matrix has a nontrivial Null Space if and only if it squishes space to lower dimension—meaning its determinant is zero:\n$$\\det(A - \\lambda I) = 0 \\quad (\\text{The Characteristic Equation})$$\nOnce you solve $\\det(A - \\lambda I) = 0$ for each eigenvalue $\\lambda_i$, you plug $\\lambda_i$ back into $(A - \\lambda_i I)\\vec{v} = \\vec{0}$ and find its eigenvectors by extracting the special solutions for the Null Space $N(A - \\lambda_i I)$!',
        '**Trace & Determinant Invariants + 3Blue1Brown Ch. 15’s Instant $2 \\times 2$ Mean-Product Trick:**\nFor any $n \\times n$ matrix $A$, the eigenvalues $\\lambda_1, \\dots, \\lambda_n$ always satisfy two golden checks:\n$$\\lambda_1 + \\lambda_2 + \\dots + \\lambda_n = \\text{tr}(A) = a_{11} + a_{22} + \\dots + a_{nn}, \\qquad \\lambda_1 \\lambda_2 \\cdots \\lambda_n = \\det(A)$$\nFor a $2 \\times 2$ matrix $A = \\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}$, Grant Sanderson (3Blue1Brown Chapter 15) notices that if two numbers $\\lambda_1, \\lambda_2$ have **mean** $m = \\frac{\\lambda_1 + \\lambda_2}{2} = \\frac{a + d}{2}$ and **product** $p = \\lambda_1 \\lambda_2 = ad - bc$, they must sit symmetrically at distance $d_{\\text{offset}}$ around their mean $m$: $(m + d_{\\text{offset}})(m - d_{\\text{offset}}) = m^2 - d_{\\text{offset}}^2 = p \\implies d_{\\text{offset}} = \\sqrt{m^2 - p}$. That gives the **Instant $2 \\times 2$ Mean-Product Eigenvalue Formula**:\n$$m = \\frac{\\text{tr}(A)}{2} = \\frac{a+d}{2}, \\qquad p = \\det(A) = ad - bc \\implies \\lambda_{1,2} = m \\pm \\sqrt{m^2 - p}$$',
      ],
      keyFormulas: [
        {
          label: 'The Eigenvalue Equation & Characteristic Polynomial',
          latex: 'A\\vec{v} = \\lambda\\vec{v} \\iff (A - \\lambda I)\\vec{v} = \\vec{0} \\; (\\vec{v} \\neq \\vec{0}) \\iff \\det(A - \\lambda I) = 0',
          explanation:
            'First find the eigenvalues lambda from det(A - lambda I) = 0, then find the eigenvectors v by computing a basis for the Null Space N(A - lambda I).',
        },
        {
          label: 'Trace & Determinant Sum/Product Laws + 3Blue1Brown Ch. 15 Mean-Product Formula',
          latex: '\\sum_{i=1}^n \\lambda_i = \\text{tr}(A), \\quad \\prod_{i=1}^n \\lambda_i = \\det(A), \\quad \\lambda_{1,2} = m \\pm \\sqrt{m^2 - p} \\;\\;\\Big(m = \\frac{a+d}{2},\\; p = ad - bc\\Big)',
          explanation:
            'For any 2x2 matrix, compute the average of the diagonal m = (a+d)/2 and the determinant p = ad - bc to write down both eigenvalues in 5 seconds!',
        },
      ],
      realWorldCallout: {
        domain: '3D Rigid-Body Rotations (Euler’s Rotation Theorem) & Moment of Inertia Tensors',
        headline: 'Why Every 3D Rotation Matrix Has an Eigenvector With Eigenvalue lambda = 1',
        body: 'When you spin a 3D object in space, every vector moves off its span line *except* the vectors lying along the **3D Axis of Rotation**! For any 3D rotation matrix $Q$, solving $(Q - I)\\vec{v} = \\vec{0}$ (the eigenvector for $\\lambda = 1$) immediately extracts the 3D axis around which the object is rotating!',
      },
      interactivePrompt:
        'In Tab 1 of the EigenBasisLab above, drag the cyan probe vector v around 360° until Av locks onto v’s span line ("EIGENVECTOR LOCK!"), and verify the 3B1B Mean-Product formula live!',
    },
    {
      id: 'ch22-sec3',
      title: '3. Diagonalization (A = S Lambda S^-1), Fast Powers A^k & Defective/Complex Cases',
      summary:
        'When an n x n matrix A has n linearly independent eigenvectors (the columns of S), switching to the eigenbasis diagonalizes A into S^-1 A S = Lambda, turning A^k into S Lambda^k S^-1.',
      paragraphs: [
        '**Diagonalization: Switching to the Eigenbasis ($A = S \\Lambda S^{-1}$):**\nSuppose an $n \\times n$ matrix $A$ has $n$ linearly independent eigenvectors $\\vec{x}_1, \\dots, \\vec{x}_n$ with eigenvalues $\\lambda_1, \\dots, \\lambda_n$. Put those eigenvectors as the columns of the **Eigenvector Matrix $S = [\\vec{x}_1 \\mid \\dots \\mid \\vec{x}_n]$** and multiply $A S$ column by column:\n$$A S = A \\begin{bmatrix} \\vec{x}_1 & \\cdots & \\vec{x}_n \\end{bmatrix} = \\begin{bmatrix} \\lambda_1 \\vec{x}_1 & \\cdots & \\lambda_n \\vec{x}_n \\end{bmatrix} = \\begin{bmatrix} \\vec{x}_1 & \\cdots & \\vec{x}_n \\end{bmatrix} \\begin{bmatrix} \\lambda_1 & & 0 \\\\ & \\ddots & \\\\ 0 & & \\lambda_n \\end{bmatrix} = S \\Lambda$$\nBecause the $n$ eigenvectors are linearly independent, $S$ is invertible! Multiplying on the right by $S^{-1}$ (or on the left by $S^{-1}$) gives:\n$$A = S \\Lambda S^{-1} \\qquad \\Longleftrightarrow \\qquad S^{-1} A S = \\Lambda$$\nLook at $S^{-1} A S = \\Lambda$ through Section 1\'s Change-of-Basis lens: **when you change basis into the eigenvector coordinate system $S$, the transformation matrix becomes purely diagonal ($\\Lambda$)**—just independent scaling along each eigenvector axis!',
        '**Fast Matrix Powers ($A^k = S \\Lambda^k S^{-1}$) & Difference Equations ($\\vec{u}_k = A^k \\vec{u}_0$):**\nWhat happens when we multiply $A$ by itself $k$ times? The inner $S^{-1} S = I$ terms telescope and cancel out:\n$$A^2 = (S \\Lambda S^{-1})(S \\Lambda S^{-1}) = S \\Lambda^2 S^{-1}, \\qquad A^k = S \\Lambda^k S^{-1} = S \\begin{bmatrix} \\lambda_1^k & & 0 \\\\ & \\ddots & \\\\ 0 & & \\lambda_n^k \\end{bmatrix} S^{-1}$$\nNotice that $A$ and $A^k$ have the **exact same eigenvectors $S$**, while the eigenvalues are raised to the $k$-th power ($\\lambda_i^k$)! To evolve any discrete state $\\vec{u}_k = A^k \\vec{u}_0$ (such as Fibonacci numbers $F_{k+1} = F_k + F_{k-1}$ or particle systems), expand $\\vec{u}_0 = c_1 \\vec{x}_1 + \\dots + c_n \\vec{x}_n$ in the eigenbasis ($\n\\vec{c} = S^{-1}\\vec{u}_0$) and immediately write:\n$$\\vec{u}_k = A^k \\vec{u}_0 = c_1 \\lambda_1^k \\vec{x}_1 + c_2 \\lambda_2^k \\vec{x}_2 + \\dots + c_n \\lambda_n^k \\vec{x}_n$$',
        '**Two Crucial Special Cases (Complex Eigenvalues & Defective Matrices):**\n1. **2D Rotations & Complex Conjugate Eigenvalues ($m^2 < p$):** A $90^\\circ$ rotation $A = \\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix}$ has $m = 0$ and $p = 1$, so $\\lambda = \\pm \\sqrt{-1} = \\pm i$. Whenever eigenvalues are complex, the transformation contains a **rotation** that knocks every real vector off its span!\n2. **Defective (Non-Diagonalizable) Matrices (Shear):** Consider a horizontal shear $A = \\begin{bmatrix} 1 & 1 \\\\ 0 & 1 \\end{bmatrix}$. Its eigenvalues are repeated: $\\lambda_1 = \\lambda_2 = 1$ (**Algebraic Multiplicity $AM = 2$**). However, $A - 1I = \\begin{bmatrix} 0 & 1 \\\\ 0 & 0 \\end{bmatrix}$ has a $1$-dimensional Null Space spanned only by $(1, 0)^T$ (**Geometric Multiplicity $GM = 1 < AM$**). Because a $2 \\times 2$ matrix with only $1$ independent eigenvector cannot form an invertible $S$, **defective matrices cannot be diagonalized**! *(Note: If all $n$ eigenvalues $\\lambda_1, \\dots, \\lambda_n$ are distinct, the $n$ eigenvectors are guaranteed to be linearly independent and $A$ is always diagonalizable.)*',
      ],
      keyFormulas: [
        {
          label: 'Diagonalization in the Eigenbasis & Fast Matrix Powers A^k',
          latex: 'A S = S \\Lambda \\iff A = S \\Lambda S^{-1}, \\qquad A^k = S \\Lambda^k S^{-1} \\;\\;\\Big(\\text{where } \\Lambda^k = \\text{diag}(\\lambda_1^k, \\dots, \\lambda_n^k)\\Big)',
          explanation:
            'To compute A^100, change from standard basis into the eigenbasis (S^-1), raise the diagonal numbers to the 100th power (Lambda^100), and change back to standard basis (S).',
        },
        {
          label: 'Three-Step Recipe for Solving Discrete State Evolution u_k = A^k u_0',
          latex: '\\vec{u}_0 = S\\vec{c} \\; (\\vec{c} = S^{-1}\\vec{u}_0) \\implies \\vec{u}_k = A^k \\vec{u}_0 = S \\Lambda^k S^{-1} \\vec{u}_0 = c_1 \\lambda_1^k \\vec{x}_1 + \\dots + c_n \\lambda_n^k \\vec{x}_n',
          explanation:
            'In the eigenbasis, every eigenvector component x_i evolves independently at its own geometric growth/decay rate lambda_i^k.',
        },
      ],
      realWorldCallout: {
        domain: 'Mechanical Vibration Modes, Audio Resonators & Differential Equations du/dt = Au',
        headline: 'Why Continuous Physics Systems du/dt = Au Evolve as e^(lambda * t) Along Eigenvectors',
        body: 'For a coupled spring-mass or audio filter system $\\frac{d\\vec{u}}{dt} = A\\vec{u}$, uncoupling the system in the eigenbasis yields $\\vec{u}(t) = c_1 e^{\\lambda_1 t}\\vec{x}_1 + \\dots + c_n e^{\\lambda_n t}\\vec{x}_n$. Pure imaginary eigenvalues $\\lambda = \\pm i\\omega$ produce pure oscillation $\\cos(\\omega t)$, negative real parts produce damped decay, and positive real parts cause unstable resonance!',
      },
      interactivePrompt:
        'In Tab 1 of the EigenBasisLab above, click the "Horizontal Shear (Defective: 1 Eigenvector)" preset and rotate the 360° probe vector to see for yourself why only the horizontal x-axis stays on its span!',
    },
    {
      id: 'ch22-sec4',
      title: '4. Markov Matrices (lambda_1 = 1 Steady State), PageRank & Power Iteration',
      summary:
        'A Markov transition matrix has non-negative entries whose columns sum to 1, guaranteeing a steady-state eigenvalue lambda_1 = 1; Power Iteration finds the dominant eigenvector of huge matrices via repeated multiplication.',
      paragraphs: [
        '**Markov Matrices & Steady-State Equilibrium (MIT 18.06 Lecture 24):**\nA square matrix $A$ is a **Markov Matrix** (or stochastic transition matrix) if:\n1. Every entry is non-negative ($a_{ij} \\ge 0$).\n2. Every **column** of $A$ sums to **$1$** (expressing conservation of probability or population as state distributes from step $k$ to step $k+1$ via $\\vec{u}_{k+1} = A\\vec{u}_k$).\nWhy does every Markov matrix automatically have **$\\lambda_1 = 1$** as an eigenvalue? Subtract $1$ from each diagonal entry to form $A - I$: now **every column of $A - I$ sums to $1 - 1 = 0$**! That means the rows of $A - I$ add up to the zero row ($\\vec{1}^T (A - I) = \\vec{0}^T$), so $A - I$ is singular and $\\lambda_1 = 1$ is guaranteed to be an eigenvalue!\n- Furthermore, all other eigenvalues satisfy $|\\lambda_i| \\le 1$ (and for positive Markov matrices, $|\\lambda_i| < 1$ for $i \\ge 2$).\n- As $k \\to \\infty$, all transient terms $\\lambda_i^k \\to 0$ vanish in $\\vec{u}_k = c_1 (1)^k \\vec{x}_1 + c_2 \\lambda_2^k \\vec{x}_2 + \\dots$, leaving the **Steady-State Vector $\\vec{u}_\\infty = c_1 \\vec{x}_1$** (the eigenvector of $A$ for $\\lambda_1 = 1$, normalized so its components sum to the initial total population/probability)!',
        '**How Computers Actually Find Eigenvectors of Giant Matrices: Power Iteration:**\nFor an $n \\times n$ matrix with $n \\ge 5$, the Abel-Ruffini theorem proves there is **no algebraic formula** for the roots of a degree-$n$ characteristic polynomial—and expanding $\\det(A - \\lambda I)$ is numerically catastrophic anyway! Instead, to find the **dominant eigenvector** $\\vec{x}_1$ (corresponding to the largest-magnitude eigenvalue $|\\lambda_1| > |\\lambda_2|$), computers start with a random vector $\\vec{v}_0$ and repeatedly multiply by $A$ and normalize:\n$$\\vec{v}_{k+1} = \\frac{A \\vec{v}_k}{\\|A \\vec{v}_k\\|}, \\qquad \\lambda^{(k)} = \\frac{\\vec{v}_k^T A \\vec{v}_k}{\\vec{v}_k^T \\vec{v}_k} \\; (\\text{Rayleigh Quotient})$$\nBecause $A^k \\vec{v}_0 = c_1 \\lambda_1^k \\big(\\vec{x}_1 + \\frac{c_2}{c_1}(\\frac{\\lambda_2}{\\lambda_1})^k \\vec{x}_2 + \\dots\\big)$ and $|\\lambda_2 / \\lambda_1|^k \\to 0$ exponentially fast, $\\vec{v}_k$ converges straight to the dominant eigenvector $\\vec{x}_1$!',
      ],
      keyFormulas: [
        {
          label: 'Markov Matrix Column Conservation & Steady-State Convergence (k -> infinity)',
          latex: '\\sum_{i=1}^n a_{ij} = 1 \\; (a_{ij} \\ge 0) \\implies \\lambda_1 = 1,\\; |\\lambda_i| \\le 1, \\qquad \\vec{u}_k = A^k \\vec{u}_0 \\xrightarrow{k \\to \\infty} c_1 \\vec{x}_1 \\;\\; (A\\vec{x}_1 = \\vec{x}_1)',
          explanation:
            'To find the steady state of a Markov chain directly without taking powers of A, solve (A - I)x_1 = 0 and scale x_1 so its entries sum to 1 (or to the total population of u_0).',
        },
        {
          label: 'Power Iteration & Rayleigh Quotient for Dominant Eigenpair (lambda_1, x_1)',
          latex: '\\vec{v}_{k+1} = \\frac{A\\vec{v}_k}{\\|A\\vec{v}_k\\|}, \\qquad \\lambda_1 \\approx \\vec{v}_k^T A \\vec{v}_k \\quad \\left(\\text{Convergence Rate } O\\!\\left(|\\lambda_2 / \\lambda_1|^k\\right)\\right)',
          explanation:
            'Repeated matrix-vector multiplication amplifies the dominant eigenvector component by (lambda_1 / lambda_2)^k at every step.',
        },
      ],
      realWorldCallout: {
        domain: 'Google PageRank Algorithm & Principal Component Analysis (PCA) in AI / Point Clouds',
        headline: 'The $25 Billion Eigenvector: How PageRank Ranks the World Wide Web via Power Iteration',
        body: 'Larry Page and Sergey Brin modeled the entire web as a giant Markov transition matrix $A$ where column $j$ distributes page $j$\'s importance across its outgoing links. A page\'s PageRank score is literally its coordinate in the **steady-state eigenvector $A\\vec{x}_1 = \\vec{x}_1$** ($\\lambda_1 = 1$), computed across billions of web pages using Power Iteration!',
      },
      interactivePrompt:
        'In Tab 1 of the EigenBasisLab above, click the "Markov Steady State (λ₁=1)" preset and scrub the k = 1..12 Power Slider to watch both columns of Aᵏ converge to the exact same steady-state eigenvector [0.6, 0.4]ᵀ!',
    },
  ],
  workedExamples: [
    {
      id: 'ch22-ex1',
      title: 'Translating a Transformation Into a Custom Basis via B^-1 A B (3B1B Ch. 13)',
      sourceStyle: '3Blue1Brown Chapter 13 — Jennifer’s Custom Basis Coordinate Translation',
      problemStatement:
        'Let Jennifer\'s custom basis be $\\vec{b}_1 = (2, 1)^T$ and $\\vec{b}_2 = (-1, 1)^T$, so $B = \\begin{bmatrix} 2 & -1 \\\\ 1 & 1 \\end{bmatrix}$. Express the standard $90^\\circ$ counter-clockwise rotation $A = \\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix}$ in Jennifer\'s coordinate system by computing $A_B = B^{-1} A B$, and verify that $\\text{tr}(A_B) = \\text{tr}(A)$ and $\\det(A_B) = \\det(A)$.',
      steps: [
        {
          stepTitle: 'Step 1: Invert the Change-of-Basis Matrix B',
          explanation:
            'Compute $\\det(B) = 2(1) - (-1)(1) = 3$. Using the $2 \\times 2$ inverse formula, swap the diagonal entries, negate the off-diagonal entries, and divide by $3$.',
          latex: 'B^{-1} = \\frac{1}{3} \\begin{bmatrix} 1 & 1 \\\\ -1 & 2 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 2: Multiply A B (Apply Standard Transform to Custom Basis Vectors)',
          explanation:
            'Multiplying $A$ by $B$ rotates Jennifer\'s basis vectors $\\vec{b}_1$ and $\\vec{b}_2$ by $90^\\circ$ in standard coordinates.',
          latex: 'A B = \\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix} \\begin{bmatrix} 2 & -1 \\\\ 1 & 1 \\end{bmatrix} = \\begin{bmatrix} -1 & -1 \\\\ 2 & -1 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 3: Multiply B^-1 (A B) to Translate Back Into Basis B',
          explanation:
            'Multiply $B^{-1}$ on the left of $AB$ to express the rotated basis vectors in Jennifer\'s language.',
          latex: 'A_B = B^{-1} A B = \\frac{1}{3} \\begin{bmatrix} 1 & 1 \\\\ -1 & 2 \\end{bmatrix} \\begin{bmatrix} -1 & -1 \\\\ 2 & -1 \\end{bmatrix} = \\begin{bmatrix} 1/3 & -2/3 \\\\ 5/3 & -1/3 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 4: Verify Similarity Invariants (Trace & Determinant)',
          explanation:
            'Check that $\\text{tr}(A_B) = 1/3 - 1/3 = 0 = \\text{tr}(A)$ and $\\det(A_B) = (-1/9) - (-10/9) = 1 = \\det(A)$.',
          latex: '\\text{tr}(A_B) = 0 = \\text{tr}(A), \\qquad \\det(A_B) = 1 = \\det(A) \\checkmark',
        },
      ],
      finalAnswer:
        'A_B = [[1/3, -2/3], [5/3, -1/3]], which represents a 90° rotation in Basis B.',
      takeaway:
        'Even though A_B looks totally different numerically from [[0, -1], [1, 0]], it performs the exact same 90° geometric rotation—just expressed in Jennifer’s basis coordinates!',
    },
    {
      id: 'ch22-ex2',
      title: 'Computing Eigenvalues & Eigenvectors Using Both det(A - lambda I) = 0 and 3B1B’s Mean-Product Trick',
      sourceStyle: '3Blue1Brown Chapter 14 & 15 + MIT 18.06 Lecture 21',
      problemStatement:
        'Find the eigenvalues $\\lambda_1, \\lambda_2$ and eigenvectors $\\vec{x}_1, \\vec{x}_2$ of the symmetric matrix $A = \\begin{bmatrix} 4 & 2 \\\\ 2 & 1 \\end{bmatrix}$ using 3Blue1Brown\'s Mean-Product Shortcut and Null Space extraction.',
      steps: [
        {
          stepTitle: 'Step 1: Compute Eigenvalues Instantly via Mean m and Product p',
          explanation:
            'The trace is $\\text{tr}(A) = 4 + 1 = 5$, so the mean is $m = 5/2$. The determinant is $p = 4(1) - 2(2) = 0$. Apply $\\lambda = m \\pm \\sqrt{m^2 - p}$.',
          latex: 'm = \\frac{5}{2}, \\quad p = 0 \\implies \\lambda = \\frac{5}{2} \\pm \\sqrt{\\left(\\frac{5}{2}\\right)^2 - 0} = \\frac{5}{2} \\pm \\frac{5}{2} \\implies \\lambda_1 = 5,\\; \\lambda_2 = 0',
        },
        {
          stepTitle: 'Step 2: Find Eigenvector x_1 for lambda_1 = 5 from N(A - 5I)',
          explanation:
            'Subtract $5$ from the diagonal of $A$ and solve $(A - 5I)\\vec{x}_1 = \\vec{0}$. Setting free variable $y = 1$ gives $x = 2$.',
          latex: '(A - 5I)\\vec{x}_1 = \\begin{bmatrix} -1 & 2 \\\\ 2 & -4 \\end{bmatrix} \\begin{bmatrix} x \\\\ y \\end{bmatrix} = \\begin{bmatrix} 0 \\\\ 0 \\end{bmatrix} \\implies \\vec{x}_1 = \\begin{bmatrix} 2 \\\\ 1 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 3: Find Eigenvector x_2 for lambda_2 = 0 from N(A - 0I) = N(A)',
          explanation:
            'An eigenvalue $\\lambda_2 = 0$ corresponds directly to the Null Space $N(A)$! Solve $A\\vec{x}_2 = \\vec{0}$: $4x + 2y = 0 \\implies \\vec{x}_2 = (-1, 2)^T$.',
          latex: 'A\\vec{x}_2 = \\begin{bmatrix} 4 & 2 \\\\ 2 & 1 \\end{bmatrix} \\begin{bmatrix} -1 \\\\ 2 \\end{bmatrix} = \\begin{bmatrix} 0 \\\\ 0 \\end{bmatrix} \\implies \\vec{x}_2 = \\begin{bmatrix} -1 \\\\ 2 \\end{bmatrix}',
        },
      ],
      finalAnswer:
        'lambda_1 = 5 with x_1 = (2, 1)^T, and lambda_2 = 0 with x_2 = (-1, 2)^T.',
      takeaway:
        'Notice two profound facts: (1) lambda = 0 occurs iff det(A) = 0 (its eigenvectors ARE the Null Space N(A)), and (2) because A is symmetric (A^T = A), its eigenvectors x_1 = (2,1)^T and x_2 = (-1,2)^T are perpendicular (x_1^T x_2 = 0)!',
    },
    {
      id: 'ch22-ex3',
      title: 'Diagonalizing a Markov Matrix (A = S Lambda S^-1) & Finding Its Steady State u_infinity',
      sourceStyle: 'MIT 18.06 Lecture 22 & 24 — Markov Chains & Matrix Powers A^k',
      problemStatement:
        'A two-region population transition follows the Markov matrix $A = \\begin{bmatrix} 0.8 & 0.3 \\\\ 0.2 & 0.7 \\end{bmatrix}$ with initial population $\\vec{u}_0 = \\begin{bmatrix} 100 \\\\ 0 \\end{bmatrix}$. Diagonalize $A = S\\Lambda S^{-1}$, write down the closed-form formula for $\\vec{u}_k = A^k \\vec{u}_0$, and find the steady-state population $\\vec{u}_\\infty$ as $k \\to \\infty$.',
      steps: [
        {
          stepTitle: 'Step 1: Find the Eigenvalues Using Markov Property & Trace',
          explanation:
            'Because each column of $A$ sums to $1$, $\\lambda_1 = 1$ is guaranteed! Since $\\lambda_1 + \\lambda_2 = \\text{tr}(A) = 0.8 + 0.7 = 1.5$, the second eigenvalue is immediately $\\lambda_2 = 1.5 - 1 = 0.5$.',
          latex: '\\lambda_1 = 1, \\qquad \\lambda_2 = \\text{tr}(A) - 1 = 1.5 - 1 = 0.5',
        },
        {
          stepTitle: 'Step 2: Find the Eigenvectors x_1 and x_2 and Form S',
          explanation:
            'For $\\lambda_1 = 1$: $A - I = \\begin{bmatrix} -0.2 & 0.3 \\\\ 0.2 & -0.3 \\end{bmatrix} \\implies \\vec{x}_1 = \\begin{bmatrix} 3 \\\\ 2 \\end{bmatrix}$. For $\\lambda_2 = 0.5$: $A - 0.5I = \\begin{bmatrix} 0.3 & 0.3 \\\\ 0.2 & 0.2 \\end{bmatrix} \\implies \\vec{x}_2 = \\begin{bmatrix} 1 \\\\ -1 \\end{bmatrix}$.',
          latex: 'S = \\begin{bmatrix} 3 & 1 \\\\ 2 & -1 \\end{bmatrix}, \\qquad \\Lambda = \\begin{bmatrix} 1 & 0 \\\\ 0 & 0.5 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 3: Express Initial State u_0 = c_1 x_1 + c_2 x_2 in the Eigenbasis',
          explanation:
            'Solve $S\\vec{c} = \\vec{u}_0$: $3c_1 + c_2 = 100$ and $2c_1 - c_2 = 0 \\implies 5c_1 = 100 \\implies c_1 = 20$ and $c_2 = 40$.',
          latex: '\\vec{u}_0 = 20 \\begin{bmatrix} 3 \\\\ 2 \\end{bmatrix} + 40 \\begin{bmatrix} 1 \\\\ -1 \\end{bmatrix} = \\begin{bmatrix} 60 \\\\ 40 \\end{bmatrix} + \\begin{bmatrix} 40 \\\\ -40 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 4: Write Closed-Form u_k = A^k u_0 and Take Limit k -> infinity',
          explanation:
            'Multiply each eigenvector term by $\\lambda_i^k$. As $k \\to \\infty$, $(0.5)^k \\to 0$, leaving the steady state $\\vec{u}_\\infty = (60, 40)^T$.',
          latex: '\\vec{u}_k = 20(1)^k \\begin{bmatrix} 3 \\\\ 2 \\end{bmatrix} + 40(0.5)^k \\begin{bmatrix} 1 \\\\ -1 \\end{bmatrix} \\xrightarrow{k \\to \\infty} \\vec{u}_\\infty = \\begin{bmatrix} 60 \\\\ 40 \\end{bmatrix}',
        },
      ],
      finalAnswer:
        'u_k = [60, 40]^T + 40 * (0.5)^k [1, -1]^T, converging to steady state u_infinity = [60, 40]^T.',
      takeaway:
        'In a Markov chain, the lambda_1 = 1 eigenvector [3, 2]^T holds the permanent steady-state distribution (60% and 40%), while the lambda_2 = 0.5 eigenvector [1, -1]^T (whose components sum to 0) is the transient decaying swap mode!',
    },
    {
      id: 'ch22-ex4',
      title: 'Why a 2D Shear Matrix Is Defective (AM > GM) and Cannot Be Diagonalized',
      sourceStyle: '3Blue1Brown Chapter 14 + MIT 18.06 Lecture 22 Defective Matrices',
      problemStatement:
        'Analyze the horizontal shear matrix $A = \\begin{bmatrix} 2 & 3 \\\\ 0 & 2 \\end{bmatrix}$. Compare the Algebraic Multiplicity ($AM$) and Geometric Multiplicity ($GM$) of its eigenvalue and prove that no invertible matrix $S$ satisfies $S^{-1} A S = \\Lambda$.',
      steps: [
        {
          stepTitle: 'Step 1: Find the Characteristic Polynomial and Algebraic Multiplicity (AM)',
          explanation:
            'Because $A$ is upper-triangular, its eigenvalues sit on the diagonal: $\\det(A - \\lambda I) = (2 - \\lambda)^2 = 0$. Thus $\\lambda = 2$ is a repeated root with **Algebraic Multiplicity $AM = 2$**.',
          latex: '\\det(A - \\lambda I) = (2 - \\lambda)^2 = 0 \\implies \\lambda_1 = \\lambda_2 = 2 \\; (AM = 2)',
        },
        {
          stepTitle: 'Step 2: Find the Null Space N(A - 2I) and Geometric Multiplicity (GM)',
          explanation:
            'Form $A - 2I = \\begin{bmatrix} 0 & 3 \\\\ 0 & 0 \\end{bmatrix}$, which has rank $r = 1$. Therefore $\\dim N(A - 2I) = 2 - 1 = 1$, spanned only by $\\vec{x}_1 = (1, 0)^T$ (**Geometric Multiplicity $GM = 1$**).',
          latex: '(A - 2I)\\vec{x} = \\begin{bmatrix} 0 & 3 \\\\ 0 & 0 \\end{bmatrix} \\begin{bmatrix} x \\\\ y \\end{bmatrix} = \\begin{bmatrix} 0 \\\\ 0 \\end{bmatrix} \\implies y = 0 \\implies N(A - 2I) = \\text{Span}\\left\\{ \\begin{bmatrix} 1 \\\\ 0 \\end{bmatrix} \\right\\} \\; (GM = 1)',
        },
        {
          stepTitle: 'Step 3: Conclude Non-Diagonalizability (Defective Matrix)',
          explanation:
            'Because $GM = 1 < AM = 2$, there is only $1$ independent eigenvector line (the horizontal $x$-axis). If $A$ were diagonalizable ($A = S (2I) S^{-1}$), simplifying would force $A = 2 S I S^{-1} = 2I$, contradicting $a_{12} = 3 \\neq 0$!',
          latex: 'GM = 1 < AM = 2 \\implies A \\text{ is defective (non-diagonalizable)}',
        },
      ],
      finalAnswer:
        'lambda = 2 has AM = 2 but GM = 1 (only eigenvector line is [1, 0]^T), so A cannot be diagonalized.',
      takeaway:
        'A matrix is diagonalizable if and only if the Geometric Multiplicity equals the Algebraic Multiplicity for every eigenvalue (giving a full set of n independent eigenvectors).',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'C++20 3B1B Mean-Product Eigen Solver, Change of Basis & Power Iteration',
      filename: 'eigen_basis_markov.cpp',
      compilerNotes: 'Compile with: g++ -std=c++20 -O2 eigen_basis_markov.cpp -o eigen_basis',
      code: `#include <iostream>
#include <array>
#include <cmath>
#include <iomanip>

using Mat2 = std::array<std::array<double, 2>, 2>;
using Vec2 = std::array<double, 2>;

Mat2 mul2(const Mat2& A, const Mat2& B) {
    return {{
        {A[0][0]*B[0][0] + A[0][1]*B[1][0], A[0][0]*B[0][1] + A[0][1]*B[1][1]},
        {A[1][0]*B[0][0] + A[1][1]*B[1][0], A[1][0]*B[0][1] + A[1][1]*B[1][1]}
    }};
}

Mat2 inv2(const Mat2& M) {
    double d = M[0][0]*M[1][1] - M[0][1]*M[1][0];
    return {{{M[1][1]/d, -M[0][1]/d}, {-M[1][0]/d, M[0][0]/d}}};
}

// 3Blue1Brown Ch. 13 Change-of-Basis Sandwich: A_B = B^-1 * A * B
Mat2 change_of_basis(const Mat2& A, const Mat2& B) {
    return mul2(mul2(inv2(B), A), B);
}

int main() {
    std::cout << std::fixed << std::setprecision(4);

    // 1. 3B1B Ch. 15 Mean-Product Eigenvalue Shortcut on Markov Matrix A
    Mat2 A = {{{0.8, 0.3}, {0.2, 0.7}}};
    double m = (A[0][0] + A[1][1]) / 2.0;
    double p = A[0][0]*A[1][1] - A[0][1]*A[1][0];
    double disc = m * m - p;
    double l1 = m + std::sqrt(disc);
    double l2 = m - std::sqrt(disc);
    std::cout << "3B1B Mean-Product: m=" << m << ", p=" << p
              << " => lambda_1=" << l1 << ", lambda_2=" << l2 << "\\n";

    // 2. Power Iteration for Dominant Eigenvector (Markov Steady State)
    Vec2 v = {1.0, 0.0};
    for (int step = 0; step < 25; ++step) {
        Vec2 Av = {A[0][0]*v[0] + A[0][1]*v[1], A[1][0]*v[0] + A[1][1]*v[1]};
        double sum = Av[0] + Av[1]; // L1 probability normalization
        v = {Av[0] / sum, Av[1] / sum};
    }
    std::cout << "Markov Steady-State Eigenvector (lambda=1): ["
              << v[0] << ", " << v[1] << "]^T\\n";

    // 3. Change of Basis B^-1 A B verification
    Mat2 B = {{{2.0, -1.0}, {1.0, 1.0}}};
    Mat2 A_B = change_of_basis(A, B);
    std::cout << "Trace Invariance: tr(A)=" << (A[0][0] + A[1][1])
              << " == tr(B^-1 A B)=" << (A_B[0][0] + A_B[1][1]) << "\\n";
    return 0;
}`,
      annotations: [
        {
          lines: '21-24',
          title: '3Blue1Brown Ch. 13 Change-of-Basis Sandwich B^-1 A B',
          explanation:
            'Translates a 2x2 transformation matrix A from standard coordinates into custom basis B.',
        },
        {
          lines: '30-35',
          title: '3Blue1Brown Ch. 15 Mean-Product Eigenvalue Trick',
          explanation:
            'Computes the trace mean m = (a+d)/2 and determinant product p = ad - bc to evaluate lambda_1 and lambda_2 without expanding a quadratic polynomial.',
        },
        {
          lines: '40-45',
          title: 'Power Iteration Converging to Markov Steady State',
          explanation:
            'Repeated multiplication by A dampens the lambda_2 = 0.5 mode by (0.5)^25 and isolates the lambda_1 = 1 steady-state eigenvector [0.6, 0.4]^T.',
        },
      ],
    },
    {
      language: 'python',
      label: 'Python Eigenbasis Diagonalizer (A = S Lambda S^-1) & PageRank Solver',
      filename: 'eigen_basis_pagerank.py',
      compilerNotes: 'Run with: python3 eigen_basis_pagerank.py',
      code: `import numpy as np

def eigen_2x2_mean_product(A: np.ndarray) -> dict:
    a, b, c, d = A[0, 0], A[0, 1], A[1, 0], A[1, 1]
    m = 0.5 * (a + d)
    p = a * d - b * c
    disc = m * m - p
    if disc < 0:
        return {"complex": True, "m": m, "imag": np.sqrt(-disc)}
    root = np.sqrt(disc)
    return {"complex": False, "lambda_1": m + root, "lambda_2": m - root}

def fast_power_via_diagonalization(S: np.ndarray, lambdas: np.ndarray, k: int) -> np.ndarray:
    # A^k = S @ diag(lambda^k) @ S^-1
    Lambda_k = np.diag(lambdas ** k)
    return S @ Lambda_k @ np.linalg.inv(S)

def power_iteration_markov(A: np.ndarray, steps: int = 40) -> np.ndarray:
    n = A.shape[0]
    v = np.ones(n, dtype=float) / n
    for _ in range(steps):
        v = A @ v
        v /= np.sum(v)
    return v

if __name__ == "__main__":
    A = np.array([[0.8, 0.3], [0.2, 0.7]])
    eig = eigen_2x2_mean_product(A)
    print("3B1B Mean-Product Eigenvalues:", eig)

    S = np.array([[3.0, 1.0], [2.0, -1.0]])
    lambdas = np.array([1.0, 0.5])
    A_50 = fast_power_via_diagonalization(S, lambdas, 50)
    u_0 = np.array([100.0, 0.0])
    print("Fast Diagonalized A^50 @ u_0 =", np.round(A_50 @ u_0, 4))
    print("Power Iteration Steady State =", np.round(power_iteration_markov(A) * 100, 4))`,
      annotations: [
        {
          lines: '13-16',
          title: 'Fast Matrix Powers via Diagonalization S Lambda^k S^-1',
          explanation:
            'Computes A^k in O(1) matrix multiplications by raising the scalar eigenvalues to the k-th power inside the eigenbasis.',
        },
        {
          lines: '18-24',
          title: 'PageRank / Markov Power Iteration',
          explanation:
            'Iteratively applies v <- A @ v normalized to L1 sum 1.0 to extract the dominant lambda_1 = 1 steady-state probability distribution.',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch22-q1',
      number: 1,
      title: '3Blue1Brown Ch. 15 Mean-Product Eigenvalue Shortcut',
      category: '2×2 Eigenvalue Calculation',
      prompt:
        'Use the 3Blue1Brown Mean-Product formula ($m = \\frac{\\text{tr}(A)}{2}$, $p = \\det(A)$, $\\lambda = m \\pm \\sqrt{m^2 - p}$) to find the two eigenvalues of $A = \\begin{bmatrix} 5 & 3 \\\\ 2 & 4 \\end{bmatrix}$. Enter the two eigenvalues in descending order `[lambda_1, lambda_2]`.',
      placeholder: 'e.g., [7, 2]',
      expectedKeywords: ['7', '2'],
      acceptedAnswers: ['[7, 2]', '[7,2]', '7, 2', '(7, 2)', '7 and 2'],
      hint1: {
        title: 'Hint 1: Compute the Trace Mean m and Determinant Product p',
        nudge:
          'The diagonal entries are $5$ and $4$, so $\\text{tr}(A) = 9 \\implies m = 4.5$. The determinant is $p = 5(4) - 3(2) = 20 - 6 = 14$.',
      },
      hint2: {
        title: 'Hint 2: Evaluate m +/- sqrt(m^2 - p)',
        skeleton:
          'We need two numbers that add to $\\text{tr}(A) = 9$ and multiply to $\\det(A) = 14$! Or compute $4.5 \\pm \\sqrt{20.25 - 14} = 4.5 \\pm \\sqrt{6.25} = 4.5 \\pm 2.5$.',
        latex: '\\lambda_{1,2} = 4.5 \\pm 2.5 \\implies \\lambda_1 = 7,\\; \\lambda_2 = 2',
      },
      fullSolution: {
        explanation:
          'With mean $m = 4.5$ and product $p = 14$, $\\sqrt{m^2 - p} = \\sqrt{20.25 - 14} = 2.5$. Thus $\\lambda_1 = 4.5 + 2.5 = 7$ and $\\lambda_2 = 4.5 - 2.5 = 2$. Check: $7 + 2 = 9 = \\text{tr}(A)$ and $7 \\times 2 = 14 = \\det(A)$.',
        latex: '\\lambda_1 = 7, \\qquad \\lambda_2 = 2',
        finalValue: '[7, 2]',
      },
    },
    {
      id: 'ch22-q2',
      number: 2,
      title: 'Translating a Vector From Custom Basis B to Standard Coordinates',
      category: 'Change of Basis (3B1B Ch. 13)',
      prompt:
        'Suppose a custom basis has basis vectors $\\vec{b}_1 = (3, 1)^T$ and $\\vec{b}_2 = (-1, 2)^T$, so $B = \\begin{bmatrix} 3 & -1 \\\\ 1 & 2 \\end{bmatrix}$. If a vector has coordinates $[\\vec{v}]_B = (2, 1)^T$ in Basis $B$, what are its coordinates in our standard coordinate system $\\vec{v}_{\\text{std}} = B [\\vec{v}]_B$? (Enter as `[x, y]`).',
      placeholder: 'e.g., [5, 4]',
      expectedKeywords: ['5', '4'],
      acceptedAnswers: ['[5, 4]', '[5,4]', '(5, 4)', '5, 4'],
      hint1: {
        title: 'Hint 1: Interpret [v]_B = (2, 1)^T as a Linear Combination of b_1 and b_2',
        nudge:
          'Saying $[\\vec{v}]_B = (2, 1)^T$ means $\\vec{v} = 2\\vec{b}_1 + 1\\vec{b}_2$.',
      },
      hint2: {
        title: 'Hint 2: Multiply B * [2, 1]^T',
        skeleton:
          '$\\vec{v}_{\\text{std}} = 2 [3, 1]^T + 1 [-1, 2]^T = [6 - 1,\\; 2 + 2]^T$.',
        latex: '\\vec{v}_{\\text{std}} = \\begin{bmatrix} 3 & -1 \\\\ 1 & 2 \\end{bmatrix} \\begin{bmatrix} 2 \\\\ 1 \\end{bmatrix} = \\begin{bmatrix} 5 \\\\ 4 \\end{bmatrix}',
      },
      fullSolution: {
        explanation:
          'Multiplying by $B = [\\vec{b}_1 \\mid \\vec{b}_2]$ translates from Basis-$B$ coordinates into standard coordinates: $\\vec{v}_{\\text{std}} = 2(3, 1)^T + 1(-1, 2)^T = (5, 4)^T$.',
        latex: 'B[\\vec{v}]_B = \\begin{bmatrix} 5 \\\\ 4 \\end{bmatrix}',
        finalValue: '[5, 4]',
      },
    },
    {
      id: 'ch22-q3',
      number: 3,
      title: 'Finding a Missing Eigenvalue From Trace & Determinant Invariants',
      category: 'Trace & Determinant Laws',
      prompt:
        'A $3 \\times 3$ matrix $A = \\begin{bmatrix} 2 & 1 & 1 \\\\ 1 & 2 & 1 \\\\ 1 & 1 & 2 \\end{bmatrix}$ has eigenvalues $\\lambda_1 = 1$ and $\\lambda_2 = 1$. Using the trace invariant $\\lambda_1 + \\lambda_2 + \\lambda_3 = \\text{tr}(A)$, what is the third eigenvalue $\\lambda_3$?',
      placeholder: 'Enter a single number',
      expectedKeywords: ['4'],
      acceptedAnswers: ['4', '+4', '4.0', 'lambda_3=4'],
      hint1: {
        title: 'Hint 1: Compute the Trace tr(A) From the Main Diagonal',
        nudge:
          'Add the diagonal entries of $A$: $\\text{tr}(A) = 2 + 2 + 2 = 6$.',
      },
      hint2: {
        title: 'Hint 2: Solve 1 + 1 + lambda_3 = 6',
        skeleton:
          '$\\lambda_3 = \\text{tr}(A) - (\\lambda_1 + \\lambda_2) = 6 - 2$.',
        latex: '1 + 1 + \\lambda_3 = 6 \\implies \\lambda_3 = 4',
      },
      fullSolution: {
        explanation:
          'The sum of the eigenvalues always equals the trace $\\text{tr}(A) = 2 + 2 + 2 = 6$. Since $\\lambda_1 = 1$ and $\\lambda_2 = 1$, we have $\\lambda_3 = 6 - 2 = 4$ (with eigenvector $(1, 1, 1)^T$, since every row sums to $4$).',
        latex: '\\lambda_3 = \\text{tr}(A) - \\lambda_1 - \\lambda_2 = 6 - 1 - 1 = 4',
        finalValue: '4',
      },
    },
    {
      id: 'ch22-q4',
      number: 4,
      title: 'Computing the Steady-State Probability Vector of a Markov Matrix',
      category: 'Markov Chains & Steady State',
      prompt:
        'Consider the $2 \\times 2$ Markov transition matrix $A = \\begin{bmatrix} 0.9 & 0.2 \\\\ 0.1 & 0.8 \\end{bmatrix}$. Find the steady-state probability vector $\\vec{x}_1 = [p_1, p_2]^T$ satisfying $A\\vec{x}_1 = \\vec{x}_1$ ($\\lambda_1 = 1$) normalized so that $p_1 + p_2 = 1$. (Enter as decimals or fractions `[p1, p2]`, e.g. `[2/3, 1/3]`).',
      placeholder: 'e.g., [2/3, 1/3]',
      expectedKeywords: ['2/3', '1/3'],
      acceptedAnswers: [
        '[2/3, 1/3]',
        '[2/3,1/3]',
        '(2/3, 1/3)',
        '2/3, 1/3',
        '[0.67, 0.33]',
        '[0.667, 0.333]',
      ],
      hint1: {
        title: 'Hint 1: Set Up (A - I)x_1 = 0',
        nudge:
          'Subtract $1$ from the diagonal: $A - I = \\begin{bmatrix} -0.1 & 0.2 \\\\ 0.1 & -0.2 \\end{bmatrix}$. Row 1 says $-0.1 p_1 + 0.2 p_2 = 0 \\implies p_1 = 2 p_2$.',
      },
      hint2: {
        title: 'Hint 2: Normalize So That p_1 + p_2 = 1',
        skeleton:
          'Since $p_1 = 2 p_2$ and $p_1 + p_2 = 1$, we have $3 p_2 = 1 \\implies p_2 = 1/3$ and $p_1 = 2/3$.',
        latex: '\\vec{x}_1 = \\begin{bmatrix} 2/3 \\\\ 1/3 \\end{bmatrix}',
      },
      fullSolution: {
        explanation:
          'Solving $(A - I)\\vec{x}_1 = \\vec{0}$ gives $-0.1 p_1 + 0.2 p_2 = 0 \\implies p_1 = 2 p_2$. Normalizing so $p_1 + p_2 = 1$ yields $[2/3, 1/3]^T$.',
        latex: '(A - I)\\begin{bmatrix} 2/3 \\\\ 1/3 \\end{bmatrix} = \\begin{bmatrix} -0.1 & 0.2 \\\\ 0.1 & -0.2 \\end{bmatrix} \\begin{bmatrix} 2/3 \\\\ 1/3 \\end{bmatrix} = \\begin{bmatrix} 0 \\\\ 0 \\end{bmatrix}',
        finalValue: '[2/3, 1/3]',
      },
    },
    {
      id: 'ch22-q5',
      number: 5,
      title: 'Fast Matrix Power Evaluation Using the Eigenbasis',
      category: 'Diagonalization A = S Lambda S^-1',
      prompt:
        'Suppose $\\vec{v} = (3, 1)^T$ is an eigenvector of $A$ with eigenvalue $\\lambda = 2$, and $\\vec{w} = (1, 2)^T$ is an eigenvector of $A$ with eigenvalue $\\lambda = -1$. If $\\vec{u}_0 = \\vec{v} + \\vec{w} = (4, 3)^T$, what is $A^4 \\vec{u}_0$? (Enter as `[x, y]`).',
      placeholder: 'e.g., [49, 18]',
      expectedKeywords: ['49', '18'],
      acceptedAnswers: ['[49, 18]', '[49,18]', '(49, 18)', '49, 18'],
      hint1: {
        title: 'Hint 1: Apply A^4 Separately to Each Eigenvector Component',
        nudge:
          'Because $A\\vec{v} = 2\\vec{v}$, applying $A$ four times gives $A^4 \\vec{v} = 2^4 \\vec{v} = 16\\vec{v}$. Similarly, $A^4 \\vec{w} = (-1)^4 \\vec{w} = 1\\vec{w}$.',
      },
      hint2: {
        title: 'Hint 2: Add 16 * v + 1 * w',
        skeleton:
          '$A^4 \\vec{u}_0 = 16 [3, 1]^T + 1 [1, 2]^T = [48 + 1,\\; 16 + 2]^T$.',
        latex: 'A^4(\\vec{v} + \\vec{w}) = 2^4 \\begin{bmatrix} 3 \\\\ 1 \\end{bmatrix} + (-1)^4 \\begin{bmatrix} 1 \\\\ 2 \\end{bmatrix} = \\begin{bmatrix} 49 \\\\ 18 \\end{bmatrix}',
      },
      fullSolution: {
        explanation:
          'By linearity and the eigenvector property $A^k \\vec{x}_i = \\lambda_i^k \\vec{x}_i$, we have $A^4(\\vec{v} + \\vec{w}) = 2^4 \\vec{v} + (-1)^4 \\vec{w} = 16(3, 1)^T + 1(1, 2)^T = (49, 18)^T$.',
        latex: 'A^4 \\vec{u}_0 = 16 \\begin{bmatrix} 3 \\\\ 1 \\end{bmatrix} + \\begin{bmatrix} 1 \\\\ 2 \\end{bmatrix} = \\begin{bmatrix} 49 \\\\ 18 \\end{bmatrix}',
        finalValue: '[49, 18]',
      },
    },
    {
      id: 'ch22-q6',
      number: 6,
      title: 'Why Similar Matrices A and B^-1 A B Share the Exact Same Eigenvalues',
      category: 'Similarity & Invariants',
      prompt:
        'Suppose $A$ has eigenvalues $\\lambda_1 = 5$ and $\\lambda_2 = -2$, and $B$ is any invertible $2 \\times 2$ Change-of-Basis matrix. What are the eigenvalues of the similar matrix $M = B^{-1} A B$, and if $\\vec{x}$ is an eigenvector of $A$, what is the corresponding eigenvector of $M$? (Enter `5 and -2, B^-1 x`).',
      placeholder: 'Enter: 5 and -2, B^-1 x',
      expectedKeywords: ['5', '-2', 'B^-1'],
      acceptedAnswers: [
        '5 and -2, B^-1 x',
        '5, -2, B^-1 x',
        '[5, -2], B^-1 x',
        '5 and -2, B^-1*x',
      ],
      hint1: {
        title: 'Hint 1: Test M * (B^-1 x) Directly',
        nudge:
          'Multiply $M = B^{-1} A B$ by the vector $B^{-1} \\vec{x}$: $(B^{-1} A B)(B^{-1} \\vec{x}) = B^{-1} A (B B^{-1}) \\vec{x} = B^{-1} (A\\vec{x})$.',
      },
      hint2: {
        title: 'Hint 2: Substitute A x = lambda x',
        skeleton:
          'Since $A\\vec{x} = \\lambda\\vec{x}$, we get $M (B^{-1}\\vec{x}) = B^{-1}(\\lambda\\vec{x}) = \\lambda (B^{-1}\\vec{x})$! Thus $\\lambda$ is unchanged ($5$ and $-2$), and the eigenvector in Basis $B$ is $B^{-1}\\vec{x}$.',
        latex: '(B^{-1} A B)(B^{-1}\\vec{x}) = \\lambda (B^{-1}\\vec{x})',
      },
      fullSolution: {
        explanation:
          'Similar matrices represent the same transformation in different coordinate systems, so their eigenvalues are identical ($5$ and $-2$), while the eigenvector coordinates translate into Basis $B$ via $B^{-1}\\vec{x}$.',
        latex: 'M(B^{-1}\\vec{x}) = B^{-1}A\\vec{x} = \\lambda(B^{-1}\\vec{x})',
        finalValue: '5 and -2, B^-1 x',
      },
    },
  ],
  miniProject: {
    title: 'Eigenbasis Diagonalizer, Markov Steady-State Predictor & Basis-Space Converter',
    tagline:
      'Build a C++20 / Python linear algebra engine that computes 2×2 eigenpairs via the 3B1B Mean-Product shortcut, evaluates fast powers A^k = S Lambda^k S^-1, finds Markov steady states via Power Iteration, and translates transforms via B^-1 A B.',
    overview:
      'In this project, you will combine all four pillars of Chapter 22 into a single diagnostic tool: (1) computing exact $2 \\times 2$ eigenvalues and eigenvectors (detecting complex rotation modes and defective shears), (2) verifying $A = S\\Lambda S^{-1}$ and computing high powers $A^{50}\\vec{u}_0$ in $O(1)$ time, (3) running Power Iteration on a $3 \\times 3$ Markov / PageRank network to verify convergence to the $\\lambda_1 = 1$ eigenvector, and (4) converting 2D transformations between Standard Space and a custom Coordinate Basis $B$ via $B^{-1} A B$.',
    specifications: [
      'Implement `solve_eigen_2x2(A)` using the 3Blue1Brown Mean-Product shortcut $m = \\text{tr}(A)/2$, $p = \\det(A)$, $\\lambda = m \\pm \\sqrt{m^2 - p}$, classifying real distinct, complex conjugate ($m^2 < p$), and defective repeated eigenvalues.',
      'Construct the eigenvector matrix $S = [\\vec{x}_1 \\mid \\vec{x}_2]$ for diagonalizable matrices, verify $\\|A S - S \\Lambda\\| < 10^{-9}$, and evaluate $A^k \\vec{u}_0 = S \\Lambda^k S^{-1} \\vec{u}_0$.',
      'Implement `power_iteration(A, steps)` to extract the dominant $\\lambda_1 = 1$ steady-state eigenvector of a Markov transition matrix.',
      'Implement `change_of_basis_sandwich(A, B)` computing $A_B = B^{-1} A B$ and verify $\\text{tr}(A_B) = \\text{tr}(A)$ and $\\det(A_B) = \\det(A)$.',
    ],
    cppStarterCode: `#include <iostream>
#include <array>
#include <cmath>
#include <iomanip>

using Mat2 = std::array<std::array<double, 2>, 2>;
using Vec2 = std::array<double, 2>;

int main() {
    // Markov Transition Matrix A and Custom Basis B
    Mat2 A = {{{0.8, 0.3}, {0.2, 0.7}}};
    Mat2 B = {{{2.0, -1.0}, {1.0, 1.0}}};
    Vec2 u0 = {100.0, 0.0};

    // TODO:
    // 1. Compute eigenvalues lambda_1, lambda_2 via 3B1B Mean-Product formula
    // 2. Extract eigenvectors S = [x_1 | x_2] and verify A == S * Lambda * S^-1
    // 3. Compute u_50 = S * Lambda^50 * S^-1 * u0 and compare against Power Iteration
    // 4. Compute A_B = B^-1 * A * B and verify trace & determinant invariance

    std::cout << "Ready to run Eigenbasis & Change-of-Basis Engine!\\n";
    return 0;
}`,
    pythonStarterCode: `import numpy as np

A = np.array([[0.8, 0.3], [0.2, 0.7]])
B = np.array([[2.0, -1.0], [1.0, 1.0]])
u0 = np.array([100.0, 0.0])

# TODO:
# 1. Implement 3B1B Mean-Product eigenvalue solver (m = tr(A)/2, p = det(A))
# 2. Construct eigenvector matrix S and verify max |A @ S - S @ Lambda| < 1e-9
# 3. Compute u_50 = S @ (Lambda**50) @ np.linalg.inv(S) @ u0 and compare with Power Iteration
# 4. Compute A_B = np.linalg.inv(B) @ A @ B and verify trace/det/eigenvalue invariance
print("Trace of A:", np.trace(A))`,
    testCases: [
      {
        id: 'ch22-tc1',
        input: 'Symmetric matrix A = [[4, 2], [2, 1]]',
        expectedOutput: 'm = 2.5, p = 0 -> lambda_1 = 5, lambda_2 = 0; orthogonal eigenvectors x_1 = [2, 1]^T, x_2 = [-1, 2]^T',
        rationale:
          'Verifies 3B1B Mean-Product formula and orthogonal eigenvectors of a symmetric matrix.',
      },
      {
        id: 'ch22-tc2',
        input: 'Markov matrix A = [[0.8, 0.3], [0.2, 0.7]] with u_0 = [100, 0]^T at k = 50',
        expectedOutput: 'lambda_1 = 1.0, lambda_2 = 0.5; u_50 = [60.0000, 40.0000]^T matching Power Iteration steady state',
        rationale:
          'Verifies fast diagonalized power S Lambda^50 S^-1 u_0 matches Markov steady-state equilibrium.',
      },
      {
        id: 'ch22-tc3',
        input: 'Change of Basis A_B = B^-1 A B with A = [[0, -1], [1, 0]] and B = [[2, -1], [1, 1]]',
        expectedOutput: 'A_B = [[1/3, -2/3], [5/3, -1/3]], tr(A_B) = 0 = tr(A), det(A_B) = 1 = det(A)',
        rationale:
          'Verifies 3B1B Chapter 13 basis translation sandwich and similarity invariants.',
      },
      {
        id: 'ch22-tc4',
        input: 'Defective shear A = [[2, 3], [0, 2]] and 90° rotation R = [[0, -1], [1, 0]]',
        expectedOutput: 'Shear flagged as DEFECTIVE (AM=2, GM=1); Rotation flagged as COMPLEX (lambda = +/- 1i)',
        rationale:
          'Verifies proper detection of complex discriminant m^2 < p and rank-deficient repeated eigenvalues.',
      },
    ],
    verificationChecklist: [
      {
        id: 'ch22-chk1',
        label: '3Blue1Brown Mean-Product Formula (`m = tr(A)/2, p = det(A)`)',
        verificationDetail:
          'Confirm `m^2 - p < 0` cleanly branches to complex conjugate eigenvalues without `NaN` square roots.',
      },
      {
        id: 'ch22-chk2',
        label: 'Eigenbasis Factorization Verification (`A * S == S * Lambda`)',
        verificationDetail:
          'Confirm each extracted eigenvector column `x_i` of `S` satisfies `||A * x_i - lambda_i * x_i|| < 1e-9`.',
      },
      {
        id: 'ch22-chk3',
        label: 'Fast Diagonalized Power `S * Lambda^k * S^-1` vs. Power Iteration',
        verificationDetail:
          'Confirm `S * Lambda^50 * S^-1 * u_0` matches the normalized $\\lambda_1 = 1$ Markov steady-state vector.',
      },
      {
        id: 'ch22-chk4',
        label: 'Change-of-Basis Similarity Invariance (`tr(B^-1 A B) == tr(A)`)',
        verificationDetail:
          'Confirm `A` and `B^-1 A B` share identical trace, determinant, and eigenvalues.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 22 Boss Gate: The 3Blue1Brown & MIT 18.06 Eigenvalues & Change of Basis Examiner',
    examinerPersona:
      'You are Grant Sanderson (3Blue1Brown) alongside Professor Gilbert Strang (MIT 18.06 Linear Algebra). You test whether the student understands Change of Basis ($\\vec{v}_{\\text{std}} = B[\\vec{v}]_B$ and the similarity sandwich $A_B = B^{-1}AB$), the geometric meaning of eigenvectors ($A\\vec{v} = \\lambda\\vec{v}$ staying on their own span line), the characteristic equation $\\det(A - \\lambda I) = 0$ and 3B1B\'s Mean-Product Shortcut $\\lambda = m \\pm \\sqrt{m^2 - p}$, Diagonalization $A = S\\Lambda S^{-1}$ for fast matrix powers $A^k$, and Markov steady-state vectors ($\\lambda_1 = 1$).',
    syllabusTopics: [
      '3Blue1Brown Chapter 13 Change of Basis: coordinate translation $B[\\vec{v}]_B = \\vec{v}_{\\text{std}}$ and transformation similarity sandwich $A_B = B^{-1} A B$',
      '3Blue1Brown Chapter 14 & MIT 18.06 Lecture 21: Eigenvectors ($A\\vec{v} = \\lambda\\vec{v}$), Characteristic Equation $\\det(A - \\lambda I) = 0$, and Null Space $N(A - \\lambda I)$',
      'Trace ($\\sum \\lambda_i = \\text{tr}(A)$) & Determinant ($\\prod \\lambda_i = \\det(A)$) Invariants and 3B1B Chapter 15’s Mean-Product Shortcut $\\lambda = m \\pm \\sqrt{m^2 - p}$',
      'Diagonalization $A = S\\Lambda S^{-1}$, Fast Matrix Powers $A^k = S\\Lambda^k S^{-1}$, Complex Rotation Eigenvalues, and Defective Shear Matrices ($GM < AM$)',
      'Markov Transition Matrices (columns sum to $1$, steady-state eigenvalue $\\lambda_1 = 1$) and Power Iteration',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Ask the student to: (a) explain **why the Change-of-Basis transformation sandwich $A_B = B^{-1} A B$ is ordered with $B$ on the right and $B^{-1}$ on the left** (tracing what happens to an input vector $[\\vec{v}]_B$ step by step), AND (b) explain **how diagonalization $S^{-1} A S = \\Lambda$ is literally a Change of Basis into the eigenvector coordinate system $S$** (and why a 2D shear matrix is defective and cannot be diagonalized).',
      q2CalculationFocus:
        'Provide an unseen $2 \\times 2$ matrix $A$ with clean integer eigenvalues (different from the lesson examples). Ask the student to: (a) compute the eigenvalues $\\lambda_1, \\lambda_2$ using the **3Blue1Brown Mean-Product Shortcut** ($m = \\text{tr}(A)/2,\\; p = \\det(A)$) and verify $\\lambda_1 + \\lambda_2 = \\text{tr}(A)$ and $\\lambda_1 \\lambda_2 = \\det(A)$, (b) find the eigenvectors $\\vec{x}_1, \\vec{x}_2$ from $N(A - \\lambda_i I)$, and (c) write down the diagonalization $A = S\\Lambda S^{-1}$.',
      q3AppliedScenarioFocus:
        'Provide an unseen $2 \\times 2$ **Markov transition matrix** $A$ (columns summing to $1$) and an initial population vector $\\vec{u}_0$. Ask the student to: (a) explain why $\\lambda_1 = 1$ is guaranteed to be an eigenvalue and find $\\lambda_2$ immediately from $\\text{tr}(A)$, and (b) find the exact long-term **steady-state vector $\\vec{u}_\\infty = \\lim_{k \\to \\infty} A^k \\vec{u}_0$** by solving $(A - I)\\vec{x}_1 = \\vec{0}$ and scaling to match the total initial population.',
    },
    gradingRubric: [
      'Award full credit on Q1 if the student clearly explains the right-to-left 3-step translation (B from Basis B to Standard, A transforms in Standard, B^-1 translates back to Basis B) AND connects S^-1 A S = Lambda to changing basis into the eigenvectors (noting defective matrices lack n independent eigenvectors).',
      'Award full credit on Q2 if the student computes m, p, lambda_1, lambda_2 accurately, extracts valid non-zero null-space eigenvectors x_1, x_2, and places them as columns of S with matching diagonal entries in Lambda.',
      'Award full credit on Q3 if the student uses column-sum conservation to justify lambda_1 = 1, finds lambda_2 = tr(A) - 1, and computes the correctly normalized steady-state eigenvector u_infinity.',
    ],
  },
};
