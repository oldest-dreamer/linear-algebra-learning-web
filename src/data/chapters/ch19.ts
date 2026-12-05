import { ChapterContent } from '../../types/curriculum';
import { getChapterMeta } from '../curriculumMap';

export const ch19Content: ChapterContent = {
  meta: getChapterMeta(19)!,
  overview:
    'In Chapter 18 we factored invertible square matrices via $PA = LU$. Now we enter the heart of **MIT 18.06 Linear Algebra Unit I (Professor Gilbert Strang)** alongside **3Blue1Brown Chapters 7 & 8**: What happens when $A$ is **rectangular** ($m \\times n$) or **rank-deficient** (some pivots are missing)? You will master vector subspace axioms, Gauss-Jordan reduction from $A$ to Row Reduced Echelon Form $R = \\text{rref}(A) = \\begin{bmatrix} I & F \\\\ 0 & 0 \\end{bmatrix}$, classifying **Pivot Columns** ($r$ pivot variables) vs. **Free Columns** ($n - r$ free variables), extracting the $n - r$ **Special Solutions** that span the Null Space $N(A)$, assembling the **Complete Solution $\\vec{x} = \\vec{x}_p + \\vec{x}_n$** to $A\\vec{x} = \\vec{b}$ across all 4 Rank Cases, extracting bases and dimensions ($\\dim C(A) = r$, $\\dim N(A) = n - r$, $\\dim C(A^T) = r$, $\\dim N(A^T) = m - r$) for **The Four Fundamental Subspaces**, proving Gilbert Strang\'s **Big Picture Orthogonality** ($C(A^T) \\perp N(A)$ in $\\mathbb{R}^n$ and $C(A) \\perp N(A^T)$ in $\\mathbb{R}^m$), and applying these tools to 3D-to-2D camera projection depth rays, DaVinci Resolve Rank-1 RGB grayscale collapse, and circuit network incidence matrices.',
  learningObjectives: [
    'Verify whether a subset of $\\mathbb{R}^n$ is a true vector subspace ($\\vec{0} \\in S$, closed under linear combinations $c\\vec{u} + d\\vec{v} \\in S$) and reduce any $m \\times n$ matrix $A$ to Row Reduced Echelon Form $R = \\text{rref}(A) = \\begin{bmatrix} I & F \\\\ 0 & 0 \\end{bmatrix}$.',
    'Identify the rank $r$, pivot columns, and free columns of $R$, and construct the $n - r$ Special Solutions forming the Null Space matrix $N = \\begin{bmatrix} -F \\\\ I_{n-r} \\end{bmatrix}$ satisfying $AN = 0$.',
    'Solve $A\\vec{x} = \\vec{b}$ by combining a particular solution $\\vec{x}_p$ (all free variables set to $0$) with the null space solution $\\vec{x}_n \\in N(A)$ to form $\\vec{x}_{\\text{complete}} = \\vec{x}_p + \\vec{x}_n$, and classify $0$, $1$, or $\\infty$ solutions across the 4 Rank Cases ($r=m=n$, $r=n<m$, $r=m<n$, $r<m,n$).',
    'Extract explicit bases and dimensions for all Four Fundamental Subspaces—Column Space $C(A)$ (pivot columns of ORIGINAL $A$, NOT $R$!), Null Space $N(A)$, Row Space $C(A^T)$ (nonzero rows of $R$), and Left Null Space $N(A^T)$ (bottom $m - r$ rows of $E$ in $EA = R$)—and apply the Rank-Nullity Theorem $r + (n - r) = n$.',
    'Prove and verify Gilbert Strang\'s Big Picture Orthogonality ($C(A^T) \\perp N(A)$ in $\\mathbb{R}^n$ and $C(A) \\perp N(A^T)$ in $\\mathbb{R}^m$) and interpret nonsquare transformations between dimensions (3Blue1Brown Ch. 8) in 3D camera projection and DaVinci Resolve color pipelines.',
  ],
  sections: [
    {
      id: 'ch19-sec1',
      title: '1. Vector Subspaces & Row Reduced Echelon Form R = rref(A)',
      summary:
        'A vector subspace must contain the zero vector and be closed under linear combinations; Gauss-Jordan reduction transforms A into R = rref(A), separating pivot columns from free columns.',
      paragraphs: [
        'A subset $S \\subseteq \\mathbb{R}^n$ is a **vector subspace** if and only if every linear combination of vectors in $S$ stays inside $S$:\n1. **Zero Vector ($\\vec{0} \\in S$):** Every subspace must pass through the origin $\\vec{0}$. A shifted plane $x + y + z = 1$ in $\\mathbb{R}^3$ is an *affine plane*, **not** a subspace!\n2. **Closure Under Linear Combinations:** For all $\\vec{u}, \\vec{v} \\in S$ and all scalars $c, d \\in \\mathbb{R}$, the combination $c\\vec{u} + d\\vec{v} \\in S$.',
        'In Chapter 18, Gaussian elimination reduced $A$ to an upper-echelon matrix $U$ with zeros **below** each pivot. **Gauss-Jordan elimination** continues further to produce the unique **Row Reduced Echelon Form** $R = \\text{rref}(A)$:\n1. Eliminate **upward** as well as downward so every entry **above and below** each pivot is $0$.\n2. Divide each nonzero row by its pivot so every pivot equals **$1$**.\n3. Push any all-zero rows to the bottom ($m - r$ zero rows).',
        'When the $r$ **Pivot Columns** come first (or after column permutation), $R$ exhibits Gilbert Strang\'s block structure:\n$$R = \\begin{bmatrix} I_{r \\times r} & F_{r \\times (n-r)} \\\\ 0_{(m-r) \\times r} & 0_{(m-r) \\times (n-r)} \\end{bmatrix}$$\nThe $r$ columns containing pivots are **Pivot Columns** (corresponding to **pivot variables** $x_{\\text{pivot}}$), and the remaining $n - r$ columns without pivots are **Free Columns** (corresponding to **free variables** $x_{\\text{free}}$ that can be chosen freely).',
      ],
      keyFormulas: [
        {
          label: 'Vector Subspace Linear Combination Closure Criterion',
          latex: '\\vec{0} \\in S \\quad \\text{and} \\quad c\\vec{u} + d\\vec{v} \\in S \\quad \\forall \\vec{u},\\vec{v} \\in S,\\; c,d \\in \\mathbb{R}',
          explanation:
            'Every vector subspace must pass through the origin and remain closed under vector addition and scalar multiplication.',
        },
        {
          label: 'Block Form of Row Reduced Echelon Form R = rref(A)',
          latex: 'E A = R = \\text{rref}(A) = \\begin{bmatrix} I_{r \\times r} & F_{r \\times (n-r)} \\\\ 0_{(m-r) \\times r} & 0_{(m-r) \\times (n-r)} \\end{bmatrix}',
          explanation:
            'Gauss-Jordan reduction places an r x r identity matrix I in the pivot columns, the free-variable coefficients F in the top r rows of the free columns, and m - r rows of zeros at the bottom.',
        },
      ],
      realWorldCallout: {
        domain: '3D Mesh Constraints & Parametric CAD Solvers (Blender / SolidWorks)',
        headline: 'Why Free Variables Are the Degrees of Freedom (DOF) of a Mechanical Rig',
        body: 'When a 3D character rig or CAD assembly with $n$ coordinate variables is subject to $m$ linearized joint equations $A\\vec{x} = \\vec{0}$, reducing $A \\to R$ reveals $r$ locked pivot variables and $n - r$ **free variables**—which are the exact independent Degrees of Freedom (sliders) the animator can move!',
      },
      interactivePrompt:
        'In Tab 1 of the FourSubspacesLab above, load Preset 1 ("Classic MIT 18.06 3×4 Matrix") and step through Gauss-Jordan elimination to see Columns 1 and 3 become unit pivot columns while Columns 2 and 4 become amber Free Columns.',
    },
    {
      id: 'ch19-sec2',
      title: '2. Special Solutions, Complete Solution (x_p + x_n) & The 4 Rank Cases',
      summary:
        'Setting one free variable to 1 and the others to 0 generates the n - r Special Solutions for N(A); adding any null-space vector x_n to a particular solution x_p yields the complete solution to Ax = b.',
      paragraphs: [
        'Because row reduction $EA = R$ uses an invertible elimination matrix $E$, the homogeneous system $A\\vec{x} = \\vec{0}$ has the **exact same solutions** as $R\\vec{x} = \\vec{0}$. In block form:\n$$\\begin{bmatrix} I_r & F \\\\ 0 & 0 \\end{bmatrix} \\begin{bmatrix} \\vec{x}_{\\text{pivot}} \\\\ \\vec{x}_{\\text{free}} \\end{bmatrix} = \\vec{0} \\implies \\vec{x}_{\\text{pivot}} = -F \\vec{x}_{\\text{free}}$$\nTo build a basis for the **Null Space $N(A)$**, we extract **$n - r$ Special Solutions** $\\vec{s}_1, \\dots, \\vec{s}_{n-r}$:\n- For the $k$-th special solution $\\vec{s}_k$, set the $k$-th free variable to **$1$** and all other $n - r - 1$ free variables to **$0$**.\n- Read the pivot variables directly from the **negated entries of the $k$-th free column in $R$**!\nStacking the special solutions as columns produces the Null Space matrix $N = \\begin{bmatrix} -F \\\\ I_{n-r} \\end{bmatrix}$ satisfying $RN = 0$ and $AN = 0$.',
        '**Solving $A\\vec{x} = \\vec{b}$ via the Complete Solution $\\vec{x} = \\vec{x}_p + \\vec{x}_n$:**\nSuppose the augmented matrix $[A \\mid \\vec{b}]$ reduces to $[R \\mid \\vec{d}]$. For a solution to exist, every zero row at the bottom of $R$ ($i > r$) must have $d_i = 0$ on the right-hand side. When solvable:\n1. **Particular Solution ($\\vec{x}_p$):** Set **all free variables to $0$**, and set the $r$ pivot variables equal to $d_1, \\dots, d_r$. Then $A\\vec{x}_p = \\vec{b}$.\n2. **Null Space Solution ($\\vec{x}_n$):** Any combination $\\vec{x}_n = c_1 \\vec{s}_1 + \\dots + c_{n-r} \\vec{s}_{n-r}$ satisfies $A\\vec{x}_n = \\vec{0}$.\n3. **Complete Solution:** By linearity, $A(\\vec{x}_p + \\vec{x}_n) = A\\vec{x}_p + A\\vec{x}_n = \\vec{b} + \\vec{0} = \\vec{b}$:\n$$\\vec{x}_{\\text{complete}} = \\vec{x}_p + c_1 \\vec{s}_1 + c_2 \\vec{s}_2 + \\dots + c_{n-r} \\vec{s}_{n-r}$$',
        '**The 4 Rank Cases for an $m \\times n$ Matrix of Rank $r$:**\n1. **Full Rank Square ($r = m = n$):** $R = I$. Zero free variables ($N(A)=\\{\\vec{0}\\}$) and zero all-zero rows. **Exactly $1$ solution** $\\vec{x} = A^{-1}\\vec{b}$ for every $\\vec{b}$.\n2. **Full Column Rank ($r = n < m$, Tall / Overdetermined):** $R = \\begin{bmatrix} I \\\\ 0 \\end{bmatrix}$. All columns have pivots, so no free variables exist ($N(A)=\\{\\vec{0}\\}$), while $m - r > 0$ zero rows impose solvability conditions on $\\vec{b}$. Thus $A\\vec{x}=\\vec{b}$ has **$0$ or $1$ solution**.\n3. **Full Row Rank ($r = m < n$, Wide / Underdetermined):** $R = \\begin{bmatrix} I & F \\end{bmatrix}$ (up to column order). Every row has a pivot (no zero-row contradictions, $C(A) = \\mathbb{R}^m$) and $n - r > 0$ free variables exist. Thus $A\\vec{x}=\\vec{b}$ has **$\\infty$ solutions for every $\\vec{b}$**.\n4. **Rank Deficient ($r < m$ and $r < n$):** $R = \\begin{bmatrix} I & F \\\\ 0 & 0 \\end{bmatrix}$. Both zero rows and free variables exist, so $A\\vec{x}=\\vec{b}$ has **$0$ or $\\infty$ solutions**.',
      ],
      keyFormulas: [
        {
          label: 'Null Space Matrix N from Free Block F & Complete Solution',
          latex: 'N = \\begin{bmatrix} -F \\\\ I_{n-r} \\end{bmatrix}, \\qquad \\vec{x}_{\\text{complete}} = \\vec{x}_p + \\vec{x}_n = \\vec{x}_p + \\sum_{k=1}^{n-r} c_k \\vec{s}_k',
          explanation:
            'The complete solution to Ax = b shifts the (n - r)-dimensional Null Space N(A) by a single particular solution vector x_p.',
        },
        {
          label: 'The 4 MIT 18.06 Rank Cases Classification',
          latex: 'r=m=n:\\; 1 \\text{ sol} \\;\\mid\\; r=n<m:\\; 0 \\text{ or } 1 \\;\\mid\\; r=m<n:\\; \\infty \\;\\mid\\; r<m,n:\\; 0 \\text{ or } \\infty',
          explanation:
            'Zero rows (m - r > 0) determine WHETHER a solution exists for a given b; free variables (n - r > 0) determine WHETHER a solution is unique (1) or infinite (infinity).',
        },
      ],
      realWorldCallout: {
        domain: '3D Camera Raycasting & Inverse Perspective Projection',
        headline: 'Why Every 2D Screen Pixel Maps to an Infinite 1D Line (x_p + c·s_1) in 3D World Space',
        body: 'A $3 \\times 4$ homogeneous camera matrix $P$ has full row rank $r = 3 < 4$, so $n - r = 1$ free variable exists. For any 2D screen pixel $\\vec{b}$, the complete solution $\\vec{x}_p + c\\vec{s}_1$ is the **3D camera ray** passing through the optical center $\\vec{s}_1 \\in N(P)$ and that pixel!',
      },
      interactivePrompt:
        'In Tab 1 of the FourSubspacesLab above, switch between the 4 Presets to observe how $m, n, r$ change the shape of $R$ and the Complete Solution $\\vec{x}_p + \\vec{x}_n$.',
    },
    {
      id: 'ch19-sec3',
      title: '3. Rank-Nullity & The Four Fundamental Subspaces (MIT 18.06 Core)',
      summary:
        'Every m x n matrix of rank r defines two subspaces in input space R^n (Row Space C(A^T) of dim r and Null Space N(A) of dim n - r) and two subspaces in output space R^m (Column Space C(A) of dim r and Left Null Space N(A^T) of dim m - r).',
      paragraphs: [
        'The **rank $r$** of a matrix $A$ is the number of pivots. Every $m \\times n$ matrix $A$ defines **Four Fundamental Subspaces**:\n1. **Column Space $C(A) \\subseteq \\mathbb{R}^m$ ($\\dim = r$):** All linear combinations of the columns of $A$: $C(A) = \\{A\\vec{x} : \\vec{x} \\in \\mathbb{R}^n\\}$. **CRITICAL BASIS RULE:** The basis for $C(A)$ is the **$r$ pivot columns of the ORIGINAL matrix $A$**—**NEVER** the pivot columns of $R$! Row operations preserve which columns are linearly independent, but alter the column vectors themselves (for instance, $R$ has zeros in its bottom row even when $A$ does not).\n2. **Null Space $N(A) \\subseteq \\mathbb{R}^n$ ($\\dim = n - r$):** All solutions to $A\\vec{x} = \\vec{0}$. Its basis is the $n - r$ **Special Solutions** extracted from $R$.',
        '3. **Row Space $C(A^T) \\subseteq \\mathbb{R}^n$ ($\\dim = r$):** All linear combinations of the rows of $A$ (viewed as column vectors in $\\mathbb{R}^n$, which are the columns of $A^T$). Because row operations take linear combinations of rows, $C(R^T) = C(A^T)$! Therefore, the **first $r$ nonzero rows of $R$** form the cleanest basis for $C(A^T)$.\n4. **Left Null Space $N(A^T) \\subseteq \\mathbb{R}^m$ ($\\dim = m - r$):** All solutions to $A^T \\vec{y} = \\vec{0}$, or equivalently $\\vec{y}^T A = \\vec{0}^T$ (left row combinations that produce a zero row). When we reduce $[A \\mid I_m] \\to [R \\mid E]$ so that $EA = R$, the **bottom $m - r$ rows of $E$** correspond to the $m - r$ zero rows of $R$ and form an exact basis for $N(A^T)$!',
        '**The Rank-Nullity Theorem (Dimension Counting in $\\mathbb{R}^n$ and $\\mathbb{R}^m$):**\nBecause every column is either one of the $r$ pivot columns or one of the $n - r$ free columns:\n$$\\dim C(A) + \\dim N(A) = r + (n - r) = n, \\qquad \\dim C(A^T) + \\dim N(A^T) = r + (m - r) = m$$\nNotice also that $\\dim C(A) = \\dim C(A^T) = r$: **Row Rank always equals Column Rank**!',
      ],
      keyFormulas: [
        {
          label: 'The Rank-Nullity Theorem in Input Space R^n and Output Space R^m',
          latex: '\\dim C(A^T) + \\dim N(A) = r + (n - r) = n, \\qquad \\dim C(A) + \\dim N(A^T) = r + (m - r) = m',
          explanation:
            'In input space R^n, the r-dimensional Row Space and (n - r)-dimensional Null Space sum to n; in output space R^m, the r-dimensional Column Space and (m - r)-dimensional Left Null Space sum to m.',
        },
        {
          label: 'Subspace Basis Extraction From Original A, R, and E (where E A = R)',
          latex: 'C(A) = \\text{Pivot Cols of } A, \\quad N(A) = \\text{Special Sols of } R, \\quad C(A^T) = \\text{Top } r \\text{ Rows of } R, \\quad N(A^T) = \\text{Bottom } (m-r) \\text{ Rows of } E',
          explanation:
            'Always pull the basis for C(A) from the pivot column indices of the ORIGINAL matrix A, while taking the basis for C(A^T) from the nonzero rows of R.',
        },
      ],
      realWorldCallout: {
        domain: 'DaVinci Resolve Color Grading & Rank-1 Luma Matrices',
        headline: 'Why a Full-Saturation-Zero Grayscale Node Is a Rank-1 Matrix With a 2D Null Space',
        body: 'In DaVinci Resolve, converting Rec.709 RGB to monochrome luma applies the rank-$1$ matrix $A = \\vec{1} [0.2126, 0.7152, 0.0722]$. Its 1D Column Space $C(A)$ is the neutral gray line $(Y, Y, Y)^T$, its 1D Row Space $C(A^T)$ is the luma weight vector, and its 2D Null Space $N(A)$ ($3 - 1 = 2$) is the **isoluminant chrominance plane** of color changes that produce zero change in brightness!',
      },
    },
    {
      id: 'ch19-sec4',
      title: '4. Gilbert Strang’s "Big Picture" Orthogonality & Nonsquare Matrices (3B1B Ch. 8)',
      summary:
        'In R^n, the Row Space C(A^T) and Null Space N(A) are orthogonal complements; in R^m, the Column Space C(A) and Left Null Space N(A^T) are orthogonal complements.',
      paragraphs: [
        'Gilbert Strang\'s famous **Big Picture of Linear Algebra** (the cover diagram of his MIT 18.06 textbook) reveals why the Four Fundamental Subspaces form two pairs of **orthogonal complements**:\n1. **Orthogonality in Input Space $\\mathbb{R}^n$ ($C(A^T) \\perp N(A)$):**\n   Write out $A\\vec{x} = \\vec{0}$ row by row:\n   $$A\\vec{x} = \\begin{bmatrix} (\\text{row } 1) \\cdot \\vec{x} \\\\ \\vdots \\\\ (\\text{row } m) \\cdot \\vec{x} \\end{bmatrix} = \\begin{bmatrix} 0 \\\\ \\vdots \\\\ 0 \\end{bmatrix}$$\n   Every vector $\\vec{x} \\in N(A)$ has dot product $0$ with *every row of $A$*, and therefore with every linear combination of rows in $C(A^T)$! Since $\\dim C(A^T) + \\dim N(A) = r + (n - r) = n$, the Row Space and Null Space are **orthogonal complements** ($C(A^T) = N(A)^\\perp$ in $\\mathbb{R}^n$).\n2. **Orthogonality in Output Space $\\mathbb{R}^m$ ($C(A) \\perp N(A^T)$):**\n   Applying the exact same dot-product argument to $A^T \\vec{y} = \\vec{0}$ proves that every $\\vec{y} \\in N(A^T)$ is orthogonal to every column of $A$. Since $\\dim C(A) + \\dim N(A^T) = r + (m - r) = m$, the Column Space and Left Null Space are **orthogonal complements** ($C(A) = N(A^T)^\\perp$ in $\\mathbb{R}^m$).',
        '**Why $A$ Is a One-to-One Bijection From Row Space $C(A^T)$ to Column Space $C(A)$:**\nEvery vector $\\vec{x} \\in \\mathbb{R}^n$ splits uniquely into an orthogonal sum $\\vec{x} = \\vec{x}_r + \\vec{x}_n$ with $\\vec{x}_r \\in C(A^T)$ and $\\vec{x}_n \\in N(A)$. Applying $A$ kills the null-space component ($A\\vec{x}_n = \\vec{0}$) and maps $\\vec{x}_r$ one-to-one onto $\\vec{b} = A\\vec{x}_r \\in C(A)$! Thus, between its $r$-dimensional Row Space and its $r$-dimensional Column Space, every matrix $A$ is effectively invertible!',
        '**Nonsquare Matrices as Mappings Between Dimensions (3Blue1Brown Chapter 8):**\n- **Tall Matrix ($3 \\times 2$, $\\mathbb{R}^2 \\to \\mathbb{R}^3$):** Has 2 columns in $\\mathbb{R}^3$. When $r = 2$, its columns span a 2D plane slicing through 3D space ($C(A)$), and its 1D Left Null Space $N(A^T)$ is the **surface normal vector** perpendicular to that plane!\n- **Wide Matrix ($2 \\times 3$, $\\mathbb{R}^3 \\to \\mathbb{R}^2$):** Has 3 columns in $\\mathbb{R}^2$. When $r = 2$, it squishes 3D space onto the 2D screen, crushing a 1D line ($N(A)$, $\\dim = 3 - 2 = 1$) into the origin $\\vec{0}$.',
      ],
      keyFormulas: [
        {
          label: 'Fundamental Theorem of Linear Algebra (Orthogonal Complements)',
          latex: 'C(A^T) \\perp N(A) \\text{ in } \\mathbb{R}^n \\; (r + (n-r) = n), \\qquad C(A) \\perp N(A^T) \\text{ in } \\mathbb{R}^m \\; (r + (m-r) = m)',
          explanation:
            'Every row-space vector has zero dot product with every null-space vector; every column-space vector has zero dot product with every left-null-space vector.',
        },
        {
          label: 'Orthogonal Decomposition of Any Input Vector x in R^n',
          latex: '\\vec{x} = \\vec{x}_{\\text{row}} + \\vec{x}_{\\text{null}} \\; (\\vec{x}_{\\text{row}} \\cdot \\vec{x}_{\\text{null}} = 0) \\implies A\\vec{x} = A\\vec{x}_{\\text{row}} + \\vec{0} = \\vec{b} \\in C(A)',
          explanation:
            'The row-space component x_row is the shortest (minimum-norm) particular solution to Ax = b, perpendicular to the null space N(A).',
        },
      ],
      realWorldCallout: {
        domain: 'Electrical Circuit Networks & Kirchhoff’s Laws (MIT 18.06 Graph Incidence Matrices)',
        headline: 'Why Kirchhoff’s Voltage & Current Conservation Laws Are Just N(A) and N(A^T)',
        body: 'For a circuit graph with $n$ nodes and $m$ directed edges, the $m \\times n$ incidence matrix $A$ computes voltage differences $\\vec{e} = A\\vec{x}$. Its Null Space $N(A)$ is spanned by $\\vec{1} = (1,1,\\dots,1)^T$ (raising all node potentials by a constant produces zero current), while its Left Null Space $N(A^T)$ ($A^T \\vec{y} = \\vec{0}$) IS **Kirchhoff\'s Current Law (KCL)** around closed loops!',
      },
      interactivePrompt:
        'Click Tab 2 ("Strang’s Big Picture Orthogonality Map") in the FourSubspacesLab above to inspect all four subspaces and verify live that every basis dot product between $C(A^T)$ and $N(A)$—and between $C(A)$ and $N(A^T)$—equals $0.000$!',
    },
  ],
  workedExamples: [
    {
      id: 'ch19-ex1',
      title: 'Reducing a 3×4 Matrix to R = rref(A) & Finding Special Solutions for N(A)',
      sourceStyle: 'MIT 18.06 Lecture 6 & 7 — Prof. Gilbert Strang Classic 3×4 Rank-2 Example',
      problemStatement:
        'Reduce the $3 \\times 4$ matrix $A = \\begin{bmatrix} 1 & 2 & 2 & 4 \\\\ 2 & 4 & 5 & 10 \\\\ 3 & 6 & 8 & 16 \\end{bmatrix}$ to Row Reduced Echelon Form $R = \\text{rref}(A)$. Identify the rank $r$, the pivot columns, the free columns, and the special solutions that form a basis for the Null Space $N(A)$.',
      givenData: [
        'Dimensions: m = 3 rows, n = 4 columns',
        'Row 1 = [1, 2, 2, 4], Row 2 = [2, 4, 5, 10], Row 3 = [3, 6, 8, 16]',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Forward Elimination to Upper Echelon Form U',
          explanation:
            'Use Pivot 1 at $(1,1) = 1$ to eliminate below in Column 1 ($R_2 \\leftarrow R_2 - 2R_1$ and $R_3 \\leftarrow R_3 - 3R_1$). Notice Column 2 also becomes $0$ in Rows 2 and 3, so Column 2 has no pivot! Move to Column 3 for Pivot 2 at $(2,3) = 1$, and apply $R_3 \\leftarrow R_3 - 2R_2$.',
          latex: 'A \\to \\begin{bmatrix} 1 & 2 & 2 & 4 \\\\ 0 & 0 & 1 & 2 \\\\ 0 & 0 & 2 & 4 \\end{bmatrix} \\xrightarrow{R_3 - 2R_2} U = \\begin{bmatrix} 1 & 2 & 2 & 4 \\\\ 0 & 0 & 1 & 2 \\\\ 0 & 0 & 0 & 0 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 2: Upward Gauss-Jordan Elimination to R = rref(A)',
          explanation:
            'Eliminate the entry $2$ above Pivot 2 at $(2,3)$ by subtracting $2 \\times \\text{Row } 2$ from Row 1 ($R_1 \\leftarrow R_1 - 2R_2$). Now every pivot equals $1$ with zeros above and below.',
          latex: 'R = \\text{rref}(A) = \\begin{bmatrix} 1 & 2 & 0 & 0 \\\\ 0 & 0 & 1 & 2 \\\\ 0 & 0 & 0 & 0 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 3: Classify Rank r, Pivot Variables, and Free Variables',
          explanation:
            'There are $r = 2$ pivots located in **Column 1** and **Column 3**. Thus $x_1, x_3$ are pivot variables, and $x_2, x_4$ (**Column 2** and **Column 4**) are the $n - r = 4 - 2 = 2$ free variables.',
          latex: 'r = 2, \\qquad \\text{Pivot Cols} = \\{1, 3\\}, \\qquad \\text{Free Cols} = \\{2, 4\\}',
        },
        {
          stepTitle: 'Step 4: Extract the 2 Special Solutions for N(A)',
          explanation:
            'From $R\\vec{x} = \\vec{0}$, we have $x_1 = -2x_2$ and $x_3 = -2x_4$. Set $(x_2, x_4) = (1, 0)$ to get $\\vec{s}_1$, and set $(x_2, x_4) = (0, 1)$ to get $\\vec{s}_2$.',
          latex: '\\vec{s}_1 = \\begin{bmatrix} -2 \\\\ 1 \\\\ 0 \\\\ 0 \\end{bmatrix}, \\qquad \\vec{s}_2 = \\begin{bmatrix} 0 \\\\ 0 \\\\ -2 \\\\ 1 \\end{bmatrix}, \\qquad N(A) = \\text{Span}(\\vec{s}_1, \\vec{s}_2)',
        },
      ],
      finalAnswer:
        'R = [[1, 2, 0, 0], [0, 0, 1, 2], [0, 0, 0, 0]], Rank r = 2, and N(A) basis = { [-2, 1, 0, 0]^T, [0, 0, -2, 1]^T }.',
      takeaway:
        'Once you have R = rref(A), each special solution simply places 1 in one free variable, 0 in the other free variables, and the negated free-column entries of R into the pivot variable positions!',
    },
    {
      id: 'ch19-ex2',
      title: 'Solvability Condition on b & Complete Solution x = x_p + x_n',
      sourceStyle: 'MIT 18.06 Lecture 8 — Complete Solution to Ax = b',
      problemStatement:
        'For the same $3 \\times 4$ matrix $A = \\begin{bmatrix} 1 & 2 & 2 & 4 \\\\ 2 & 4 & 5 & 10 \\\\ 3 & 6 & 8 & 16 \\end{bmatrix}$, find the exact linear condition on $\\vec{b} = (b_1, b_2, b_3)^T$ for $A\\vec{x} = \\vec{b}$ to be solvable, and write the complete solution $\\vec{x} = \\vec{x}_p + \\vec{x}_n$ when $\\vec{b} = (1, 3, 5)^T$.',
      steps: [
        {
          stepTitle: 'Step 1: Reduce the Augmented Matrix [A | b] With Symbolic b',
          explanation:
            'Apply the forward row operations $R_2 \\leftarrow R_2 - 2R_1$, $R_3 \\leftarrow R_3 - 3R_1$, and then $R_3 \\leftarrow R_3 - 2R_2$ to the symbolic right-hand side $(b_1, b_2, b_3)^T$.',
          latex: '\\left[\\begin{array}{cccc|c} 1 & 2 & 2 & 4 & b_1 \\\\ 2 & 4 & 5 & 10 & b_2 \\\\ 3 & 6 & 8 & 16 & b_3 \\end{array}\\right] \\to \\left[\\begin{array}{cccc|c} 1 & 2 & 2 & 4 & b_1 \\\\ 0 & 0 & 1 & 2 & b_2 - 2b_1 \\\\ 0 & 0 & 0 & 0 & b_1 - 2b_2 + b_3 \\end{array}\\right]',
        },
        {
          stepTitle: 'Step 2: Read the Solvability Condition (b in C(A))',
          explanation:
            'Row 3 has zeros on the left, so $0 = b_1 - 2b_2 + b_3$ is required for solvability. Notice $\\vec{y} = (1, -2, 1)^T$ spans the Left Null Space $N(A^T)$, confirming $\\vec{b} \\in C(A) \\iff \\vec{y} \\cdot \\vec{b} = 0$! For $\\vec{b} = (1, 3, 5)^T$, $1 - 2(3) + 5 = 0 \\checkmark$.',
          latex: 'b_1 - 2b_2 + b_3 = 0',
        },
        {
          stepTitle: 'Step 3: Finish Upward Reduction to [R | d] and Extract Particular Solution x_p',
          explanation:
            'For $\\vec{b} = (1, 3, 5)^T$, Row 2 has $b_2 - 2b_1 = 3 - 2 = 1$, and upward elimination $R_1 \\leftarrow R_1 - 2R_2$ gives $d_1 = 1 - 2(1) = -1$. Setting free variables $x_2 = x_4 = 0$ gives pivot variables $x_1 = -1$ and $x_3 = 1$.',
          latex: '[R \\mid \\vec{d}] = \\left[\\begin{array}{cccc|c} 1 & 2 & 0 & 0 & -1 \\\\ 0 & 0 & 1 & 2 & 1 \\\\ 0 & 0 & 0 & 0 & 0 \\end{array}\\right] \\implies \\vec{x}_p = \\begin{bmatrix} -1 \\\\ 0 \\\\ 1 \\\\ 0 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 4: Assemble Complete Solution x = x_p + x_n',
          explanation:
            'Add the general null-space combination $c_1 \\vec{s}_1 + c_2 \\vec{s}_2$ from Example 1 to $\\vec{x}_p$.',
          latex: '\\vec{x}_{\\text{complete}} = \\begin{bmatrix} -1 \\\\ 0 \\\\ 1 \\\\ 0 \\end{bmatrix} + c_1 \\begin{bmatrix} -2 \\\\ 1 \\\\ 0 \\\\ 0 \\end{bmatrix} + c_2 \\begin{bmatrix} 0 \\\\ 0 \\\\ -2 \\\\ 1 \\end{bmatrix}, \\quad c_1, c_2 \\in \\mathbb{R}',
        },
      ],
      finalAnswer:
        'Solvable iff b_1 - 2b_2 + b_3 = 0; for b = (1,3,5)^T, x_complete = [-1, 0, 1, 0]^T + c_1[-2, 1, 0, 0]^T + c_2[0, 0, -2, 1]^T.',
      takeaway:
        'Setting all free variables to 0 in [R | d] immediately hands you the particular solution x_p because the pivot columns of R form the identity matrix I_r!',
    },
    {
      id: 'ch19-ex3',
      title: 'Extracting Bases for All Four Subspaces & Verifying Orthogonality',
      sourceStyle: 'MIT 18.06 Lecture 10 — The Four Fundamental Subspaces',
      problemStatement:
        'Write down explicit bases and dimensions for all Four Fundamental Subspaces of $A = \\begin{bmatrix} 1 & 2 & 2 & 4 \\\\ 2 & 4 & 5 & 10 \\\\ 3 & 6 & 8 & 16 \\end{bmatrix}$ and verify via dot products that $C(A^T) \\perp N(A)$ in $\\mathbb{R}^4$ and $C(A) \\perp N(A^T)$ in $\\mathbb{R}^3$.',
      steps: [
        {
          stepTitle: 'Step 1: Bases in Output Space R^3 — Column Space C(A) & Left Null Space N(A^T)',
          explanation:
            'Pivots of $R$ are in columns $1$ and $3$, so we pull Columns $1$ and $3$ from the **ORIGINAL matrix $A$** for $C(A)$. From Example 2, the zero-row combination in $E$ gives $\\vec{y} = (1, -2, 1)^T$ for $N(A^T)$.',
          latex: 'C(A) = \\text{Span}\\left\\{ \\begin{bmatrix} 1 \\\\ 2 \\\\ 3 \\end{bmatrix}, \\begin{bmatrix} 2 \\\\ 5 \\\\ 8 \\end{bmatrix} \\right\\} (\\dim = 2), \\qquad N(A^T) = \\text{Span}\\left\\{ \\begin{bmatrix} 1 \\\\ -2 \\\\ 1 \\end{bmatrix} \\right\\} (\\dim = 1)',
        },
        {
          stepTitle: 'Step 2: Verify C(A) perp N(A^T) in R^3',
          explanation:
            'Take the dot product of each basis vector of $C(A)$ with the basis vector of $N(A^T)$ and check that $\\dim C(A) + \\dim N(A^T) = 2 + 1 = 3 = m$.',
          latex: '\\begin{bmatrix} 1 \\\\ 2 \\\\ 3 \\end{bmatrix} \\cdot \\begin{bmatrix} 1 \\\\ -2 \\\\ 1 \\end{bmatrix} = 1 - 4 + 3 = 0, \\qquad \\begin{bmatrix} 2 \\\\ 5 \\\\ 8 \\end{bmatrix} \\cdot \\begin{bmatrix} 1 \\\\ -2 \\\\ 1 \\end{bmatrix} = 2 - 10 + 8 = 0',
        },
        {
          stepTitle: 'Step 3: Bases in Input Space R^4 — Row Space C(A^T) & Null Space N(A)',
          explanation:
            'The first $r = 2$ nonzero rows of $R$ (transposed into columns) form a basis for $C(A^T)$, and the $n - r = 2$ special solutions form a basis for $N(A)$.',
          latex: 'C(A^T) = \\text{Span}\\left\\{ \\begin{bmatrix} 1 \\\\ 2 \\\\ 0 \\\\ 0 \\end{bmatrix}, \\begin{bmatrix} 0 \\\\ 0 \\\\ 1 \\\\ 2 \\end{bmatrix} \\right\\} (\\dim = 2), \\qquad N(A) = \\text{Span}\\left\\{ \\begin{bmatrix} -2 \\\\ 1 \\\\ 0 \\\\ 0 \\end{bmatrix}, \\begin{bmatrix} 0 \\\\ 0 \\\\ -2 \\\\ 1 \\end{bmatrix} \\right\\} (\\dim = 2)',
        },
        {
          stepTitle: 'Step 4: Verify C(A^T) perp N(A) in R^4',
          explanation:
            'Every pairwise dot product between the row-space basis and null-space basis equals $0$, and $\\dim C(A^T) + \\dim N(A) = 2 + 2 = 4 = n$.',
          latex: '\\vec{r}_1 \\cdot \\vec{s}_1 = (1)(-2) + (2)(1) = 0, \\qquad \\vec{r}_2 \\cdot \\vec{s}_2 = (1)(-2) + (2)(1) = 0',
        },
      ],
      finalAnswer:
        'dim C(A)=2, dim N(A^T)=1 (2+1=3 in R^3); dim C(A^T)=2, dim N(A)=2 (2+2=4 in R^4); all cross dot products equal 0.',
      takeaway:
        'Notice that if you had mistakenly taken the pivot columns of R—(1,0,0)^T and (0,1,0)^T—as your basis for C(A), their dot products with N(A^T) vector (1,-2,1)^T would be 1 and -2 (not 0!), proving why C(A) must come from original A!',
    },
    {
      id: 'ch19-ex4',
      title: 'Nonsquare 3D-to-2D Camera Projection & Lost Depth Ray (3B1B Ch. 8)',
      sourceStyle: '3Blue1Brown Chapter 8 + Computer Vision Camera Ray Back-Projection',
      problemStatement:
        'A linear $2 \\times 3$ oblique camera matrix $P = \\begin{bmatrix} 1 & 0 & -2 \\\\ 0 & 1 & -3 \\end{bmatrix}$ projects 3D world points $\\vec{x} = (x, y, z)^T \\in \\mathbb{R}^3$ onto 2D screen coordinates $\\vec{b} = (u, v)^T \\in \\mathbb{R}^2$. Find the parametric equation of the 3D ray of all world points that project onto screen pixel $\\vec{b} = (4, 5)^T$.',
      steps: [
        {
          stepTitle: 'Step 1: Inspect R = rref(P) and Classify the Rank Case',
          explanation:
            'The $2 \\times 3$ matrix $P$ is already in Row Reduced Echelon Form $R = \\begin{bmatrix} I_2 & F \\end{bmatrix}$ with rank $r = 2 = m < n = 3$ (Full Row Rank, Underdetermined: $\\infty$ solutions for every pixel $\\vec{b}$).',
          latex: 'r = 2, \\qquad \\dim C(P) = 2 \\; (C(P) = \\mathbb{R}^2), \\qquad \\dim N(P) = 3 - 2 = 1',
        },
        {
          stepTitle: 'Step 2: Extract Particular Solution x_p and Special Solution s_1',
          explanation:
            'Columns 1 and 2 ($x, y$) are pivot columns; Column 3 ($z$) is the free column. Setting $z = 0$ gives the particular point $\\vec{x}_p = (4, 5, 0)^T$ on the $z = 0$ plane. Setting $z = 1$ in $P\\vec{x} = \\vec{0}$ gives the camera ray direction $\\vec{s}_1 = (2, 3, 1)^T \\in N(P)$.',
          latex: '\\vec{x}(z) = \\vec{x}_p + z \\vec{s}_1 = \\begin{bmatrix} 4 \\\\ 5 \\\\ 0 \\end{bmatrix} + z \\begin{bmatrix} 2 \\\\ 3 \\\\ 1 \\end{bmatrix}, \\quad z \\in \\mathbb{R}',
        },
      ],
      finalAnswer:
        'x(z) = [4, 5, 0]^T + z [2, 3, 1]^T for any scalar depth z in R.',
      takeaway:
        'Whenever a linear transformation maps from higher dimension n to lower dimension m, at least n - m dimensions collapse into the Null Space!',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'C++20 RREF (A -> R) & Four Subspaces Extractor',
      filename: 'four_subspaces_rref.cpp',
      compilerNotes: 'Compile with: g++ -std=c++20 -O2 four_subspaces_rref.cpp -o four_subspaces',
      code: `#include <iostream>
#include <vector>
#include <cmath>
#include <iomanip>

using Matrix = std::vector<std::vector<double>>;
using Vector = std::vector<double>;

constexpr double EPS = 1e-9;

double dot(const Vector& u, const Vector& v) {
    double s = 0.0;
    for (size_t i = 0; i < u.size(); ++i) s += u[i] * v[i];
    return s;
}

int main() {
    // MIT 18.06 3x4 Matrix A (m=3, n=4, rank r=2)
    Matrix A = {
        {1.0, 2.0, 2.0, 4.0},
        {2.0, 4.0, 5.0, 10.0},
        {3.0, 6.0, 8.0, 16.0}
    };
    Vector b = {1.0, 3.0, 5.0};

    int m = static_cast<int>(A.size());
    int n = static_cast<int>(A[0].size());

    // Build augmented matrix [A | b | I_m] so Gauss-Jordan produces [R | d | E]
    Matrix aug(m, Vector(n + 1 + m, 0.0));
    for (int i = 0; i < m; ++i) {
        for (int j = 0; j < n; ++j) aug[i][j] = A[i][j];
        aug[i][n] = b[i];
        aug[i][n + 1 + i] = 1.0;
    }

    std::vector<int> pivotCols;
    std::vector<bool> isPivotCol(n, false);
    int r = 0;

    for (int col = 0; col < n && r < m; ++col) {
        int best = r;
        for (int row = r + 1; row < m; ++row) {
            if (std::abs(aug[row][col]) > std::abs(aug[best][col])) best = row;
        }
        if (std::abs(aug[best][col]) < EPS) continue;

        std::swap(aug[r], aug[best]);
        double piv = aug[r][col];
        for (double& val : aug[r]) val /= piv;

        // Eliminate BOTH above and below pivot r
        for (int row = 0; row < m; ++row) {
            if (row != r && std::abs(aug[row][col]) > EPS) {
                double f = aug[row][col];
                for (int c = 0; c < n + 1 + m; ++c) aug[row][c] -= f * aug[r][c];
            }
        }
        pivotCols.push_back(col);
        isPivotCol[col] = true;
        ++r;
    }

    std::cout << std::fixed << std::setprecision(2);
    std::cout << "Rank r = " << r << " | dim C(A)=" << r << ", dim N(A)=" << (n - r)
              << ", dim C(A^T)=" << r << ", dim N(A^T)=" << (m - r) << "\\n";

    // Extract Special Solutions for Null Space N(A)
    std::vector<Vector> nullBasis;
    for (int col = 0; col < n; ++col) {
        if (!isPivotCol[col]) {
            Vector s(n, 0.0);
            s[col] = 1.0;
            for (int pIdx = 0; pIdx < r; ++pIdx) {
                s[pivotCols[pIdx]] = -aug[pIdx][col];
            }
            nullBasis.push_back(s);
        }
    }

    // Verify Row Space C(A^T) perp Null Space N(A) in R^4
    for (int i = 0; i < r; ++i) {
        Vector rowVec(aug[i].begin(), aug[i].begin() + n);
        for (size_t k = 0; k < nullBasis.size(); ++k) {
            std::cout << "r_" << (i + 1) << " . s_" << (k + 1) << " = "
                      << dot(rowVec, nullBasis[k]) << " (Orthogonal in R^4)\\n";
        }
    }
    return 0;
}`,
      annotations: [
        {
          lines: '25-31',
          title: 'Augmented Matrix [A | b | I_m] -> [R | d | E]',
          explanation:
            'Appending the m x m identity matrix I_m records the product E of all row operations so the bottom m - r rows of E automatically provide a basis for the Left Null Space N(A^T).',
        },
        {
          lines: '48-54',
          title: 'Upward and Downward Gauss-Jordan Elimination',
          explanation:
            'Looping row from 0 to m-1 (skipping r) zeroes out entries both above and below the current pivot so every pivot column becomes a standard unit vector.',
        },
        {
          lines: '63-74',
          title: 'Extracting the n - r Special Solutions for N(A)',
          explanation:
            'For each free column col, we place 1.0 at s[col] and place the negated free-column entries -R[pIdx][col] into the pivot variable indices pivotCols[pIdx].',
        },
      ],
    },
    {
      language: 'python',
      label: 'Python / NumPy Four Subspaces & Complete Solution Engine',
      filename: 'four_subspaces_rref.py',
      compilerNotes: 'Run with: python3 four_subspaces_rref.py',
      code: `import numpy as np

def analyze_four_subspaces(A: np.ndarray, b: np.ndarray, eps: float = 1e-9) -> dict:
    m, n = A.shape
    aug = np.hstack([A.astype(float), b.reshape(-1, 1).astype(float), np.eye(m)])
    pivot_cols = []
    r = 0

    for col in range(n):
        if r >= m:
            break
        best = r + int(np.argmax(np.abs(aug[r:, col])))
        if abs(aug[best, col]) < eps:
            continue
        aug[[r, best]] = aug[[best, r]]
        aug[r] /= aug[r, col]
        for row in range(m):
            if row != r and abs(aug[row, col]) > eps:
                aug[row] -= aug[row, col] * aug[r]
        pivot_cols.append(col)
        r += 1

    R = aug[:, :n]
    d = aug[:, n]
    E = aug[:, n + 1:]
    free_cols = [c for c in range(n) if c not in pivot_cols]

    # 1. Column Space C(A): Pivot columns of ORIGINAL A
    col_space_basis = [A[:, c] for c in pivot_cols]
    # 2. Null Space N(A): Special solutions from R
    null_space_basis = []
    for fc in free_cols:
        s = np.zeros(n)
        s[fc] = 1.0
        for p_idx, pc in enumerate(pivot_cols):
            s[pc] = -R[p_idx, fc]
        null_space_basis.append(s)
    # 3. Row Space C(A^T): First r nonzero rows of R
    row_space_basis = [R[i, :] for i in range(r)]
    # 4. Left Null Space N(A^T): Bottom m - r rows of E
    left_null_basis = [E[i, :] for i in range(r, m)]

    solvable = all(abs(d[i]) < eps for i in range(r, m))
    x_p = np.zeros(n)
    if solvable:
        for p_idx, pc in enumerate(pivot_cols):
            x_p[pc] = d[p_idx]

    return {
        "rank": r,
        "R": R,
        "col_space": col_space_basis,
        "null_space": null_space_basis,
        "row_space": row_space_basis,
        "left_null": left_null_basis,
        "solvable": solvable,
        "x_p": x_p,
    }

if __name__ == "__main__":
    A = np.array([[1, 2, 2, 4], [2, 4, 5, 10], [3, 6, 8, 16]], dtype=float)
    b = np.array([1, 3, 5], dtype=float)
    res = analyze_four_subspaces(A, b)
    print(f"Rank r = {res['rank']}, Solvable: {res['solvable']}, x_p = {res['x_p']}")
    for s in res["null_space"]:
        print("Special solution s =", s, "-> A @ (x_p + s) =", A @ (res["x_p"] + s))`,
      annotations: [
        {
          lines: '28-29',
          title: 'Pulling C(A) Basis From Original Matrix A',
          explanation:
            'Uses pivot_cols discovered in R to slice the corresponding columns A[:, c] from the original matrix A.',
        },
        {
          lines: '43-47',
          title: 'Solvability Test & Particular Solution x_p',
          explanation:
            'Checks that all bottom m - r entries of d equal 0, then assigns d[0..r-1] to the pivot variable indices while leaving all free variables at 0.',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch19-q1',
      number: 1,
      title: 'Extracting a Special Solution From Row Reduced Form R',
      category: 'Null Space & Special Solutions',
      prompt:
        'Suppose a $3 \\times 4$ matrix $A$ reduces to $R = \\begin{bmatrix} 1 & 3 & 0 & -2 \\\\ 0 & 0 & 1 & 4 \\\\ 0 & 0 & 0 & 0 \\end{bmatrix}$. Here the pivot columns are $1$ and $3$, and the free columns are $2$ and $4$. What is the special solution $\\vec{s}_2 \\in N(A)$ corresponding to setting $x_2 = 0$ and $x_4 = 1$? (Enter as a 4-component vector `[x1, x2, x3, x4]`).',
      placeholder: 'e.g., [2, 0, -4, 1]',
      expectedKeywords: ['2', '0', '-4', '1'],
      acceptedAnswers: [
        '[2, 0, -4, 1]',
        '[2,0,-4,1]',
        '(2, 0, -4, 1)',
        '2, 0, -4, 1',
      ],
      hint1: {
        title: 'Hint 1: Write Out Rx = 0 for the Two Pivot Rows',
        nudge:
          'Row 1 gives $x_1 + 3x_2 - 2x_4 = 0 \\implies x_1 = -3x_2 + 2x_4$. Row 2 gives $x_3 + 4x_4 = 0 \\implies x_3 = -4x_4$.',
        labActionLabel: 'Highlight Pivot vs. Free Columns in Lab',
      },
      hint2: {
        title: 'Hint 2: Substitute x_2 = 0 and x_4 = 1',
        skeleton:
          'Substituting $x_2 = 0$ and $x_4 = 1$ gives $x_1 = 2$ and $x_3 = -4$. Put all four coordinates together in order $[x_1, x_2, x_3, x_4]$.',
        latex: '\\vec{s}_2 = \\begin{bmatrix} 2 \\\\ 0 \\\\ -4 \\\\ 1 \\end{bmatrix}',
      },
      fullSolution: {
        explanation:
          'The pivot variables are $x_1, x_3$ and the free variables are $x_2, x_4$. Setting $x_2 = 0, x_4 = 1$ negates the entries $(-2, 4)$ in Column 4 of $R$ and places them into the pivot slots $(x_1, x_3) = (2, -4)$, giving $[2, 0, -4, 1]^T$.',
        latex: 'R\\vec{s}_2 = \\begin{bmatrix} 1 & 3 & 0 & -2 \\\\ 0 & 0 & 1 & 4 \\\\ 0 & 0 & 0 & 0 \\end{bmatrix} \\begin{bmatrix} 2 \\\\ 0 \\\\ -4 \\\\ 1 \\end{bmatrix} = \\begin{bmatrix} 0 \\\\ 0 \\\\ 0 \\end{bmatrix}',
        finalValue: '[2, 0, -4, 1]',
      },
    },
    {
      id: 'ch19-q2',
      number: 2,
      title: 'Why Pivot Columns of R Do Not Span C(A)',
      category: 'Column Space Basis Rule',
      prompt:
        'Consider the $2 \\times 2$ rank-$1$ matrix $A = \\begin{bmatrix} 1 & 3 \\\\ 2 & 6 \\end{bmatrix}$, which reduces to $R = \\begin{bmatrix} 1 & 3 \\\\ 0 & 0 \\end{bmatrix}$. Pivot 1 is in Column 1. Which single column vector forms the true basis for the Column Space $C(A)$: `[1, 2]` (Column 1 of original $A$) or `[1, 0]` (Column 1 of $R$)?',
      placeholder: 'Enter [1, 2] or [1, 0]',
      expectedKeywords: ['1', '2'],
      acceptedAnswers: ['[1, 2]', '[1,2]', '(1, 2)', '1, 2'],
      hint1: {
        title: 'Hint 1: Check Whether Row Operations Change the Column Space',
        nudge:
          'Every column of $A$ has second coordinate equal to twice its first coordinate ($y = 2x$). Does $[1, 0]^T$ lie on the line $y = 2x$?',
      },
      hint2: {
        title: 'Hint 2: Apply MIT 18.06 Basis Rule for C(A)',
        skeleton:
          'Use $R$ ONLY to find the pivot column index ($j = 1$), then extract Column $1$ from the **original matrix $A$**.',
        latex: 'C(A) = \\text{Span}\\left\\{ \\begin{bmatrix} 1 \\\\ 2 \\end{bmatrix} \\right\\} \\neq C(R)',
      },
      fullSolution: {
        explanation:
          'Both columns of $A$ are multiples of $[1, 2]^T$, so $C(A)$ is the line spanned by $[1, 2]^T$. Row operations preserve the Row Space and Null Space, but change the Column Space ($C(R)$ is spanned by $[1, 0]^T \\notin C(A)$).',
        latex: 'C(A) = \\text{Span}\\left\\{ \\begin{bmatrix} 1 \\\\ 2 \\end{bmatrix} \\right\\}',
        finalValue: '[1, 2]',
      },
    },
    {
      id: 'ch19-q3',
      number: 3,
      title: 'Dimensions of the Four Fundamental Subspaces (Rank-Nullity)',
      category: 'Rank-Nullity Theorem',
      prompt:
        'Let $A$ be a $5 \\times 8$ matrix ($m = 5$ rows, $n = 8$ columns) with rank $r = 3$. Enter the 4 dimensions `[dim C(A), dim N(A), dim C(A^T), dim N(A^T)]` in order.',
      placeholder: 'e.g., [3, 5, 3, 2]',
      expectedKeywords: ['3', '5', '3', '2'],
      acceptedAnswers: [
        '[3, 5, 3, 2]',
        '[3,5,3,2]',
        '3, 5, 3, 2',
        '(3, 5, 3, 2)',
      ],
      hint1: {
        title: 'Hint 1: Column Rank Equals Row Rank = r',
        nudge:
          'Both the Column Space $C(A)$ and the Row Space $C(A^T)$ have dimension equal to the number of pivots $r = 3$.',
      },
      hint2: {
        title: 'Hint 2: Apply Rank-Nullity in R^n (n = 8) and R^m (m = 5)',
        skeleton:
          '$\\dim N(A) = n - r = 8 - 3 = 5$, and $\\dim N(A^T) = m - r = 5 - 3 = 2$.',
        latex: '\\dim C(A) = 3, \\quad \\dim N(A) = 5, \\quad \\dim C(A^T) = 3, \\quad \\dim N(A^T) = 2',
      },
      fullSolution: {
        explanation:
          'For an $m \\times n = 5 \\times 8$ matrix of rank $r = 3$: $\\dim C(A) = r = 3$, $\\dim N(A) = n - r = 8 - 3 = 5$ (summing to $n = 8$ in $\\mathbb{R}^8$), $\\dim C(A^T) = r = 3$, and $\\dim N(A^T) = m - r = 5 - 3 = 2$ (summing to $m = 5$ in $\\mathbb{R}^5$).',
        latex: '[r,\\; n-r,\\; r,\\; m-r] = [3,\\; 5,\\; 3,\\; 2]',
        finalValue: '[3, 5, 3, 2]',
      },
    },
    {
      id: 'ch19-q4',
      number: 4,
      title: 'Classifying Solution Counts From m, n, and Rank r',
      category: 'The 4 Rank Cases',
      prompt:
        'Suppose $A$ is a tall $4 \\times 2$ matrix with full column rank $r = 2 = n < m = 4$. How many solutions can $A\\vec{x} = \\vec{b}$ have depending on $\\vec{b}$? Enter `0 or 1`, `1`, `infinity`, or `0 or infinity`.',
      placeholder: 'Enter: 0 or 1',
      expectedKeywords: ['0', '1'],
      acceptedAnswers: [
        '0 or 1',
        '0 or 1 solution',
        '0 or 1 solutions',
        'zero or one',
      ],
      hint1: {
        title: 'Hint 1: Count Free Variables (n - r) and Zero Rows (m - r)',
        nudge:
          'Here $n - r = 2 - 2 = 0$ free variables (so $N(A) = \\{\\vec{0}\\}$), while $m - r = 4 - 2 = 2$ zero rows exist at the bottom of $R = \\begin{bmatrix} I_2 \\\\ 0 \\end{bmatrix}$.',
      },
      hint2: {
        title: 'Hint 2: Existence vs. Uniqueness',
        skeleton:
          'Because $m - r = 2 > 0$, most vectors $\\vec{b} \\notin C(A)$ yield $0$ solutions. When $\\vec{b} \\in C(A)$, because $n - r = 0$ free variables exist, the particular solution $\\vec{x}_p$ is unique ($1$ solution).',
        latex: 'r = n < m \\implies 0 \\text{ or } 1 \\text{ solution}',
      },
      fullSolution: {
        explanation:
          'Full column rank ($r = n < m$) means every column has a pivot, so there are no free variables ($\\dim N(A) = 0$) and any solution is unique ($1$). However, $m - r = 2$ zero rows mean $C(A)$ is only a 2D plane inside $\\mathbb{R}^4$, so $A\\vec{x}=\\vec{b}$ has $0$ solutions when $\\vec{b} \\notin C(A)$ and $1$ solution when $\\vec{b} \\in C(A)$.',
        latex: 'R = \\begin{bmatrix} I_2 \\\\ 0_{2 \\times 2} \\end{bmatrix} \\implies 0 \\text{ or } 1 \\text{ solution}',
        finalValue: '0 or 1',
      },
    },
    {
      id: 'ch19-q5',
      number: 5,
      title: 'Using Left Null Space Orthogonality C(A) perp N(A^T) for Solvability',
      category: 'Big Picture Orthogonality',
      prompt:
        'Suppose the Left Null Space $N(A^T)$ of a $3 \\times 3$ rank-$2$ matrix $A$ is spanned by $\\vec{y} = (2, -1, 1)^T$. For $\\vec{b} = (3, 10, k)^T$ to lie in the Column Space $C(A)$ (so $A\\vec{x} = \\vec{b}$ is solvable), what must the number $k$ equal?',
      placeholder: 'Enter a single number for k',
      expectedKeywords: ['4'],
      acceptedAnswers: ['4', '+4', 'k=4', 'k = 4'],
      hint1: {
        title: 'Hint 1: Recall C(A) and N(A^T) Are Orthogonal Complements in R^3',
        nudge:
          'Because $C(A) = N(A^T)^\\perp$, a vector $\\vec{b}$ belongs to $C(A)$ if and only if $\\vec{y} \\cdot \\vec{b} = 0$.',
      },
      hint2: {
        title: 'Hint 2: Set the Dot Product Equal to Zero',
        skeleton:
          'Compute $(2)(3) + (-1)(10) + (1)(k) = 0$ and solve for $k$.',
        latex: '6 - 10 + k = 0 \\implies k = 4',
      },
      fullSolution: {
        explanation:
          'By Gilbert Strang\'s Fundamental Theorem of Linear Algebra, $C(A) \\perp N(A^T)$ in $\\mathbb{R}^3$. Thus $\\vec{b} \\in C(A) \\iff \\vec{y} \\cdot \\vec{b} = 2(3) - 1(10) + 1(k) = -4 + k = 0 \\implies k = 4$.',
        latex: '\\vec{y} \\cdot \\vec{b} = 2(3) - 10 + k = 0 \\implies k = 4',
        finalValue: '4',
      },
    },
    {
      id: 'ch19-q6',
      number: 6,
      title: 'Null Space Dimension of an Outer-Product Matrix A = u v^T',
      category: 'Rank-1 Matrices',
      prompt:
        'Let $A = \\vec{u}\\vec{v}^T$ be a $4 \\times 4$ matrix formed from two nonzero column vectors $\\vec{u}, \\vec{v} \\in \\mathbb{R}^4$. What is the dimension of the Null Space $N(A)$?',
      placeholder: 'Enter an integer',
      expectedKeywords: ['3'],
      acceptedAnswers: ['3', 'dim = 3', 'dim N(A) = 3'],
      hint1: {
        title: 'Hint 1: What Is the Rank r of Any Nonzero Outer Product u v^T?',
        nudge:
          'Every column of $A = \\vec{u}\\vec{v}^T$ is a scalar multiple $v_j \\vec{u}$ of $\\vec{u}$, so $C(A) = \\text{Span}(\\vec{u})$ is $1$-dimensional ($r = 1$).',
      },
      hint2: {
        title: 'Hint 2: Apply Rank-Nullity with n = 4 and r = 1',
        skeleton:
          '$\\dim N(A) = n - r = 4 - 1 = 3$ (the 3D hyperplane of all vectors in $\\mathbb{R}^4$ perpendicular to $\\vec{v}$).',
        latex: '\\dim N(A) = 4 - 1 = 3',
      },
      fullSolution: {
        explanation:
          'Every column of $A = \\vec{u}\\vec{v}^T$ is a multiple of $\\vec{u}$ and every row is a multiple of $\\vec{v}^T$, so $A$ has rank $r = 1$. By Rank-Nullity, $\\dim N(A) = n - r = 4 - 1 = 3$.',
        latex: 'r = 1 \\implies \\dim N(A) = n - r = 4 - 1 = 3',
        finalValue: '3',
      },
    },
  ],
  miniProject: {
    title: 'MIT 18.06 Four Fundamental Subspaces & Complete Solution Analyzer',
    tagline:
      'Build a complete C++20 / Python Gauss-Jordan RREF engine that extracts bases for C(A), N(A), C(A^T), and N(A^T), constructs x_p + x_n, and verifies Strang’s Big Picture orthogonality.',
    overview:
      'In scientific computing, CAD constraint solvers, and computer vision, linear systems $A\\vec{x} = \\vec{b}$ are frequently rectangular ($m \\times n$) or rank-deficient ($r < \\min(m, n)$). In this project, you will implement a full Gauss-Jordan solver $[A \\mid \\vec{b} \\mid I_m] \\to [R \\mid \\vec{d} \\mid E]$ that automatically identifies pivot and free columns, extracts bases for all Four Fundamental Subspaces, computes the complete solution $\\vec{x}_p + \\vec{x}_n$, and verifies that $C(A^T) \\perp N(A)$ and $C(A) \\perp N(A^T)$.',
    specifications: [
      'Reduce the augmented matrix $[A \\mid \\vec{b} \\mid I_m]$ to $[R \\mid \\vec{d} \\mid E]$ using partial pivoting and zero threshold `1e-9`, eliminating both above and below each pivot.',
      'Record the rank $r$, the list of pivot column indices `pivotCols`, and the list of free column indices `freeCols`.',
      'Extract explicit bases for $C(A)$ (pivot columns of original $A$), $N(A)$ ($n - r$ special solutions from $R$), $C(A^T)$ (top $r$ nonzero rows of $R$), and $N(A^T)$ (bottom $m - r$ rows of $E$).',
      'Check solvability ($|d_i| < 10^{-9}$ for all $i \\ge r$), construct the particular solution $\\vec{x}_p$ with free variables set to $0$, and verify zero dot products between orthogonal complement pairs.',
    ],
    cppStarterCode: `#include <iostream>
#include <vector>
#include <cmath>
#include <iomanip>

using Matrix = std::vector<std::vector<double>>;
using Vector = std::vector<double>;

int main() {
    Matrix A = {
        {1.0, 3.0, 1.0, 2.0},
        {2.0, 6.0, 4.0, 8.0},
        {0.0, 0.0, 2.0, 4.0}
    };
    Vector b = {1.0, 6.0, 4.0};

    // TODO:
    // 1. Reduce [A | b | I_m] to [R | d | E] via Gauss-Jordan elimination
    // 2. Identify rank r, pivot columns, free columns, and special solutions for N(A)
    // 3. Extract particular solution x_p (free vars = 0) and verify A*(x_p + s_k) == b
    // 4. Verify C(A^T) perp N(A) in R^4 and C(A) perp N(A^T) in R^3

    std::cout << "Ready to analyze the Four Fundamental Subspaces!\\n";
    return 0;
}`,
    pythonStarterCode: `import numpy as np

A = np.array([
    [1.0, 3.0, 1.0, 2.0],
    [2.0, 6.0, 4.0, 8.0],
    [0.0, 0.0, 2.0, 4.0]
])
b = np.array([1.0, 6.0, 4.0])

# TODO:
# 1. Reduce [A | b | I_m] -> [R | d | E]
# 2. Extract bases for C(A), N(A), C(A^T), and N(A^T)
# 3. Compute particular solution x_p and test A @ (x_p + s_k) == b
# 4. Verify orthogonality via dot products in R^4 and R^3
print("Matrix shape:", A.shape)`,
    testCases: [
      {
        id: 'ch19-tc1',
        input: 'A = [[1,3,1,2],[2,6,4,8],[0,0,2,4]]',
        expectedOutput: 'rank r = 2, pivotCols = [0, 2] (cols 1 & 3), freeCols = [1, 3] (cols 2 & 4)',
        rationale:
          'Verifies Gauss-Jordan RREF correctly skips free Column 2 and finds the second pivot in Column 3.',
      },
      {
        id: 'ch19-tc2',
        input: 'R = [[1,3,0,0],[0,0,1,2],[0,0,0,0]]',
        expectedOutput: 'Special solutions s_1 = [-3, 1, 0, 0]^T and s_2 = [0, 0, -2, 1]^T with A*s_1 = A*s_2 = 0',
        rationale:
          'Verifies special solutions negate the free-column entries in the pivot slots.',
      },
      {
        id: 'ch19-tc3',
        input: 'A x = b with b = [1, 6, 4]^T',
        expectedOutput: 'Solvable = true, x_p = [-1, 0, 2, 0]^T, and A*(x_p + c1*s1 + c2*s2) == b',
        rationale:
          'Verifies particular solution extraction when free variables are set to 0.',
      },
      {
        id: 'ch19-tc4',
        input: 'Orthogonality verification on C(A^T) vs. N(A) and C(A) vs. N(A^T)',
        expectedOutput: 'All pairwise dot products between orthogonal complement bases <= 1e-12',
        rationale:
          'Confirms Gilbert Strang’s Big Picture orthogonality in R^n and R^m.',
      },
    ],
    verificationChecklist: [
      {
        id: 'ch19-chk1',
        label: 'Upward & Downward Gauss-Jordan Elimination to R = rref(A)',
        verificationDetail:
          'Confirm every pivot equals 1.0 and all entries both above and below each pivot are zeroed out.',
      },
      {
        id: 'ch19-chk2',
        label: 'Column Space Basis Extracted From Original Matrix A (Not R)',
        verificationDetail:
          'Confirm C(A) basis vectors are sliced from the original matrix A at `pivotCols` indices.',
      },
      {
        id: 'ch19-chk3',
        label: 'Special Solutions & Particular Solution x_p Verification',
        verificationDetail:
          'Confirm each special solution `s_k` satisfies `A * s_k == 0` and `A * (x_p + s_k) == b`.',
      },
      {
        id: 'ch19-chk4',
        label: 'Left Null Space Extraction From Bottom m - r Rows of E',
        verificationDetail:
          'Confirm the bottom `m - r` rows of `E` satisfy `y^T * A == 0^T` and have zero dot product with every column of `A`.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 19 Boss Gate: The MIT 18.06 Four Fundamental Subspaces Examiner',
    examinerPersona:
      'You are Professor Gilbert Strang (MIT 18.06 Linear Algebra). You test whether the student truly understands Row Reduced Echelon Form $R = \\text{rref}(A)$, pivot vs. free variables, Special Solutions for $N(A)$, the Complete Solution $\\vec{x} = \\vec{x}_p + \\vec{x}_n$, the 4 Rank Cases, bases and dimensions for the Four Fundamental Subspaces, and the Big Picture Orthogonality ($C(A^T) \\perp N(A)$ in $\\mathbb{R}^n$ and $C(A) \\perp N(A^T)$ in $\\mathbb{R}^m$).',
    syllabusTopics: [
      'Vector Subspace Axioms and Gauss-Jordan Reduction to $R = \\text{rref}(A) = \\begin{bmatrix} I & F \\\\ 0 & 0 \\end{bmatrix}$',
      'Pivot Columns ($r$ pivot variables) vs. Free Columns ($n - r$ free variables) and Special Solutions $N = \\begin{bmatrix} -F \\\\ I \\end{bmatrix}$',
      'Complete Solution $\\vec{x} = \\vec{x}_p + \\vec{x}_n$ to $A\\vec{x} = \\vec{b}$ and the 4 Rank Cases ($r=m=n$, $r=n<m$, $r=m<n$, $r<m,n$)',
      'Rank-Nullity Theorem ($r + (n-r) = n$) and Explicit Bases for $C(A)$, $N(A)$, $C(A^T)$, and $N(A^T)$',
      'Gilbert Strang’s Big Picture Orthogonality ($C(A^T) \\perp N(A)$ and $C(A) \\perp N(A^T)$) and Nonsquare Transformations',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Ask the student to: (a) explain **why the pivot columns of $R = \\text{rref}(A)$ do NOT form a basis for the Column Space $C(A)$** (and how to correctly extract bases for $C(A)$ vs. $C(A^T)$), AND (b) state and prove **why $C(A^T) \\perp N(A)$ in $\\mathbb{R}^n$ and $C(A) \\perp N(A^T)$ in $\\mathbb{R}^m$** using the row-by-row dot-product interpretation of $A\\vec{x} = \\vec{0}$ and $A^T\\vec{y} = \\vec{0}$.',
      q2CalculationFocus:
        'Provide an unseen $3 \\times 4$ rank-$2$ matrix $A$ and target vector $\\vec{b}$ (different from the lesson examples). Ask the student to: (a) reduce $[A \\mid \\vec{b}]$ to $[R \\mid \\vec{d}]$, (b) identify the rank $r$, pivot variables, and free variables, (c) write down the $n - r = 2$ **Special Solutions** spanning $N(A)$, and (d) write the **Complete Solution** $\\vec{x} = \\vec{x}_p + c_1 \\vec{s}_1 + c_2 \\vec{s}_2$.',
      q3AppliedScenarioFocus:
        'Provide an unseen $m \\times n$ scenario (such as a $4 \\times 7$ matrix of rank $r = 3$, or a $3 \\times 3$ rank-$2$ matrix with a given Left Null Space vector $\\vec{y} \\in N(A^T)$). Ask the student to: (a) give the exact dimensions of all Four Fundamental Subspaces $C(A), N(A), C(A^T), N(A^T)$, (b) classify whether $A\\vec{x}=\\vec{b}$ has $0, 1,$ or $\\infty$ solutions, and (c) use orthogonality $\\vec{y} \\cdot \\vec{b} = 0$ to test whether a given $\\vec{b}$ lies in $C(A)$.',
    },
    gradingRubric: [
      'Award full credit on Q1 if the student clearly distinguishes taking pivot columns of original A for C(A) vs. nonzero rows of R for C(A^T) AND proves orthogonality via dot products of rows of A with x in N(A).',
      'Award full credit on Q2 if the student computes R accurately, negates the free-column entries in the pivot slots for the special solutions, and sets free variables to 0 to obtain the correct particular solution x_p.',
      'Award full credit on Q3 if the student states all four dimensions [r, n-r, r, m-r] accurately and applies C(A) = N(A^T)^perp.',
    ],
  },
};
