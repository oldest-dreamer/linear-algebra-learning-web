import { ChapterContent } from '../../types/curriculum';
import { getChapterMeta } from '../curriculumMap';

export const ch18Content: ChapterContent = {
  meta: getChapterMeta(18)!,
  videoEmbed: {
    title: 'Inverse matrices, column space and null space | Chapter 7, Essence of linear algebra',
    author: '3Blue1Brown (Grant Sanderson) + MIT 18.06 Unit I (Prof. Gilbert Strang)',
    embedUrl: 'https://www.youtube.com/embed/uQhTuRlWMxw',
    watchNotes:
      'Watch Grant Sanderson reveal the geometric meaning of solving A·x = b: matrix A warps space, and solving for x means playing the inverse transformation A⁻¹ to "un-warp" space! Pay special attention to what happens when det(A) = 0: space squishes onto a lower-dimensional Column Space, and a whole line of vectors (the Null Space) gets crushed into the zero vector.',
  },
  overview:
    'Welcome to Step 2B of Track B! In Chapters 6 through 9, we explored vectors, basis, $2\\times 2$ matrix transformations, determinants, and dot/cross products. Now we merge 3Blue1Brown\'s visual geometry (Chapter 7) with **MIT 18.06 Linear Algebra Unit I (Professor Gilbert Strang)** to answer the central computational problem of science, engineering, 3D graphics, and physics: **How do we systematically solve $A\\vec{x} = \\vec{b}$ and invert $n\\times n$ matrices at scale?** You will master Strang\'s Row Picture vs. Column Picture, systematic Gaussian Elimination via pivots and multipliers ($\\ell_{ij} = a_{ij}/\\text{pivot}$), Elimination Matrices ($E_{ij}$) and Permutation Matrices ($P$), why $A = LU$ (and $PA = LU$) factorization stores the exact multipliers $\\ell_{ij}$ inside $L$ with zero cross-term interference, why factoring $A = LU$ once in $\\frac{1}{3}n^3$ operations lets you solve thousands of right-hand sides in $O(n^2)$ via Forward and Back Substitution, how Gauss-Jordan Elimination ($[A \\mid I] \\to [I \\mid A^{-1}]$) and the reverse-order law $(AB)^{-1} = B^{-1}A^{-1}$ work, and how DaVinci Resolve and After Effects use $3\\times 3$ matrix inverses to transform between color spaces (Rec.709 $\\leftrightarrow$ ACES / CIE XYZ) and parent/child layer spaces.',
  learningObjectives: [
    'Contrast Gilbert Strang\'s Row Picture (intersection of hyperplanes) against the Column Picture (finding weights $x_1, \\dots, x_n$ that combine the columns of $A$ to hit $\\vec{b}$) for $A\\vec{x} = \\vec{b}$.',
    'Execute Gaussian Elimination on $3\\times 3$ and $n\\times n$ systems by identifying pivots, computing multipliers $\\ell_{ij} = a_{ij}/u_{jj}$, reducing $A \\to U$, and solving $U\\vec{x} = \\vec{c}$ via Back Substitution.',
    'Express row operations as left multiplication by Elimination Matrices $E_{ij}$ and row swaps as Permutation Matrices $P_{ij}$, and prove why $(E_{32}E_{31}E_{21})^{-1} = E_{21}^{-1}E_{31}^{-1}E_{32}^{-1} = L$ places the raw multipliers $+\\ell_{ij}$ cleanly into $L$ without cross-term contamination.',
    'Factor matrices into $A = LU$ and $PA = LU$ (with Partial Pivoting for zero pivots and numerical stability) and solve $A\\vec{x} = \\vec{b}$ in two $O(n^2)$ triangular steps: Forward Substitution ($L\\vec{c} = P\\vec{b}$) and Back Substitution ($U\\vec{x} = \\vec{c}$).',
    'Compute the inverse $A^{-1}$ of an invertible $3\\times 3$ matrix via Gauss-Jordan Elimination $[A \\mid I] \\to [I \\mid A^{-1}]$, apply the reverse-order law $(AB)^{-1} = B^{-1}A^{-1}$, and explain why numerical software solves $LU\\vec{x} = \\vec{b}$ instead of computing $A^{-1}$ explicitly.',
    'Diagnose singular matrices ($\\det(A) = 0$, fewer than $n$ pivots) both algebraically (a zero row in $U$ yielding $0 = \\text{nonzero}$ [0 solutions] or $0 = 0$ [$\\infty$ solutions]) and geometrically (space collapsing onto the Column Space $C(A)$ while the Null Space $N(A)$ crushes to $\\vec{0}$).',
  ],
  sections: [
    {
      id: 'ch18-sec1',
      title: '1. The Geometry of Ax = b (MIT 18.06 Lecture 1): The Row Picture vs. The Column Picture',
      summary:
        'Every linear system Ax = b can be viewed either as n intersecting planes (Row Picture) or as a linear combination of the columns of A reaching target vector b (Column Picture).',
      paragraphs: [
        'Professor Gilbert Strang opens **MIT 18.06 Lecture 1** with the fundamental equation of linear algebra: **$A\\vec{x} = \\vec{b}$**. Consider a concrete $3\\times 3$ system (Strang\'s classic Lecture 2 example):\n$$\\begin{bmatrix} 2 & 1 & 1 \\\\ 4 & -6 & 0 \\\\ -2 & 7 & 2 \\end{bmatrix} \\begin{bmatrix} x_1 \\\\ x_2 \\\\ x_3 \\end{bmatrix} = \\begin{bmatrix} 5 \\\\ -2 \\\\ 9 \\end{bmatrix}$$\nThere are two complementary geometric ways to visualize this system:\n1. **The Row Picture (One Equation at a Time):** Each of the 3 rows ($2x_1 + x_2 + x_3 = 5$, etc.) defines a flat 2D **plane** in 3D space $\\mathbb{R}^3$. Two non-parallel planes intersect in a 1D line; all three planes intersect at a single point $\\vec{x} = (1, 1, 2)^T$. While easy to draw in 2D (two intersecting lines), visualizing 3 or 10 intersecting hyperplanes in your head is nearly impossible!\n2. **The Column Picture (All Equations at Once — Strang & 3Blue1Brown\'s Favorite View):** Rewrite $A\\vec{x} = \\vec{b}$ as a **linear combination of the three column vectors** of $A$:\n$$x_1 \\begin{bmatrix} 2 \\\\ 4 \\\\ -2 \\end{bmatrix} + x_2 \\begin{bmatrix} 1 \\\\ -6 \\\\ 7 \\end{bmatrix} + x_3 \\begin{bmatrix} 1 \\\\ 0 \\\\ 2 \\end{bmatrix} = \\begin{bmatrix} 5 \\\\ -2 \\\\ 9 \\end{bmatrix}$$',
        'In the **Column Picture**, the question *"Does $A\\vec{x} = \\vec{b}$ have a solution for every right-hand side $\\vec{b}$?"* becomes immediately geometric: **Do the columns of $A$ span all of $\\mathbb{R}^3$?**\n- **Case 1 (Invertible / Full Rank — 3 Independent Columns):** The columns span all of 3D space (their **Column Space $C(A) = \\mathbb{R}^3$**). No matter where you drag $\\vec{b}$, there is **one unique combination** $\\vec{x} = A^{-1}\\vec{b}$ (Here $x_1 = 1, x_2 = 1, x_3 = 2$ gives $1(2,4,-2)^T + 1(1,-6,7)^T + 2(1,0,2)^T = (5,-2,9)^T$).\n- **Case 2 (Singular / Rank Deficient — Coplanar or Collinear Columns):** If column 3 is a combination of columns 1 and 2, all three columns lie flat on the same 2D plane (or 1D line)! Then $A$ squishes 3D space flat onto that plane. Any target $\\vec{b}$ lying **off** that plane has **zero solutions**, and any $\\vec{b}$ lying **on** that plane can be reached in **infinitely many ways**!',
      ],
      keyFormulas: [
        {
          label: 'The Column Picture of Matrix-Vector Multiplication Ax = b',
          latex: 'A\\vec{x} = x_1 \\vec{a}_{:,1} + x_2 \\vec{a}_{:,2} + \\dots + x_n \\vec{a}_{:,n} = \\vec{b} \\iff \\vec{b} \\in \\text{Span}(\\vec{a}_{:,1}, \\dots, \\vec{a}_{:,n}) = C(A)',
          explanation:
            'A system Ax = b is solvable if and only if the target vector b lies inside the Column Space C(A) spanned by the columns of A.',
        },
      ],
      realWorldCallout: {
        domain: '3D Raycasting & After Effects 2D/3D Layer Hit-Testing',
        headline: 'Why Every Mouse Click on an After Effects Layer Solves A·x = b',
        body: 'When you click at screen pixel $\\vec{b} = (x_{\\text{screen}}, y_{\\text{screen}}, 1)^T$ in the After Effects Composition viewport, the layer\'s $3\\times 3$ transform matrix $A$ maps local layer coordinates $\\vec{x}$ to screen coordinates $\\vec{b} = A\\vec{x}$. Finding which local pixel on the layer you clicked requires reversing the transformation: $\\vec{x} = A^{-1}\\vec{b}$!',
      },
      interactivePrompt:
        'In Tab 2 ("Visual Matrix Inverse & Singularity") of the EliminationLuLab above, drag the blue target vector `b` around the 2D canvas and scrub between "Play A Forward" and "Apply Inverse A⁻¹" to watch $\\vec{x} = A^{-1}\\vec{b}$ geometrically!',
    },
    {
      id: 'ch18-sec2',
      title: '2. Systematic Gaussian Elimination: Pivots, Multipliers (l_ij), Elimination Matrices (E_ij) & Back Substitution',
      summary:
        'Gaussian elimination zeroes out entries below each diagonal pivot using multipliers l_ij = a_ij / pivot, reducing A to upper-triangular U.',
      paragraphs: [
        'How does a computer solve $A\\vec{x} = \\vec{b}$ systematically? **Gaussian Elimination** reduces the augmented matrix $[A \\mid \\vec{b}]$ to an equivalent **Upper-Triangular system $[U \\mid \\vec{c}]$** column by column from left to right:\n1. **Column 1 Pivot ($u_{11}$):** The top-left entry $a_{11}$ is the **First Pivot** (provided $a_{11} \\neq 0$; recall **Pivots can NEVER be zero**!). To eliminate $a_{21}$ below it in Row 2, we compute the **Multiplier**:\n   $$\\ell_{21} = \\frac{\\text{Entry to Eliminate}}{\\text{Pivot}} = \\frac{a_{21}}{u_{11}}$$\n   and subtract $\\ell_{21} \\times (\\text{Row } 1)$ from Row 2 ($R_2 \\leftarrow R_2 - \\ell_{21} R_1$). Next, compute $\\ell_{31} = \\frac{a_{31}}{u_{11}}$ and subtract $\\ell_{31} R_1$ from Row 3 ($R_3 \\leftarrow R_3 - \\ell_{31} R_1$). Now Column 1 has zeros below the first pivot!\n2. **Column 2 Pivot ($u_{22}$):** Move to the new entry in position $(2,2)$—this is the **Second Pivot $u_{22}$**. Compute multiplier $\\ell_{32} = \\frac{\\text{current entry }(3,2)}{u_{22}}$ and update $R_3 \\leftarrow R_3 - \\ell_{32} R_2$.\n3. **Column 3 Pivot ($u_{33}$):** Position $(3,3)$ now holds the **Third Pivot $u_{33}$**, and the matrix is completely **Upper-Triangular ($U$)** with the three pivots sitting proudly on its main diagonal!',
        'Once $[A \\mid \\vec{b}]$ is reduced to $[U \\mid \\vec{c}]$, we solve $U\\vec{x} = \\vec{c}$ from bottom to top via **Back Substitution**:\n- The bottom row has only one unknown: $u_{33} x_3 = c_3 \\implies x_3 = c_3 / u_{33}$.\n- Substitute $x_3$ into Row 2 to find $x_2 = (c_2 - u_{23} x_3) / u_{22}$.\n- Substitute $x_2, x_3$ into Row 1 to find $x_1 = (c_1 - u_{12} x_2 - u_{13} x_3) / u_{11}$.\n**Crucial Determinant Property:** Because subtracting a multiple of one row from another never changes the determinant ($\\det(E_{ij}) = 1$), the determinant of $A$ is simply the **product of the pivots** (times $(-1)^s$ where $s$ is the number of row swaps)!\n$$\\det(A) = (-1)^s \\cdot (u_{11} \\cdot u_{22} \\cdots u_{nn})$$',
        '**Expressing Row Operations as Matrix Multiplication ($E_{ij}$):**\nIn Chapter 7, we saw that multiplying $A$ on the *right* ($A\\vec{x}$) takes combinations of the *columns* of $A$. By contrast, **multiplying $A$ on the *left* ($E A$) takes combinations of the *rows* of $A$**! An **Elimination Matrix $E_{ij}$** is simply the Identity Matrix $I$ with **$-\\ell_{ij}$ placed in position $(i, j)$**. For example, to subtract $\\ell_{21} = 2$ times Row 1 from Row 2:\n$$E_{21} = \\begin{bmatrix} 1 & 0 & 0 \\\\ -2 & 1 & 0 \\\\ 0 & 0 & 1 \\end{bmatrix}, \\qquad E_{21}^{-1} = \\begin{bmatrix} 1 & 0 & 0 \\\\ +2 & 1 & 0 \\\\ 0 & 0 & 1 \\end{bmatrix}$$\nNotice how easy it is to invert $E_{21}$: to undo *"subtract 2 times Row 1 from Row 2"*, you simply *"add 2 times Row 1 back to Row 2"*! So $E_{ij}^{-1}$ just flips the sign of $-\\ell_{ij}$ to $+\\ell_{ij}$!',
      ],
      keyFormulas: [
        {
          label: 'Elimination Multiplier Formula & Elementary Elimination Matrix E_ij',
          latex: '\\ell_{ij} = \\frac{a_{ij}^{(j)}}{u_{jj}}, \\qquad (E_{ij})_{rc} = \\begin{cases} 1 & r = c \\\\ -\\ell_{ij} & (r, c) = (i, j) \\\\ 0 & \\text{otherwise} \\end{cases}, \\qquad (E_{ij}^{-1})_{ij} = +\\ell_{ij}',
          explanation:
            'Multiplying A on the left by E_ij subtracts l_ij times Row j from Row i; multiplying by E_ij^-1 adds l_ij times Row j back to Row i.',
        },
        {
          label: 'Determinant from Gaussian Elimination Pivots',
          latex: '\\det(A) = (-1)^{\\text{\\# row swaps}} \\prod_{k=1}^{n} u_{kk} = \\pm (\\text{Pivot}_1 \\times \\text{Pivot}_2 \\times \\dots \\times \\text{Pivot}_n)',
          explanation:
            'For large n x n matrices, computing det(A) via the product of the n pivots in U takes O(n^3) operations, compared to n! operations for cofactor expansion!',
        },
      ],
      realWorldCallout: {
        domain: 'Rigid-Body Physics Solvers (Unreal Chaos / Box2D) & Circuit Simulation (SPICE)',
        headline: 'Why Every Frame of a Game Physics Engine Solves a Linear System via Pivots',
        body: 'When 50 ragdoll joints and contact constraints interact in a game physics engine, the constraint forces $\\vec{x}$ satisfy a linear system $J M^{-1} J^T \\vec{x} = \\vec{b}$. Similarly, computing node voltages in an electronic circuit with $N$ resistors via Kirchhoff\'s laws forms an $N\\times N$ linear system solved by Gaussian elimination!',
      },
      interactivePrompt:
        'In Tab 1 of the EliminationLuLab above, select Preset 1 ("Clean 3-Pivot (A = LU)") and click "Step Forward" through all steps. Watch each green Pivot, amber eliminated entry, Elimination Matrix $E_{ij}$, and the multipliers $\\ell_{ij}$ dropping straight into $L$!',
    },
    {
      id: 'ch18-sec3',
      title: '3. The Magic of A = LU & PA = LU Factorization: Why L Holds the Exact Multipliers With Zero Interference',
      summary:
        'Because inverting E_32 * E_31 * E_21 reverses their order into E_21^-1 * E_31^-1 * E_32^-1, the multipliers +l_ij slot directly into L without multiplying each other!',
      paragraphs: [
        'For a $3\\times 3$ matrix $A$ requiring no row swaps, three elimination steps reduce $A$ to $U$:\n$$(E_{32} E_{31} E_{21}) A = U$$\nNow multiply both sides on the left by the inverse of $(E_{32} E_{31} E_{21})$. By the **Reverse-Order ("Socks-and-Shoes") Inverse Law** $(XY Z)^{-1} = Z^{-1} Y^{-1} X^{-1}$, the order of the elementary matrices **reverses**:\n$$A = \\underbrace{(E_{21}^{-1} E_{31}^{-1} E_{32}^{-1})}_{L} U \\implies A = L U$$\nHere is Gilbert Strang\'s favorite theorem in Unit I: **Why is $L = E_{21}^{-1} E_{31}^{-1} E_{32}^{-1}$ so much cleaner than the forward product $E = E_{32} E_{31} E_{21}$?**\n- In the forward product $E = E_{32} E_{31} E_{21}$, Row 3 subtracts $\\ell_{32}$ times the *already modified* Row 2, which introduces an ugly cross-term $+\\ell_{32}\\ell_{21}$ in position $(3,1)$!\n- In the reversed inverse product $L = E_{21}^{-1} E_{31}^{-1} E_{32}^{-1}$, the three multipliers $+\\ell_{21}, +\\ell_{31}, +\\ell_{32}$ **drop directly into their exact slots below the diagonal of $1$s with ZERO cross-term interference**!\n$$L = \\begin{bmatrix} 1 & 0 & 0 \\\\ \\ell_{21} & 1 & 0 \\\\ \\ell_{31} & \\ell_{32} & 1 \\end{bmatrix}$$',
        '**What If a Zero Appears in a Pivot Position? ($PA = LU$ & Partial Pivoting):**\nIf a `0` appears in a pivot slot $(k, k)$, we look at the entries below it in column $k$:Working:\n- **Case A (Temporary Zero Pivot — Nonzero Entry Exists Below):** We exchange Row $k$ with a lower row using a **Permutation Matrix $P_{ij}$** (the Identity matrix with rows $i$ and $j$ swapped; note $P_{ij}^{-1} = P_{ij}^T$). Collecting all row swaps into a single permutation matrix $P$ gives the universal factorization for *any* invertible matrix:\n  $$P A = L U$$\n  *(In floating-point software like Eigen and LAPACK, we ALWAYS perform **Partial Pivoting**—swapping the **largest-magnitude** entry $|a_{ik}|$ in column $k$ up into the pivot slot—even when the current pivot isn\'t strictly zero, because dividing by a tiny pivot like $10^{-15}$ causes catastrophic floating-point roundoff error!)*\n- **Case B (Permanent Zero Pivot — All Entries Below Are Also Zero):** No row swap can rescue the pivot! Column $k$ has no pivot, $U$ has a zero on its diagonal, $\\det(A) = 0$, and **$A$ is Singular (non-invertible)**.',
        '**Why $PA = LU$ Is the Workhorse of Scientific Computing ($O(n^3)$ vs. $O(n^2)$):**\nFactoring an $n\\times n$ matrix $A$ into $L$ and $U$ costs $\\approx \\frac{1}{3}n^3$ multiply-add steps ($\\frac{2}{3}n^3$ floating-point operations). Once you have $P, L, U$, solving $A\\vec{x} = \\vec{b}$ for any new right-hand side $\\vec{b}$ requires only **two fast triangular substitutions** costing $n^2$ operations total:\n1. **Forward Substitution ($L\\vec{c} = P\\vec{b}$, top-to-bottom):** Costs $\\frac{1}{2}n^2$ multiply-adds.\n2. **Back Substitution ($U\\vec{x} = \\vec{c}$, bottom-to-top):** Costs $\\frac{1}{2}n^2$ multiply-adds.\nIf a 3D cloth simulator or circuit solver with $n = 1,000$ needs to solve $A\\vec{x} = \\vec{b}_k$ across $600$ time steps, running full elimination 600 times costs $600 \\times \\frac{1}{3}(10^9) = 200\\text{ billion}$ steps; factoring $PA = LU$ **once** and running Forward/Back Substitution 600 times costs only $0.33\\text{ billion} + 600(10^6) \\approx 0.93\\text{ billion}$ steps—a **215x speedup**!',
      ],
      keyFormulas: [
        {
          label: 'Direct Placement of Multipliers in Lower-Triangular L (PA = LU)',
          latex: 'P A = L U, \\qquad L = \\begin{bmatrix} 1 & 0 & 0 \\\\ \\ell_{21} & 1 & 0 \\\\ \\ell_{31} & \\ell_{32} & 1 \\end{bmatrix}, \\qquad U = \\begin{bmatrix} u_{11} & u_{12} & u_{13} \\\\ 0 & u_{22} & u_{23} \\\\ 0 & 0 & u_{33} \\end{bmatrix}',
          explanation:
            'L always has 1s on its main diagonal (unit lower-triangular) and the exact elimination multipliers l_ij below the diagonal; U holds the n pivots on its main diagonal.',
        },
        {
          label: 'Two-Step O(n^2) Triangular Solve Using Cached PA = LU',
          latex: '\\text{Step 1 (Forward Sub): } L\\vec{c} = P\\vec{b} \\;\\;\\longrightarrow\\;\\; \\text{Step 2 (Back Sub): } U\\vec{x} = \\vec{c}',
          explanation:
            'Because P A x = P b and P A = L U, we substitute L (U x) = P b, define c = U x, solve L c = P b top-to-bottom, and then solve U x = c bottom-to-top.',
        },
      ],
      realWorldCallout: {
        domain: 'DaVinci Resolve Camera Calibration, Homography Solvers & Finite Element Physics',
        headline: 'Why Professional Math Libraries (`Eigen::PartialPivLU`, `LAPACK dgetrf`) Always Factor PA = LU',
        body: 'In C++ Eigen (`lu = A.partialPivLu(); x = lu.solve(b);`) and Python SciPy (`scipy.linalg.lu_factor`), the solver factors $PA = LU$ with partial pivoting once and reuses the $L$ and $U$ factors across every subsequent solve vector $\\vec{b}$.',
      },
      interactivePrompt:
        'In Tab 1 of the EliminationLuLab, switch between Preset 1 ("Clean 3-Pivot") and Preset 2 ("Zero-Pivot Row Swap") to see how Permutation Matrix $P$ tracks row exchanges so $P \\cdot A == L \\cdot U$ always holds!',
    },
    {
      id: 'ch18-sec4',
      title: '4. Matrix Inverses (A⁻¹), Gauss-Jordan Elimination [A | I] → [I | A⁻¹] & Singular Failure Modes (3B1B Ch. 7)',
      summary:
        'An n x n matrix A is invertible iff it has n non-zero pivots (det(A) != 0). Gauss-Jordan reduces [A | I] to [I | A^-1] by eliminating both downward and upward.',
      paragraphs: [
        'An $n\\times n$ square matrix $A$ is **Invertible (Non-Singular)** if there exists an $n\\times n$ matrix $A^{-1}$ such that:\n$$A^{-1} A = I \\quad \\text{and} \\quad A A^{-1} = I$$\nGeometrically (as Grant Sanderson shows in **3Blue1Brown Chapter 7**), if $A$ rotates space by $30^\\circ$ counterclockwise, $A^{-1}$ rotates space by $30^\\circ$ clockwise; if $A$ shears $\\hat{j}$ to the right by $+2$, $A^{-1}$ shears $\\hat{j}$ to the left by $-2$.\n**The Reverse-Order ("Socks-and-Shoes") Inverse Law & Transpose Inverse Law:**\n- In the morning, you put on your socks ($A$) first, then your shoes ($B$), giving the combined action $B A$. To undo that at night, you **must take off your shoes first ($B^{-1}$), then your socks ($A^{-1}$)**:\n  $$(A B)^{-1} = B^{-1} A^{-1}$$\n- Taking the transpose and taking the inverse commute:\n  $$(A^T)^{-1} = (A^{-1})^T$$',
        '**How to Compute $A^{-1}$: Gauss-Jordan Elimination ($[A \\mid I] \\to [I \\mid A^{-1}]$):**\nLook at the equation $A A^{-1} = I$ one column at a time: if the columns of $A^{-1}$ are $\\vec{x}_1, \\vec{x}_2, \\vec{x}_3$ and the columns of $I$ are the standard basis vectors $\\vec{e}_1 = (1,0,0)^T, \\vec{e}_2 = (0,1,0)^T, \\vec{e}_3 = (0,0,1)^T$, then finding $A^{-1}$ is simply **solving three linear systems at once**:\n$$A\\vec{x}_1 = \\vec{e}_1, \\qquad A\\vec{x}_2 = \\vec{e}_2, \\qquad A\\vec{x}_3 = \\vec{e}_3$$\n**Gauss-Jordan Elimination** places all three right-hand sides together in an $n \\times 2n$ block matrix $[A \\mid I]$:\n1. **Downward Elimination ($A \\to U$):** Zero out all entries *below* the pivots.\n2. **Upward Elimination & Pivot Normalization ($U \\to I$):** Zero out all entries *above* the pivots (working from column $n$ back to column $1$) and divide each row by its pivot so the left block becomes $I$.\nBecause the total sequence of row operations equals multiplication by $A^{-1}$ on the left ($A^{-1}[A \\mid I] = [A^{-1}A \\mid A^{-1}I]$), the right block automatically transforms into **$[I \\mid A^{-1}]$**!\n*(Warning: In large-scale numerical code ($n \\ge 50$), you almost **never** write `x = inverse(A) * b`! Explicitly inverting $A$ takes $3\\times$ as many operations ($n^3$ vs. $\\frac{1}{3}n^3$ for $LU$) and suffers worse floating-point accuracy than `lu.solve(b)`! Exception: in 3D graphics and color science, we DO explicitly invert $3\\times 3$ and $4\\times 4$ matrices once per frame so a GPU shader can multiply millions of pixels or vertices by the precomputed $3\\times 3$ $A^{-1}$!)*',
        '**Six Equivalent Conditions for Invertibility vs. Singularity:**\nAn $n\\times n$ matrix $A$ is **Invertible** if and only if ALL of the following hold (and **Singular** if ANY fail):\n1. Elimination produces **$n$ non-zero pivots** (no zero row in $U$).\n2. **$\\det(A) \\neq 0$** (the volume scaling factor does not squish space to zero volume).\n3. The columns of $A$ are **linearly independent** and span all of $\\mathbb{R}^n$ (**Column Space $C(A) = \\mathbb{R}^n$**).\n4. The only solution to the homogeneous equation $A\\vec{x} = \\vec{0}$ is the trivial vector $\\vec{x} = \\vec{0}$ (**Null Space $N(A) = \\{\\vec{0}\\}$**).\nIf $A$ is **Singular** ($< n$ pivots, $\\det(A) = 0$), elimination reaches a zero row $[0 \\;\\; 0 \\;\\; 0 \\mid c_3]$: if $c_3 \\neq 0$ ($\\vec{b} \\notin C(A)$), there are **0 solutions**; if $c_3 = 0$ ($\\vec{b} \\in C(A)$), there are **infinitely many solutions** (adding any vector from the Null Space $N(A)$)!',
      ],
      keyFormulas: [
        {
          label: 'Gauss-Jordan Block Elimination Identity',
          latex: 'A^{-1} [A \\mid I] = [A^{-1}A \\mid A^{-1}I] = [I \\mid A^{-1}]',
          explanation:
            'Every row operation that turns A on the left into the identity matrix I simultaneously builds A^-1 on the right.',
        },
        {
          label: 'Reverse-Order Product Inverse ("Socks-and-Shoes") & Transpose Inverse Laws',
          latex: '(A B)^{-1} = B^{-1} A^{-1}, \\qquad (A B C)^{-1} = C^{-1} B^{-1} A^{-1}, \\qquad (A^T)^{-1} = (A^{-1})^T',
          explanation:
            'Verify directly: (AB)(B^-1 A^-1) = A(B B^-1)A^-1 = A I A^-1 = A A^-1 = I.',
        },
      ],
      realWorldCallout: {
        domain: 'DaVinci Resolve Color Space Transform (CST) & ACES Primary Matrices',
        headline: 'How DaVinci Resolve Uses 3×3 Matrix Inverses to Convert Between Rec.709, DCI-P3 & ACES',
        body: 'In DaVinci Resolve\'s Color Management pipeline, every RGB color gamut (Rec.709, Sony S-Gamut3, ARRI Wide Gamut, ACES AP0) is defined by a $3\\times 3$ primary matrix $M_{\\text{RGB}\\to\\text{XYZ}}$ that maps linear $(R, G, B)^T$ into human-vision CIE $(X, Y, Z)^T$ tristimulus space. To transform a pixel from Camera RGB ($M_{\\text{cam}}$) to Display Rec.709 ($M_{\\text{709}}$), Resolve multiplies by the inverse matrix: $\\vec{c}_{\\text{709}} = M_{\\text{709}}^{-1} M_{\\text{cam}} \\vec{c}_{\\text{cam}}$!',
      },
      interactivePrompt:
        'In Tab 1 of the EliminationLuLab, click Preset 5 ("5. Gauss-Jordan [A|I]→[I|A⁻¹]") and step through to watch $U$ transform into $I_3$ while the right panel becomes $A^{-1}$! Then test Presets 3 and 4 to compare 0 solutions vs. $\\infty$ solutions.',
    },
  ],
  workedExamples: [
    {
      id: 'ch18-ex1',
      title: 'Gaussian Elimination, Elementary Matrices E_ij & A = LU Factorization',
      sourceStyle: 'MIT 18.06 Unit I (Prof. Gilbert Strang, Lecture 2)',
      problemStatement:
        'Consider Gilbert Strang\'s classic $3\\times 3$ linear system $A\\vec{x} = \\vec{b}$:\n$$A = \\begin{bmatrix} 2 & 1 & 1 \\\\ 4 & -6 & 0 \\\\ -2 & 7 & 2 \\end{bmatrix}, \\qquad \\vec{b} = \\begin{bmatrix} 5 \\\\ -2 \\\\ 9 \\end{bmatrix}$$\n1. Perform Gaussian Elimination step-by-step, stating every pivot, multiplier $\\ell_{ij}$, and elimination matrix $E_{21}, E_{31}, E_{32}$.\n2. Write out the exact $A = LU$ factorization and verify $\\det(A)$ from the product of the 3 pivots.\n3. Solve for $\\vec{x}$ via Forward Substitution ($L\\vec{c} = \\vec{b}$) and Back Substitution ($U\\vec{x} = \\vec{c}$).',
      givenData: [
        'Matrix A = [[2, 1, 1], [4, -6, 0], [-2, 7, 2]]',
        'Right-hand side b = [5, -2, 9]^T',
      ],
      steps: [
        {
          stepTitle: '1. Eliminate Column 1 Below First Pivot u_11 = 2',
          explanation:
            '- Multiplier $\\ell_{21} = a_{21}/u_{11} = 4/2 = 2$. Row operation $R_2 \\leftarrow R_2 - 2R_1$ changes Row 2 from $[4, -6, 0 \\mid -2]$ to $[0, -8, -2 \\mid -12]$.\n- Multiplier $\\ell_{31} = a_{31}/u_{11} = -2/2 = -1$. Row operation $R_3 \\leftarrow R_3 - (-1)R_1 = R_3 + R_1$ changes Row 3 from $[-2, 7, 2 \\mid 9]$ to $[0, 8, 3 \\mid 14]$.',
          latex: 'E_{21} = \\begin{bmatrix} 1 & 0 & 0 \\\\ -2 & 1 & 0 \\\\ 0 & 0 & 1 \\end{bmatrix}, \\quad E_{31} = \\begin{bmatrix} 1 & 0 & 0 \\\\ 0 & 1 & 0 \\\\ +1 & 0 & 1 \\end{bmatrix} \\implies [A^{(1)} \\mid \\vec{b}^{(1)}] = \\left[\\begin{array}{ccc|c} 2 & 1 & 1 & 5 \\\\ 0 & -8 & -2 & -12 \\\\ 0 & 8 & 3 & 14 \\end{array}\\right]',
        },
        {
          stepTitle: '2. Eliminate Column 2 Below Second Pivot u_22 = -8 & Form A = LU',
          explanation:
            'The second pivot is $u_{22} = -8$. Multiplier $\\ell_{32} = 8/(-8) = -1$. Row operation $R_3 \\leftarrow R_3 - (-1)R_2 = R_3 + R_2$ turns Row 3 into $[0, 0, 1 \\mid 2]$, unveiling the third pivot $u_{33} = 1$! Placing $\\ell_{21}=2, \\ell_{31}=-1, \\ell_{32}=-1$ into $L$ gives $A = LU$:',
          latex: 'A = L U = \\begin{bmatrix} 1 & 0 & 0 \\\\ 2 & 1 & 0 \\\\ -1 & -1 & 1 \\end{bmatrix} \\begin{bmatrix} 2 & 1 & 1 \\\\ 0 & -8 & -2 \\\\ 0 & 0 & 1 \\end{bmatrix}, \\qquad \\det(A) = (2)(-8)(1) = -16',
        },
        {
          stepTitle: '3. Solve Lc = b (Forward Sub) and Ux = c (Back Sub)',
          explanation:
            'Forward substitution gives $\\vec{c} = [5, -12, 2]^T$. Back substitution on $U\\vec{x} = \\vec{c}$ gives:\n- Row 3: $1 x_3 = 2 \\implies x_3 = 2$.\n- Row 2: $-8 x_2 - 2(2) = -12 \\implies -8 x_2 = -8 \\implies x_2 = 1$.\n- Row 1: $2 x_1 + 1(1) + 1(2) = 5 \\implies 2 x_1 = 2 \\implies x_1 = 1$.',
          latex: '\\vec{c} = \\begin{bmatrix} 5 \\\\ -12 \\\\ 2 \\end{bmatrix} \\implies \\vec{x} = \\begin{bmatrix} 1 \\\\ 1 \\\\ 2 \\end{bmatrix}',
        },
      ],
      finalAnswer:
        'Pivots: 2, -8, 1 (det = -16). Multipliers: l_21 = 2, l_31 = -1, l_32 = -1. Solution: x = [1, 1, 2]^T.',
      takeaway:
        'Look at position (3,1) of L: it is simply l_31 = -1! Even though E = E_32 E_31 E_21 had a cross-term in (3,1), L = E^-1 holds the pure, uncontaminated multipliers.',
    },
    {
      id: 'ch18-ex2',
      title: 'Handling a Zero Pivot via Permutation Matrix P (PA = LU)',
      sourceStyle: 'MIT 18.06 Unit I Exam Problem',
      problemStatement:
        'Factor the matrix $A = \\begin{bmatrix} 0 & 2 & 1 \\\\ 2 & 4 & 2 \\\\ 4 & 6 & 5 \\end{bmatrix}$ into $P A = L U$ by performing the required row swap when a zero appears in a pivot position.',
      givenData: [
        'Entry a_11 = 0 sits in the first pivot position!',
        'Non-zero candidates below in Column 1: a_21 = 2, a_31 = 4',
      ],
      steps: [
        {
          stepTitle: '1. Swap Row 1 and Row 2 Using Permutation Matrix P_12',
          explanation:
            'Because a pivot can never be 0, we swap $R_1 \\leftrightarrow R_2$ using $P = P_{12}$, bringing the first pivot $u_{11} = 2$ into position $(1,1)$.',
          latex: 'P = \\begin{bmatrix} 0 & 1 & 0 \\\\ 1 & 0 & 0 \\\\ 0 & 0 & 1 \\end{bmatrix} \\implies P A = \\begin{bmatrix} 2 & 4 & 2 \\\\ 0 & 2 & 1 \\\\ 4 & 6 & 5 \\end{bmatrix}',
        },
        {
          stepTitle: '2. Eliminate Column 1 of PA Below u_11 = 2',
          explanation:
            'In $PA$, entry $(2,1)$ is already $0$ ($\\ell_{21} = 0$). For Row 3, multiplier $\\ell_{31} = 4/2 = 2$. Subtracting $2 R_1$ from $R_3$ yields $[0, -2, 1]$.',
          latex: 'R_3 \\leftarrow [4, 6, 5] - 2[2, 4, 2] = [0, -2, 1] \\quad (\\ell_{21} = 0,\\; \\ell_{31} = 2)',
        },
        {
          stepTitle: '3. Eliminate Column 2 Below Second Pivot u_22 = 2',
          explanation:
            'The second pivot is $u_{22} = 2$. Multiplier $\\ell_{32} = (-2)/2 = -1$. Adding Row 2 to Row 3 yields $[0, 0, 2]$, so the third pivot is $u_{33} = 2$.',
          latex: 'P A = L U \\implies \\begin{bmatrix} 0 & 1 & 0 \\\\ 1 & 0 & 0 \\\\ 0 & 0 & 1 \\end{bmatrix} A = \\begin{bmatrix} 1 & 0 & 0 \\\\ 0 & 1 & 0 \\\\ 2 & -1 & 1 \\end{bmatrix} \\begin{bmatrix} 2 & 4 & 2 \\\\ 0 & 2 & 1 \\\\ 0 & 0 & 2 \\end{bmatrix}',
        },
      ],
      finalAnswer:
        'P swaps Rows 1 and 2; L has multipliers l_21 = 0, l_31 = 2, l_32 = -1; U has pivots 2, 2, 2 (det(A) = (-1)^1 * (2*2*2) = -8).',
      takeaway:
        'A zero in a pivot slot does NOT mean the matrix is singular if a non-zero entry exists lower down in that column—a permutation row swap rescues the pivot!',
    },
    {
      id: 'ch18-ex3',
      title: 'Computing a 3×3 Matrix Inverse via Gauss-Jordan Elimination [A | I] → [I | A⁻¹]',
      sourceStyle: 'MIT 18.06 Unit I — Gauss-Jordan & Triangular Inverses',
      problemStatement:
        'Use Gauss-Jordan Elimination $[A \\mid I] \\to [I \\mid A^{-1}]$ to find the exact inverse $A^{-1}$ of the difference matrix:\n$$A = \\begin{bmatrix} 1 & 0 & 0 \\\\ -1 & 1 & 0 \\\\ 0 & -1 & 1 \\end{bmatrix}$$',
      givenData: [
        'A is a lower-triangular difference matrix with 1s on the diagonal (det(A) = 1)',
        'Augmented matrix [A | I_3]',
      ],
      steps: [
        {
          stepTitle: '1. Set Up the 3×6 Augmented Block Matrix [A | I]',
          explanation:
            'Place $A$ on the left and the $3\\times 3$ identity matrix $I$ on the right.',
          latex: '[A \\mid I] = \\left[\\begin{array}{ccc|ccc} 1 & 0 & 0 & 1 & 0 & 0 \\\\ -1 & 1 & 0 & 0 & 1 & 0 \\\\ 0 & -1 & 1 & 0 & 0 & 1 \\end{array}\\right]',
        },
        {
          stepTitle: '2. Eliminate Entry (2,1) via R_2 <- R_2 + R_1',
          explanation:
            'Adding Row 1 to Row 2 clears the $-1$ at $(2,1)$ and updates the right half of Row 2 to $[1, 1, 0]$.',
          latex: 'R_2 \\leftarrow R_2 + R_1 \\implies \\left[\\begin{array}{ccc|ccc} 1 & 0 & 0 & 1 & 0 & 0 \\\\ 0 & 1 & 0 & 1 & 1 & 0 \\\\ 0 & -1 & 1 & 0 & 0 & 1 \\end{array}\\right]',
        },
        {
          stepTitle: '3. Eliminate Entry (3,2) via R_3 <- R_3 + R_2',
          explanation:
            'Adding the new Row 2 to Row 3 clears the $-1$ at $(3,2)$ and turns the left block into $I_3$, revealing $A^{-1}$ (the "Sum Matrix" of all 1s on and below the diagonal!) on the right!',
          latex: 'R_3 \\leftarrow R_3 + R_2 \\implies \\left[\\begin{array}{ccc|ccc} 1 & 0 & 0 & 1 & 0 & 0 \\\\ 0 & 1 & 0 & 1 & 1 & 0 \\\\ 0 & 0 & 1 & 1 & 1 & 1 \\end{array}\\right] \\implies A^{-1} = \\begin{bmatrix} 1 & 0 & 0 \\\\ 1 & 1 & 0 \\\\ 1 & 1 & 1 \\end{bmatrix}',
        },
      ],
      finalAnswer:
        'A^-1 = [[1, 0, 0], [1, 1, 0], [1, 1, 1]] (the discrete integration / prefix-sum matrix!).',
      takeaway:
        'Strang\'s Discrete Calculus connection: the inverse of the discrete **Difference Matrix** ($x_k - x_{k-1}$) is the discrete **Sum Matrix** ($\\sum_{j=1}^k b_j$)!',
    },
    {
      id: 'ch18-ex4',
      title: 'Diagnosing Singular Systems: 0 Solutions vs. Infinitely Many Solutions',
      sourceStyle: 'MIT 18.06 Unit I / 3Blue1Brown Ch. 7',
      problemStatement:
        'For what value(s) of $k$ does the system below have **infinitely many solutions**, and for what value(s) of $k$ does it have **no solution**?\n$$\\begin{bmatrix} 1 & 2 & 1 \\\\ 2 & 4 & 3 \\\\ 3 & 6 & 4 \\end{bmatrix} \\begin{bmatrix} x_1 \\\\ x_2 \\\\ x_3 \\end{bmatrix} = \\begin{bmatrix} 2 \\\\ 5 \\\\ k \\end{bmatrix}$$',
      givenData: [
        'Notice Column 2 = 2 * Column 1 (so Columns 1 and 2 are collinear -> A is singular!)',
        'Right-hand side b = [2, 5, k]^T',
      ],
      steps: [
        {
          stepTitle: '1. Eliminate Column 1 Below First Pivot u_11 = 1',
          explanation:
            'Subtract $2 R_1$ from $R_2$ ($\\ell_{21} = 2$) and $3 R_1$ from $R_3$ ($\\ell_{31} = 3$).',
          latex: '\\left[\\begin{array}{ccc|c} 1 & 2 & 1 & 2 \\\\ 2 & 4 & 3 & 5 \\\\ 3 & 6 & 4 & k \\end{array}\\right] \\xrightarrow[R_3 - 3R_1]{R_2 - 2R_1} \\left[\\begin{array}{ccc|c} 1 & 2 & 1 & 2 \\\\ 0 & 0 & 1 & 1 \\\\ 0 & 0 & 1 & k - 6 \\end{array}\\right]',
        },
        {
          stepTitle: '2. Eliminate Row 3 Using Row 2 (R_3 <- R_3 - R_2)',
          explanation:
            'Column 2 has a permanent zero pivot (both entries in rows 2 and 3 of column 2 are 0!). Moving to column 3, subtract Row 2 from Row 3:',
          latex: '\\left[\\begin{array}{ccc|c} 1 & 2 & 1 & 2 \\\\ 0 & 0 & 1 & 1 \\\\ 0 & 0 & 0 & k - 7 \\end{array}\\right]',
        },
        {
          stepTitle: '3. Interpret the Final Zero Row [0  0  0 | k - 7]',
          explanation:
            'Row 3 reads $0x_1 + 0x_2 + 0x_3 = k - 7$.\n- If **$k = 7$**, the equation is $0 = 0$ (consistent; $\\vec{b}$ lies in the 2D Column Space $C(A)$), and $x_2$ is a free variable yielding **infinitely many solutions**.\n- If **$k \\neq 7$**, the equation is $0 = k - 7 \\neq 0$ (contradiction; $\\vec{b} \\notin C(A)$), yielding **zero solutions**.',
          latex: 'k = 7 \\implies \\infty \\text{ solutions}; \\qquad k \\neq 7 \\implies 0 \\text{ solutions}',
        },
      ],
      finalAnswer:
        'Infinitely many solutions when k = 7; zero solutions for all k != 7. (A singular system can NEVER have a unique solution!)',
      takeaway:
        'A singular system ($\\det(A) = 0$) has only two possible fates depending on $\\vec{b}$: either 0 solutions ($\\vec{b}$ outside Column Space) or $\\infty$ solutions ($\\vec{b}$ inside Column Space).',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'PA = LU Factorization with Partial Pivoting & DaVinci Color Matrix Inverter (C++20)',
      filename: 'pa_lu_and_color_inverter.cpp',
      code: `#include <iostream>
#include <iomanip>
#include <array>
#include <cmath>
#include <stdexcept>

using Mat3 = std::array<std::array<double, 3>, 3>;
using Vec3 = std::array<double, 3>;

struct PaLuResult {
    Mat3 P;
    Mat3 L;
    Mat3 U;
    int  swap_count;
    bool is_singular;
};

// 1. PA = LU Factorization with Partial Pivoting (selects largest |pivot| in column)
PaLuResult factor_pa_lu(const Mat3& A) {
    Mat3 U = A;
    Mat3 L = {{{1,0,0}, {0,1,0}, {0,0,1}}};
    Mat3 P = {{{1,0,0}, {0,1,0}, {0,0,1}}};
    int swaps = 0;
    bool singular = false;

    for (int col = 0; col < 3; ++col) {
        // Partial Pivoting: find row r >= col maximizing |U[r][col]|
        int pivot_row = col;
        for (int r = col + 1; r < 3; ++r) {
            if (std::abs(U[r][col]) > std::abs(U[pivot_row][col])) {
                pivot_row = r;
            }
        }
        if (std::abs(U[pivot_row][col]) < 1e-11) {
            singular = true;
            continue;
        }
        if (pivot_row != col) {
            std::swap(U[col], U[pivot_row]);
            std::swap(P[col], P[pivot_row]);
            for (int prev = 0; prev < col; ++prev) {
                std::swap(L[col][prev], L[pivot_row][prev]);
            }
            swaps++;
        }
        // Eliminate rows below pivot
        for (int row = col + 1; row < 3; ++row) {
            double mult = U[row][col] / U[col][col];
            L[row][col] = mult;
            for (int k = col; k < 3; ++k) {
                U[row][k] -= mult * U[col][k];
            }
        }
    }
    return {P, L, U, swaps, singular};
}

// 2. O(n^2) Triangular Solve: Forward Sub (L*c = P*b) + Back Sub (U*x = c)
Vec3 solve_pa_lu(const PaLuResult& lu, const Vec3& b) {
    if (lu.is_singular) throw std::runtime_error("Matrix is singular!");
    // Apply permutation P*b
    Vec3 pb = {0, 0, 0};
    for (int i = 0; i < 3; ++i)
        for (int j = 0; j < 3; ++j)
            pb[i] += lu.P[i][j] * b[j];

    // Forward Substitution: L * c = P * b
    Vec3 c = pb;
    for (int i = 0; i < 3; ++i)
        for (int j = 0; j < i; ++j)
            c[i] -= lu.L[i][j] * c[j];

    // Back Substitution: U * x = c
    Vec3 x = {0, 0, 0};
    for (int i = 2; i >= 0; --i) {
        double sum = c[i];
        for (int j = i + 1; j < 3; ++j) sum -= lu.U[i][j] * x[j];
        x[i] = sum / lu.U[i][i];
    }
    return x;
}

int main() {
    // Strang's MIT 18.06 Lecture 2 System
    Mat3 A = {{{2, 1, 1}, {4, -6, 0}, {-2, 7, 2}}};
    Vec3 b = {5, -2, 9};

    auto lu = factor_pa_lu(A);
    Vec3 x  = solve_pa_lu(lu, b);
    double det = (lu.swap_count % 2 == 0 ? 1.0 : -1.0)
                 * lu.U[0][0] * lu.U[1][1] * lu.U[2][2];

    std::cout << "Solved x = [" << x[0] << ", " << x[1] << ", " << x[2]
              << "]^T | det(A) = " << det << "\\n";
    return 0;
}`,
      compilerNotes:
        'Compile with `g++ -std=c++20 -O2 pa_lu_and_color_inverter.cpp`. Notice how `solve_pa_lu` reuses the pre-factored `PaLuResult` in $O(n^2)$ operations without re-running elimination!',
      annotations: [
        {
          lines: '25-44',
          title: 'Partial Pivoting Row Exchange (`std::swap`)',
          explanation:
            'Searches downward in the current column for the largest-magnitude pivot entry `|U[r][col]|`, swapping rows in `U`, `P`, and the already-computed columns `0..col-1` of `L`.',
        },
        {
          lines: '58-77',
          title: 'Forward Substitution (`L*c = P*b`) & Back Substitution (`U*x = c`)',
          explanation:
            'Because `L` has `1`s on its diagonal, forward substitution requires zero divisions! Back substitution divides only by the 3 pivots `U[i][i]`.',
        },
      ],
    },
    {
      language: 'python',
      label: 'PA = LU Solver & DaVinci Resolve Rec.709 ↔ CIE XYZ Gauss-Jordan Inverter (Python 3)',
      filename: 'pa_lu_and_color_space_inverse.py',
      code: `def gauss_jordan_inverse_3x3(A: list[list[float]]) -> list[list[float]]:
    """
    Computes the exact 3x3 inverse matrix A^-1 via Gauss-Jordan Elimination
    [A | I] -> [I | A^-1] with partial pivoting.
    """
    n = 3
    aug = [A[r][:] + [1.0 if r == c else 0.0 for c in range(n)] for r in range(n)]

    for col in range(n):
        # Partial pivoting
        pivot_row = max(range(col, n), key=lambda r: abs(aug[r][col]))
        if abs(aug[pivot_row][col]) < 1e-11:
            raise ValueError("Matrix is singular (det = 0); inverse does not exist!")
        aug[col], aug[pivot_row] = aug[pivot_row], aug[col]

        # Normalize pivot row so pivot == 1.0
        p_val = aug[col][col]
        for k in range(2 * n):
            aug[col][k] /= p_val

        # Eliminate BOTH below and above the pivot (Gauss-Jordan!)
        for row in range(n):
            if row != col:
                factor = aug[row][col]
                for k in range(2 * n):
                    aug[row][k] -= factor * aug[col][k]

    return [row[n:] for row in aug]

def mat_vec_mul(M: list[list[float]], v: list[float]) -> list[float]:
    return [sum(M[i][j] * v[j] for j in range(3)) for i in range(3)]

if __name__ == "__main__":
    # Official Rec.709 / sRGB Linear RGB -> CIE XYZ (D65) Primary Matrix in DaVinci Resolve
    M_rgb_to_xyz = [
        [0.4124564, 0.3575761, 0.1804375],
        [0.2126729, 0.7151522, 0.0721750],
        [0.0193339, 0.1191920, 0.9503041],
    ]
    M_xyz_to_rgb = gauss_jordan_inverse_3x3(M_rgb_to_xyz)

    print("Computed Inverse M_xyz_to_rgb (CIE XYZ -> Linear Rec.709 RGB):")
    for row in M_xyz_to_rgb:
        print(" ", [round(x, 6) for x in row])

    sample_rgb = [0.85, 0.42, 0.15]
    xyz = mat_vec_mul(M_rgb_to_xyz, sample_rgb)
    recovered_rgb = mat_vec_mul(M_xyz_to_rgb, xyz)
    print("Original RGB: ", sample_rgb)
    print("CIE XYZ:      ", [round(x, 6) for x in xyz])
    print("Round-trip RGB:", [round(x, 6) for x in recovered_rgb])`,
      compilerNotes:
        'Run with `python3 pa_lu_and_color_space_inverse.py`. Notice that the first row of the computed inverse `M_xyz_to_rgb` (`[3.240454, -1.537139, -0.498531]`) matches the official ITU-R BT.709 / IEC 61966-2-1 sRGB inverse specification to 6 decimal places!',
      annotations: [
        {
          lines: '20-25',
          title: 'Simultaneous Downward & Upward Elimination (`if row != col`)',
          explanation:
            'Unlike standard Gaussian elimination (`range(col + 1, n)`), Gauss-Jordan eliminates across all rows `row != col` to reduce the left block directly to `I_3`.',
        },
        {
          lines: '32-38',
          title: 'DaVinci Resolve / ACES Color Space Primary Inversion',
          explanation:
            'Inverting the $3\\times 3$ Rec.709 RGB-to-XYZ primary matrix produces the exact XYZ-to-RGB matrix used inside every display shader.',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch18-q1',
      number: 1,
      title: 'Extracting Multipliers (l_ij) and Pivots in A = LU',
      category: 'Gaussian Elimination & LU',
      prompt:
        'During Gaussian Elimination on $A = \\begin{bmatrix} 3 & 1 & 2 \\\\ 6 & 5 & 7 \\\\ -3 & 2 & 4 \\end{bmatrix}$, you use the first pivot $u_{11} = 3$ to eliminate Column 1. What are the two multipliers $\\ell_{21}$ and $\\ell_{31}$ stored in the first column of $L$? (Format: `2, -1`)',
      placeholder: 'e.g., 2, -1',
      expectedKeywords: ['2', '-1'],
      acceptedAnswers: ['2, -1', '2,-1', 'l21=2, l31=-1', '2 and -1'],
      hint1: {
        title: 'Apply the Multiplier Formula l_ij = a_ij / pivot',
        nudge:
          'Divide the entries below the first pivot ($a_{21} = 6$ and $a_{31} = -3$) by the first pivot $u_{11} = 3$.',
      },
      hint2: {
        title: 'Compute 6 / 3 and -3 / 3',
        skeleton: 'l_21 = 6 / 3 = 2, and l_31 = -3 / 3 = -1.',
        latex: '\\ell_{21} = \\frac{6}{3} = 2, \\qquad \\ell_{31} = \\frac{-3}{3} = -1',
      },
      fullSolution: {
        explanation:
          'The multipliers for Column 1 are l_21 = a_21 / u_11 = 6 / 3 = 2 and l_31 = a_31 / u_11 = -3 / 3 = -1, which sit directly below the 1 in Column 1 of L.',
        latex: '\\ell_{21} = 2, \\quad \\ell_{31} = -1',
        finalValue: '2, -1',
      },
    },
    {
      id: 'ch18-q2',
      number: 2,
      title: 'Computing the Product of Pivots & Determinant from U',
      category: 'Pivots & Determinants',
      prompt:
        'In Question 1, after completing Gaussian Elimination on $A = \\begin{bmatrix} 3 & 1 & 2 \\\\ 6 & 5 & 7 \\\\ -3 & 2 & 4 \\end{bmatrix}$ with ZERO row swaps, the upper-triangular matrix is $U = \\begin{bmatrix} 3 & 1 & 2 \\\\ 0 & 3 & 3 \\\\ 0 & 0 & 3 \\end{bmatrix}$. What is $\\det(A)$?',
      placeholder: 'Enter an integer',
      expectedKeywords: ['27'],
      acceptedAnswers: ['27', 'det=27'],
      hint1: {
        title: 'How Does det(A) Relate to the Diagonal Pivots of U?',
        nudge:
          'When no row swaps occur ($P = I$), $\\det(A) = \\det(L)\\det(U) = 1 \\times (u_{11} \\cdot u_{22} \\cdot u_{33})$.',
      },
      hint2: {
        title: 'Multiply the Three Pivots on the Main Diagonal of U',
        skeleton: 'The three pivots on the diagonal of U are 3, 3, and 3. Multiply 3 * 3 * 3.',
        latex: '\\det(A) = u_{11} \\cdot u_{22} \\cdot u_{33} = 3 \\times 3 \\times 3 = 27',
      },
      fullSolution: {
        explanation:
          'Because elimination without row swaps preserves the determinant, det(A) equals the product of the pivots on the diagonal of U: 3 * 3 * 3 = 27.',
        latex: '3 \\times 3 \\times 3 = 27',
        finalValue: '27',
      },
    },
    {
      id: 'ch18-q3',
      number: 3,
      title: 'Inverting an Elementary Elimination Matrix E_ij',
      category: 'Elimination Matrices',
      prompt:
        'The elementary elimination matrix $E_{31} = \\begin{bmatrix} 1 & 0 & 0 \\\\ 0 & 1 & 0 \\\\ -5 & 0 & 1 \\end{bmatrix}$ subtracts $5$ times Row 1 from Row 3. What number sits in position $(3, 1)$ (row 3, column 1) of its inverse matrix $E_{31}^{-1}$?',
      placeholder: 'Enter an integer',
      expectedKeywords: ['5'],
      acceptedAnswers: ['5', '+5'],
      hint1: {
        title: 'How Do You Undo "Subtract 5 Times Row 1 from Row 3"?',
        nudge:
          'To reverse subtracting $5 R_1$ from $R_3$, you simply ADD $5 R_1$ back to $R_3$!',
      },
      hint2: {
        title: 'Flip the Sign of the Off-Diagonal Multiplier',
        skeleton: 'Inverting a single elementary elimination matrix E_ij keeps 1s on the diagonal and changes -l_ij at (i, j) to +l_ij.',
        latex: 'E_{31} = \\begin{bmatrix} 1 & 0 & 0 \\\\ 0 & 1 & 0 \\\\ -5 & 0 & 1 \\end{bmatrix} \\implies E_{31}^{-1} = \\begin{bmatrix} 1 & 0 & 0 \\\\ 0 & 1 & 0 \\\\ +5 & 0 & 1 \\end{bmatrix}',
      },
      fullSolution: {
        explanation:
          'To invert the row operation "Row 3 <- Row 3 - 5 * Row 1", we perform "Row 3 <- Row 3 + 5 * Row 1", so position (3, 1) of E_31^-1 is +5.',
        latex: '+5',
        finalValue: '5',
      },
    },
    {
      id: 'ch18-q4',
      number: 4,
      title: 'Applying the Reverse-Order ("Socks-and-Shoes") Inverse Law',
      category: 'Matrix Inverses',
      prompt:
        'Suppose $A$ and $B$ are invertible $2\\times 2$ matrices with $A^{-1} = \\begin{bmatrix} 1 & 2 \\\\ 0 & 1 \\end{bmatrix}$ and $B^{-1} = \\begin{bmatrix} 1 & 0 \\\\ 3 & 1 \\end{bmatrix}$. Using $(AB)^{-1} = B^{-1}A^{-1}$ (careful with the order!), what is the bottom-right entry $((AB)^{-1})_{2,2}$ (row 2, column 2) of $(AB)^{-1}$?',
      placeholder: 'Enter an integer',
      expectedKeywords: ['7'],
      acceptedAnswers: ['7', '+7'],
      hint1: {
        title: 'Multiply B^-1 on the Left by A^-1 on the Right',
        nudge:
          'Remember: $(AB)^{-1} = B^{-1} A^{-1}$, NOT $A^{-1} B^{-1}$! Click "Hint: Show Multiplier & Inverse Laws" in the EliminationLuLab.',
      },
      hint2: {
        title: 'Compute Row 2 of B^-1 Dotted With Column 2 of A^-1',
        skeleton: 'Row 2 of B^-1 is [3, 1]. Column 2 of A^-1 is [2, 1]^T. Dot product = 3*2 + 1*1 = 7.',
        latex: '(AB)^{-1} = B^{-1}A^{-1} = \\begin{bmatrix} 1 & 0 \\\\ 3 & 1 \\end{bmatrix} \\begin{bmatrix} 1 & 2 \\\\ 0 & 1 \\end{bmatrix} = \\begin{bmatrix} 1 & 2 \\\\ 3 & 7 \\end{bmatrix}',
      },
      fullSolution: {
        explanation:
          'By the reverse-order law, (AB)^-1 = B^-1 A^-1. The (2,2) entry is Row 2 of B^-1 ([3, 1]) dotted with Column 2 of A^-1 ([2, 1]^T), which equals 3(2) + 1(1) = 7. (If you multiplied in the wrong order A^-1 B^-1, you would get 1 instead of 7!)',
        latex: '3(2) + 1(1) = 7',
        finalValue: '7',
      },
    },
    {
      id: 'ch18-q5',
      number: 5,
      title: 'Computational Cost of Solving Lc = Pb and Ux = c Using Pre-Factored LU',
      category: 'Numerical Complexity',
      prompt:
        'An $n\\times n$ matrix $A$ with $n = 100$ has ALREADY been factored into $A = LU$. To solve $A\\vec{x} = \\vec{b}$ for a single new vector $\\vec{b}$ using Forward Substitution ($L\\vec{c} = \\vec{b}$, $\\frac{1}{2}n^2$ ops) followed by Back Substitution ($U\\vec{x} = \\vec{c}$, $\\frac{1}{2}n^2$ ops), approximately how many total multiply-add pairs ($\\frac{1}{2}n^2 + \\frac{1}{2}n^2 = n^2$) are required?',
      placeholder: 'Enter an integer',
      expectedKeywords: ['10000'],
      acceptedAnswers: ['10000', '10,000', '10^4'],
      hint1: {
        title: 'Add Forward Substitution Cost (n^2 / 2) + Back Substitution Cost (n^2 / 2)',
        nudge:
          'Once $L$ and $U$ are already cached, you do NOT pay $\\frac{1}{3}n^3$ anymore—you only pay $n^2$ multiply-add pairs!',
      },
      hint2: {
        title: 'Evaluate n^2 for n = 100',
        skeleton: 'n^2 = 100^2 = 10,000 multiply-add operations (compared to ~333,333 for factoring A = LU from scratch!).',
        latex: '\\frac{1}{2}n^2 + \\frac{1}{2}n^2 = n^2 = 100^2 = 10,000',
      },
      fullSolution: {
        explanation:
          'Forward substitution takes ~n^2/2 = 5,000 multiply-adds and back substitution takes ~n^2/2 = 5,000 multiply-adds, totaling n^2 = 10,000 multiply-add pairs (over 33x faster than re-running Gaussian elimination!).',
        latex: '100^2 = 10,000',
        finalValue: '10000',
      },
    },
    {
      id: 'ch18-q6',
      number: 6,
      title: '3Blue1Brown Geometric Meaning of a Singular Matrix (det(A) = 0)',
      category: 'Geometric Singularity',
      prompt:
        'In 3Blue1Brown Chapter 7 (and Tab 2 of the EliminationLuLab), suppose a $2\\times 2$ matrix $A$ has $\\det(A) = 0$ and crushes 2D space onto a 1D line (the Column Space $C(A)$). If the target vector $\\vec{b}$ lies strictly **ON** that 1D Column Space line, how many solutions $\\vec{x}$ satisfy $A\\vec{x} = \\vec{b}$? (Enter `0`, `1`, or `infinite`)',
      placeholder: 'Enter 0, 1, or infinite',
      expectedKeywords: ['infinite', 'infinitely', 'inf'],
      acceptedAnswers: ['infinite', 'infinitely many', 'inf', 'infinity'],
      hint1: {
        title: 'Test the "Singular: ∞ Solutions" Preset in Tab 2 of the EliminationLuLab!',
        nudge:
          'When an entire 1D line of input vectors (the Null Space $N(A)$) gets crushed into $(0,0)$, what happens at any reachable output point $\\vec{b} \\in C(A)$?',
        labActionLabel: 'Click "Singular: ∞ Solutions" in Tab 2 of EliminationLuLab',
      },
      hint2: {
        title: 'Adding Any Null Space Vector Preserves Ax = b',
        skeleton: 'Because b lies in C(A), there is at least one solution x_p. And for every vector v_n in the 1D Null Space line (A * v_n = 0), A(x_p + v_n) = b + 0 = b, giving an entire line of INFINITELY MANY solutions!',
        latex: '\\vec{b} \\in C(A) \\land \\det(A) = 0 \\implies \\vec{x} = \\vec{x}_p + c\\vec{v}_{\\text{null}} \\; (\\text{infinite solutions})',
      },
      fullSolution: {
        explanation:
          'When det(A) = 0 and b lies on the collapsed Column Space line C(A), an entire line of input vectors parallel to the Null Space N(A) all get squished onto the exact same point b, yielding infinitely many solutions.',
        latex: '\\infty \\text{ (infinite)}',
        finalValue: 'infinite',
      },
    },
  ],
  miniProject: {
    title: 'Partial-Pivoting PA=LU Solver & DaVinci/AE Inverse Transform Engine',
    tagline:
      'Build a numerical linear algebra engine in C++20 or Python that factors PA = LU with partial pivoting, solves multiple right-hand sides in O(n^2), diagnoses singular rank breakdown, and inverts 3×3 color/layer matrices.',
    overview:
      'In this mini-project, you will build a production-grade $3\\times 3$ / $n\\times n$ linear solver and matrix inversion engine modeled on `Eigen::PartialPivLU` and DaVinci Resolve\'s Color Space Transform (CST) math kernel. Your engine will factor $P A = L U$ with partial pivoting, verify $|PA - LU|_F < 10^{-10}$, solve batched right-hand sides $\\vec{b}_1, \\vec{b}_2, \\dots$ in $O(n^2)$ via Forward and Back Substitution, classify singular systems into `0 solutions` vs. `infinite solutions`, and verify round-trip pixel inversion ($M^{-1} M \\vec{c} = \\vec{c}$).',
    specifications: [
      'Implement `factor_pa_lu(A)` with Partial Pivoting (swapping the largest-magnitude candidate in column `k` to the pivot position) and return `(P, L, U, swap_count, rank)`.',
      'Verify the factorization invariant $\\|P A - L U\\|_{\\max} < 10^{-9}$ and compute $\\det(A) = (-1)^{\\text{swaps}} \\prod_{k=1}^n U_{kk}$.',
      'Implement `solve_lu(P, L, U, b)` performing $O(n^2)$ Forward Substitution ($L\\vec{c} = P\\vec{b}$) and Back Substitution ($U\\vec{x} = \\vec{c}$), plus a Gauss-Jordan $[A \\mid I] \\to [I \\mid A^{-1}]$ inverter.',
      'Pass all 4 verification test cases below.',
    ],
    cppStarterCode: `#include <iostream>
#include <array>
#include <cmath>

using Mat3 = std::array<std::array<double, 3>, 3>;
using Vec3 = std::array<double, 3>;

struct LuDecomp {
    Mat3 P, L, U;
    int swaps;
    int rank;
    double det;
};

LuDecomp decompose_pa_lu(Mat3 A) {
    Mat3 L = {{{1,0,0}, {0,1,0}, {0,0,1}}};
    Mat3 P = {{{1,0,0}, {0,1,0}, {0,0,1}}};
    int swaps = 0, rank = 0;

    for (int col = 0; col < 3; ++col) {
        int piv = col;
        for (int r = col + 1; r < 3; ++r)
            if (std::abs(A[r][col]) > std::abs(A[piv][col])) piv = r;

        if (std::abs(A[piv][col]) < 1e-10) continue;
        rank++;
        if (piv != col) {
            std::swap(A[col], A[piv]);
            std::swap(P[col], P[piv]);
            for (int k = 0; k < col; ++k) std::swap(L[col][k], L[piv][k]);
            swaps++;
        }
        for (int row = col + 1; row < 3; ++row) {
            double mult = A[row][col] / A[col][col];
            L[row][col] = mult;
            for (int k = col; k < 3; ++k) A[row][k] -= mult * A[col][k];
        }
    }
    double det = (rank < 3) ? 0.0 : ((swaps % 2 == 0 ? 1.0 : -1.0) * A[0][0] * A[1][1] * A[2][2]);
    return {P, L, A, swaps, rank, det};
}

Vec3 solve_with_lu(const LuDecomp& lu, const Vec3& b) {
    Vec3 c = {0, 0, 0}, x = {0, 0, 0};
    for (int i = 0; i < 3; ++i) {
        for (int j = 0; j < 3; ++j) c[i] += lu.P[i][j] * b[j];
        for (int j = 0; j < i; ++j) c[i] -= lu.L[i][j] * c[j];
    }
    for (int i = 2; i >= 0; --i) {
        double s = c[i];
        for (int j = i + 1; j < 3; ++j) s -= lu.U[i][j] * x[j];
        x[i] = s / lu.U[i][i];
    }
    return x;
}

int main() {
    Mat3 A = {{{2, 1, 1}, {4, -6, 0}, {-2, 7, 2}}};
    auto lu = decompose_pa_lu(A);
    Vec3 x1 = solve_with_lu(lu, {5, -2, 9});
    Vec3 x2 = solve_with_lu(lu, {4, -2, 7});
    std::cout << "rank=" << lu.rank << " det=" << lu.det
              << " | x1=[" << x1[0] << "," << x1[1] << "," << x1[2] << "]"
              << " | x2=[" << x2[0] << "," << x2[1] << "," << x2[2] << "]\\n";
    return 0;
}`,
    pythonStarterCode: `def decompose_pa_lu(A_in: list[list[float]]) -> dict:
    U = [row[:] for row in A_in]
    L = [[1.0 if r == c else 0.0 for c in range(3)] for r in range(3)]
    P = [[1.0 if r == c else 0.0 for c in range(3)] for r in range(3)]
    swaps, rank = 0, 0

    for col in range(3):
        piv = max(range(col, 3), key=lambda r: abs(U[r][col]))
        if abs(U[piv][col]) < 1e-10:
            continue
        rank += 1
        if piv != col:
            U[col], U[piv] = U[piv], U[col]
            P[col], P[piv] = P[piv], P[col]
            for k in range(col):
                L[col][k], L[piv][k] = L[piv][k], L[col][k]
            swaps += 1
        for row in range(col + 1, 3):
            mult = U[row][col] / U[col][col]
            L[row][col] = mult
            for k in range(col, 3):
                U[row][k] -= mult * U[col][k]

    det = 0.0 if rank < 3 else ((-1.0 if swaps % 2 else 1.0) * U[0][0] * U[1][1] * U[2][2])
    return {"P": P, "L": L, "U": U, "swaps": swaps, "rank": rank, "det": round(det, 6)}

def solve_with_lu(lu: dict, b: list[float]) -> list[float]:
    P, L, U = lu["P"], lu["L"], lu["U"]
    c = [sum(P[i][j] * b[j] for j in range(3)) for i in range(3)]
    for i in range(3):
        for j in range(i):
            c[i] -= L[i][j] * c[j]
    x = [0.0, 0.0, 0.0]
    for i in range(2, -1, -1):
        x[i] = (c[i] - sum(U[i][j] * x[j] for j in range(i + 1, 3))) / U[i][i]
    return [round(v, 6) for v in x]

if __name__ == "__main__":
    A = [[2.0, 1.0, 1.0], [4.0, -6.0, 0.0], [-2.0, 7.0, 2.0]]
    lu = decompose_pa_lu(A)
    print(f"rank={lu['rank']} det={lu['det']} | x1={solve_with_lu(lu, [5, -2, 9])} | x2={solve_with_lu(lu, [4, -2, 7])}")`,
    testCases: [
      {
        id: 'ch18-tc1',
        input: 'Strang system A = [[2,1,1],[4,-6,0],[-2,7,2]] with b_1 = [5, -2, 9]^T and b_2 = [4, -2, 7]^T',
        expectedOutput: 'rank = 3, det = -16, x_1 = [1, 1, 2]^T, x_2 = [1, 1, 1]^T',
        rationale:
          'Verifies factoring once solves multiple right-hand sides in O(n^2) and computes the exact determinant from the pivots.',
      },
      {
        id: 'ch18-tc2',
        input: 'Zero-pivot matrix A = [[0, 2, 1], [2, 4, 2], [4, 6, 5]] with b = [4, 8, 18]^T',
        expectedOutput: 'Permutation P swaps rows (swaps >= 1), rank = 3, det = -8, x = [1, 1, 2]^T',
        rationale:
          'Verifies Partial Pivoting rescues a zero pivot at (1,1) via P and preserves P*A == L*U.',
      },
      {
        id: 'ch18-tc3',
        input: 'Singular matrix A = [[1, 2, 1], [2, 4, 3], [3, 6, 4]]',
        expectedOutput: 'rank = 2 (< 3), det = 0.0 (Singular detected cleanly without division-by-zero NaN!)',
        rationale:
          'Verifies the zero-pivot threshold (`< 1e-10`) detects rank deficiency and avoids dividing by zero.',
      },
      {
        id: 'ch18-tc4',
        input: 'Gauss-Jordan inversion of A = [[1,0,0],[-1,1,0],[0,-1,1]] (Difference Matrix)',
        expectedOutput: 'A^-1 = [[1,0,0],[1,1,0],[1,1,1]] (Sum Matrix) with A * A^-1 == I_3',
        rationale:
          'Verifies building A^-1 by solving [A | I] -> [I | A^-1] (or calling `solve_with_lu` on columns e_1, e_2, e_3 of I_3).',
      },
    ],
    verificationChecklist: [
      {
        id: 'ch18-chk1',
        label: 'Partial Pivoting & Multiplier Row-Swap Synchronization',
        verificationDetail:
          'Confirm when rows `col` and `piv` are swapped in `U` and `P`, the previously computed multipliers `L[col][0..col-1]` are also swapped so `P*A == L*U` holds.',
      },
      {
        id: 'ch18-chk2',
        label: 'Unit Lower-Triangular `L` (`1`s on Diagonal) & Upper-Triangular `U`',
        verificationDetail:
          'Confirm `L` has `1.0` on its main diagonal and `U` has zeros below its main diagonal.',
      },
      {
        id: 'ch18-chk3',
        label: 'Two-Stage $O(n^2)$ Forward & Back Substitution',
        verificationDetail:
          'Confirm `solve_with_lu` applies `P*b`, solves `L*c = P*b` top-to-bottom, and solves `U*x = c` bottom-to-top without touching `A`.',
      },
      {
        id: 'ch18-chk4',
        label: 'Zero-Pivot Singularity Guard (`|pivot| < 1e-10`)',
        verificationDetail:
          'Confirm singular matrices return `rank < 3` and `det = 0` without dividing by zero.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 18 Boss Gate: The MIT 18.06 Elimination, LU & Inverse Examiner',
    examinerPersona:
      'You are Professor Gilbert Strang (MIT 18.06 Linear Algebra) alongside Grant Sanderson (3Blue1Brown). You test whether the student understands the Row Picture vs. Column Picture of $A\\vec{x}=\\vec{b}$, can execute Gaussian Elimination to find pivots and multipliers $\\ell_{ij}$ for $A = LU$ (and $PA = LU$), can compute $A^{-1}$ via Gauss-Jordan $[A \\mid I] \\to [I \\mid A^{-1}]$, and can explain both algebraically and geometrically what happens when a matrix is singular ($\\det(A) = 0$).',
    syllabusTopics: [
      'MIT 18.06 Row Picture (intersecting planes) vs. Column Picture (linear combinations of columns spanning the Column Space $C(A)$)',
      'Gaussian Elimination: pivots, multipliers $\\ell_{ij} = a_{ij}/u_{jj}$, upper-triangular $U$, Back Substitution, and $\\det(A) = \\pm \\prod u_{kk}$',
      'Elementary Elimination Matrices $E_{ij}$ (and $E_{ij}^{-1}$), Permutation Matrices $P$, and Partial Pivoting',
      '$A = LU$ and $PA = LU$ Factorization: why $L = E_{21}^{-1}E_{31}^{-1}E_{32}^{-1}$ holds raw multipliers $+\\ell_{ij}$ without cross-terms, and $O(n^2)$ Forward/Back Substitution',
      'Inverse Matrices $A^{-1}$, the Socks-and-Shoes Reverse-Order Law $(AB)^{-1} = B^{-1}A^{-1}$, and Gauss-Jordan Elimination $[A \\mid I] \\to [I \\mid A^{-1}]$',
      '3Blue1Brown Chapter 7 Geometric Singularity ($\\det(A)=0$, collapsed Column Space $C(A)$, Null Space $N(A)$ crushed to $\\vec{0}$, and $0$ vs. $\\infty$ solutions)',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Ask the student to explain: (a) **why the lower-triangular matrix $L$ in $A = LU$ stores the exact multipliers $+\\ell_{ij}$ cleanly without cross-term interference** (using the reverse-order inverse law $(E_{32}E_{31}E_{21})^{-1} = E_{21}^{-1}E_{31}^{-1}E_{32}^{-1}$), AND (b) **why numerical software factors $PA = LU$ once ($\approx \\frac{1}{3}n^3$) and uses Forward/Back Substitution ($O(n^2)$) rather than explicitly computing $A^{-1}$** (or contrast the Row Picture vs. Column Picture and 3B1B\'s geometric view of $A^{-1}$).',
      q2CalculationFocus:
        'Provide an unseen $3\\times 3$ matrix $A$ (different from the lesson examples—either a clean 3-pivot matrix for $A = LU$ or a matrix requiring 1 row swap for $PA = LU$) and a right-hand side $\\vec{b}$. Ask the student to: (a) find all 3 pivots and the multipliers $\\ell_{ij}$, (b) write down the exact matrices $L$ and $U$ (and $P$ if a swap occurred) plus $\\det(A)$, and (c) solve for $\\vec{x}$ via $L\\vec{c}=P\\vec{b}$ and $U\\vec{x}=\\vec{c}$ (OR compute $A^{-1}$ for an unseen $3\\times 3$ triangular/sparse matrix via Gauss-Jordan $[A \\mid I] \\to [I \\mid A^{-1}]$).',
      q3AppliedScenarioFocus:
        'Provide an unseen $3\\times 3$ singular matrix $A$ ($\\det(A) = 0$, where the 3rd row reduces to $[0 \\;\\; 0 \\;\\; 0]$) with a parameterized right-hand side $\\vec{b} = [b_1, b_2, k]^T$ (different from Example 4). Ask the student to: (a) find the exact value of $k$ that gives **infinitely many solutions** vs. **zero solutions**, and (b) explain geometrically in terms of the **Column Space $C(A)$** and **Null Space $N(A)$** (3Blue1Brown Ch. 7) why a singular matrix can never have a unique solution.',
    },
    gradingRubric: [
      'Award full credit on Q1 if the student clearly explains the reverse-order product $(E_{32}E_{31}E_{21})^{-1} = E_{21}^{-1}E_{31}^{-1}E_{32}^{-1}$ avoiding row cross-contamination AND explains the $O(n^3)$ factorization vs. $O(n^2)$ forward/back substitution reuse advantage.',
      'Award full credit on Q2 if the student computes the exact multipliers $\\ell_{ij}$, places $1$s on the diagonal of $L$, identifies the 3 pivots in $U$ and $\\det(A)$, and solves accurately for $\\vec{x}$ (or $A^{-1}$).',
      'Award full credit on Q3 if the student eliminates to the zero row to find the exact solvency condition on $k$ AND connects $0$ solutions to $\\vec{b} \\notin C(A)$ and $\\infty$ solutions to $\\vec{b} \\in C(A)$ plus the Null Space $N(A)$.',
    ],
  },
};
