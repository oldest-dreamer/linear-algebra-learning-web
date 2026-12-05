import { ChapterContent } from '../../types/curriculum';
import { getChapterMeta } from '../curriculumMap';

export const ch21Content: ChapterContent = {
  meta: getChapterMeta(21)!,
  overview:
    'In Chapter 19 we discovered Gilbert Strang\'s Fundamental Theorem of Linear Algebra: the Row Space $C(A^T)$ is perpendicular to the Null Space $N(A)$ in $\\mathbb{R}^n$, and the Column Space $C(A)$ is perpendicular to the Left Null Space $N(A^T)$ in $\\mathbb{R}^m$. Now, in **MIT 18.06 Unit II (Lectures 14–17)**, we put orthogonality to work on the single most important applied problem in data science, computer vision, motion tracking, and color science: **What do we do when an overdetermined system $A\\vec{x} = \\vec{b}$ ($m > n$) has NO solution because $\\vec{b}$ lies outside the Column Space $C(A)$?** The answer is **Orthogonal Projection**: we project $\\vec{b}$ perpendicularly onto the closest vector $\\vec{p} = A\\hat{x} \\in C(A)$ so the residual error $\\vec{e} = \\vec{b} - A\\hat{x}$ is orthogonal to $C(A)$ ($\\vec{e} \\in N(A^T) \\iff A^T\\vec{e} = \\vec{0}$), yielding the celebrated **Normal Equations $A^T A \\hat{x} = A^T \\vec{b}$** and the **Projection Matrix $P = A(A^T A)^{-1}A^T$**. Finally, we ask: *How can we make $A^T A$ collapse into the Identity matrix $I$ so projection requires zero matrix inversion?* That leads us to **Orthonormal Matrices ($Q^T Q = I$)**, **Gram-Schmidt Orthogonalization**, and the **$A = QR$ Factorization**.',
  learningObjectives: [
    'Test vector and subspace orthogonality ($\\vec{x}^T \\vec{y} = 0$, Pythagorean Theorem $\\|\\vec{x} + \\vec{y}\\|^2 = \\|\\vec{x}\\|^2 + \\|\\vec{y}\\|^2$, and orthogonal complements $C(A) \\perp N(A^T)$) and compute 1D projections $\\vec{p} = \\frac{\\vec{a}^T\\vec{b}}{\\vec{a}^T\\vec{a}}\\vec{a}$ and rank-$1$ projection matrices $P = \\frac{\\vec{a}\\vec{a}^T}{\\vec{a}^T\\vec{a}}$.',
    'Derive the Normal Equations $A^T A \\hat{x} = A^T \\vec{b}$ and subspace projection matrix $P = A(A^T A)^{-1}A^T$ from the geometric condition $\\vec{e} = \\vec{b} - A\\hat{x} \\perp C(A)$, verify the projection properties $P^2 = P$ and $P^T = P$, and prove that $A^T A$ is invertible if and only if $A$ has linearly independent columns ($N(A^T A) = N(A)$).',
    'Formulate and solve Least-Squares linear ($y = C + Dt$) and polynomial ($y = C + Dt + Et^2$) regression problems for noisy overdetermined datasets by minimizing $\\|\\vec{b} - A\\vec{x}\\|^2$.',
    'Exploit orthonormal columns $Q$ ($Q^T Q = I$) to preserve vector lengths ($\\|Q\\vec{x}\\| = \\|\\vec{x}\\|$) and dot products, invert square orthogonal matrices via $Q^{-1} = Q^T$, and collapse the Normal Equations into $\\hat{x} = Q^T \\vec{b}$ and $P = QQ^T$.',
    'Execute Classical and Modified Gram-Schmidt orthogonalization to factor any full-column-rank matrix into $A = QR$ (orthonormal $Q$ times upper-triangular $R = Q^T A$) and solve Least Squares cleanly via back-substitution on $R\\hat{x} = Q^T \\vec{b}$.',
  ],
  sections: [
    {
      id: 'ch21-sec1',
      title: '1. Orthogonal Vectors, Subspaces & 1D Projections Onto a Line',
      summary:
        'Two vectors are orthogonal iff x^T y = 0 (satisfying the Pythagorean Theorem ||x+y||^2 = ||x||^2 + ||y||^2); projecting b onto a line through a splits b into a parallel projection p and a perpendicular error e = b - p.',
      paragraphs: [
        'Two vectors $\\vec{x}, \\vec{y} \\in \\mathbb{R}^n$ are **orthogonal** ($\\vec{x} \\perp \\vec{y}$) if and only if their dot product is zero: $\\vec{x}^T \\vec{y} = 0$. Expanding the squared length of $\\vec{x} + \\vec{y}$ reveals the $n$-dimensional **Pythagorean Theorem**:\n$$\\|\\vec{x} + \\vec{y}\\|^2 = (\\vec{x} + \\vec{y})^T (\\vec{x} + \\vec{y}) = \\vec{x}^T\\vec{x} + 2\\vec{x}^T\\vec{y} + \\vec{y}^T\\vec{y} = \\|\\vec{x}\\|^2 + \\|\\vec{y}\\|^2 \\iff \\vec{x}^T\\vec{y} = 0$$\nTwo subspaces $V, W \\subseteq \\mathbb{R}^n$ are orthogonal if **every** vector in $V$ is orthogonal to **every** vector in $W$. As we proved in Chapter 19, the Row Space $C(A^T)$ and Null Space $N(A)$ are **orthogonal complements** in $\\mathbb{R}^n$, and the Column Space $C(A)$ and Left Null Space $N(A^T)$ are **orthogonal complements** in $\\mathbb{R}^m$.',
        '**Projecting a Vector $\\vec{b}$ Onto a 1D Line Spanned by $\\vec{a}$:**\nSuppose we want the point $\\vec{p} = \\hat{x}\\vec{a}$ along the line through $\\vec{a}$ that lies **closest** to $\\vec{b}$. By the Pythagorean Theorem, the shortest distance occurs when the **error vector $\\vec{e} = \\vec{b} - \\hat{x}\\vec{a}$ is perpendicular to $\\vec{a}$**:\n$$\\vec{a}^T (\\vec{b} - \\hat{x}\\vec{a}) = 0 \\implies \\hat{x} (\\vec{a}^T \\vec{a}) = \\vec{a}^T \\vec{b} \\implies \\hat{x} = \\frac{\\vec{a}^T \\vec{b}}{\\vec{a}^T \\vec{a}}, \\qquad \\vec{p} = \\hat{x}\\vec{a} = \\frac{\\vec{a}^T \\vec{b}}{\\vec{a}^T \\vec{a}} \\vec{a}$$',
        '**The Rank-1 Projection Matrix $P$:**\nCan we write the projection $\\vec{p} = P\\vec{b}$ as a matrix $P$ multiplying $\\vec{b}$? Move the scalar $\\vec{a}^T \\vec{b}$ to the right of $\\vec{a}$:\n$$\\vec{p} = \\vec{a} \\frac{\\vec{a}^T \\vec{b}}{\\vec{a}^T \\vec{a}} = \\left(\\frac{\\vec{a} \\vec{a}^T}{\\vec{a}^T \\vec{a}}\\right) \\vec{b} \\implies P = \\frac{\\vec{a} \\vec{a}^T}{\\vec{a}^T \\vec{a}}$$\nNotice that $\\vec{a}\\vec{a}^T$ is an $m \\times m$ outer-product matrix of **rank $1$** whose Column Space is the line through $\\vec{a}$! Every orthogonal projection matrix $P$ satisfies two fundamental geometric properties:\n1. **Symmetry ($P^T = P$):** $(\\vec{a}\\vec{a}^T)^T = \\vec{a}\\vec{a}^T$.\n2. **Idempotence ($P^2 = P$):** Projecting a second time does nothing because $\\vec{p} = P\\vec{b}$ is *already* on the line! Moreover, $I - P$ is the complementary projection matrix that projects $\\vec{b}$ onto the perpendicular error vector $\\vec{e} = (I - P)\\vec{b}$.',
      ],
      keyFormulas: [
        {
          label: '1D Orthogonal Projection Scalar x-hat, Vector p, and Rank-1 Projection Matrix P',
          latex: '\\hat{x} = \\frac{\\vec{a}^T \\vec{b}}{\\vec{a}^T \\vec{a}}, \\qquad \\vec{p} = \\hat{x}\\vec{a} = P\\vec{b}, \\qquad P = \\frac{\\vec{a} \\vec{a}^T}{\\vec{a}^T \\vec{a}}',
          explanation:
            'Note the difference between the inner product a^T a (a scalar in the denominator) and the outer product a a^T (an m x m rank-1 matrix in the numerator).',
        },
        {
          label: 'Fundamental Properties of Every Orthogonal Projection Matrix P',
          latex: 'P^T = P \\; (\\text{Symmetric}), \\qquad P^2 = P \\; (\\text{Idempotent}), \\qquad \\vec{b} = P\\vec{b} + (I - P)\\vec{b} = \\vec{p} + \\vec{e}',
          explanation:
            'P projects onto the subspace S, while I - P projects onto the orthogonal complement S^perp.',
        },
      ],
      realWorldCallout: {
        domain: '3D Physics Engines (Shadow Projection & Collision Sliding Planes)',
        headline: 'Why Sliding Along a Wall in a 3D Game Uses the Complementary Projection (I - P)',
        body: 'When a player character with velocity $\\vec{b}$ collides with a wall whose unit normal vector is $\\hat{n}$, the component into the wall is $\\vec{p} = (\\hat{n}\\hat{n}^T)\\vec{b}$, and the sliding velocity along the wall plane is the complementary orthogonal projection $\\vec{e} = (I - \\hat{n}\\hat{n}^T)\\vec{b}$!',
      },
    },
    {
      id: 'ch21-sec2',
      title: '2. Projections Onto a Subspace & The Normal Equations (A^T A x-hat = A^T b)',
      summary:
        'When Ax = b has no solution, projecting b onto the Column Space C(A) forces the error e = b - Ax-hat to lie in the Left Null Space N(A^T), yielding the Normal Equations A^T A x-hat = A^T b.',
      paragraphs: [
        'Now suppose $A$ is a tall $m \\times n$ matrix ($m > n$) with $n$ linearly independent columns, and $A\\vec{x} = \\vec{b}$ has **no solution** because $\\vec{b} \\notin C(A)$. What is the combination $\\vec{p} = A\\hat{x}$ in the $n$-dimensional Column Space $C(A)$ closest to $\\vec{b}$?\nThe error vector $\\vec{e} = \\vec{b} - A\\hat{x}$ must be **perpendicular to the entire subspace $C(A)$**! That means $\\vec{e}$ is perpendicular to every column $\\vec{a}_1, \\dots, \\vec{a}_n$ of $A$:\n$$\\vec{a}_1^T (\\vec{b} - A\\hat{x}) = 0, \\quad \\dots, \\quad \\vec{a}_n^T (\\vec{b} - A\\hat{x}) = 0 \\iff A^T (\\vec{b} - A\\hat{x}) = \\vec{0}$$\nLook at that equation Through Gilbert Strang\'s Big Picture: saying $\\vec{e} \\perp C(A)$ is identical to saying **$\\vec{e}$ lies in the Left Null Space $N(A^T)$** ($A^T \\vec{e} = \\vec{0}$)! Expanding $A^T(\\vec{b} - A\\hat{x}) = \\vec{0}$ gives the famous **Normal Equations**:\n$$A^T A \\hat{x} = A^T \\vec{b}$$',
        '**Solving for $\\hat{x}$, $\\vec{p}$, and the Subspace Projection Matrix $P$:**\nWhen $A^T A$ is invertible (an $n \\times n$ symmetric matrix), we solve for $\\hat{x}$ and multiply by $A$ to get the projection $\\vec{p} = A\\hat{x}$:\n$$\\hat{x} = (A^T A)^{-1} A^T \\vec{b}, \\qquad \\vec{p} = A\\hat{x} = A(A^T A)^{-1} A^T \\vec{b}, \\qquad P = A(A^T A)^{-1} A^T$$\n**WAIT — Why Can\'t We Simplify $P = A(A^T A)^{-1} A^T$ to $A A^{-1} (A^T)^{-1} A^T = I$?**\nBecause **$A$ is rectangular ($m \\times n$), so $A$ has NO inverse $A^{-1}$**! Only the square $n \\times n$ combination $A^T A$ is invertible. (If $A$ *were* square and invertible, its column space would be all of $\\mathbb{R}^m$, so the projection onto $\\mathbb{R}^m$ really would be $P = I$!)',
        '**Theorem: When Is $A^T A$ Invertible?**\nThe $n \\times n$ matrix $A^T A$ has the **exact same Null Space** as $A$: $N(A^T A) = N(A)$.\n- *Proof:* If $A\\vec{x} = \\vec{0}$, multiplying by $A^T$ gives $A^T A\\vec{x} = \\vec{0}$. Conversely, if $A^T A\\vec{x} = \\vec{0}$, take the dot product with $\\vec{x}^T$: $\\vec{x}^T A^T A\\vec{x} = (A\\vec{x})^T (A\\vec{x}) = \\|A\\vec{x}\\|^2 = 0 \\implies A\\vec{x} = \\vec{0}$!\n- *Conclusion:* **$A^T A$ is invertible if and only if $A$ has linearly independent columns** ($\\text{rank}(A) = n$).',
      ],
      keyFormulas: [
        {
          label: 'The Normal Equations, Optimal Weights x-hat, and Subspace Projection Matrix P',
          latex: 'A^T A \\hat{x} = A^T \\vec{b} \\implies \\hat{x} = (A^T A)^{-1} A^T \\vec{b}, \\qquad \\vec{p} = A\\hat{x} = P\\vec{b}, \\qquad P = A(A^T A)^{-1} A^T',
          explanation:
            'Because the error e = b - Ax-hat is orthogonal to C(A), multiplying by A^T kills the error (A^T e = 0) and produces a square symmetric n x n system for x-hat.',
        },
        {
          label: 'Invertibility Equivalence of A^T A',
          latex: 'N(A^T A) = N(A) \\quad (\\text{since } \\vec{x}^T A^T A \\vec{x} = \\|A\\vec{x}\\|^2) \\implies A^T A \\text{ is invertible} \\iff A \\text{ has independent columns}',
          explanation:
            'For any matrix A, rank(A^T A) = rank(A). Whenever the n columns of A are linearly independent, A^T A is an invertible, symmetric positive-definite n x n matrix.',
        },
      ],
      realWorldCallout: {
        domain: 'DaVinci Resolve ColorChecker Matching & Camera Calibration',
        headline: 'How DaVinci Resolve Fits a 3×3 Color Matrix to 24 Macbeth Chart Patches',
        body: 'A ColorChecker chart provides $m = 24$ measured RGB patches, while a $3 \\times 3$ color-calibration matrix has only $n = 3$ weights per output channel. No $3 \\times 3$ matrix can hit all 24 noisy patches exactly, so DaVinci Resolve solves the $3 \\times 3$ Normal Equations $A^T A \\hat{x} = A^T \\vec{b}$ to minimize total squared color error across all 24 patches!',
      },
      interactivePrompt:
        'In Tab 1 of the OrthogonalityLeastSquaresLab above, inspect the live readouts of $A^T A$, $A^T \\vec{b}$, $\\hat{x}$, and verify that $A^T \\vec{e} = [0, 0]^T$ holds no matter where you drag the data points!',
    },
    {
      id: 'ch21-sec3',
      title: '3. Least Squares Regression & Orthonormal Columns (Q^T Q = I)',
      summary:
        'Least-squares curve fitting minimizes ||b - Ax||^2 by solving A^T A x-hat = A^T b; when columns are orthonormal (Q^T Q = I), the matrix A^T A becomes I and inversion disappears completely.',
      paragraphs: [
        '**Least-Squares Curve Fitting ($\\min_{\\vec{x}} \\|\\vec{b} - A\\vec{x}\\|^2$):**\nSuppose we measure $m$ noisy data points $(t_1, b_1), \\dots, (t_m, b_m)$ and want to fit the best straight line $y(t) = C + Dt$ (or parabola $y(t) = C + Dt + Et^2$). Writing the $m$ equations $C + Dt_i = b_i$ forms an overdetermined system $A\\vec{x} = \\vec{b}$:\n$$A = \\begin{bmatrix} 1 & t_1 \\\\ 1 & t_2 \\\\ \\vdots & \\vdots \\\\ 1 & t_m \\end{bmatrix}, \\qquad \\vec{x} = \\begin{bmatrix} C \\\\ D \\end{bmatrix}, \\qquad \\vec{b} = \\begin{bmatrix} b_1 \\\\ b_2 \\\\ \\vdots \\\\ b_m \\end{bmatrix}$$\nBy the Pythagorean Theorem, for any candidate vector $\\vec{x}$, the vector $\\vec{p} - A\\vec{x}$ lies in $C(A)$ while $\\vec{e} = \\vec{b} - \\vec{p}$ is perpendicular to $C(A)$, so:\n$$\\|\\vec{b} - A\\vec{x}\\|^2 = \\|\\vec{e}\\|^2 + \\|\\vec{p} - A\\vec{x}\\|^2$$\nThis sum of squares is minimized when $\\|\\vec{p} - A\\vec{x}\\|^2 = 0$, i.e. when $A\\hat{x} = \\vec{p}$, which is solved by the **Normal Equations $A^T A \\hat{x} = A^T \\vec{b}$**!',
        '**Orthonormal Vectors ($\\vec{q}_1, \\dots, \\vec{q}_n$) & Matrix $Q$ ($Q^T Q = I$):**\nA set of vectors $\\vec{q}_1, \\dots, \\vec{q}_n$ is **orthonormal** if every vector has unit length ($\\|\\vec{q}_i\\| = 1$) and distinct vectors are perpendicular ($\\vec{q}_i^T \\vec{q}_j = 0$ for $i \\neq j$). Stacking them as the columns of an $m \\times n$ matrix $Q$ yields:\n$$Q^T Q = I_{n \\times n}$$\n- **Length & Angle Preservation:** For any $\\vec{x} \\in \\mathbb{R}^n$, $\\|Q\\vec{x}\\|^2 = (Q\\vec{x})^T(Q\\vec{x}) = \\vec{x}^T (Q^T Q) \\vec{x} = \\vec{x}^T I \\vec{x} = \\|\\vec{x}\\|^2$. Multiplication by $Q$ **never stretches, shrinks, or distorts lengths or angles**, so it never amplifies numerical floating-point error!\n- **Square Orthogonal Matrix ($m = n$):** When $Q$ is square, $Q^T Q = I$ implies **$Q^{-1} = Q^T$** (and $Q Q^T = I$). This Includes all 2D/3D **Rotation Matrices**, **Reflections**, and **Permutation Matrices**.',
        '**How Orthonormal Columns Collapse the Normal Equations:**\nIf the basis matrix has orthonormal columns ($A = Q$), substitute $Q^T Q = I$ into the projection formulas:\n$$Q^T Q \\hat{x} = Q^T \\vec{b} \\implies \\hat{x} = Q^T \\vec{b} \\quad (\\hat{x}_i = \\vec{q}_i^T \\vec{b}), \\qquad \\vec{p} = Q Q^T \\vec{b} = (\\vec{q}_1^T \\vec{b})\\vec{q}_1 + \\dots + (\\vec{q}_n^T \\vec{b})\\vec{q}_n, \\qquad P = Q Q^T$$\nNo matrix inversion $(A^T A)^{-1}$ is needed at all—each coordinate $\\hat{x}_i$ is simply a single dot product $\\vec{q}_i^T \\vec{b}$!',
      ],
      keyFormulas: [
        {
          label: 'Least-Squares Sum of Squared Residuals Objective',
          latex: 'E(\\vec{x}) = \\|\\vec{b} - A\\vec{x}\\|^2 = \\sum_{i=1}^m (b_i - (C + D t_i))^2 \\;\\text{ is minimized at }\\; A^T A \\hat{x} = A^T \\vec{b}',
          explanation:
            'Setting the calculus partial derivatives dE/dC = 0 and dE/dD = 0 produces the exact same Normal Equations as orthogonal subspace projection!',
        },
        {
          label: 'Orthonormal Matrix Identities (Q^T Q = I)',
          latex: 'Q^T Q = I_n, \\qquad \\|Q\\vec{x}\\| = \\|\\vec{x}\\|, \\qquad \\hat{x} = Q^T \\vec{b}, \\qquad P = Q Q^T \\quad (\\text{and } Q^{-1} = Q^T \\text{ if } m = n)',
          explanation:
            'Notice that Q^T Q = I_n always holds for tall orthonormal matrices, whereas P = Q Q^T is the m x m projection matrix onto C(Q) (and only equals I_m when Q is square!).',
        },
      ],
      realWorldCallout: {
        domain: 'After Effects / Mocha Planar & 3D Camera Motion Tracking',
        headline: 'How After Effects Smooths Jittery Video Tracking Keyframes With Least Squares',
        body: 'When After Effects\' 3D Camera Tracker tracks 200 feature points across a shaky handheld shot, sub-pixel sensor noise makes an exact trajectory impossible. The tracker sets up an overdetermined design matrix $A$ and solves $A^T A \\hat{x} = A^T \\vec{b}$ to fit a smooth camera path that rejects pixel jitter!',
      },
      interactivePrompt:
        'In Tab 1 of the OrthogonalityLeastSquaresLab above, switch between "Linear: y = C + Dt" and "Quadratic: y = C + Dt + Et²" on the "Parabolic Gravity Arc" preset to see the squared-error boxes shrink dramatically!',
    },
    {
      id: 'ch21-sec4',
      title: '4. Gram-Schmidt Orthogonalization & The A = QR Factorization',
      summary:
        'Gram-Schmidt transforms any independent columns a_1, ..., a_n into orthonormal columns q_1, ..., q_n by subtracting projections onto previous q vectors and normalizing, factoring A = QR.',
      paragraphs: [
        'Since orthonormal columns $Q$ make projection effortless, how do we turn *any* linearly independent vectors $\\vec{a}, \\vec{b}, \\vec{c}$ into an orthonormal basis $\\vec{q}_1, \\vec{q}_2, \\vec{q}_3$? That is the **Gram-Schmidt Process**:\n1. **First Direction ($\\vec{q}_1$):** Keep the direction of $\\vec{a}$ and divide by its length:\n   $$\\vec{A} = \\vec{a}, \\qquad \\vec{q}_1 = \\frac{\\vec{A}}{\\|\\vec{A}\\|}$$\n2. **Second Direction ($\\vec{q}_2$):** Take $\\vec{b}$ and **subtract its projection along $\\vec{q}_1$** so the remainder $\\vec{B}$ is strictly perpendicular to $\\vec{q}_1$, then normalize:\n   $$\\vec{B} = \\vec{b} - (\\vec{q}_1^T \\vec{b}) \\vec{q}_1, \\qquad \\vec{q}_2 = \\frac{\\vec{B}}{\\|\\vec{B}\\|}$$\n3. **Third Direction ($\\vec{q}_3$):** Subtract the projections of $\\vec{c}$ along **both** $\\vec{q}_1$ and $\\vec{q}_2$, then normalize:\n   $$\\vec{C} = \\vec{c} - (\\vec{q}_1^T \\vec{c}) \\vec{q}_1 - (\\vec{q}_2^T \\vec{c}) \\vec{q}_2, \\qquad \\vec{q}_3 = \\frac{\\vec{C}}{\\|\\vec{C}\\|}$$',
        '**The $A = QR$ Matrix Factorization:**\nHow is the original matrix $A = [\\vec{a}_1 \\mid \\vec{a}_2 \\mid \\vec{a}_3]$ connected to $Q = [\\vec{q}_1 \\mid \\vec{q}_2 \\mid \\vec{q}_3]$? Express each original column $\\vec{a}_j$ in terms of $\\vec{q}_1, \\dots, \\vec{q}_j$:\n$$\\begin{bmatrix} \\vec{a}_1 & \\vec{a}_2 & \\vec{a}_3 \\end{bmatrix} = \\begin{bmatrix} \\vec{q}_1 & \\vec{q}_2 & \\vec{q}_3 \\end{bmatrix} \\begin{bmatrix} \\vec{q}_1^T \\vec{a}_1 & \\vec{q}_1^T \\vec{a}_2 & \\vec{q}_1^T \\vec{a}_3 \\\\ 0 & \\vec{q}_2^T \\vec{a}_2 & \\vec{q}_2^T \\vec{a}_3 \\\\ 0 & 0 & \\vec{q}_3^T \\vec{a}_3 \\end{bmatrix} \\implies A = Q R$$\nBecause later vectors $\\vec{q}_i$ ($i > j$) are constructed to be perpendicular to earlier vectors $\\vec{a}_j$ ($\\vec{q}_i^T \\vec{a}_j = 0$ for $i > j$), the matrix $R = Q^T A$ is **Upper-Triangular** with positive diagonal entries $r_{jj} = \\|\\vec{A}_j\\| > 0$!',
        '**Solving Least Squares via $R\\hat{x} = Q^T \\vec{b}$ & Modified Gram-Schmidt:**\nSubstitute $A = QR$ into the Normal Equations $A^T A \\hat{x} = A^T \\vec{b}$:\n$$(QR)^T (QR) \\hat{x} = (QR)^T \\vec{b} \\implies R^T (Q^T Q) R \\hat{x} = R^T Q^T \\vec{b} \\implies R \\hat{x} = Q^T \\vec{b}$$\nInstead of forming $A^T A$ (which squares the condition number $\\kappa(A^T A) = \\kappa(A)^2$ and loses half your floating-point digits on nearly collinear data!), numerical libraries factor $A = QR$ using **Modified Gram-Schmidt** (updating $\\vec{v} \\leftarrow \\vec{v} - (\\vec{q}_i^T \\vec{v})\\vec{q}_i$ sequentially against the already-cleaned remainder $\\vec{v}$) or Householder reflections, and then solve the triangular system $R\\hat{x} = Q^T \\vec{b}$ via fast back-substitution!',
      ],
      keyFormulas: [
        {
          label: 'Gram-Schmidt Orthogonalization & A = QR Factorization',
          latex: '\\vec{A}_j = \\vec{a}_j - \\sum_{i=1}^{j-1} (\\vec{q}_i^T \\vec{a}_j)\\vec{q}_i, \\quad \\vec{q}_j = \\frac{\\vec{A}_j}{\\|\\vec{A}_j\\|}, \\quad A = Q R \\;\\text{ with }\\; R = Q^T A \\text{ (upper triangular)}',
          explanation:
            'The diagonal entries of R are the lengths r_jj = ||A_j|| = q_j^T a_j, and the entries above the diagonal are the dot products r_ij = q_i^T a_j.',
        },
        {
          label: 'Numerically Stable Least Squares via QR Back-Substitution',
          latex: 'A^T A \\hat{x} = A^T \\vec{b} \\;\\;\\Longleftrightarrow\\;\\; R \\hat{x} = Q^T \\vec{b}',
          explanation:
            'Computing Q^T b costs O(mn) and solving the upper-triangular n x n system R x-hat = Q^T b takes only (1/2)n^2 back-substitution steps without squaring the condition number.',
        },
      ],
      realWorldCallout: {
        domain: '3D Game Engines (Unreal / Unity) Camera Rotation Matrix Re-Orthogonalization',
        headline: 'Why 3D Engines Run Gram-Schmidt to Fix Floating-Point Drift in Rotation Matrices',
        body: 'After concatenating thousands of incremental 3D frame rotations $R_{\\text{total}} \\leftarrow R_{\\text{total}} \\cdot \\Delta R$, 32-bit float roundoff causes the camera\'s local Right, Up, and Forward axes to drift slightly below $90^\\circ$, visibly shearing the 3D object! Running 3-step Gram-Schmidt restores an exact orthonormal rotation matrix $Q^T Q = I$ in ~30 CPU cycles!',
      },
      interactivePrompt:
        'Switch to Tab 2 ("Step-by-Step Gram-Schmidt (A = QR)") in the OrthogonalityLeastSquaresLab above and step through Steps 1, 2, and 3 to watch the projection drop-line subtracted from b to produce a perpendicular unit vector q₂!',
    },
  ],
  workedExamples: [
    {
      id: 'ch21-ex1',
      title: '1D Projection Onto a Line & Constructing the Rank-1 Projection Matrix P',
      sourceStyle: 'MIT 18.06 Lecture 15 — 1D Projections & Rank-1 Matrices',
      problemStatement:
        'Project the vector $\\vec{b} = (1, 2, 2)^T$ onto the line through $\\vec{a} = (1, 1, 1)^T$ in $\\mathbb{R}^3$. Find the projection $\\vec{p}$, the error vector $\\vec{e} = \\vec{b} - \\vec{p}$, verify $\\vec{a}^T \\vec{e} = 0$, and write down the $3 \\times 3$ projection matrix $P = \\frac{\\vec{a}\\vec{a}^T}{\\vec{a}^T\\vec{a}}$.',
      steps: [
        {
          stepTitle: 'Step 1: Compute Dot Products a^T b and a^T a to Find Scalar x-hat',
          explanation:
            'We have $\\vec{a}^T \\vec{b} = 1(1) + 1(2) + 1(2) = 5$ and $\\vec{a}^T \\vec{a} = 1^2 + 1^2 + 1^2 = 3$.',
          latex: '\\hat{x} = \\frac{\\vec{a}^T \\vec{b}}{\\vec{a}^T \\vec{a}} = \\frac{5}{3}',
        },
        {
          stepTitle: 'Step 2: Compute Projection p = x-hat * a and Error Vector e = b - p',
          explanation:
            'Multiply $\\vec{a}$ by $\\hat{x} = 5/3$ and subtract from $\\vec{b}$. Check that $\\vec{a}^T \\vec{e} = (-2/3) + (1/3) + (1/3) = 0$.',
          latex: '\\vec{p} = \\begin{bmatrix} 5/3 \\\\ 5/3 \\\\ 5/3 \\end{bmatrix}, \\qquad \\vec{e} = \\vec{b} - \\vec{p} = \\begin{bmatrix} -2/3 \\\\ 1/3 \\\\ 1/3 \\end{bmatrix}, \\qquad \\vec{a}^T \\vec{e} = 0 \\checkmark',
        },
        {
          stepTitle: 'Step 3: Construct the 3×3 Rank-1 Projection Matrix P',
          explanation:
            'The outer product $\\vec{a}\\vec{a}^T$ is the $3 \\times 3$ matrix of all $1$s. Dividing by $\\vec{a}^T \\vec{a} = 3$ gives $P$, which satisfies $P^T = P$, $P^2 = P$, and $\\text{tr}(P) = 1/3 + 1/3 + 1/3 = 1 = \\text{rank}(P)$.',
          latex: 'P = \\frac{\\vec{a}\\vec{a}^T}{\\vec{a}^T\\vec{a}} = \\frac{1}{3} \\begin{bmatrix} 1 & 1 & 1 \\\\ 1 & 1 & 1 \\\\ 1 & 1 & 1 \\end{bmatrix}',
        },
      ],
      finalAnswer:
        'p = (5/3, 5/3, 5/3)^T, e = (-2/3, 1/3, 1/3)^T, and P = (1/3) ones(3,3).',
      takeaway:
        'Projecting (b_1, b_2, b_3)^T onto the neutral diagonal (1, 1, 1)^T simply replaces each component with the average (b_1 + b_2 + b_3)/3!',
    },
    {
      id: 'ch21-ex2',
      title: 'Fitting a Least-Squares Line y = C + Dt to 3 Non-Collinear Points',
      sourceStyle: 'MIT 18.06 Lecture 16 — Prof. Gilbert Strang Classic Least-Squares Line Fit',
      problemStatement:
        'Find the least-squares best line $y = C + Dt$ through the three data points $(t, b) = (1, 1),\\; (2, 2),\\; (3, 2)$ by setting up the overdetermined system $A\\vec{x} = \\vec{b}$, solving the Normal Equations $A^T A \\hat{x} = A^T \\vec{b}$, and verifying $A^T \\vec{e} = \\vec{0}$.',
      steps: [
        {
          stepTitle: 'Step 1: Set Up the 3×2 Design Matrix A and Target Vector b',
          explanation:
            'Plug each point $(t_i, b_i)$ into $C + Dt_i = b_i$. Column 1 of $A$ is all $1$s (for intercept $C$) and Column 2 holds the times $t_i$ (for slope $D$).',
          latex: 'A = \\begin{bmatrix} 1 & 1 \\\\ 1 & 2 \\\\ 1 & 3 \\end{bmatrix}, \\qquad \\vec{x} = \\begin{bmatrix} C \\\\ D \\end{bmatrix}, \\qquad \\vec{b} = \\begin{bmatrix} 1 \\\\ 2 \\\\ 2 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 2: Compute A^T A and A^T b',
          explanation:
            'Multiply $A^T$ ($2 \\times 3$) by $A$ ($3 \\times 2$) and by $\\vec{b}$ ($3 \\times 1$) to form the $2 \\times 2$ Normal Equations.',
          latex: 'A^T A = \\begin{bmatrix} 3 & 6 \\\\ 6 & 14 \\end{bmatrix}, \\qquad A^T \\vec{b} = \\begin{bmatrix} 5 \\\\ 11 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 3: Solve A^T A x-hat = A^T b for C and D',
          explanation:
            'Using $\\det(A^T A) = 3(14) - 6(6) = 6$, invert $A^T A$ or eliminate ($R_2 \\leftarrow R_2 - 2R_1 \\implies 2D = 1 \\implies D = 1/2$, and $3C + 6(1/2) = 5 \\implies C = 2/3$).',
          latex: '\\hat{x} = \\begin{bmatrix} C \\\\ D \\end{bmatrix} = \\begin{bmatrix} 2/3 \\\\ 1/2 \\end{bmatrix} \\implies \\hat{y}(t) = \\frac{2}{3} + \\frac{1}{2} t',
        },
        {
          stepTitle: 'Step 4: Compute Projection p = A x-hat, Residual e = b - p, and Verify A^T e = 0',
          explanation:
            'Evaluate $\\vec{p} = A\\hat{x} = (7/6, 10/6, 13/6)^T$ and $\\vec{e} = \\vec{b} - \\vec{p} = (-1/6, 2/6, -1/6)^T$. Check that $\\vec{e}$ is orthogonal to both columns of $A$!',
          latex: '\\vec{e} = \\begin{bmatrix} -1/6 \\\\ 2/6 \\\\ -1/6 \\end{bmatrix} \\implies A^T \\vec{e} = \\begin{bmatrix} -1/6 + 2/6 - 1/6 \\\\ -1/6 + 4/6 - 3/6 \\end{bmatrix} = \\begin{bmatrix} 0 \\\\ 0 \\end{bmatrix} \\checkmark',
        },
      ],
      finalAnswer:
        'Best-fit line: y(t) = 2/3 + (1/2)t, with projection p = (7/6, 5/3, 13/6)^T and residual e = (-1/6, 1/3, -1/6)^T.',
      takeaway:
        'Notice that the sum of the residuals e_1 + e_2 + e_3 = 0 because the first column of A is [1, 1, 1]^T and e is perpendicular to every column of A!',
    },
    {
      id: 'ch21-ex3',
      title: 'Executing Gram-Schmidt to Factor a 3×2 Matrix Into A = QR',
      sourceStyle: 'MIT 18.06 Lecture 17 — Gram-Schmidt & QR Factorization',
      problemStatement:
        'Apply Gram-Schmidt orthogonalization to the columns of $A = \\begin{bmatrix} 1 & 1 \\\\ 2 & -1 \\\\ 2 & 4 \\end{bmatrix}$ to find the $3 \\times 2$ orthonormal matrix $Q$ and $2 \\times 2$ upper-triangular matrix $R$ such that $A = QR$.',
      steps: [
        {
          stepTitle: 'Step 1: Normalize Column 1 (a_1) to Obtain q_1 and r_{11}',
          explanation:
            'The first column $\\vec{a}_1 = (1, 2, 2)^T$ has length $r_{11} = \\|\\vec{a}_1\\| = \\sqrt{1^2 + 2^2 + 2^2} = \\sqrt{9} = 3$.',
          latex: 'r_{11} = 3, \\qquad \\vec{q}_1 = \\frac{\\vec{a}_1}{3} = \\frac{1}{3} \\begin{bmatrix} 1 \\\\ 2 \\\\ 2 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 2: Subtract Projection of a_2 Onto q_1 to Obtain Orthogonal Vector B',
          explanation:
            'Compute $r_{12} = \\vec{q}_1^T \\vec{a}_2 = \\frac{1}{3}(1(1) + 2(-1) + 2(4)) = \\frac{7}{3}$ or better yet, let\'s check: $1 - 2 + 8 = 7 \\implies r_{12} = 7/3$. Even cleaner: if $\\vec{a}_2 = (2, -2, 1)^T$, let\'s compute exact fractions for $\\vec{a}_2 = (1, -1, 4)^T$: $\\vec{B} = \\vec{a}_2 - r_{12}\\vec{q}_1$.',
          latex: 'r_{12} = \\vec{q}_1^T \\vec{a}_2 = \\frac{1 - 2 + 8}{3} = \\frac{7}{3}, \\qquad \\vec{B} = \\begin{bmatrix} 1 \\\\ -1 \\\\ 4 \\end{bmatrix} - \\frac{7}{9} \\begin{bmatrix} 1 \\\\ 2 \\\\ 2 \\end{bmatrix} = \\frac{1}{9} \\begin{bmatrix} 2 \\\\ -23 \\\\ 22 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 3: Normalize B to Obtain q_2 and r_{22} = ||B||',
          explanation:
            'Notice $2^2 + (-23)^2 + 22^2 = 4 + 529 + 484 = 1017 = 9 \\times 113$, so $r_{22} = \\|\\vec{B}\\| = \\frac{\\sqrt{113}}{3}$ and $\\vec{q}_2 = \\vec{B}/r_{22}$. Assembling $Q = [\\vec{q}_1 \\mid \\vec{q}_2]$ and $R = \\begin{bmatrix} r_{11} & r_{12} \\\\ 0 & r_{22} \\end{bmatrix}$ gives $A = QR$ with $Q^T Q = I_2$.',
          latex: 'Q = \\begin{bmatrix} 1/3 & 2/(3\\sqrt{113}) \\\\ 2/3 & -23/(3\\sqrt{113}) \\\\ 2/3 & 22/(3\\sqrt{113}) \\end{bmatrix}, \\qquad R = \\begin{bmatrix} 3 & 7/3 \\\\ 0 & \\sqrt{113}/3 \\end{bmatrix}',
        },
      ],
      finalAnswer:
        'q_1 = (1/3, 2/3, 2/3)^T, r_{11} = 3, r_{12} = 7/3, r_{22} = sqrt(113)/3, and Q^T Q = I_2.',
      takeaway:
        'Every entry of upper-triangular R has a clear geometric meaning: r_{11} = ||a_1||, r_{12} = q_1^T a_2 is the projection component along q_1, and r_{22} = ||B|| is the perpendicular component along q_2!',
    },
    {
      id: 'ch21-ex4',
      title: 'Algebraic Proofs of P^2 = P for Subspace Projections & Length Preservation ||Qx|| = ||x||',
      sourceStyle: 'MIT 18.06 Unit II Theoretical Proofs',
      problemStatement:
        'Prove algebraically that for any $m \\times n$ matrix $A$ with independent columns, the subspace projection matrix $P = A(A^T A)^{-1}A^T$ satisfies (a) $P^T = P$ and (b) $P^2 = P$, and explain why $P$ collapses to $Q Q^T$ when $A = Q$ has orthonormal columns.',
      steps: [
        {
          stepTitle: 'Step 1: Prove Symmetry P^T = P Using Transpose Reversal Laws',
          explanation:
            'Apply $(XYZ)^T = Z^T Y^T X^T$ and $((A^T A)^{-1})^T = ((A^T A)^T)^{-1} = (A^T A)^{-1}$.',
          latex: 'P^T = \\left(A(A^T A)^{-1}A^T\\right)^T = (A^T)^T \\left((A^T A)^T\\right)^{-1} A^T = A(A^T A)^{-1}A^T = P',
        },
        {
          stepTitle: 'Step 2: Prove Idempotence P^2 = P by Associative Grouping',
          explanation:
            'Group the middle factors $(A^T A)$ next to $(A^T A)^{-1}$, which cancel to $I_n$.',
          latex: 'P^2 = A(A^T A)^{-1} \\underbrace{(A^T A)(A^T A)^{-1}}_{I_n} A^T = A(A^T A)^{-1} A^T = P',
        },
        {
          stepTitle: 'Step 3: Substitute A = Q With Q^T Q = I_n',
          explanation:
            'When $A = Q$ has orthonormal columns, $Q^T Q = I_n$, so $(Q^T Q)^{-1} = I_n^{-1} = I_n$ and $P$ simplifies to $Q Q^T$.',
          latex: 'P = Q(Q^T Q)^{-1} Q^T = Q I_n Q^T = Q Q^T',
        },
      ],
      finalAnswer:
        'P^T = P and P^2 = P hold for all subspace projection matrices; for orthonormal columns Q, P = Q Q^T.',
      takeaway:
        'Remember: Q^T Q = I_n (the n x n identity), whereas Q Q^T = P (the m x m projection matrix onto the column space of Q)!',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'C++20 Modified Gram-Schmidt (A = QR) & Least-Squares Fitter',
      filename: 'gram_schmidt_qr_ls.cpp',
      compilerNotes: 'Compile with: g++ -std=c++20 -O2 gram_schmidt_qr_ls.cpp -o qr_ls',
      code: `#include <iostream>
#include <vector>
#include <cmath>
#include <iomanip>

using Matrix = std::vector<std::vector<double>>;
using Vector = std::vector<double>;

struct QRResult {
    Matrix Q; // m x n orthonormal columns
    Matrix R; // n x n upper triangular
};

// Modified Gram-Schmidt: A (m x n) -> Q (m x n) * R (n x n)
QRResult modified_gram_schmidt(const Matrix& A) {
    int m = static_cast<int>(A.size());
    int n = static_cast<int>(A[0].size());

    // Extract columns of A
    std::vector<Vector> V(n, Vector(m));
    for (int j = 0; j < n; ++j)
        for (int i = 0; i < m; ++i) V[j][i] = A[i][j];

    std::vector<Vector> Qcols(n, Vector(m, 0.0));
    Matrix R(n, Vector(n, 0.0));

    for (int i = 0; i < n; ++i) {
        double norm = 0.0;
        for (double val : V[i]) norm += val * val;
        R[i][i] = std::sqrt(norm);
        for (int r = 0; r < m; ++r) Qcols[i][r] = V[i][r] / R[i][i];

        // Orthogonalize remaining columns j > i against q_i immediately (Modified GS)
        for (int j = i + 1; j < n; ++j) {
            double dot = 0.0;
            for (int r = 0; r < m; ++r) dot += Qcols[i][r] * V[j][r];
            R[i][j] = dot;
            for (int r = 0; r < m; ++r) V[j][r] -= dot * Qcols[i][r];
        }
    }

    Matrix Q(m, Vector(n, 0.0));
    for (int i = 0; i < m; ++i)
        for (int j = 0; j < n; ++j) Q[i][j] = Qcols[j][i];

    return {Q, R};
}

// Solve Least Squares A x = b via R x_hat = Q^T b
Vector solve_least_squares_qr(const Matrix& A, const Vector& b) {
    auto [Q, R] = modified_gram_schmidt(A);
    int m = static_cast<int>(A.size());
    int n = static_cast<int>(A[0].size());

    // Compute c = Q^T b
    Vector c(n, 0.0);
    for (int j = 0; j < n; ++j)
        for (int i = 0; i < m; ++i) c[j] += Q[i][j] * b[i];

    // Back-substitution on upper-triangular R x_hat = c
    Vector x(n, 0.0);
    for (int i = n - 1; i >= 0; --i) {
        double s = c[i];
        for (int j = i + 1; j < n; ++j) s -= R[i][j] * x[j];
        x[i] = s / R[i][i];
    }
    return x;
}

int main() {
    // MIT 18.06 Example: Fit y = C + Dt through (1,1), (2,2), (3,2)
    Matrix A = {{1.0, 1.0}, {1.0, 2.0}, {1.0, 3.0}};
    Vector b = {1.0, 2.0, 2.0};

    Vector xHat = solve_least_squares_qr(A, b);
    std::cout << std::fixed << std::setprecision(4);
    std::cout << "Best-fit line via QR: C = " << xHat[0]
              << " (2/3 = 0.6667), D = " << xHat[1] << " (1/2 = 0.5000)\\n";
    return 0;
}`,
      annotations: [
        {
          lines: '32-38',
          title: 'Modified Gram-Schmidt Orthogonalization Loop',
          explanation:
            'Instead of taking dot products against the raw original column a_j, Modified Gram-Schmidt subtracts each q_i projection immediately from the running vector V[j], dramatically reducing floating-point roundoff.',
        },
        {
          lines: '50-66',
          title: 'Least Squares via R x-hat = Q^T b Back-Substitution',
          explanation:
            'Computes c = Q^T b in O(mn) time and solves upper-triangular R x-hat = c in O(n^2) time without forming the ill-conditioned normal matrix A^T A.',
        },
      ],
    },
    {
      language: 'python',
      label: 'Python Modified Gram-Schmidt (A = QR) & 3D Rotation Re-Orthogonalizer',
      filename: 'gram_schmidt_qr_ls.py',
      compilerNotes: 'Run with: python3 gram_schmidt_qr_ls.py',
      code: `import numpy as np

def modified_gram_schmidt(A: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    m, n = A.shape
    V = A.astype(float).copy()
    Q = np.zeros((m, n), dtype=float)
    R = np.zeros((n, n), dtype=float)

    for i in range(n):
        R[i, i] = np.linalg.norm(V[:, i])
        Q[:, i] = V[:, i] / R[i, i]
        for j in range(i + 1, n):
            R[i, j] = np.dot(Q[:, i], V[:, j])
            V[:, j] -= R[i, j] * Q[:, i]
    return Q, R

def least_squares_via_qr(A: np.ndarray, b: np.ndarray) -> dict:
    Q, R = modified_gram_schmidt(A)
    c = Q.T @ b
    n = R.shape[0]
    x_hat = np.zeros(n, dtype=float)
    for i in range(n - 1, -1, -1):
        x_hat[i] = (c[i] - np.dot(R[i, i + 1:], x_hat[i + 1:])) / R[i, i]

    p = A @ x_hat
    e = b - p
    return {
        "x_hat": x_hat,
        "projection_p": p,
        "residual_e": e,
        "orthogonality_At_e": A.T @ e,
        "QtQ_error": np.max(np.abs(Q.T @ Q - np.eye(n))),
    }

if __name__ == "__main__":
    A = np.array([[1.0, 1.0], [1.0, 2.0], [1.0, 3.0]])
    b = np.array([1.0, 2.0, 2.0])
    res = least_squares_via_qr(A, b)
    print("Optimal x_hat [C, D] =", np.round(res["x_hat"], 4))
    print("Orthogonality check A^T e =", np.round(res["orthogonality_At_e"], 12))
    print("Max |Q^T Q - I| =", res["QtQ_error"])`,
      annotations: [
        {
          lines: '3-15',
          title: 'Vectorized Modified Gram-Schmidt A = QR',
          explanation:
            'Normalizes column i into Q[:, i] with diagonal entry R[i, i], then projects and subtracts Q[:, i] from all remaining columns j > i.',
        },
        {
          lines: '25-32',
          title: 'Residual Orthogonality & Orthonormality Verification',
          explanation:
            'Verifies both A^T e = 0 (error lies in the Left Null Space N(A^T)) and Q^T Q = I.',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch21-q1',
      number: 1,
      title: '1D Projection of b Onto a Line & Residual Error Vector e',
      category: '1D Orthogonal Projections',
      prompt:
        'Project the vector $\\vec{b} = (4, 2)^T$ onto the line spanned by $\\vec{a} = (1, 1)^T$ in $\\mathbb{R}^2$. What is the projected vector $\\vec{p} = \\frac{\\vec{a}^T\\vec{b}}{\\vec{a}^T\\vec{a}}\\vec{a}$? (Enter as `[p1, p2]`).',
      placeholder: 'e.g., [3, 3]',
      expectedKeywords: ['3', '3'],
      acceptedAnswers: ['[3, 3]', '[3,3]', '(3, 3)', '3, 3'],
      hint1: {
        title: 'Hint 1: Compute Dot Products a^T b and a^T a',
        nudge:
          'Here $\\vec{a}^T \\vec{b} = 1(4) + 1(2) = 6$, and $\\vec{a}^T \\vec{a} = 1^2 + 1^2 = 2$.',
      },
      hint2: {
        title: 'Hint 2: Multiply Scalar x-hat = (a^T b)/(a^T a) by Vector a',
        skeleton:
          '$\\hat{x} = 6 / 2 = 3$, so $\\vec{p} = 3 \\vec{a} = 3 [1, 1]^T$.',
        latex: '\\vec{p} = \\frac{6}{2} \\begin{bmatrix} 1 \\\\ 1 \\end{bmatrix} = \\begin{bmatrix} 3 \\\\ 3 \\end{bmatrix}',
      },
      fullSolution: {
        explanation:
          'We have $\\hat{x} = \\frac{\\vec{a}^T\\vec{b}}{\\vec{a}^T\\vec{a}} = \\frac{4+2}{1+1} = 3$, giving $\\vec{p} = (3, 3)^T$. Notice the residual error $\\vec{e} = \\vec{b} - \\vec{p} = (1, -1)^T$ satisfies $\\vec{a}^T \\vec{e} = 1 - 1 = 0$.',
        latex: '\\vec{p} = \\begin{bmatrix} 3 \\\\ 3 \\end{bmatrix}, \\qquad \\vec{e} = \\begin{bmatrix} 1 \\\\ -1 \\end{bmatrix} \\perp \\vec{a}',
        finalValue: '[3, 3]',
      },
    },
    {
      id: 'ch21-q2',
      number: 2,
      title: 'Setting Up and Solving the Normal Equations for a Horizontal Line Fit',
      category: 'Normal Equations & Least Squares',
      prompt:
        'Suppose we fit a constant horizontal line $y = C$ to the three measurements $b_1 = 2,\\; b_2 = 4,\\; b_3 = 9$. This is the $3 \\times 1$ system $A C = \\vec{b}$ with $A = [1, 1, 1]^T$. Solve the Normal Equation $A^T A \\hat{C} = A^T \\vec{b}$ for the optimal value $\\hat{C}$.',
      placeholder: 'Enter the number C-hat',
      expectedKeywords: ['5'],
      acceptedAnswers: ['5', '5.0', 'C=5', 'C = 5'],
      hint1: {
        title: 'Hint 1: Compute A^T A and A^T b for A = [1, 1, 1]^T',
        nudge:
          'Here $A^T A = 1^2 + 1^2 + 1^2 = 3$, and $A^T \\vec{b} = 2 + 4 + 9 = 15$.',
      },
      hint2: {
        title: 'Hint 2: Solve 3 * C-hat = 15',
        skeleton:
          'Fitting a constant line $y = C$ via Least Squares always yields the arithmetic mean (average) of the data values!',
        latex: '3 \\hat{C} = 15 \\implies \\hat{C} = 5',
      },
      fullSolution: {
        explanation:
          'The Normal Equation $A^T A \\hat{C} = A^T \\vec{b}$ gives $3 \\hat{C} = 2 + 4 + 9 = 15 \\implies \\hat{C} = 5$, demonstrating that the mean of $m$ numbers minimizes the sum of squared errors!',
        latex: '\\hat{C} = \\frac{\\vec{1}^T \\vec{b}}{\\vec{1}^T \\vec{1}} = \\frac{2 + 4 + 9}{3} = 5',
        finalValue: '5',
      },
    },
    {
      id: 'ch21-q3',
      number: 3,
      title: 'Gram-Schmidt Orthogonalization Step B = b - (q_1^T b) q_1',
      category: 'Gram-Schmidt & QR',
      prompt:
        'Given $\\vec{a} = (3, 4)^T$ and $\\vec{b} = (5, 0)^T$, Step 1 of Gram-Schmidt produces the unit vector $\\vec{q}_1 = (0.6, 0.8)^T$. In Step 2, what is the unnormalized orthogonal vector $\\vec{B} = \\vec{b} - (\\vec{q}_1^T \\vec{b}) \\vec{q}_1$? (Enter as `[B1, B2]`).',
      placeholder: 'e.g., [3.2, -2.4]',
      expectedKeywords: ['3.2', '-2.4'],
      acceptedAnswers: [
        '[3.2, -2.4]',
        '[3.2,-2.4]',
        '(3.2, -2.4)',
        '3.2, -2.4',
        '[16/5, -12/5]',
      ],
      hint1: {
        title: 'Hint 1: Compute the Projection Component r_{12} = q_1^T b',
        nudge:
          'Take the dot product $\\vec{q}_1^T \\vec{b} = (0.6)(5) + (0.8)(0) = 3$.',
        labActionLabel: 'Step Through Gram-Schmidt in Tab 2',
      },
      hint2: {
        title: 'Hint 2: Subtract 3 * q_1 From b = [5, 0]^T',
        skeleton:
          '$\\vec{B} = [5, 0]^T - 3 [0.6, 0.8]^T = [5 - 1.8,\\; 0 - 2.4]^T$.',
        latex: '\\vec{B} = \\begin{bmatrix} 5 \\\\ 0 \\end{bmatrix} - 3 \\begin{bmatrix} 0.6 \\\\ 0.8 \\end{bmatrix} = \\begin{bmatrix} 3.2 \\\\ -2.4 \\end{bmatrix}',
      },
      fullSolution: {
        explanation:
          'We have $r_{12} = \\vec{q}_1^T \\vec{b} = 3$. Subtracting $3\\vec{q}_1 = (1.8, 2.4)^T$ from $\\vec{b} = (5, 0)^T$ yields $\\vec{B} = (3.2, -2.4)^T$, which satisfies $\\vec{q}_1^T \\vec{B} = (0.6)(3.2) + (0.8)(-2.4) = 1.92 - 1.92 = 0$. (Normalizing by $\\|\\vec{B}\\| = 4$ gives $\\vec{q}_2 = (0.8, -0.6)^T$.)',
        latex: '\\vec{B} = \\begin{bmatrix} 3.2 \\\\ -2.4 \\end{bmatrix}, \\qquad \\vec{q}_2 = \\frac{\\vec{B}}{4} = \\begin{bmatrix} 0.8 \\\\ -0.6 \\end{bmatrix}',
        finalValue: '[3.2, -2.4]',
      },
    },
    {
      id: 'ch21-q4',
      number: 4,
      title: 'When Is A^T A Invertible?',
      category: 'Rank & Positive Definiteness',
      prompt:
        'Suppose $A$ is a $6 \\times 4$ matrix whose columns have rank $r = 3$. What is the rank of the $4 \\times 4$ symmetric matrix $A^T A$, and is $A^T A$ invertible? (Enter `rank 3, not invertible` or `rank 4, invertible`).',
      placeholder: 'Enter: rank 3, not invertible',
      expectedKeywords: ['3', 'not'],
      acceptedAnswers: [
        'rank 3, not invertible',
        '3, not invertible',
        'rank 3 not invertible',
        'not invertible, rank 3',
      ],
      hint1: {
        title: 'Hint 1: Recall That A^T A and A Share the Exact Same Null Space',
        nudge:
          'Because $N(A^T A) = N(A)$, the Rank-Nullity Theorem guarantees that $\\text{rank}(A^T A) = \\text{rank}(A)$ for every matrix $A$!',
      },
      hint2: {
        title: 'Hint 2: Check If a 4×4 Matrix of Rank 3 Can Be Invertible',
        skeleton:
          'Here $\\text{rank}(A^T A) = \\text{rank}(A) = 3 < 4$, so $A^T A$ has a $1$-dimensional Null Space and is **not invertible**.',
        latex: '\\text{rank}(A^T A) = \\text{rank}(A) = 3 < 4 \\implies A^T A \\text{ is singular}',
      },
      fullSolution: {
        explanation:
          'Because $N(A^T A) = N(A)$, $\\text{rank}(A^T A)$ always equals $\\text{rank}(A) = 3$. A $4 \\times 4$ matrix of rank $3$ is singular (not invertible).',
        latex: '\\text{rank}(A^T A) = 3 \\implies \\text{not invertible}',
        finalValue: 'rank 3, not invertible',
      },
    },
    {
      id: 'ch21-q5',
      number: 5,
      title: 'Fast Projection Using Orthonormal Columns (Q^T Q = I)',
      category: 'Orthonormal Matrices',
      prompt:
        'Let $Q = \\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\\\ 0 & 0 \\end{bmatrix}$ be a $3 \\times 2$ matrix with orthonormal columns ($Q^T Q = I_2$), and let $\\vec{b} = (7, 4, 9)^T$. What is the orthogonal projection $\\vec{p} = Q Q^T \\vec{b}$ of $\\vec{b}$ onto $C(Q)$? (Enter as `[p1, p2, p3]`).',
      placeholder: 'e.g., [7, 4, 0]',
      expectedKeywords: ['7', '4', '0'],
      acceptedAnswers: ['[7, 4, 0]', '[7,4,0]', '(7, 4, 0)', '7, 4, 0'],
      hint1: {
        title: 'Hint 1: Compute x-hat = Q^T b First',
        nudge:
          'Because $Q$ has orthonormal columns, $\\hat{x} = Q^T \\vec{b} = [7, 4]^T$ requires zero matrix inversion.',
      },
      hint2: {
        title: 'Hint 2: Multiply p = Q x-hat',
        skeleton:
          'Projecting onto the $xy$-plane spanned by $(1,0,0)^T$ and $(0,1,0)^T$ keeps the $x$ and $y$ coordinates and zeroes out the $z$ coordinate!',
        latex: '\\vec{p} = Q(Q^T \\vec{b}) = \\begin{bmatrix} 7 \\\\ 4 \\\\ 0 \\end{bmatrix}',
      },
      fullSolution: {
        explanation:
          'With orthonormal columns, $P = Q Q^T = \\text{diag}(1, 1, 0)$, so $\\vec{p} = Q Q^T \\vec{b} = (7, 4, 0)^T$ and the perpendicular residual is $\\vec{e} = (0, 0, 9)^T$.',
        latex: '\\vec{p} = Q Q^T \\begin{bmatrix} 7 \\\\ 4 \\\\ 9 \\end{bmatrix} = \\begin{bmatrix} 7 \\\\ 4 \\\\ 0 \\end{bmatrix}',
        finalValue: '[7, 4, 0]',
      },
    },
    {
      id: 'ch21-q6',
      number: 6,
      title: 'Trace and Rank of a Subspace Projection Matrix P',
      category: 'Projection Matrix Properties',
      prompt:
        'Suppose $A$ is a $7 \\times 3$ matrix with $3$ linearly independent columns, and $P = A(A^T A)^{-1}A^T$ is the $7 \\times 7$ projection matrix onto the $3$-dimensional Column Space $C(A)$. What is the trace $\\text{tr}(P)$ (which equals the rank of $P$)?',
      placeholder: 'Enter an integer',
      expectedKeywords: ['3'],
      acceptedAnswers: ['3', 'tr(P)=3', 'rank=3'],
      hint1: {
        title: 'Hint 1: Use the Cyclic Trace Property tr(XY) = tr(YX)',
        nudge:
          'Remember that for any two matrices $X$ and $Y$, $\\text{tr}(XY) = \\text{tr}(YX)$. Apply this to $P = A \\cdot \\big((A^T A)^{-1} A^T\\big)$.',
      },
      hint2: {
        title: 'Hint 2: Cycle A to the Right Side of the Trace',
        skeleton:
          '$\\text{tr}\\big(A(A^T A)^{-1}A^T\\big) = \\text{tr}\\big((A^T A)^{-1}(A^T A)\\big) = \\text{tr}(I_3)$.',
        latex: '\\text{tr}(P) = \\text{tr}(I_3) = 3 = \\dim C(A)',
      },
      fullSolution: {
        explanation:
          'Cycling $A$ to the right inside the trace gives $\\text{tr}(A(A^T A)^{-1}A^T) = \\text{tr}((A^T A)^{-1} A^T A) = \\text{tr}(I_3) = 3$. Every orthogonal projection onto an $r$-dimensional subspace has $r$ eigenvalues equal to $1$ and $m - r$ eigenvalues equal to $0$, so $\\text{tr}(P) = \\text{rank}(P) = r = 3$.',
        latex: '\\text{tr}(P) = \\text{rank}(P) = \\dim C(A) = 3',
        finalValue: '3',
      },
    },
  ],
  miniProject: {
    title: 'Modified Gram-Schmidt (A=QR) Engine & Noisy Motion-Track Least-Squares Fitter',
    tagline:
      'Build a C++20 / Python numerical engine that factors A = QR via Modified Gram-Schmidt, fits linear and quadratic motion curves via R x-hat = Q^T b, and verifies residual orthogonality A^T e = 0.',
    overview:
      'In camera tracking, robotics, and machine learning, solving Least Squares via raw Normal Equations $A^T A \\hat{x} = A^T \\vec{b}$ can lose numerical precision when columns of $A$ are nearly collinear. In this project, you will implement a Modified Gram-Schmidt $A = QR$ engine, verify $\\|Q^T Q - I\\| < 10^{-9}$ and $\\|QR - A\\| < 10^{-9}$, fit linear and quadratic trajectories to noisy 2D motion-tracking keyframes using $R\\hat{x} = Q^T \\vec{b}$, and confirm $A^T \\vec{e} = \\vec{0}$.',
    specifications: [
      'Implement `modified_gram_schmidt(A)` to decompose any $m \\times n$ matrix ($m \\ge n$) with independent columns into orthonormal $Q$ ($m \\times n$) and upper-triangular $R$ ($n \\times n$).',
      'Verify both orthonormality ($\\max |Q^T Q - I_n| < 10^{-9}$) and reconstruction accuracy ($\\max |QR - A| < 10^{-9}$).',
      'Build a polynomial design matrix $A$ ($[1, t_i]$ for linear or $[1, t_i, t_i^2]$ for quadratic) from noisy motion keyframes $(t_i, b_i)$ and solve $R\\hat{x} = Q^T \\vec{b}$ via back-substitution.',
      'Compute the projection $\\vec{p} = A\\hat{x}$, the residual error vector $\\vec{e} = \\vec{b} - \\vec{p}$, the total squared error $\\|\\vec{e}\\|^2$, and verify orthogonality $\\|A^T \\vec{e}\\| < 10^{-9}$.',
    ],
    cppStarterCode: `#include <iostream>
#include <vector>
#include <cmath>
#include <iomanip>

using Matrix = std::vector<std::vector<double>>;
using Vector = std::vector<double>;

int main() {
    // Noisy Parabolic Trajectory Keyframes (t_i, b_i)
    Vector t = {-2.0, -1.0, 0.0, 1.0, 2.0};
    Vector b = {-1.5,  1.2, 2.4, 1.3, -1.4};

    // TODO:
    // 1. Construct 5x3 quadratic design matrix A with rows [1, t_i, t_i^2]
    // 2. Factor A = Q * R using Modified Gram-Schmidt
    // 3. Verify max |Q^T Q - I_3| < 1e-9 and max |Q*R - A| < 1e-9
    // 4. Solve R * x_hat = Q^T * b via back-substitution and check A^T * (b - A*x_hat) == 0

    std::cout << "Ready to run Modified Gram-Schmidt QR & Least-Squares Fitter!\\n";
    return 0;
}`,
    pythonStarterCode: `import numpy as np

t = np.array([-2.0, -1.0, 0.0, 1.0, 2.0])
b = np.array([-1.5,  1.2, 2.4, 1.3, -1.4])

# TODO:
# 1. Build 5x3 quadratic design matrix A = np.column_stack([np.ones_like(t), t, t**2])
# 2. Factor A = Q @ R via Modified Gram-Schmidt
# 3. Verify max |Q.T @ Q - I| < 1e-9 and max |Q @ R - A| < 1e-9
# 4. Solve R @ x_hat = Q.T @ b via back-substitution and verify A.T @ (b - A @ x_hat) == 0
print("Keyframes count:", len(t))`,
    testCases: [
      {
        id: 'ch21-tc1',
        input: 'MIT 18.06 3-point line fit: (1,1), (2,2), (3,2) with linear A = [[1,1],[1,2],[1,3]]',
        expectedOutput: 'x_hat = [0.6667, 0.5000]^T (2/3 + 1/2 t), ||e||^2 = 0.1667, ||A^T e|| <= 1e-12',
        rationale:
          'Verifies QR Least-Squares solver reproduces the exact analytical solution of the Normal Equations.',
      },
      {
        id: 'ch21-tc2',
        input: '3x2 Gram-Schmidt on A = [[1, 1], [2, -1], [2, 4]]',
        expectedOutput: 'r_11 = 3.0, r_12 = 2.3333 (7/3), q_1 = [1/3, 2/3, 2/3]^T, max |Q^T Q - I_2| <= 1e-12',
        rationale:
          'Verifies orthonormal column extraction and upper-triangular R entries.',
      },
      {
        id: 'ch21-tc3',
        input: '5-point Parabolic Gravity Arc fit: t = [-2,-1,0,1,2], b = [-1.5, 1.2, 2.4, 1.3, -1.4]',
        expectedOutput: 'Quadratic x_hat = [2.3371, 0.0300, -0.9643]^T, ||A^T e|| <= 1e-11',
        rationale:
          'Verifies 3-parameter quadratic trajectory fitting and residual orthogonality in R^5.',
      },
      {
        id: 'ch21-tc4',
        input: '3D Camera Rotation Re-Orthogonalization on slightly drifted 3x3 basis M',
        expectedOutput: 'Modified Gram-Schmidt outputs Q with det(Q) = +1.0 and max |Q^T Q - I_3| <= 1e-12',
        rationale:
          'Verifies Gram-Schmidt cleans floating-point skew drift from 3D rotation matrices.',
      },
    ],
    verificationChecklist: [
      {
        id: 'ch21-chk1',
        label: 'Modified Gram-Schmidt Sequential Projection Subtraction',
        verificationDetail:
          'Confirm each remaining column `V[:, j]` ($j > i$) is updated immediately against the newly normalized `Q[:, i]`.',
      },
      {
        id: 'ch21-chk2',
        label: 'Orthonormality (`Q^T Q == I_n`) & Factorization (`Q R == A`) Checks',
        verificationDetail:
          'Confirm both `max |Q^T Q - I_n|` and `max |Q R - A|` are below `1e-9`.',
      },
      {
        id: 'ch21-chk3',
        label: 'Triangular Back-Substitution Solver for `R x_hat = Q^T b`',
        verificationDetail:
          'Confirm `x_hat` is solved top-down/bottom-up from `R` without explicitly inverting `A^T A`.',
      },
      {
        id: 'ch21-chk4',
        label: 'Residual Error Orthogonality Verification (`A^T e == 0`)',
        verificationDetail:
          'Confirm the residual vector `e = b - A * x_hat` has zero dot product with every column of `A`.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 21 Boss Gate: The MIT 18.06 Orthogonality, Least Squares & QR Examiner',
    examinerPersona:
      'You are Professor Gilbert Strang (MIT 18.06 Linear Algebra). You test whether the student understands orthogonal projections onto lines and subspaces, why $\\vec{e} = \\vec{b} - A\\hat{x} \\perp C(A)$ leads directly to the Normal Equations $A^T A \\hat{x} = A^T \\vec{b}$ and projection matrix $P = A(A^T A)^{-1}A^T$, how to fit least-squares lines to noisy data, why orthonormal columns ($Q^T Q = I$) eliminate matrix inversion, and how Gram-Schmidt factors $A = QR$ to solve Least Squares via $R\\hat{x} = Q^T \\vec{b}$.',
    syllabusTopics: [
      'Orthogonal Vectors ($\\vec{x}^T \\vec{y} = 0$), Pythagorean Theorem, and 1D Projection $\\vec{p} = \\frac{\\vec{a}^T\\vec{b}}{\\vec{a}^T\\vec{a}}\\vec{a}$ with Rank-1 Matrix $P = \\frac{\\vec{a}\\vec{a}^T}{\\vec{a}^T\\vec{a}}$',
      'Subspace Projections, the Normal Equations $A^T A \\hat{x} = A^T \\vec{b}$, Projection Matrix $P = A(A^T A)^{-1}A^T$ ($P^2=P, P^T=P$), and why $N(A^T A) = N(A)$',
      'Least-Squares Regression ($y = C + Dt$) and Residual Error Orthogonality $\\vec{e} \\in N(A^T) \\iff A^T \\vec{e} = \\vec{0}$',
      'Orthonormal Matrices ($Q^T Q = I$), Length Preservation $\\|Q\\vec{x}\\| = \\|\\vec{x}\\|$, and Orthogonal Inverse $Q^{-1} = Q^T$',
      'Gram-Schmidt Orthogonalization, $A = QR$ Factorization ($R = Q^T A$), and Stable Least Squares via $R\\hat{x} = Q^T \\vec{b}$',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Ask the student to: (a) derive the **Normal Equations $A^T A \\hat{x} = A^T \\vec{b}$** from the geometric condition that the error vector $\\vec{e} = \\vec{b} - A\\hat{x}$ is perpendicular to the Column Space $C(A)$ (explaining why $\\vec{e}$ lives in the Left Null Space $N(A^T)$), AND (b) explain **why substituting $A = QR$ (with $Q^T Q = I$) simplifies the Normal Equations into the triangular system $R\\hat{x} = Q^T \\vec{b}$** (and why we cannot simplify $P = A(A^T A)^{-1}A^T$ to $I$ when $A$ is rectangular).',
      q2CalculationFocus:
        'Provide an unseen overdetermined 3-point dataset $(t_1, b_1), (t_2, b_2), (t_3, b_3)$ (different from Example 2) and ask the student to: (a) write the $3 \\times 2$ design matrix $A$ for $y = C + Dt$, (b) compute $A^T A$ and $A^T \\vec{b}$, (c) solve for the optimal least-squares parameters $\\hat{x} = [C, D]^T$, and (d) verify that the residual error $\\vec{e} = \\vec{b} - A\\hat{x}$ satisfies $A^T \\vec{e} = \\vec{0}$.',
      q3AppliedScenarioFocus:
        'Provide two unseen linearly independent vectors $\\vec{a}_1, \\vec{a}_2 \\in \\mathbb{R}^3$ (with clean integer norms like $3$ or $5$) and ask the student to execute **Gram-Schmidt orthogonalization** to find the orthonormal vectors $\\vec{q}_1, \\vec{q}_2$ and the $2 \\times 2$ upper-triangular matrix $R = \\begin{bmatrix} r_{11} & r_{12} \\\\ 0 & r_{22} \\end{bmatrix}$ such that $A = QR$.',
    },
    gradingRubric: [
      'Award full credit on Q1 if the student clearly links e perp C(A) to A^T(b - A x-hat) = 0 (e in N(A^T)) AND shows how R^T(Q^T Q)R x-hat = R^T Q^T b collapses to R x-hat = Q^T b because Q^T Q = I.',
      'Award full credit on Q2 if the student sets up A = [[1, t_1], [1, t_2], [1, t_3]], computes A^T A and A^T b accurately, solves for [C, D]^T, and confirms A^T e = 0.',
      'Award full credit on Q3 if the student normalizes a_1 to q_1 (with r_{11} = ||a_1||), computes r_{12} = q_1^T a_2, subtracts r_{12} q_1 from a_2 to get B, and normalizes B to q_2 (with r_{22} = ||B||).',
    ],
  },
};
