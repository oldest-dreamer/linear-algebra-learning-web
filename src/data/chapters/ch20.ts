import { ChapterContent } from '../../types/curriculum';
import { getChapterMeta } from '../curriculumMap';

export const ch20Content: ChapterContent = {
  meta: getChapterMeta(20)!,
  videoEmbed: {
    title: 'The determinant | Chapter 6, Essence of linear algebra',
    author: '3Blue1Brown (Grant Sanderson) + MIT 18.06 Unit II (Prof. Gilbert Strang)',
    embedUrl: 'https://www.youtube.com/embed/Ip3X9LOh2dk',
    watchNotes:
      'Watch Grant Sanderson (3Blue1Brown) reveal the true geometric meaning of the determinant as the signed area/volume scaling factor of a linear transformation. Then click the companion card below to load 3Blue1Brown Chapter 12 ("Cramer’s rule, explained geometrically") directly in the player!',
    companionVideos: [
      {
        code: '3B1B-EOLA-06',
        title: 'The determinant | Chapter 6, Essence of linear algebra',
        videoId: 'Ip3X9LOh2dk',
        embedUrl: 'https://www.youtube.com/embed/Ip3X9LOh2dk',
        summary:
          'Reveals the determinant as the factor by which a linear transformation scales 2D areas or 3D volumes, with negative values indicating flipped spatial orientation.',
      },
      {
        code: '3B1B-EOLA-12',
        title: "Cramer's rule, explained geometrically | Chapter 12, Essence of linear algebra",
        videoId: 'jBsC34PxzoM',
        embedUrl: 'https://www.youtube.com/embed/jBsC34PxzoM',
        summary:
          'Shows why solving A x = b via x_i = det(B_i) / det(A) is a direct geometric comparison of signed parallelogram areas before and after transformation A.',
      },
    ],
  },
  overview:
    'Now we unite **3Blue1Brown Chapters 6 & 12** (*The Determinant* and *Cramer\'s Rule, Explained Geometrically*) with **MIT 18.06 Linear Algebra Unit II (Professor Gilbert Strang, Lectures 18–20)**. You will see why the determinant is not an arbitrary algebraic recipe, but the **signed area/volume scaling factor** of a linear transformation: positive when spatial orientation is preserved, negative when space flips like a turned-over sheet of paper (or right-hand to left-hand rule in 3D), and zero when space collapses onto a lower dimension. You will master Gilbert Strang\'s **3 Defining Properties** and **7 Derived Rules** (including why row elimination leaves $\\det$ invariant, why $\\det(A) = (-1)^s \\prod u_{kk}$ computes determinants in $O(n^3)$ instead of $O(n!)$, why $\\det(AB) = \\det(A)\\det(B)$, and how to avoid the $\\det(cA) = c^n \\det(A)$ trap), **The Big $n!$ Permutation Formula**, **Cofactor Expansion**, the **Adjugate Inverse Formula** $A^{-1} = \\frac{1}{\\det A} C^T$, and **Geometric Cramer\'s Rule** $x_j = \\det(B_j)/\\det(A)$ for 3D ray-triangle intersection and mesh winding-order flip detection.',
  learningObjectives: [
    'Interpret the determinant geometrically (3Blue1Brown Ch. 6) as the signed area (2D) or signed parallelepiped volume (3D) scaling factor, diagnosing negative determinants as orientation flips and $\\det(A) = 0$ as dimensional collapse.',
    'Apply Gilbert Strang\'s 3 Defining Properties ($\\det(I) = 1$, row swap flips sign, multilinearity in each single row) and 7 Derived Rules ($\\det(AB)=\\det(A)\\det(B)$, $\\det(A^{-1})=1/\\det(A)$, $\\det(A^T)=\\det(A)$, $\\det(cA)=c^n\\det(A)$, and pivot product $\\det(A)=(-1)^s \\prod u_{kk}$).',
    'Compute $3 \\times 3$ and sparse $4 \\times 4$ determinants using the Big $n!$ Permutation Formula and Laplace Cofactor Expansion $\\det(A) = \\sum_{j=1}^n a_{ij} C_{ij}$ with checkerboard signs $C_{ij} = (-1)^{i+j}\\det(M_{ij})$. ',
    'Invert $2 \\times 2$ and $3 \\times 3$ matrices using the Adjugate (Cofactor Transpose) Formula $A^{-1} = \\frac{1}{\\det(A)} C^T$ derived from $A C^T = (\\det A) I$.',
    'Derive and apply Cramer\'s Rule $x_j = \\frac{\\det(B_j)}{\\det(A)}$ both geometrically (3Blue1Brown Ch. 12 area ratios) and computationally (3D Möller-Trumbore ray-triangle intersection), while contrasting $O(n^3)$ LU pivot determinants against $O(n!)$ cofactor expansion.',
  ],
  sections: [
    {
      id: 'ch20-sec1',
      title: '1. The Geometric Meaning of the Determinant (3Blue1Brown Ch. 6)',
      summary:
        'A linear transformation A scales the area or volume of every shape by |det(A)|; a negative determinant indicates that orientation (winding order) has flipped, and det(A) = 0 indicates dimensional collapse.',
      paragraphs: [
        'In 3Blue1Brown\'s *Essence of Linear Algebra* (Chapter 6), Grant Sanderson asks us to watch what a linear transformation $A$ does to the $1 \\times 1$ unit square spanned by $\\hat{i} = (1,0)^T$ and $\\hat{j} = (0,1)^T$. Because a linear transformation keeps grid lines parallel and evenly spaced, every region $S$ in space has its area (in 2D) or volume (in 3D) scaled by the **exact same factor** as the unit square/cube:\n$$\\text{Area}(A(S)) = |\\det(A)| \\cdot \\text{Area}(S)$$\nFor a $2 \\times 2$ matrix $A = \\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}$ that maps $\\hat{i} \\to (a,c)^T$ and $\\hat{j} \\to (b,d)^T$, the transformed unit square is a parallelogram of signed area:\n$$\\det\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix} = ad - bc$$',
        '**What Does a Negative Determinant ($\\det(A) < 0$) Mean? (Orientation Flip):**\n- **In 2D (Winding Order Flip):** Before transformation, $\\hat{j}$ lies $90^\\circ$ counter-clockwise (CCW) from $\\hat{i}$. If $A$ sweeps $\\hat{i}$ past $\\hat{j}$ so that $\\hat{j}$ is now *clockwise* (CW) from $\\hat{i}$, then 2D space has been **flipped over like a sheet of paper** and $\\det(A) < 0$.\n- **In 3D (Right-Hand to Left-Hand Rule):** Initially $(\\hat{i}, \\hat{j}, \\hat{k})$ obeys the right-hand rule. If after applying $A$, you must use your **left hand** to align your index finger with $A\\hat{i}$, middle finger with $A\\hat{j}$, and thumb with $A\\hat{k}$, orientation has inverted and $\\det(A) < 0$.',
        '**What Does $\\det(A) = 0$ Mean? (Dimensional Collapse & Singularity):**\nWhen $\\det(A) = 0$, the area of the transformed parallelogram (or volume of the 3D parallelepiped) is **zero**:\n- In 2D, the columns of $A$ are collinear, squishing the entire 2D plane onto a 1D line (or a point).\n- In 3D, the three columns are coplanar, squishing all of 3D space onto a 2D plane (or 1D line).\n- Because distinct vectors get crushed onto the same output ($N(A) \\neq \\{\\vec{0}\\}$), a collapsed transformation can never be reversed: $\\det(A) = 0 \\iff A \\text{ is singular (non-invertible)}$.',
      ],
      keyFormulas: [
        {
          label: '2D Signed Parallelogram Area & 3D Signed Parallelepiped Volume',
          latex: '\\det\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix} = ad - bc, \\qquad \\det([\\vec{a}_1 \\mid \\vec{a}_2 \\mid \\vec{a}_3]) = (\\vec{a}_1 \\times \\vec{a}_2) \\cdot \\vec{a}_3',
          explanation:
            'In 2D, det(A) is the signed area of the parallelogram [a_1, a_2]; in 3D, det(A) is the scalar triple product giving the signed volume of the parallelepiped [a_1, a_2, a_3].',
        },
        {
          label: 'Orientation & Invertibility Criterion',
          latex: '\\det(A) > 0: \\text{Orientation Preserved} \\;\\mid\\; \\det(A) < 0: \\text{Orientation Flipped} \\;\\mid\\; \\det(A) = 0: \\text{Singular Collapse}',
          explanation:
            'The sign of det(A) encodes spatial orientation (winding order / handedness), while |det(A)| encodes the area/volume magnification factor.',
        },
      ],
      realWorldCallout: {
        domain: '3D Game Engines (Unreal / Unity / Blender) Backface Culling & Negative Scale',
        headline: 'Why a Negative Scale (-1, 1, 1) Turns a 3D Mesh Inside-Out in the GPU Rasterizer',
        body: 'When a 3D artist mirrors a model by setting scale to $(-1, 1, 1)$, the model matrix $M$ has $\\det(M) = -1 < 0$. This flips every triangle\'s screen-space vertex winding order from Counter-Clockwise (CCW) to Clockwise (CW), causing the GPU backface culler to hide the front of the mesh unless the engine checks $\\det(M) < 0$ and reverses the winding order!',
      },
      interactivePrompt:
        'In Tab 1 of the DeterminantCramerLab above, drag the green i-hat vector across the red j-hat vector or click "Mirror Flip (det<0)" and "Singular Collapse (det=0)" to watch the parallelogram flip from emerald to crimson!',
    },
    {
      id: 'ch20-sec2',
      title: '2. Gilbert Strang’s 3 Defining Properties & 7 Derived Rules (MIT 18.06)',
      summary:
        'All properties of an n x n determinant follow from three axioms: det(I) = 1, swapping two rows reverses the sign, and the determinant is a linear function of each individual row.',
      paragraphs: [
        'In MIT 18.06 Lecture 18, Gilbert Strang shows that three simple axioms uniquely define the determinant for any $n \\times n$ matrix:\n1. **Property 1 (Identity Matrix):** $\\det(I) = 1$ (the unit cube has volume $1$).\n2. **Property 2 (Row Exchange Sign Flip):** Exchanging any two rows flips the sign of the determinant ($\\det \\to -\\det$). Hence any Permutation Matrix $P$ has $\\det(P) = (-1)^s = \\pm 1$.\n3. **Property 3 (Multilinearity in Each Individual Row):**\n   - **(3a) Scaling ONE Row:** Multiplying a *single* row by scalar $t$ multiplies the determinant by $t$. **CRITICAL TRAP ($\\det(cA) = c^n \\det(A)$):** Multiplying an entire $n \\times n$ matrix $A$ by scalar $c$ scales **all $n$ rows** by $c$, factoring out $c$ a total of $n$ times:\n     $$\\det(cA) = c^n \\det(A)$$\n   - **(3b) Additivity in ONE Row (Other Rows Fixed):** $\\det\\begin{bmatrix} a+a\' & b+b\' \\\\ c & d \\end{bmatrix} = \\det\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix} + \\det\\begin{bmatrix} a\' & b\' \\\\ c & d \\end{bmatrix}$. **WARNING:** In general, $\\det(A + B) \\neq \\det(A) + \\det(B)$!',
        '**The 7 Derived Rules (Properties 4–10):**\n- **Rule 4 (Two Equal Rows):** If two rows of $A$ are identical, $\\det(A) = 0$ *(swapping them leaves $A$ unchanged yet flips the sign: $\\det(A) = -\\det(A) \\implies \\det(A) = 0$)*. \n- **Rule 5 (Row Elimination Invariance — $R_j \\leftarrow R_j - \\ell R_i$):** Subtracting a multiple of one row from another row **leaves $\\det(A)$ completely unchanged**! Geometrically, this is a **shear**, which slides a parallelogram parallel to its base without changing its base or height.\n- **Rule 6 (Row of Zeros):** If $A$ has a row of zeros, $\\det(A) = 0$.\n- **Rule 7 (Triangular Matrix = Product of Pivots):** For any upper or lower triangular matrix, eliminating off-diagonal entries changes nothing by Rule 5, and factoring out the diagonal pivots leaves $\\det(I) = 1$:\n  $$\\det(U) = u_{11} u_{22} \\cdots u_{nn}, \\qquad \\det(A) = (-1)^s u_{11} u_{22} \\cdots u_{nn}$$',
        '- **Rule 8 (Singularity Criterion):** $\\det(A) = 0 \\iff A$ is singular ($\\text{rank}(A) < n$).\n- **Rule 9 (Product & Inverse Rule):** First applying $B$ (scaling volume by $\\det(B)$) and then applying $A$ (scaling volume by $\\det(A)$) scales volume by their product:\n  $$\\det(AB) = \\det(A)\\det(B) \\implies \\det(A^{-1}) = \\frac{1}{\\det(A)}$$\n- **Rule 10 (Transpose Invariance):** From $PA = LU$, we have $\\det(P)\\det(A) = \\det(L)\\det(U) = \\det(U^T)\\det(L^T) = \\det(A^T)\\det(P^T)$, which proves:\n  $$\\det(A^T) = \\det(A)$$\n  Every row property of determinants automatically holds for **columns** as well!',
      ],
      keyFormulas: [
        {
          label: 'The Scalar Multiplication Rule det(cA) = c^n det(A) (Volume Scaling in R^n)',
          latex: '\\det(c A_{n \\times n}) = c^n \\det(A), \\qquad \\det(A + B) \\neq \\det(A) + \\det(B)',
          explanation:
            'Doubling every side of a 3D box multiplies its volume by 2^3 = 8, not 2! Never pull a scalar c out of an n x n determinant without raising it to the n-th power.',
        },
        {
          label: 'Pivot Product, Matrix Product, Inverse, and Transpose Laws',
          latex: '\\det(A) = (-1)^s \\prod_{k=1}^n u_{kk}, \\quad \\det(AB) = \\det(A)\\det(B), \\quad \\det(A^{-1}) = \\frac{1}{\\det(A)}, \\quad \\det(A^T) = \\det(A)',
          explanation:
            'Gaussian elimination reduces determinant calculation to an O(n^3) product of pivots times (-1)^s for s row swaps.',
        },
      ],
      realWorldCallout: {
        domain: 'Incompressible Fluid Simulation (Navier-Stokes / Houdini) & Mesh Warp Jacobians',
        headline: 'Why Shear Preserves Fluid Volume (det = 1) & Why LU Pivots Beat Cofactors by 10,000x',
        body: 'In fluid simulators and After Effects Bezier mesh warps, local volume conservation is governed by the Jacobian determinant $\\det(J) = 1$. And when a physics solver checks $\\det(A)$ for a $10 \\times 10$ matrix, multiplying the $10$ pivots of $U$ takes $\\sim 333$ operations, whereas $10! = 3{,}628{,}800$ permutation terms would stall the frame!',
      },
      interactivePrompt:
        'In the bottom panel of Tab 1 in the DeterminantCramerLab above, click the 3×3 Row-Operation buttons ("Swap R1 ↔ R2", "Scale R1 × 2", "R2 ← R2 - 2·R1") to test Strang’s rules live!',
    },
    {
      id: 'ch20-sec3',
      title: '3. The Big n! Formula, Cofactor Expansion & Adjugate Inverse Formula',
      summary:
        'Multilinearity expands det(A) into n! permutation products; grouping terms by row i yields Laplace Cofactor Expansion and the exact Adjugate Inverse formula A^-1 = C^T / det(A).',
      paragraphs: [
        '**1. The Big Formula ($n!$ Permutations):**\nSplitting each row of $A$ into $n$ coordinate vectors and eliminating any term that picks two entries from the same column leaves exactly **$n!$ terms**—one for each permutation $\\sigma = (\\sigma(1), \\dots, \\sigma(n))$ of the columns $(1, 2, \\dots, n)$:\n$$\\det(A) = \\sum_{\\sigma \\in S_n} \\text{sgn}(\\sigma)\\, a_{1,\\sigma(1)} a_{2,\\sigma(2)} \\cdots a_{n,\\sigma(n)}$$\nwhere $\\text{sgn}(\\sigma) = \\det(P_\\sigma) = \\pm 1$ is $+1$ for an even number of swaps and $-1$ for an odd number of swaps.',
        '**2. Laplace Cofactor Expansion Along Any Row or Column:**\nFactoring out the entries $a_{i1}, a_{i2}, \\dots, a_{in}$ of row $i$ from the Big Formula gives **Cofactor Expansion**:\n$$\\det(A) = a_{i1} C_{i1} + a_{i2} C_{i2} + \\dots + a_{in} C_{in}, \\qquad C_{ij} = (-1)^{i+j} \\det(M_{ij})$$\nHere $M_{ij}$ is the $(n-1) \\times (n-1)$ **minor submatrix** formed by deleting row $i$ and column $j$, and $(-1)^{i+j}$ follows the **checkerboard sign table** $\\begin{bmatrix} + & - & + \\\\ - & + & - \\\\ + & - & + \\end{bmatrix}$ (always starting with $+$ at $(1,1)$). Because $\\det(A^T) = \\det(A)$, you can expand along **any row or any column**—always pick the row or column with the **most zeros**!',
        '**3. The Adjugate (Cofactor Transpose) Formula for $A^{-1}$:**\nNotice that $a_{11}C_{11} + a_{12}C_{12} + a_{13}C_{13} = \\det(A)$. What if we multiply the entries of Row $1$ by the cofactors of Row $2$ ($a_{11}C_{21} + a_{12}C_{22} + a_{13}C_{23}$)? That is the cofactor expansion of a matrix whose Row 1 and Row 2 are both equal to Row 1—which has two equal rows and therefore equals **$0$** by Rule 4! Writing all $n^2$ dot products in matrix form gives:\n$$A C^T = (\\det A) I \\implies A^{-1} = \\frac{1}{\\det(A)} C^T = \\frac{1}{\\det(A)} \\text{adj}(A)$$\n**CRITICAL TRANSPOSE RULE:** The matrix $C^T$ (the **adjugate** of $A$) is the **transpose** of the cofactor matrix $C$! Thus entry $(i, j)$ of $A^{-1}$ uses cofactor $C_{j, i}$ (row $j$, column $i$).',
      ],
      keyFormulas: [
        {
          label: 'Laplace Cofactor Expansion Along Row i or Column j',
          latex: '\\det(A) = \\sum_{j=1}^n a_{ij} C_{ij} = \\sum_{i=1}^n a_{ij} C_{ij}, \\qquad C_{ij} = (-1)^{i+j} \\det(M_{ij})',
          explanation:
            'Each cofactor C_ij combines the checkerboard sign (-1)^(i+j) with the determinant of the (n-1) x (n-1) minor submatrix M_ij obtained by crossing out row i and column j.',
        },
        {
          label: 'The Adjugate (Cofactor Transpose) Formula for Matrix Inverse A^-1',
          latex: 'A C^T = (\\det A) I \\implies A^{-1} = \\frac{1}{\\det(A)} C^T, \\qquad (A^{-1})_{ij} = \\frac{C_{ji}}{\\det(A)}',
          explanation:
            'Dividing the transposed cofactor matrix C^T by det(A) produces the exact analytical inverse A^-1.',
        },
      ],
      realWorldCallout: {
        domain: 'GLSL / HLSL Vertex & Fragment Shaders (Normal Matrix Inversion)',
        headline: 'Why Every 3D Shader Computes the 3×3 Normal Matrix Using Explicit Cofactors',
        body: 'To transform surface normals correctly under non-uniform scaling, a GPU vertex shader needs $(M^{-1})^T = \\frac{1}{\\det M} C$. Because $(M^{-1})^T$ is the transpose of $C^T / \\det(M)$, the two transposes cancel out—meaning the shader simply computes the 9 cofactors $C$ directly in registers!',
      },
      interactivePrompt:
        'In the bottom 3×3 Cofactor Stepper of Tab 1 in the DeterminantCramerLab, toggle "Show Hints" to see the +/- checkerboard signs and click "Row 1..3" or "Col 1..3" to watch all three 2×2 minors evaluate to the exact same determinant!',
    },
    {
      id: 'ch20-sec4',
      title: "4. Geometric Cramer's Rule (3B1B Ch. 12) & 3D Ray-Triangle Intersection",
      summary:
        'Comparing the signed area of [x, j-hat] in Input Space against the transformed area det([b, a_2]) in Output Space immediately proves Cramer’s Rule x_j = det(B_j) / det(A).',
      paragraphs: [
        'In *Essence of Linear Algebra* Chapter 12, Grant Sanderson gives the most intuitive derivation of **Cramer\'s Rule** ever created:\n1. Consider an unknown input vector $\\vec{x} = (x, y)^T$ in **Input Space**. What is the signed area of the parallelogram spanned by $\\vec{x}$ and $\\hat{j} = (0,1)^T$? Its base along $\\hat{j}$ has length $1$ and its perpendicular height is $x$, so:\n   $$\\text{SignedArea}([\\vec{x}, \\hat{j}]) = \\det\\begin{bmatrix} x & 0 \\\\ y & 1 \\end{bmatrix} = x$$\n   Similarly, the parallelogram spanned by $\\hat{i} = (1,0)^T$ and $\\vec{x}$ has signed area $\\det\\begin{bmatrix} 1 & x \\\\ 0 & y \\end{bmatrix} = y$!\n2. Now apply the matrix transformation $A$ to enter **Output Space**: $\\vec{x}$ transforms into $A\\vec{x} = \\vec{b}$, while $\\hat{i}, \\hat{j}$ transform into the columns $\\vec{a}_1, \\vec{a}_2$ of $A$.',
        '3. Because $A$ scales *every* signed area by $\\det(A)$, the transformed parallelogram $[\\vec{b}, \\vec{a}_2]$ (which is the matrix $B_1$ formed by replacing Column 1 of $A$ with $\\vec{b}$) has signed area:\n   $$\\det(B_1) = \\det([\\vec{b} \\mid \\vec{a}_2]) = \\det(A) \\cdot \\text{SignedArea}([\\vec{x}, \\hat{j}]) = \\det(A) \\cdot x$$\n4. Dividing by $\\det(A) \\neq 0$ immediately gives **Cramer\'s Rule** for any invertible $n \\times n$ system $A\\vec{x} = \\vec{b}$:\n   $$x_j = \\frac{\\det(B_j)}{\\det(A)}$$\n   where $B_j$ is the matrix $A$ with its **$j$-th column replaced by $\\vec{b}$**!',
        '**When to Use Cramer\'s Rule vs. $PA = LU$ Elimination:**\n- For large numerical systems ($n \\ge 4$), solving via $PA = LU$ takes $\\frac{1}{3}n^3$ steps, whereas computing $n+1$ determinants via cofactors would take $(n+1)!$ steps. Use $PA = LU$ for large systems!\n- For **$2 \\times 2$ and $3 \\times 3$ geometry shaders** (such as the **Möller-Trumbore 3D Ray-Triangle Intersection** algorithm) or when you need a closed-form symbolic formula for a single variable $x_j$, Cramer\'s Rule is branch-free and blazingly fast!',
      ],
      keyFormulas: [
        {
          label: "Cramer's Rule via Signed Area / Volume Ratios",
          latex: 'x_j = \\frac{\\det(B_j)}{\\det(A)}, \\qquad B_j = \\begin{bmatrix} \\vec{a}_1 & \\cdots & \\vec{b} & \\cdots & \\vec{a}_n \\end{bmatrix} \\; (\\vec{b} \\text{ in column } j)',
          explanation:
            'Replacing the j-th column of A with target vector b scales the basis volume det(A) by the j-th coordinate x_j.',
        },
        {
          label: 'Möller-Trumbore 3D Ray-Triangle Intersection via 3×3 Cramer’s Rule',
          latex: '\\begin{bmatrix} t \\\\ u \\\\ v \\end{bmatrix} = \\frac{1}{(\\vec{D} \\times \\vec{E}_2) \\cdot \\vec{E}_1} \\begin{bmatrix} (\\vec{T} \\times \\vec{E}_1) \\cdot \\vec{E}_2 \\\\ (\\vec{D} \\times \\vec{E}_2) \\cdot \\vec{T} \\\\ (\\vec{T} \\times \\vec{E}_1) \\cdot \\vec{D} \\end{bmatrix}',
          explanation:
            'Every GPU ray-tracer solves for ray hit distance t and barycentric coordinates (u, v) by applying 3x3 Cramer’s Rule with scalar triple products.',
        },
      ],
      realWorldCallout: {
        domain: 'Hardware Ray Tracing (NVIDIA RTX / OptiX & Unreal Lumen)',
        headline: 'How Cramer’s Rule Tests Billions of Ray-Triangle Intersections Per Second',
        body: 'In the Möller-Trumbore algorithm, testing whether a ray $\\vec{O} + t\\vec{D}$ hits a triangle $(\\vec{V}_0, \\vec{V}_1, \\vec{V}_2)$ forms a $3 \\times 3$ system $[-\\vec{D} \\mid \\vec{E}_1 \\mid \\vec{E}_2][t, u, v]^T = \\vec{T}$. Using Cramer\'s Rule and 3D scalar triple products $\\det([\\vec{a}, \\vec{b}, \\vec{c}]) = (\\vec{a}\\times\\vec{b})\\cdot\\vec{c}$, the GPU computes $(t, u, v)$ in ~15 register instructions with zero matrix allocation!',
      },
      interactivePrompt:
        'Switch to Tab 2 ("Geometric Cramer’s Rule") of the DeterminantCramerLab above and drag target vector b around Output Space to see Input Area([x, j-hat]) = x and Output Area([b, a_2]) = det(B_1) update side-by-side!',
    },
  ],
  workedExamples: [
    {
      id: 'ch20-ex1',
      title: 'Computing a 4×4 Determinant via Sparse Cofactor Expansion vs. Row Elimination',
      sourceStyle: 'MIT 18.06 Lecture 19 — Cofactor Expansion & Pivot Product Verification',
      problemStatement:
        'Compute $\\det(A)$ for the $4 \\times 4$ matrix $A = \\begin{bmatrix} 2 & 0 & 0 & 1 \\\\ 0 & 3 & 1 & 0 \\\\ 0 & 1 & 2 & 0 \\\\ 4 & 0 & 0 & 5 \\end{bmatrix}$ first by cofactor expansion along Row 1, and second by row elimination to upper-triangular $U$.',
      steps: [
        {
          stepTitle: 'Step 1: Cofactor Expansion Along Sparse Row 1',
          explanation:
            'Row 1 has only two nonzero entries: $a_{11} = 2$ with sign $(-1)^{1+1} = +1$, and $a_{14} = 1$ with sign $(-1)^{1+4} = -1$.',
          latex: '\\det(A) = +2 \\det\\begin{bmatrix} 3 & 1 & 0 \\\\ 1 & 2 & 0 \\\\ 0 & 0 & 5 \\end{bmatrix} - 1 \\det\\begin{bmatrix} 0 & 3 & 1 \\\\ 0 & 1 & 2 \\\\ 4 & 0 & 0 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 2: Expand Each 3×3 Minor Along Its Sparsest Row/Column',
          explanation:
            'Expand the first $3 \\times 3$ determinant along Row 3 ($+5 \\times (3\\cdot 2 - 1\\cdot 1) = 25$) and the second $3 \\times 3$ determinant along Column 1 ($+4 \\times (3\\cdot 2 - 1\\cdot 1) = 20$).',
          latex: '\\det(A) = 2(25) - 1(20) = 50 - 20 = 30',
        },
        {
          stepTitle: 'Step 3: Verify via Row Elimination to Upper-Triangular U',
          explanation:
            'Apply $R_4 \\leftarrow R_4 - 2R_1$ and $R_3 \\leftarrow R_3 - \\frac{1}{3}R_2$ (no row swaps, $s = 0$). By Rule 5, row elimination leaves $\\det(A)$ invariant, so $\\det(A)$ equals the product of the 4 diagonal pivots of $U$.',
          latex: 'U = \\begin{bmatrix} 2 & 0 & 0 & 1 \\\\ 0 & 3 & 1 & 0 \\\\ 0 & 0 & 5/3 & 0 \\\\ 0 & 0 & 0 & 3 \\end{bmatrix} \\implies \\det(A) = (2)(3)\\left(\\frac{5}{3}\\right)(3) = 30',
        },
      ],
      finalAnswer: 'det(A) = 30.',
      takeaway:
        'When a matrix has rows or columns mostly filled with zeros, cofactor expansion peels off dimensions quickly; for dense matrices, O(n^3) row elimination to U is always fastest.',
    },
    {
      id: 'ch20-ex2',
      title: 'Evaluating Composite Determinants & Avoiding the det(cA) = c^n det(A) Trap',
      sourceStyle: 'MIT 18.06 Exam 2 Classic — Determinant Algebra Laws',
      problemStatement:
        'Let $A$ and $B$ be $4 \\times 4$ matrices with $\\det(A) = 3$ and $\\det(B) = -2$. Compute $\\det(2 A^T B^{-1} A^2)$.',
      steps: [
        {
          stepTitle: 'Step 1: Factor Out the Scalar 2 From All 4 Rows',
          explanation:
            'Because $2 A^T B^{-1} A^2$ is a $4 \\times 4$ matrix ($n = 4$), factoring out the scalar $2$ multiplies by $2^4 = 16$ (NOT $2$!).',
          latex: '\\det(2 A^T B^{-1} A^2) = 2^4 \\det(A^T B^{-1} A^2) = 16 \\det(A^T B^{-1} A^2)',
        },
        {
          stepTitle: 'Step 2: Apply the Product, Transpose, and Inverse Rules',
          explanation:
            'Use $\\det(XY) = \\det(X)\\det(Y)$, $\\det(A^T) = \\det(A) = 3$, and $\\det(B^{-1}) = 1/\\det(B) = -1/2$.',
          latex: '16 \\cdot \\det(A^T) \\cdot \\det(B^{-1}) \\cdot (\\det(A))^2 = 16 \\cdot 3 \\cdot \\left(-\\frac{1}{2}\\right) \\cdot 9 = -216',
        },
      ],
      finalAnswer: 'det(2 A^T B^{-1} A^2) = -216.',
      takeaway:
        'Always check the matrix dimension n first: scaling an n x n matrix by c scales all n rows by c, multiplying the determinant by c^n.',
    },
    {
      id: 'ch20-ex3',
      title: 'Inverting a 3×3 Matrix via the Cofactor / Adjugate Formula A^-1 = C^T / det(A)',
      sourceStyle: 'MIT 18.06 Lecture 20 — Cofactor Matrix & Adjugate Inverse',
      problemStatement:
        'Compute the inverse of $A = \\begin{bmatrix} 1 & 2 & 0 \\\\ 0 & 1 & 1 \\\\ 1 & 0 & 2 \\end{bmatrix}$ using the Adjugate Formula $A^{-1} = \\frac{1}{\\det(A)} C^T$.',
      steps: [
        {
          stepTitle: 'Step 1: Compute det(A) Along Row 1',
          explanation:
            'Expand along Row 1: $a_{11} = 1$ has minor $1(2) - 1(0) = 2$, and $a_{12} = 2$ (sign $-$) has minor $0(2) - 1(1) = -1$.',
          latex: '\\det(A) = 1(2) - 2(-1) + 0 = 4',
        },
        {
          stepTitle: 'Step 2: Compute All 9 Signed Cofactors C_ij = (-1)^{i+j} det(M_ij)',
          explanation:
            'Apply the checkerboard sign pattern $\\begin{bmatrix} + & - & + \\\\ - & + & - \\\\ + & - & + \\end{bmatrix}$ to the nine $2 \\times 2$ minors.',
          latex: 'C = \\begin{bmatrix} +2 & +1 & -1 \\\\ -4 & +2 & +2 \\\\ +2 & -1 & +1 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 3: Transpose C to Obtain adj(A) = C^T and Divide by det(A) = 4',
          explanation:
            'Transpose $C$ into $C^T$ and divide by $\\det(A) = 4$. Verify that Row 1 of $A$ dot Column 1 of $C^T$ equals $4$, and Row 1 of $A$ dot Column 2 of $C^T$ equals $0$.',
          latex: 'A^{-1} = \\frac{1}{4} C^T = \\frac{1}{4} \\begin{bmatrix} 2 & -4 & 2 \\\\ 1 & 2 & -1 \\\\ -1 & 2 & 1 \\end{bmatrix}',
        },
      ],
      finalAnswer: 'A^{-1} = (1/4) [[2, -4, 2], [1, 2, -1], [-1, 2, 1]].',
      takeaway:
        'Never forget the transpose in C^T: cofactor C_{ij} from Row i, Column j goes into Row j, Column i of A^{-1}!',
    },
    {
      id: 'ch20-ex4',
      title: "Solving for a Single Variable & Volume Ratio via Cramer's Rule (3B1B Ch. 12)",
      sourceStyle: "3Blue1Brown Chapter 12 + MIT 18.06 Lecture 20 Cramer's Rule",
      problemStatement:
        'Use Cramer\'s Rule to solve for $x_2$ ONLY in the $3 \\times 3$ system $\\begin{bmatrix} 1 & 2 & 0 \\\\ 0 & 1 & 1 \\\\ 1 & 0 & 2 \\end{bmatrix} \\begin{bmatrix} x_1 \\\\ x_2 \\\\ x_3 \\end{bmatrix} = \\begin{bmatrix} 5 \\\\ 3 \\\\ 1 \\end{bmatrix}$, and interpret the answer geometrically.',
      steps: [
        {
          stepTitle: 'Step 1: Construct B_2 by Replacing Column 2 of A With b',
          explanation:
            'From Example 3 we know $\\det(A) = 4$. To find $x_2$, replace the second column of $A$ with $\\vec{b} = (5, 3, 1)^T$.',
          latex: 'B_2 = \\begin{bmatrix} 1 & 5 & 0 \\\\ 0 & 3 & 1 \\\\ 1 & 1 & 2 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 2: Compute det(B_2) and Take the Volume Ratio det(B_2) / det(A)',
          explanation:
            'Expand $\\det(B_2)$ along Row 1: $+1(3\\cdot 2 - 1\\cdot 1) - 5(0\\cdot 2 - 1\\cdot 1) = 5 + 5 = 10$. Divide by $\\det(A) = 4$.',
          latex: 'x_2 = \\frac{\\det(B_2)}{\\det(A)} = \\frac{10}{4} = 2.5',
        },
      ],
      finalAnswer: 'x_2 = 10 / 4 = 2.5.',
      takeaway:
        'Geometrically, the 3D parallelepiped spanned by [a_1, b, a_3] has signed volume 10, which is 2.5 times the signed volume 4 of the basis parallelepiped [a_1, a_2, a_3].',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'C++20 O(n^3) LU Pivot Determinant & 3D Cramer Ray-Triangle Solver',
      filename: 'determinant_cramer_ray.cpp',
      compilerNotes: 'Compile with: g++ -std=c++20 -O2 determinant_cramer_ray.cpp -o det_cramer',
      code: `#include <iostream>
#include <vector>
#include <cmath>
#include <iomanip>

using Matrix = std::vector<std::vector<double>>;

struct Vec3 {
    double x, y, z;
};

Vec3 sub(Vec3 a, Vec3 b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
Vec3 cross(Vec3 a, Vec3 b) {
    return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x};
}
double dot(Vec3 a, Vec3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }

// 3x3 determinant via scalar triple product det([a | b | c]) = (a x b) . c
double det3_cols(Vec3 a, Vec3 b, Vec3 c) {
    return dot(cross(a, b), c);
}

// Fast O(n^3) determinant via PA = LU pivot product with swap parity (-1)^s
double det_lu(Matrix A) {
    int n = static_cast<int>(A.size());
    int swaps = 0;
    for (int k = 0; k < n; ++k) {
        int piv = k;
        for (int i = k + 1; i < n; ++i) {
            if (std::abs(A[i][k]) > std::abs(A[piv][k])) piv = i;
        }
        if (std::abs(A[piv][k]) < 1e-12) return 0.0;
        if (piv != k) {
            std::swap(A[k], A[piv]);
            ++swaps;
        }
        for (int i = k + 1; i < n; ++i) {
            double factor = A[i][k] / A[k][k];
            for (int j = k + 1; j < n; ++j) A[i][j] -= factor * A[k][j];
        }
    }
    double prod = (swaps % 2 == 0) ? 1.0 : -1.0;
    for (int k = 0; k < n; ++k) prod *= A[k][k];
    return prod;
}

int main() {
    Matrix A = {
        {2, 0, 0, 1},
        {0, 3, 1, 0},
        {0, 1, 2, 0},
        {4, 0, 0, 5}
    };
    std::cout << std::fixed << std::setprecision(2);
    std::cout << "4x4 Determinant via O(n^3) LU = " << det_lu(A) << "\\n";

    // Möller-Trumbore 3D Ray-Triangle Intersection via Cramer's Rule
    Vec3 V0{0, 0, 0}, V1{2, 0, 0}, V2{0, 2, 0};
    Vec3 rayOrigin{0.5, 0.5, 3.0}, rayDir{0.0, 0.0, -1.0};

    Vec3 E1 = sub(V1, V0);
    Vec3 E2 = sub(V2, V0);
    Vec3 T = sub(rayOrigin, V0);
    Vec3 negD{-rayDir.x, -rayDir.y, -rayDir.z};

    double detA = det3_cols(negD, E1, E2);
    double t = det3_cols(T, E1, E2) / detA;
    double u = det3_cols(negD, T, E2) / detA;
    double v = det3_cols(negD, E1, T) / detA;

    std::cout << "Ray-Triangle Cramer Hit: t=" << t << ", u=" << u << ", v=" << v
              << " | Inside Triangle: " << (u >= 0 && v >= 0 && u + v <= 1 ? "YES" : "NO") << "\\n";
    return 0;
}`,
      annotations: [
        {
          lines: '18-20',
          title: '3D Scalar Triple Product det([a | b | c]) = (a x b) . c',
          explanation:
            'Computes the signed volume of the 3D parallelepiped spanned by columns a, b, c using a cross product followed by a dot product.',
        },
        {
          lines: '23-44',
          title: 'O(n^3) Determinant via Partial-Pivoting LU',
          explanation:
            'Tracks the number of row swaps and multiplies the n diagonal pivots of U by (-1)^swaps in O(n^3) time instead of O(n!) cofactor recursion.',
        },
        {
          lines: '63-67',
          title: "3D Cramer's Rule in Möller-Trumbore Ray Tracing",
          explanation:
            'Replaces each column of [-D | E1 | E2] in turn with T = rayOrigin - V0 to solve for ray hit distance t and barycentric coordinates (u, v).',
        },
      ],
    },
    {
      language: 'python',
      label: 'Python O(n^3) LU Determinant, 3×3 Adjugate Inverse & Cramer Solver',
      filename: 'determinant_cramer_engine.py',
      compilerNotes: 'Run with: python3 determinant_cramer_engine.py',
      code: `import numpy as np

def det_via_lu(A: np.ndarray, eps: float = 1e-12) -> float:
    M = A.astype(float).copy()
    n = M.shape[0]
    swaps = 0
    for k in range(n):
        piv = k + int(np.argmax(np.abs(M[k:, k])))
        if abs(M[piv, k]) < eps:
            return 0.0
        if piv != k:
            M[[k, piv]] = M[[piv, k]]
            swaps += 1
        for i in range(k + 1, n):
            factor = M[i, k] / M[k, k]
            M[i, k + 1:] -= factor * M[k, k + 1:]
    sign = -1.0 if (swaps % 2 == 1) else 1.0
    return float(sign * np.prod(np.diag(M)))

def adjugate_inverse_3x3(A: np.ndarray) -> np.ndarray:
    C = np.zeros((3, 3), dtype=float)
    for i in range(3):
        for j in range(3):
            minor = np.delete(np.delete(A, i, axis=0), j, axis=1)
            det_minor = minor[0, 0] * minor[1, 1] - minor[0, 1] * minor[1, 0]
            C[i, j] = ((-1) ** (i + j)) * det_minor
    detA = float(np.dot(A[0, :], C[0, :]))
    return C.T / detA

def cramer_solve(A: np.ndarray, b: np.ndarray) -> np.ndarray:
    detA = det_via_lu(A)
    n = A.shape[0]
    x = np.zeros(n)
    for j in range(n):
        Bj = A.copy()
        Bj[:, j] = b
        x[j] = det_via_lu(Bj) / detA
    return x

if __name__ == "__main__":
    A = np.array([[1.0, 2.0, 0.0], [0.0, 1.0, 1.0], [1.0, 0.0, 2.0]])
    b = np.array([5.0, 3.0, 1.0])
    print("det(A) =", det_via_lu(A))
    print("Cramer solution x =", cramer_solve(A, b))
    print("Adjugate A^-1 @ A =\\n", np.round(adjugate_inverse_3x3(A) @ A, 6))`,
      annotations: [
        {
          lines: '20-28',
          title: '3x3 Adjugate (Cofactor Transpose) Inverse C^T / det(A)',
          explanation:
            'Computes each 2x2 minor with checkerboard sign (-1)**(i+j), evaluates det(A) via Row 0 expansion, and returns the transposed cofactor matrix C.T / detA.',
        },
        {
          lines: '30-38',
          title: "N-Dimensional Cramer's Rule Solver",
          explanation:
            'Replaces column j of A with vector b to form B_j and computes x_j = det(B_j) / det(A).',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch20-q1',
      number: 1,
      title: 'The det(cA) = c^n det(A) Scalar Scaling Rule',
      category: 'MIT 18.06 Determinant Properties',
      prompt:
        'Suppose $A$ and $B$ are $3 \\times 3$ matrices with $\\det(A) = 2$ and $\\det(B) = 3$. What is the exact numerical value of $\\det(2 A^{-1} B^2)$?',
      placeholder: 'Enter a number (e.g., 36)',
      expectedKeywords: ['36'],
      acceptedAnswers: ['36', '36.0', '+36'],
      hint1: {
        title: 'Hint 1: How Many Rows Does the Scalar 2 Multiply in a 3×3 Matrix?',
        nudge:
          'Because the matrices are $3 \\times 3$ ($n = 3$), multiplying by scalar $2$ scales all $3$ rows by $2$, contributing $2^3 = 8$.',
      },
      hint2: {
        title: 'Hint 2: Combine 2^3 with det(A^-1) and det(B^2)',
        skeleton:
          '$\\det(2 A^{-1} B^2) = 2^3 \\cdot \\frac{1}{\\det(A)} \\cdot (\\det(B))^2 = 8 \\cdot \\frac{1}{2} \\cdot 9$.',
        latex: '2^3 \\cdot \\frac{1}{2} \\cdot 3^2 = 8 \\cdot \\frac{9}{2} = 36',
      },
      fullSolution: {
        explanation:
          'For $n = 3$, $\\det(2M) = 2^3 \\det(M) = 8 \\det(M)$. Using the product and inverse rules gives $8 \\cdot (1 / 2) \\cdot 3^2 = 4 \\cdot 9 = 36$.',
        latex: '\\det(2 A^{-1} B^2) = 2^3 \\det(A)^{-1} \\det(B)^2 = 8 \\cdot \\frac{1}{2} \\cdot 9 = 36',
        finalValue: '36',
      },
    },
    {
      id: 'ch20-q2',
      number: 2,
      title: 'Determinant From Gaussian Elimination Pivots & Row Swaps',
      category: 'Pivot Product Formula',
      prompt:
        'During Gaussian elimination on a $4 \\times 4$ matrix $A$, you perform **3 row swaps** and several row-elimination steps $R_j \\leftarrow R_j - \\ell R_i$ to reach an upper-triangular matrix $U$ whose diagonal pivots are $(2, -1, 3, 4)$. What is $\\det(A)$?',
      placeholder: 'Enter a signed integer',
      expectedKeywords: ['24'],
      acceptedAnswers: ['24', '+24', '24.0'],
      hint1: {
        title: 'Hint 1: Track Sign Flips From Row Swaps',
        nudge:
          'Row elimination steps $R_j \\leftarrow R_j - \\ell R_i$ do not change $\\det$, while each row swap flips the sign by $-1$. For $s = 3$ swaps, $(-1)^3 = -1$.',
      },
      hint2: {
        title: 'Hint 2: Multiply (-1)^s by the Product of the 4 Pivots',
        skeleton:
          'Compute $(-1)^3 \\times (2)(-1)(3)(4)$.',
        latex: '\\det(A) = (-1)^3 (2)(-1)(3)(4) = (-1)(-24) = +24',
      },
      fullSolution: {
        explanation:
          'Using $\\det(A) = (-1)^s \\prod_{k=1}^n u_{kk}$ with $s = 3$ swaps and pivot product $(2)(-1)(3)(4) = -24$ gives $(-1)(-24) = +24$.',
        latex: '\\det(A) = (-1)^3 \\cdot (-24) = 24',
        finalValue: '24',
      },
    },
    {
      id: 'ch20-q3',
      number: 3,
      title: '3Blue1Brown Signed Area & Orientation Flip Prediction',
      category: 'Geometric Determinants',
      prompt:
        'A $2 \\times 2$ transformation matrix $A$ sends $\\hat{i} = (1,0)^T \\to (1, 2)^T$ and $\\hat{j} = (0,1)^T \\to (3, 1)^T$. What is the signed determinant $\\det(A)$ (which tells us both the area scaling factor $|\\det(A)|$ and via its negative sign that orientation flips)?',
      placeholder: 'Enter a signed number',
      expectedKeywords: ['-5'],
      acceptedAnswers: ['-5', '-5.0'],
      hint1: {
        title: 'Hint 1: Construct A From the Transformed Basis Vectors',
        nudge:
          'Column 1 of $A$ is $A\\hat{i} = [1, 2]^T$ and Column 2 of $A$ is $A\\hat{j} = [3, 1]^T$.',
        labActionLabel: 'Plot Vectors in Signed Area Canvas',
      },
      hint2: {
        title: 'Hint 2: Compute ad - bc',
        skeleton:
          '$\\det\\begin{bmatrix} 1 & 3 \\\\ 2 & 1 \\end{bmatrix} = (1)(1) - (3)(2)$.',
        latex: '\\det(A) = 1(1) - 3(2) = -5',
      },
      fullSolution: {
        explanation:
          'Placing $A\\hat{i} = (1,2)^T$ and $A\\hat{j} = (3,1)^T$ as the columns of $A$ gives $\\det(A) = 1(1) - 3(2) = -5$. Every area scales by $5$, and the negative sign reveals that 2D orientation is flipped.',
        latex: '\\det\\begin{bmatrix} 1 & 3 \\\\ 2 & 1 \\end{bmatrix} = 1 - 6 = -5',
        finalValue: '-5',
      },
    },
    {
      id: 'ch20-q4',
      number: 4,
      title: "Solving for y via Cramer's Rule",
      category: "Cramer's Rule",
      prompt:
        'Use Cramer\'s Rule to find $y = \\frac{\\det(B_2)}{\\det(A)}$ for the $2 \\times 2$ linear system $\\begin{bmatrix} 3 & 1 \\\\ 2 & 4 \\end{bmatrix} \\begin{bmatrix} x \\\\ y \\end{bmatrix} = \\begin{bmatrix} 5 \\\\ 10 \\end{bmatrix}$.',
      placeholder: 'Enter the numerical value of y',
      expectedKeywords: ['2'],
      acceptedAnswers: ['2', '2.0', 'y=2', 'y = 2'],
      hint1: {
        title: 'Hint 1: Form B_2 by Replacing Column 2 of A With b',
        nudge:
          'Here $\\det(A) = 3(4) - 1(2) = 10$, and $B_2 = \\begin{bmatrix} 3 & 5 \\\\ 2 & 10 \\end{bmatrix}$.',
      },
      hint2: {
        title: 'Hint 2: Compute det(B_2) / det(A)',
        skeleton:
          '$\\det(B_2) = 3(10) - 5(2) = 20$. Divide $\\det(B_2)$ by $\\det(A) = 10$.',
        latex: 'y = \\frac{\\det(B_2)}{\\det(A)} = \\frac{20}{10} = 2',
      },
      fullSolution: {
        explanation:
          'We have $\\det(A) = 12 - 2 = 10$ and $\\det(B_2) = \\det\\begin{bmatrix} 3 & 5 \\\\ 2 & 10 \\end{bmatrix} = 30 - 10 = 20$. Thus $y = 20 / 10 = 2$.',
        latex: 'y = \\frac{3(10) - 5(2)}{3(4) - 1(2)} = \\frac{20}{10} = 2',
        finalValue: '2',
      },
    },
    {
      id: 'ch20-q5',
      number: 5,
      title: 'Computing a Single Cofactor With Checkerboard Sign',
      category: 'Cofactor Expansion & Adjugate',
      prompt:
        'For the $3 \\times 3$ matrix $A = \\begin{bmatrix} 1 & 2 & 3 \\\\ 0 & 4 & 5 \\\\ 2 & 1 & 6 \\end{bmatrix}$, compute the cofactor $C_{2,3} = (-1)^{2+3} \\det(M_{2,3})$ of entry $a_{23} = 5$ (which becomes entry $(3,2)$ of the adjugate matrix $C^T$).',
      placeholder: 'Enter a signed integer',
      expectedKeywords: ['3'],
      acceptedAnswers: ['3', '+3', '3.0'],
      hint1: {
        title: 'Hint 1: Cross Out Row 2 and Column 3 to Form M_{2,3}',
        nudge:
          'Deleting Row 2 and Column 3 leaves the $2 \\times 2$ minor submatrix $M_{2,3} = \\begin{bmatrix} 1 & 2 \\\\ 2 & 1 \\end{bmatrix}$.',
      },
      hint2: {
        title: 'Hint 2: Apply the Checkerboard Sign (-1)^{2+3} = -1',
        skeleton:
          'First compute $\\det(M_{2,3}) = 1(1) - 2(2) = -3$, then multiply by $(-1)^5 = -1$.',
        latex: 'C_{2,3} = (-1)^{2+3} (1(1) - 2(2)) = -(-3) = +3',
      },
      fullSolution: {
        explanation:
          'Crossing out Row 2 and Column 3 gives $M_{2,3} = \\begin{bmatrix} 1 & 2 \\\\ 2 & 1 \\end{bmatrix}$ with $\\det(M_{2,3}) = 1 - 4 = -3$. Multiplying by the checkerboard sign $(-1)^{2+3} = -1$ gives $C_{2,3} = +3$.',
        latex: 'C_{2,3} = -\\det\\begin{bmatrix} 1 & 2 \\\\ 2 & 1 \\end{bmatrix} = -(-3) = 3',
        finalValue: '3',
      },
    },
    {
      id: 'ch20-q6',
      number: 6,
      title: 'Sparse 4×4 Determinant via Cofactor Expansion',
      category: 'Cofactor Expansion',
      prompt:
        'Compute $\\det(A)$ for the $4 \\times 4$ matrix $A = \\begin{bmatrix} 0 & 0 & 3 & 0 \\\\ 2 & 0 & 4 & 0 \\\\ 1 & 5 & 2 & 0 \\\\ 3 & 1 & 7 & 2 \\end{bmatrix}$ by expanding along the sparsest rows or columns.',
      placeholder: 'Enter a signed integer',
      expectedKeywords: ['60'],
      acceptedAnswers: ['60', '+60', '60.0'],
      hint1: {
        title: 'Hint 1: Expand Along Row 1 First, Then Column 4',
        nudge:
          'Row 1 has only a single nonzero entry $a_{13} = 3$ with checkerboard sign $(-1)^{1+3} = +1$.',
      },
      hint2: {
        title: 'Hint 2: Notice the Remaining 3×3 Submatrix Is Lower-Triangular!',
        skeleton:
          'Crossing out Row 1 and Column 3 leaves the lower-triangular $3 \\times 3$ matrix $\\begin{bmatrix} 2 & 0 & 0 \\\\ 1 & 5 & 0 \\\\ 3 & 1 & 2 \\end{bmatrix}$ whose determinant is simply the product of its diagonal entries $(2)(5)(2) = 20$.',
        latex: '\\det(A) = (+1)(3) \\cdot (2 \\cdot 5 \\cdot 2) = 60',
      },
      fullSolution: {
        explanation:
          'Expanding along Row 1 picks $a_{13} = 3$ with sign $(-1)^{1+3} = +1$. Deleting Row 1 and Column 3 leaves a lower-triangular $3 \\times 3$ matrix with diagonal entries $2, 5, 2$. Thus $\\det(A) = 3 \\times (2 \\times 5 \\times 2) = 60$.',
        latex: '\\det(A) = +3 \\det\\begin{bmatrix} 2 & 0 & 0 \\\\ 1 & 5 & 0 \\\\ 3 & 1 & 2 \\end{bmatrix} = 3(20) = 60',
        finalValue: '60',
      },
    },
  ],
  miniProject: {
    title: 'Fast O(n^3) Determinant Engine, Mesh Flip Detector & 3D Cramer Ray Solver',
    tagline:
      'Build a C++20 / Python geometry & linear algebra utility that computes O(n^3) LU determinants, detects inside-out 3D mesh transforms, inverts 3×3 matrices via the Adjugate formula, and solves 3D ray-triangle intersection via Cramer’s Rule.',
    overview:
      'In 3D graphics engines, physics solvers, and compositing tools, determinants power three everyday pipelines: (1) computing $n \\times n$ determinants in $O(n^3)$ via $PA = LU$ pivots, (2) checking $\\det(M) < 0$ to detect negative-scale mesh transformations that flip triangle winding order, and (3) solving $3 \\times 3$ systems via the Adjugate Inverse $C^T / \\det(A)$ and Cramer\'s Rule $x_j = \\det(B_j)/\\det(A)$ for ray-triangle intersection.',
    specifications: [
      'Implement `det_via_lu(A)` in $O(n^3)$ time using partial pivoting, tracking row swaps $s$ and returning $(-1)^s \\prod_{k=1}^n u_{kk}$ (or `0.0` if any pivot $|u_{kk}| < 10^{-12}$).',
      'Implement a 3D mesh orientation classifier that checks $\\det(M) < 0$ (flipped winding order requiring triangle index reversal), $\\det(M) > 0$ (orientation preserved), or $|\\det(M)| < 10^{-12}$ (collapsed).',
      'Implement the $3 \\times 3$ Adjugate Inverse `adjugate_inverse_3x3(A)` using checkerboard cofactors $C_{ij} = (-1)^{i+j}\\det(M_{ij})$ and the transpose $C^T / \\det(A)$.',
      'Implement `cramer_solve(A, b)` using $x_j = \\det(B_j)/\\det(A)$ and verify it on a 3D ray-triangle intersection system.',
    ],
    cppStarterCode: `#include <iostream>
#include <vector>
#include <cmath>
#include <iomanip>

using Matrix = std::vector<std::vector<double>>;

int main() {
    Matrix M = {
        {1.0, 2.0, 0.0},
        {0.0, 1.0, 1.0},
        {1.0, 0.0, 2.0}
    };

    // TODO:
    // 1. Compute det(M) via O(n^3) partial-pivoting LU with swap parity (-1)^s
    // 2. Check if a 3D transform T has det(T) < 0 (requiring triangle winding reversal)
    // 3. Compute the 3x3 Adjugate inverse M^{-1} = C^T / det(M)
    // 4. Solve M x = b = [5, 3, 1]^T via Cramer's Rule x_j = det(B_j) / det(M)

    std::cout << "Ready to run Determinant & Cramer Engine!\\n";
    return 0;
}`,
    pythonStarterCode: `import numpy as np

M = np.array([
    [1.0, 2.0, 0.0],
    [0.0, 1.0, 1.0],
    [1.0, 0.0, 2.0]
])
b = np.array([5.0, 3.0, 1.0])

# TODO:
# 1. Implement O(n^3) LU determinant with row-swap parity (-1)^s
# 2. Implement 3x3 Adjugate inverse C^T / det(M)
# 3. Implement Cramer's Rule solver for M x = b
# 4. Flag whether a 3D model matrix flips mesh winding order (det < 0)
print("Matrix shape:", M.shape)`,
    testCases: [
      {
        id: 'ch20-tc1',
        input: 'A = [[0, 2, 1], [3, -1, 2], [1, 4, 0]]',
        expectedOutput: 'swaps s = 1, det(A) = -17.0',
        rationale:
          'Verifies partial pivoting swaps Row 1 and Row 2 and multiplies the pivot product by (-1)^1.',
      },
      {
        id: 'ch20-tc2',
        input: 'Mirror Transform T = [[-1, 0, 0], [0, 1, 0], [0, 0, 1]]',
        expectedOutput: 'det(T) = -1.0 < 0 -> FLIP_WINDING_ORDER = true',
        rationale:
          'Verifies negative determinant detection for 3D mesh backface culling.',
      },
      {
        id: 'ch20-tc3',
        input: 'M = [[1, 2, 0], [0, 1, 1], [1, 0, 2]]',
        expectedOutput: 'det(M) = 4.0, Adjugate inverse M^-1 satisfies max |M @ M^-1 - I| <= 1e-12',
        rationale:
          'Verifies checkerboard cofactor signs and transposing C to C^T.',
      },
      {
        id: 'ch20-tc4',
        input: 'M x = [5, 3, 1]^T solved via Cramer’s Rule',
        expectedOutput: 'det(B_1) = 0, det(B_2) = 10, det(B_3) = 2 -> x = [0.0, 2.5, 0.5]^T',
        rationale:
          'Verifies column replacement B_j and volume ratio x_j = det(B_j) / det(M).',
      },
    ],
    verificationChecklist: [
      {
        id: 'ch20-chk1',
        label: 'Row-Swap Sign Parity (-1)^s in O(n^3) LU Determinant',
        verificationDetail:
          'Confirm every row exchange increments `swaps` and multiplies the diagonal pivot product by `-1` when `swaps` is odd.',
      },
      {
        id: 'ch20-chk2',
        label: 'Checkerboard Sign (-1)^(i+j) & Transpose C^T in Adjugate Inverse',
        verificationDetail:
          'Confirm cofactor C_ij is placed at row j, column i of C^T before dividing by det(A).',
      },
      {
        id: 'ch20-chk3',
        label: "Cramer's Rule Column Replacement B_j",
        verificationDetail:
          'Confirm B_j replaces only column j of A with target vector b while keeping all other columns intact.',
      },
      {
        id: 'ch20-chk4',
        label: 'Orientation Flip (det < 0) & Singular Collapse (|det| < eps) Detection',
        verificationDetail:
          'Confirm negative determinants flag winding-order inversion and zero determinants prevent division by zero.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: "Chapter 20 Boss Gate: Determinants, Signed Volume & Cramer's Rule Examiner",
    examinerPersona:
      'You are Grant Sanderson (3Blue1Brown) alongside Professor Gilbert Strang (MIT 18.06 Linear Algebra). You test whether the student understands the geometric meaning of the determinant (signed area/volume scaling, negative $\\det$ as orientation flip, $\\det = 0$ as dimensional collapse), Strang\'s 10 determinant properties (especially $\\det(cA) = c^n \\det(A)$ and pivot product $\\det(A) = (-1)^s \\prod u_{kk}$), Cofactor Expansion, the Adjugate Inverse formula $A^{-1} = \\frac{1}{\\det A} C^T$, and Geometric Cramer\'s Rule $x_j = \\det(B_j)/\\det(A)$.',
    syllabusTopics: [
      '3Blue1Brown Chapter 6 Geometric Determinant: signed area/volume scaling factor, orientation flip ($\\det < 0$), and dimensional collapse ($\\det = 0$)',
      'Gilbert Strang’s 3 Defining Properties and 7 Derived Rules ($\\det(AB)=\\det(A)\\det(B)$, $\\det(A^{-1})=1/\\det(A)$, $\\det(A^T)=\\det(A)$, $\\det(cA)=c^n\\det(A)$, and $O(n^3)$ pivot product)',
      'The Big $n!$ Permutation Formula and Laplace Cofactor Expansion $\\det(A) = \\sum a_{ij}C_{ij}$ with checkerboard signs $(-1)^{i+j}$',
      'The Adjugate (Cofactor Transpose) Inverse Formula $A^{-1} = \\frac{1}{\\det(A)} C^T$ derived from $A C^T = (\\det A) I$',
      '3Blue1Brown Chapter 12 Geometric Cramer’s Rule $x_j = \\det(B_j)/\\det(A)$ and 3D Ray-Triangle Intersection',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Ask the student to: (a) explain **3Blue1Brown’s geometric derivation of Cramer’s Rule** ($x = \\frac{\\det(B_1)}{\\det(A)}$) by comparing the input parallelogram $[\\vec{x}, \\hat{j}]$ of signed area $x$ with the transformed output parallelogram $[\\vec{b}, \\vec{a}_2]$ of signed area $\\det(B_1)$, AND (b) explain **what a negative determinant ($\\det(A) < 0$) means geometrically in 2D and 3D** (including why it breaks 3D mesh backface culling unless triangle winding order is reversed).',
      q2CalculationFocus:
        'Provide: (1) an unseen $3 \\times 3$ or sparse $4 \\times 4$ matrix $A$ and ask the student to compute $\\det(A)$ and a specific entry $(A^{-1})_{ij} = C_{ji} / \\det(A)$ using the Adjugate formula (testing the checkerboard sign and transpose!), AND (2) a composite determinant expression such as $\\det(c A^T B^{-1})$ for given $n \\times n$ determinants $\\det(A), \\det(B)$ (testing $\\det(cM) = c^n \\det(M)$).',
      q3AppliedScenarioFocus:
        'Provide an unseen $3 \\times 3$ linear system $A\\vec{x} = \\vec{b}$ (or 3D ray-plane/triangle intersection system) and ask the student to: (a) solve for a single specified variable (e.g. $x_2$ or $x_3$) using **Cramer’s Rule** $x_j = \\det(B_j)/\\det(A)$, and (b) compare the computational complexity of $O(n^3)$ Gaussian elimination pivot products against $O(n!)$ cofactor expansion for large $n$.',
    },
    gradingRubric: [
      'Award full credit on Q1 if the student clearly explains how transformation A scales the unit-base input area x = Area([x, j-hat]) by det(A) to produce Output Area det(B_1) = x * det(A) AND explains orientation / winding-order inversion for det(A) < 0.',
      'Award full credit on Q2 if the student computes det(A) accurately, uses the transposed index C_{ji} with correct checkerboard sign (-1)^{i+j} for (A^{-1})_{ij}, and raises scalar c to the n-th power in det(cM) = c^n det(M).',
      'Award full credit on Q3 if the student forms B_j by replacing the j-th column of A with b, computes x_j = det(B_j)/det(A) accurately, and contrasts O(n^3) LU pivot product vs. O(n!) cofactor recursion.',
    ],
  },
};
