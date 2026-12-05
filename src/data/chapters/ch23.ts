import { ChapterContent } from '../../types/curriculum';
import { getChapterMeta } from '../curriculumMap';

export const ch23Content: ChapterContent = {
  meta: getChapterMeta(23)!,
  videoEmbed: {
    title: 'MIT 18.06 Lecture 29: Singular Value Decomposition (SVD) & Symmetric Positive Definite Matrices',
    author: 'Prof. Gilbert Strang · MIT OpenCourseWare',
    embedUrl: 'https://www.youtube.com/embed/mBcLRGuAFUk',
    watchNotes:
      'Watch Professor Gilbert Strang derive the Singular Value Decomposition A = U Σ Vᵀ from the symmetric positive semidefinite matrix AᵀA, proving how every matrix maps an orthonormal basis of right singular vectors vᵢ in the row space to an orthonormal basis of left singular vectors uᵢ in the column space.',
    companionVideos: [
      {
        code: 'MIT 18.06 L29',
        title: 'Singular Value Decomposition (A = UΣVᵀ)',
        videoId: 'mBcLRGuAFUk',
        embedUrl: 'https://www.youtube.com/embed/mBcLRGuAFUk',
        summary:
          'How A vᵢ = σᵢ uᵢ diagonalizes any rectangular m×n matrix using two orthonormal bases U and V.',
      },
      {
        code: 'MIT 18.06 L25',
        title: 'Symmetric Matrices & Positive Definiteness',
        videoId: 'umt6BB1nJ4w',
        embedUrl: 'https://www.youtube.com/embed/umt6BB1nJ4w',
        summary:
          'The Spectral Theorem A = QΛQᵀ and why positive eigenvalues, positive pivots, and positive determinants all define a bowl-shaped energy surface xᵀAx > 0.',
      },
      {
        code: 'MIT 18.06 L27',
        title: 'Positive Definite Matrices & Minima',
        videoId: 'vF7eyJ2g3kU',
        embedUrl: 'https://www.youtube.com/embed/vF7eyJ2g3kU',
        summary:
          'Connecting quadratic forms f(x) = xᵀAx, the second-derivative Hessian matrix, and Cholesky factorization A = RᵀR.',
      },
    ],
  },
  overview:
    'In Chapter 22 we saw that diagonalization A = SΛS⁻¹ requires n linearly independent eigenvectors and does not apply to rectangular matrices. Chapter 23 introduces the two crown jewels of applied linear algebra: First, when a matrix is real and symmetric (A = Aᵀ), the Spectral Theorem guarantees real eigenvalues and mutually orthogonal eigenvectors (A = QΛQᵀ), and when all eigenvalues are positive, the quadratic energy surface f(x) = xᵀAx forms a convex Positive Definite bowl. Second, for ANY m×n matrix A, the Singular Value Decomposition (A = UΣVᵀ) generalizes orthogonal diagonalization using two orthonormal bases—powering Eckart–Young low-rank image compression, DaVinci Resolve 3×3 color grading matrices, and separable 2D GPU convolution kernels.',
  learningObjectives: [
    'Prove and apply the Spectral Theorem ($A = Q\\Lambda Q^T$) for real symmetric matrices ($A = A^T$), decomposing $A$ into rank-1 orthogonal projections $\\sum \\lambda_i \\vec{q}_i \\vec{q}_i^T$.',
    'Verify whether a symmetric matrix is Positive Definite using all four MIT 18.06 equivalence tests: eigenvalues $\\lambda_i > 0$, quadratic energy $\\vec{x}^T A \\vec{x} > 0$, elimination pivots $d_i > 0$, and leading principal determinants $\\det(A_k) > 0$.',
    'Compute the Singular Value Decomposition $A = U\\Sigma V^T$ analytically from $A^T A \\vec{v}_i = \\sigma_i^2 \\vec{v}_i$ and $\\vec{u}_i = A\\vec{v}_i / \\sigma_i$, and interpret it geometrically as Rotate ($V^T$) $\\to$ Stretch ($\\Sigma$) $\\to$ Rotate ($U$).',
    'Apply the Eckart–Young theorem to compress images via rank-$k$ approximations $A_k = \\sum_{i=1}^k \\sigma_i \\vec{u}_i \\vec{v}_i^T$ and compute both Frobenius energy retention and parameter savings.',
    'Implement DaVinci Resolve $3\\times 3$ RGB color mixer transformations and $3\\times 3$ 2D spatial convolution kernels (Gaussian blur, unsharp sharpen, Sobel edge gradients), including rank-1 separable kernel optimization.',
  ],
  sections: [
    {
      id: 'ch23-sec1',
      title: '1. The Spectral Theorem for Real Symmetric Matrices (A = QΛQᵀ)',
      summary:
        'Why A = Aᵀ guarantees real eigenvalues, perpendicular eigenvectors, and a rank-1 projection expansion.',
      paragraphs: [
        'For a general $n \\times n$ matrix, eigenvalues can be complex numbers and eigenvectors need not be orthogonal—or may even be missing entirely in defective shear matrices. However, a miracle occurs whenever a real matrix is symmetric ($A = A^T$, meaning $a_{ij} = a_{ji}$ across the main diagonal). The Spectral Theorem states that every real symmetric matrix has exclusively real eigenvalues $\\lambda_1, \\dots, \\lambda_n \\in \\mathbb{R}$ and can be diagonalized by an orthogonal matrix $Q$ whose columns $\\vec{q}_1, \\dots, \\vec{q}_n$ form an orthonormal basis of $\\mathbb{R}^n$.',
        'Why must eigenvectors from different eigenvalues of a symmetric matrix be orthogonal? Suppose $A\\vec{x} = \\lambda_1 \\vec{x}$ and $A\\vec{y} = \\lambda_2 \\vec{y}$ with $\\lambda_1 \\neq \\lambda_2$. Taking the dot product of $A\\vec{x}$ with $\\vec{y}$ yields $(A\\vec{x})^T \\vec{y} = \\lambda_1 \\vec{x}^T \\vec{y}$. On the other hand, using $(A\\vec{x})^T = \\vec{x}^T A^T$ and the symmetry condition $A^T = A$, we also have $(A\\vec{x})^T \\vec{y} = \\vec{x}^T (A\\vec{y}) = \\lambda_2 \\vec{x}^T \\vec{y}$. Subtracting the two equations gives $(\\lambda_1 - \\lambda_2)(\\vec{x}^T \\vec{y}) = 0$. Since $\\lambda_1 \\neq \\lambda_2$, we are forced to conclude that $\\vec{x}^T \\vec{y} = 0$: the eigenvectors are strictly perpendicular!',
        'Because the unit eigenvectors $\\vec{q}_1, \\dots, \\vec{q}_n$ are orthonormal, the eigenvector matrix $Q = \\begin{bmatrix} \\vec{q}_1 & \\cdots & \\vec{q}_n \\end{bmatrix}$ satisfies $Q^T Q = I$, so its inverse is simply its transpose: $Q^{-1} = Q^T$. Therefore, diagonalization $A = S\\Lambda S^{-1}$ becomes the Spectral Decomposition $A = Q\\Lambda Q^T$.',
        'Multiplying $Q\\Lambda Q^T$ column-by-row reveals that every symmetric matrix is a weighted sum of perpendicular rank-1 projection matrices: $A = \\lambda_1 \\vec{q}_1 \\vec{q}_1^T + \\lambda_2 \\vec{q}_2 \\vec{q}_2^T + \\cdots + \\lambda_n \\vec{q}_n \\vec{q}_n^T$. Each outer product $P_i = \\vec{q}_i \\vec{q}_i^T$ projects any vector onto the $i$-th eigen-axis, and $\\lambda_i$ scales that component.',
      ],
      keyFormulas: [
        {
          label: 'The Spectral Theorem (Orthogonal Diagonalization)',
          latex:
            'A = A^T \\iff A = Q\\Lambda Q^T = \\sum_{i=1}^n \\lambda_i \\vec{q}_i \\vec{q}_i^T, \\quad Q^T Q = I',
          explanation:
            'Every real symmetric matrix decomposes into real eigenvalues λᵢ and orthonormal eigenvectors qᵢ, where each qᵢqᵢᵀ is a rank-1 orthogonal projection.',
        },
        {
          label: 'Orthogonality of Distinct Eigenspaces',
          latex:
            '\\lambda_1 (\\vec{x}^T \\vec{y}) = (A\\vec{x})^T \\vec{y} = \\vec{x}^T A^T \\vec{y} = \\vec{x}^T (A\\vec{y}) = \\lambda_2 (\\vec{x}^T \\vec{y}) \\implies \\vec{x} \\perp \\vec{y}',
          explanation:
            'Symmetry Aᵀ = A allows A to move across the inner product from x to y, forcing eigenvectors with distinct eigenvalues to be orthogonal.',
        },
      ],
      realWorldCallout: {
        domain: '3D Physics Inertia Tensors & Image Structure Tensors',
        headline: 'Why Principal Axes of Rotation & Corner Detectors Always Have Perpendicular Axes',
        body: 'In 3D rigid-body physics, the moment of inertia tensor I is a 3×3 real symmetric matrix, and in computer vision (Harris Corner & Lucas-Kanade Optical Flow), the local image gradient structure tensor M = Σ [Ix², IxIy; IxIy, Iy²] is a 2×2 symmetric matrix. Because of the Spectral Theorem, every 3D object has three mutually perpendicular principal axes of rotation, and every image patch has two perpendicular principal gradient directions!',
      },
    },
    {
      id: 'ch23-sec2',
      title: '2. Positive Definite Matrices & Quadratic Energy Bowls (xᵀAx > 0)',
      summary:
        'Unifying eigenvalues, pivots, determinants, and convex bowl geometry through the 4 positive-definiteness tests.',
      paragraphs: [
        'Given a symmetric matrix $A = A^T$, what happens when we evaluate the scalar quantity $f(\\vec{x}) = \\vec{x}^T A \\vec{x}$ for every vector $\\vec{x} \\in \\mathbb{R}^n$? In 2D, with $A = \\begin{bmatrix} a & b \\\\ b & c \\end{bmatrix}$ and $\\vec{x} = \\begin{bmatrix} x \\\\ y \\end{bmatrix}$, multiplying out $\\vec{x}^T A \\vec{x}$ produces the pure quadratic form $f(x,y) = ax^2 + 2bxy + cy^2$. In physics, optimization, and machine learning, $f(\\vec{x})$ represents potential energy or a second-order Taylor bowl around a critical point.',
        'A symmetric matrix $A$ is defined as Positive Definite (SPD) if its quadratic energy is strictly positive for every nonzero vector: $\\vec{x}^T A \\vec{x} > 0$ for all $\\vec{x} \\neq \\vec{0}$. Geometrically, the surface $z = \\vec{x}^T A \\vec{x}$ is an upward-opening elliptic bowl with a single global minimum at the origin $\\vec{x} = \\vec{0}$, and its level sets $\\vec{x}^T A \\vec{x} = 1$ are closed ellipses (or ellipsoids in $\\mathbb{R}^n$). If some eigenvalues are positive and others are negative, the surface forms an Indefinite Saddle Point ($z = \\lambda_1 u_1^2 - |\\lambda_2| u_2^2$) with hyperbolic level curves.',
        'In MIT 18.06, Gilbert Strang emphasizes that Positive Definiteness unifies the entire course by bringing together four completely equivalent tests for a symmetric matrix $A$: (1) Eigenvalue Test: All eigenvalues satisfy $\\lambda_i > 0$. (2) Energy Test: $\\vec{x}^T A \\vec{x} > 0$ for all $\\vec{x} \\neq \\vec{0}$. (3) Pivot Test: All $n$ Gaussian elimination pivots (without row exchanges) satisfy $d_i > 0$. (4) Sylvester’s Determinant Test: All $n$ upper-left $k \\times k$ submatrices $A_k$ have positive determinants $\\det(A_k) > 0$ for $k = 1, 2, \\dots, n$.',
        'Moreover, every symmetric positive definite matrix factors as $A = R^T R$ (the Cholesky decomposition, where $R$ is upper triangular with $\\sqrt{d_i}$ on its diagonal, or $R = \\sqrt{\\Lambda} Q^T$). Conversely, for any matrix $B$ with independent columns, the Gram matrix $A = B^T B$ is automatically symmetric and positive definite because $\\vec{x}^T (B^T B) \\vec{x} = (B\\vec{x})^T (B\\vec{x}) = \\|B\\vec{x}\\|^2 > 0$ for all $\\vec{x} \\neq \\vec{0}$.',
      ],
      keyFormulas: [
        {
          label: 'The Four Equivalent Tests for Positive Definiteness (A = Aᵀ)',
          latex:
            '\\text{SPD} \\iff (1)\\; \\lambda_i > 0 \\iff (2)\\; \\vec{x}^T A \\vec{x} > 0 \\iff (3)\\; \\text{pivots } d_i > 0 \\iff (4)\\; \\det(A_k) > 0',
          explanation:
            'For a 2×2 symmetric matrix [a, b; b, c], Test 4 simply checks a > 0 and ac - b² > 0; the two pivots are d₁ = a and d₂ = (ac - b²)/a.',
        },
        {
          label: 'Completing the Square on 2×2 Quadratic Energy',
          latex:
            'f(x,y) = ax^2 + 2bxy + cy^2 = a\\left(x + \\frac{b}{a}y\\right)^2 + \\left(c - \\frac{b^2}{a}\\right)y^2 = d_1\\left(x + \\ell_{21}y\\right)^2 + d_2 y^2',
          explanation:
            'Completing the square algebraically reveals why the Gaussian elimination pivots d₁ = a and d₂ = c - b²/a appear as the coefficients of the squares!',
        },
      ],
      realWorldCallout: {
        domain: 'Machine Learning Optimization & Least-Squares Normal Equations',
        headline: 'Why AᵀA Being Positive Definite Guarantees a Unique Global Minimum',
        body: 'In Chapter 21, we solved least-squares curve fitting via the normal equations (AᵀA)x̂ = Aᵀb. Why is AᵀA always invertible when A has independent columns? Because xᵀ(AᵀA)x = ||Ax||² > 0, proving AᵀA is Symmetric Positive Definite! Its energy surface is a strictly convex bowl with a unique global bottom.',
      },
    },
    {
      id: 'ch23-sec3',
      title: '3. Singular Value Decomposition (A = UΣVᵀ) & Eckart–Young Rank-k Compression',
      summary:
        'Factoring ANY m×n matrix into orthogonal rotation Vᵀ, diagonal scaling Σ, and orthogonal rotation U.',
      paragraphs: [
        'Diagonalization $A = Q\\Lambda Q^T$ only works for square symmetric matrices. What if $A$ is a non-symmetric shear matrix, or a rectangular $1080 \\times 1920$ video frame? The Singular Value Decomposition (SVD) achieves the ultimate factorization for ANY $m \\times n$ matrix $A$: we allow two different orthonormal bases—an orthonormal basis $\\vec{v}_1, \\dots, \\vec{v}_n$ of the input space $\\mathbb{R}^n$ (columns of $V$) and an orthonormal basis $\\vec{u}_1, \\dots, \\vec{u}_m$ of the output space $\\mathbb{R}^m$ (columns of $U$)—such that $A\\vec{v}_i = \\sigma_i \\vec{u}_i$.',
        'In matrix form, $A V = U \\Sigma$, which multiplies on the right by $V^T = V^{-1}$ to give $A = U \\Sigma V^T$. Here $U$ is $m \\times m$ orthogonal ($U^T U = I_m$), $V$ is $n \\times n$ orthogonal ($V^T V = I_n$), and $\\Sigma$ is an $m \\times n$ diagonal matrix containing the non-negative singular values $\\sigma_1 \\ge \\sigma_2 \\ge \\cdots \\ge \\sigma_r > 0$ (where $r = \\text{rank}(A)$), padded with zeros.',
        'How do we compute $V$, $\\Sigma$, and $U$? Notice that $A^T A = (V \\Sigma^T U^T)(U \\Sigma V^T) = V (\\Sigma^T \\Sigma) V^T$. Because $A^T A$ is an $n \\times n$ symmetric positive semidefinite matrix, its eigenvalues $\\lambda_i \\ge 0$ are real and non-negative, and its orthonormal eigenvectors are the right singular vectors $\\vec{v}_1, \\dots, \\vec{v}_n$! The singular values of $A$ are the square roots of the nonzero eigenvalues of $A^T A$: $\\sigma_i = \\sqrt{\\lambda_i(A^T A)}$. Once $\\vec{v}_i$ and $\\sigma_i > 0$ are known, the corresponding left singular vector is immediately determined by $\\vec{u}_i = \\frac{1}{\\sigma_i} A\\vec{v}_i$ (which is automatically a unit eigenvector of $A A^T$).',
        'Expanding $A = U\\Sigma V^T$ into a sum of rank-1 outer products gives $A = \\sum_{i=1}^r \\sigma_i \\vec{u}_i \\vec{v}_i^T$. By the Eckart–Young Theorem, truncating this sum after the top $k < r$ largest singular values produces the best possible rank-$k$ approximation $A_k = \\sum_{i=1}^k \\sigma_i \\vec{u}_i \\vec{v}_i^T$ in both the spectral norm ($\\|A - A_k\\|_2 = \\sigma_{k+1}$) and the Frobenius norm ($\\|A - A_k\\|_F^2 = \\sum_{i=k+1}^r \\sigma_i^2$). Instead of storing $m \\cdot n$ pixels, storing $k$ singular triplets requires only $k(m + n + 1)$ numbers!',
      ],
      keyFormulas: [
        {
          label: 'Singular Value Decomposition (Outer-Product & Matrix Form)',
          latex:
            'A = U\\Sigma V^T = \\sum_{i=1}^r \\sigma_i \\vec{u}_i \\vec{v}_i^T, \\quad A^T A \\vec{v}_i = \\sigma_i^2 \\vec{v}_i, \\quad \\vec{u}_i = \\frac{A\\vec{v}_i}{\\sigma_i}',
          explanation:
            'V contains orthonormal eigenvectors of AᵀA; σᵢ = √λᵢ are the singular values; and uᵢ = Avᵢ/σᵢ are orthonormal eigenvectors of AAᵀ.',
        },
        {
          label: 'Eckart–Young Rank-k Compression & Frobenius Energy Retention',
          latex:
            'A_k = \\sum_{i=1}^k \\sigma_i \\vec{u}_i \\vec{v}_i^T, \\quad \\text{Energy Retained} = \\frac{\\|A_k\\|_F^2}{\\|A\\|_F^2} = \\frac{\\sum_{i=1}^k \\sigma_i^2}{\\sum_{i=1}^r \\sigma_i^2}',
          explanation:
            'Because singular values decay rapidly in natural images and convolution kernels, keeping just the top k modes preserves nearly 100% of the visual energy at a fraction of the memory footprint.',
        },
      ],
      realWorldCallout: {
        domain: 'SVD Four Fundamental Subspaces & Low-Rank Video/ML Compression (LoRA)',
        headline: 'How SVD Orthogonalizes Strang’s Four Subspaces and Powers LoRA Weight Adapters',
        body: 'In Chapter 19 we mapped the Four Fundamental Subspaces. SVD furnishes an exact orthonormal basis for all four simultaneously: v₁..vᵣ span the Row Space, v_{r+1}..vₙ span the Nullspace N(A), u₁..uᵣ span the Column Space C(A), and u_{r+1}..uₘ span the Left Nullspace N(Aᵀ). In modern AI and video pipelines, Low-Rank Adaptation (LoRA) and low-rank texture compression store massive matrices as rank-k outer products Σ σᵢ uᵢ vᵢᵀ!',
      },
    },
    {
      id: 'ch23-sec4',
      title: '4. DaVinci Resolve 3×3 Color Matrices & 2D Spatial Convolution Kernels',
      summary:
        'Distinguishing per-pixel 3×3 color-space matrix transforms from spatial 3×3 neighborhood convolution kernels—and accelerating kernels with Rank-1 SVD.',
      paragraphs: [
        'In professional compositing and color grading engines (DaVinci Resolve, Nuke, After Effects, and GLSL fragment shaders), $3\\times 3$ matrices appear in two distinct mathematical roles that every graphics programmer must separate clearly: (1) Per-Pixel Color Space Transformations and (2) 2D Spatial Convolution Kernels.',
        'First, in a DaVinci Resolve $3\\times 3$ RGB Channel Mixer or CIE XYZ / ACES color space conversion, each pixel at $(x,y)$ is a 3D vector $\\vec{c} = [R, G, B]^T \\in \\mathbb{R}^3$. The color matrix $M_{3\\times 3}$ multiplies this single pixel’s color vector: $\\vec{c}^{\\,\\prime} = M_{3\\times 3} \\vec{c}$. For example, the Rec.709 luminance weights $[0.2126, 0.7152, 0.0722]$ project $[R,G,B]^T$ onto perceived brightness. If each row of $M_{3\\times 3}$ sums to $1.0$, then any neutral gray pixel $[v, v, v]^T$ maps to $[v, v, v]^T$, preserving white balance without introducing a color tint.',
        'Second, a 2D Spatial Convolution Kernel $K$ of size $3\\times 3$ does not mix color channels at a single coordinate—instead, it slides over the 2D spatial grid $(x,y)$ and computes a weighted linear combination of the $3\\times 3$ neighborhood of pixels surrounding $(x,y)$: $(K * I)(x,y) = \\sum_{u=-1}^1 \\sum_{v=-1}^1 K_{u+1, v+1}\\, I(x+v, y+u)$.',
        'The sum of the 9 weights $\\sum_{i,j} K_{ij}$ governs the filter’s DC response on flat regions: smoothing filters (Box Blur $\\frac{1}{9}$, Gaussian Blur $\\frac{1}{16}\\begin{bmatrix}1&2&1\\\\2&4&2\\\\1&2&1\\end{bmatrix}$) and sharpening filters ($\\begin{bmatrix}0&-1&0\\\\-1&5&-1\\\\0&-1&0\\end{bmatrix} = 2I_{\\text{id}} - K_{\\text{laplacian}}$) have weights summing to $1.0$ so overall image brightness does not drift. Conversely, derivative edge detectors like the Sobel operators $G_x = \\begin{bmatrix}-1&0&1\\\\-2&0&2\\\\-1&0&1\\end{bmatrix}$ and $G_y = G_x^T$ have weights summing to $0.0$, cancelling flat backgrounds to black ($0$) and lighting up where spatial gradients are high!',
        'Finally, SVD connects directly to GPU convolution optimization: if a $k \\times k$ convolution kernel $K$ has $\\text{rank}(K) = 1$ (so $\\sigma_2 = \\cdots = \\sigma_k = 0$), then $K = \\sigma_1 \\vec{u}_1 \\vec{v}_1^T$ is a Separable Filter! For instance, the $3\\times 3$ Gaussian kernel factors as $\\frac{1}{4}\\begin{bmatrix}1\\\\2\\\\1\\end{bmatrix} \\cdot \\frac{1}{4}\\begin{bmatrix}1&2&1\\end{bmatrix}$ and Sobel $G_x$ factors as $\\begin{bmatrix}1\\\\2\\\\1\\end{bmatrix}\\begin{bmatrix}-1&0&1\\end{bmatrix}$. On a GPU, a separable $R \\times R$ blur executes as a 1D vertical pass followed by a 1D horizontal pass, cutting texture fetches from $R^2$ per pixel down to $2R$ per pixel!',
      ],
      keyFormulas: [
        {
          label: 'DaVinci Resolve 3×3 RGB Color Matrix vs. 2D Spatial Convolution',
          latex:
            '\\begin{bmatrix} R\' \\\\ G\' \\\\ B\' \\end{bmatrix} = M_{3\\times 3} \\begin{bmatrix} R \\\\ G \\\\ B \\end{bmatrix} \\quad \\text{vs.} \\quad (K * I)(x,y) = \\sum_{u=-1}^{1} \\sum_{v=-1}^{1} K_{u,v}\\, I(x+v, y+u)',
          explanation:
            'A color matrix transforms the 3 RGB channels at a single pixel (x,y); a spatial convolution kernel blends neighboring pixels across (x±1, y±1).',
        },
        {
          label: 'Rank-1 SVD Separable Kernel Acceleration (O(R²) → O(2R))',
          latex:
            '\\text{rank}(K) = 1 \\iff K = \\sigma_1 \\vec{u}_1 \\vec{v}_1^T \\implies K * I = (\\sigma_1 \\vec{u}_1) * (\\vec{v}_1^T * I)',
          explanation:
            'When σ₂ = 0, a 2D convolution kernel splits into a 1D horizontal pass (v₁ᵀ) followed by a 1D vertical pass (σ₁u₁), speeding up a 31×31 GPU Gaussian blur by 15.5×!',
        },
      ],
      realWorldCallout: {
        domain: 'GPU Fragment Shaders & DaVinci Resolve Color Pipeline',
        headline: 'Why Real-Time 4K Gaussian Blur Uses Rank-1 SVD Separability',
        body: 'A naive 41×41 Gaussian blur at 4K resolution (8.3 million pixels) requires 41² = 1,681 texture reads per pixel—nearly 14 billion reads per frame! Because the 2D Gaussian matrix is Rank-1 (K = σ₁ u₁ v₁ᵀ), GPU compositors split it into two 1D passes of 41 reads each (82 reads total), achieving a 20.5× hardware speedup with zero visual loss.',
      },
    },
  ],
  workedExamples: [
    {
      id: 'ch23-ex1',
      title: 'Example 1: Orthogonal Diagonalization A = QΛQᵀ & The 4 Positive Definite Tests',
      sourceStyle: 'MIT 18.06 Exam Problem (Symmetric & Positive Definite Matrices)',
      problemStatement:
        'Consider the real symmetric matrix $A = \\begin{bmatrix} 5 & 2 \\\\ 2 & 2 \\end{bmatrix}$. (a) Verify that $A$ is Positive Definite using the determinant, pivot, and completing-the-square energy tests. (b) Compute its eigenvalues and orthonormal eigenvectors to construct the Spectral Decomposition $A = Q\\Lambda Q^T$.',
      givenData: [
        'Symmetric matrix $A = \\begin{bmatrix} 5 & 2 \\\\ 2 & 2 \\end{bmatrix}$ ($a_{12} = a_{21} = 2$).',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Verify Sylvester’s Leading Determinants & Elimination Pivots',
          explanation:
            'The first leading principal determinant is $\\det(A_1) = 5 > 0$. The full determinant is $\\det(A_2) = 5(2) - 2(2) = 10 - 4 = 6 > 0$. Subtracting $\\frac{2}{5}$ of Row 1 from Row 2 gives the upper triangular factor $U = \\begin{bmatrix} 5 & 2 \\\\ 0 & 6/5 \\end{bmatrix}$, so the pivots are $d_1 = 5 > 0$ and $d_2 = 6/5 > 0$.',
          latex:
            '\\det(A_1) = 5 > 0, \\quad \\det(A) = 6 > 0, \\quad d_1 = 5 > 0, \\quad d_2 = \\frac{\\det(A)}{d_1} = \\frac{6}{5} > 0',
        },
        {
          stepTitle: 'Step 2: Complete the Square on the Quadratic Energy f(x, y) = xᵀAx',
          explanation:
            'Write out $f(x,y) = 5x^2 + 4xy + 2y^2$ and complete the square using pivot $d_1 = 5$ and multiplier $\\ell_{21} = 2/5$:',
          latex:
            '\\vec{x}^T A \\vec{x} = 5x^2 + 4xy + 2y^2 = 5\\left(x + \\frac{2}{5}y\\right)^2 + \\frac{6}{5}y^2 > 0 \\quad \\forall (x,y) \\neq (0,0)',
        },
        {
          stepTitle: 'Step 3: Solve the Characteristic Equation for Eigenvalues λ₁, λ₂',
          explanation:
            'Here $\\text{tr}(A) = 5 + 2 = 7$ and $\\det(A) = 6$. The characteristic polynomial is $\\lambda^2 - 7\\lambda + 6 = (\\lambda - 6)(\\lambda - 1) = 0$, giving positive eigenvalues $\\lambda_1 = 6 > 0$ and $\\lambda_2 = 1 > 0$.',
          latex:
            '\\lambda^2 - 7\\lambda + 6 = 0 \\implies \\lambda_1 = 6, \\quad \\lambda_2 = 1',
        },
        {
          stepTitle: 'Step 4: Normalize Orthogonal Eigenvectors to Build Q and QΛQᵀ',
          explanation:
            'For $\\lambda_1 = 6$, $(A - 6I)\\vec{v}_1 = \\begin{bmatrix} -1 & 2 \\\\ 2 & -4 \\end{bmatrix}\\vec{v}_1 = \\vec{0} \\implies \\vec{v}_1 = \\begin{bmatrix} 2 \\\\ 1 \\end{bmatrix}$, normalized to $\\vec{q}_1 = \\frac{1}{\\sqrt{5}}\\begin{bmatrix} 2 \\\\ 1 \\end{bmatrix}$. For $\\lambda_2 = 1$, $(A - I)\\vec{v}_2 = \\begin{bmatrix} 4 & 2 \\\\ 2 & 1 \\end{bmatrix}\\vec{v}_2 = \\vec{0} \\implies \\vec{v}_2 = \\begin{bmatrix} -1 \\\\ 2 \\end{bmatrix}$, normalized to $\\vec{q}_2 = \\frac{1}{\\sqrt{5}}\\begin{bmatrix} -1 \\\\ 2 \\end{bmatrix}$. Note $\\vec{q}_1 \\cdot \\vec{q}_2 = 0$!',
          latex:
            'A = Q\\Lambda Q^T = \\frac{1}{5}\\begin{bmatrix} 2 & -1 \\\\ 1 & 2 \\end{bmatrix} \\begin{bmatrix} 6 & 0 \\\\ 0 & 1 \\end{bmatrix} \\begin{bmatrix} 2 & 1 \\\\ -1 & 2 \\end{bmatrix}',
        },
      ],
      finalAnswer:
        'A is Symmetric Positive Definite with pivots d₁ = 5, d₂ = 6/5, eigenvalues λ₁ = 6, λ₂ = 1, and orthonormal eigenvector matrix Q = (1/√5)[2, -1; 1, 2].',
      takeaway:
        'Notice how every test agrees: the product of the pivots (5 · 6/5 = 6) equals the product of the eigenvalues (6 · 1 = 6), and both are strictly positive.',
    },
    {
      id: 'ch23-ex2',
      title: 'Example 2: Complete Analytical SVD (A = UΣVᵀ) of a Non-Symmetric Matrix',
      sourceStyle: 'MIT 18.06 Lecture 29 Worked Derivation',
      problemStatement:
        'Compute the full Singular Value Decomposition $A = U\\Sigma V^T$ of the non-symmetric shear-stretch matrix $A = \\begin{bmatrix} 2 & 2 \\\\ -1 & 1 \\end{bmatrix}$, and verify that $A\\vec{v}_1 = \\sigma_1 \\vec{u}_1$ and $A\\vec{v}_2 = \\sigma_2 \\vec{u}_2$.',
      givenData: [
        'Non-symmetric matrix $A = \\begin{bmatrix} 2 & 2 \\\\ -1 & 1 \\end{bmatrix}$.',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Form the Symmetric Gram Matrix AᵀA',
          explanation:
            'Even though $A$ is not symmetric, $A^T A$ is always symmetric and positive semidefinite:',
          latex:
            'A^T A = \\begin{bmatrix} 2 & -1 \\\\ 2 & 1 \\end{bmatrix} \\begin{bmatrix} 2 & 2 \\\\ -1 & 1 \\end{bmatrix} = \\begin{bmatrix} 5 & 3 \\\\ 3 & 5 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 2: Find Eigenvalues λᵢ and Orthonormal Eigenvectors vᵢ of AᵀA',
          explanation:
            'For $A^T A = \\begin{bmatrix} 5 & 3 \\\\ 3 & 5 \\end{bmatrix}$, the symmetric sum/difference eigenvectors are $\\vec{v}_1 = \\frac{1}{\\sqrt{2}}\\begin{bmatrix} 1 \\\\ 1 \\end{bmatrix}$ with eigenvalue $\\lambda_1 = 5 + 3 = 8$, and $\\vec{v}_2 = \\frac{1}{\\sqrt{2}}\\begin{bmatrix} -1 \\\\ 1 \\end{bmatrix}$ with eigenvalue $\\lambda_2 = 5 - 3 = 2$.',
          latex:
            '\\sigma_1 = \\sqrt{\\lambda_1} = \\sqrt{8} = 2\\sqrt{2}, \\quad \\sigma_2 = \\sqrt{\\lambda_2} = \\sqrt{2}, \\quad V = \\frac{1}{\\sqrt{2}}\\begin{bmatrix} 1 & -1 \\\\ 1 & 1 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 3: Compute Left Singular Vectors uᵢ = Avᵢ / σᵢ',
          explanation:
            'Apply $A$ to $\\vec{v}_1$ and $\\vec{v}_2$ and divide by $\\sigma_1$ and $\\sigma_2$ so the signs of $U$ and $V$ remain consistent:',
          latex:
            '\\vec{u}_1 = \\frac{A\\vec{v}_1}{\\sigma_1} = \\frac{1}{2\\sqrt{2}} \\cdot \\frac{1}{\\sqrt{2}}\\begin{bmatrix} 4 \\\\ 0 \\end{bmatrix} = \\begin{bmatrix} 1 \\\\ 0 \\end{bmatrix}, \\quad \\vec{u}_2 = \\frac{A\\vec{v}_2}{\\sigma_2} = \\frac{1}{\\sqrt{2}} \\cdot \\frac{1}{\\sqrt{2}}\\begin{bmatrix} 0 \\\\ 2 \\end{bmatrix} = \\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 4: Assemble A = UΣVᵀ',
          explanation:
            'Here $U = I_2$, $\\Sigma = \\begin{bmatrix} 2\\sqrt{2} & 0 \\\\ 0 & \\sqrt{2} \\end{bmatrix}$, and $V^T = \\frac{1}{\\sqrt{2}}\\begin{bmatrix} 1 & 1 \\\\ -1 & 1 \\end{bmatrix}$. Multiplying $U\\Sigma V^T$ recovers $A$ exactly.',
          latex:
            'A = U\\Sigma V^T = \\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix} \\begin{bmatrix} 2\\sqrt{2} & 0 \\\\ 0 & \\sqrt{2} \\end{bmatrix} \\left(\\frac{1}{\\sqrt{2}}\\begin{bmatrix} 1 & 1 \\\\ -1 & 1 \\end{bmatrix}\\right) = \\begin{bmatrix} 2 & 2 \\\\ -1 & 1 \\end{bmatrix}',
        },
      ],
      finalAnswer:
        'σ₁ = 2√2 ≈ 2.828, σ₂ = √2 ≈ 1.414, U = I₂, and Vᵀ = (1/√2)[1, 1; -1, 1] (a 45° rotation followed by axis stretches 2√2 and √2).',
      takeaway:
        'Never compute U and V from AAᵀ and AᵀA independently without checking Avᵢ = σᵢuᵢ—computing uᵢ = Avᵢ/σᵢ guarantees the signs of uᵢ match vᵢ!',
    },
    {
      id: 'ch23-ex3',
      title: 'Example 3: Eckart–Young Rank-k Image Compression & Frobenius Energy Retention',
      sourceStyle: 'Applied Scientific Computing / Computer Vision Problem',
      problemStatement:
        'A $1000 \\times 1000$ grayscale texture frame $A$ has only 4 nonzero singular values: $\\sigma_1 = 80$, $\\sigma_2 = 60$, $\\sigma_3 = 10$, and $\\sigma_4 = 5$. (a) If we compress $A$ to its rank-$2$ approximation $A_2 = \\sigma_1 \\vec{u}_1 \\vec{v}_1^T + \\sigma_2 \\vec{u}_2 \\vec{v}_2^T$, what percentage of the total Frobenius energy $\\|A\\|_F^2$ is retained? (b) What is the exact spectral error $\\|A - A_2\\|_2$ and Frobenius error $\\|A - A_2\\|_F$? (c) What percentage of storage floats is saved?',
      givenData: [
        'Dimensions $m = 1000, n = 1000$ ($1,000,000$ floats raw).',
        'Singular values $\\sigma_1 = 80, \\sigma_2 = 60, \\sigma_3 = 10, \\sigma_4 = 5$.',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Compute Total & Retained Frobenius Norm Squared',
          explanation:
            'The squared Frobenius norm $\\|A\\|_F^2 = \\sum_{i,j} a_{ij}^2$ equals the sum of squared singular values $\\sum_{i=1}^r \\sigma_i^2$:',
          latex:
            '\\|A\\|_F^2 = 80^2 + 60^2 + 10^2 + 5^2 = 6400 + 3600 + 100 + 25 = 10{,}125, \\quad \\|A_2\\|_F^2 = 80^2 + 60^2 = 10{,}000',
        },
        {
          stepTitle: 'Step 2: Calculate Energy Retention & Approximation Errors',
          explanation:
            'Divide $\\|A_2\\|_F^2$ by $\\|A\\|_F^2$. By the Eckart–Young theorem, the spectral norm error is the first discarded singular value $\\sigma_3$, and the squared Frobenius error is $\\sigma_3^2 + \\sigma_4^2$:',
          latex:
            '\\text{Energy Retained} = \\frac{10{,}000}{10{,}125} \\approx 98.765\\%, \\quad \\|A - A_2\\|_2 = \\sigma_3 = 10, \\quad \\|A - A_2\\|_F = \\sqrt{10^2 + 5^2} = \\sqrt{125} \\approx 11.18',
        },
        {
          stepTitle: 'Step 3: Compute Storage Floats & Compression Savings',
          explanation:
            'Storing $k = 2$ modes requires $k(m + n + 1) = 2(1000 + 1000 + 1) = 4{,}002$ floats (or $4{,}000$ if $\\sigma_i$ is absorbed into $\\vec{u}_i$) versus $1{,}000{,}000$ raw pixel floats:',
          latex:
            '\\text{Storage Saved} = \\left(1 - \\frac{4{,}002}{1{,}000{,}000}\\right) \\times 100\\% = 99.60\\%',
        },
      ],
      finalAnswer:
        'Rank-2 retains 98.77% of the Frobenius energy with spectral error ||A - A₂||₂ = 10 while saving 99.60% of the storage space.',
      takeaway:
        'Because energy scales with σᵢ², small trailing singular values contribute almost nothing to visual quality while consuming massive matrix storage.',
    },
    {
      id: 'ch23-ex4',
      title: 'Example 4: Sobel Edge Convolution & Rank-1 SVD Separability Proof',
      sourceStyle: 'GPU Image Processing & Shader Engineering Problem',
      problemStatement:
        'Given the $3\\times 3$ image luminance patch $P = \\begin{bmatrix} 20 & 20 & 180 \\\\ 20 & 20 & 180 \\\\ 20 & 20 & 180 \\end{bmatrix}$ straddling a sharp vertical boundary, and the Sobel horizontal gradient kernel $G_x = \\begin{bmatrix} -1 & 0 & 1 \\\\ -2 & 0 & 2 \\\\ -1 & 0 & 1 \\end{bmatrix}$: (a) Compute the convolved center output $(G_x * P)_{1,1}$. (b) Prove that $G_x$ is a Rank-1 separable matrix by factoring $G_x = \\sigma_1 \\vec{u}_1 \\vec{v}_1^T$.',
      givenData: [
        'Patch $P$ has left columns $20, 20$ and right column $180$.',
        'Sobel kernel $G_x = \\begin{bmatrix} -1 & 0 & 1 \\\\ -2 & 0 & 2 \\\\ -1 & 0 & 1 \\end{bmatrix}$.',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Evaluate the 3×3 Weighted Sum at the Center Pixel',
          explanation:
            'Multiply each entry of $G_x$ by the corresponding entry of $P$ and sum over all 9 positions:',
          latex:
            '(G_x * P)_{1,1} = (-1)(20) + 0(20) + 1(180) + (-2)(20) + 0(20) + 2(180) + (-1)(20) + 0(20) + 1(180) = -80 + 720 = 640',
        },
        {
          stepTitle: 'Step 2: Factor G_x as an Outer Product of Two 1D Vectors',
          explanation:
            'Notice that Row 2 of $G_x$ is twice Row 1, and Row 3 equals Row 1. Thus $G_x$ is the outer product of a vertical smoothing vector and a horizontal central-difference vector:',
          latex:
            'G_x = \\begin{bmatrix} 1 \\\\ 2 \\\\ 1 \\end{bmatrix} \\begin{bmatrix} -1 & 0 & 1 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 3: Normalize to Obtain Exact Rank-1 SVD (σ₁ u₁ v₁ᵀ)',
          explanation:
            'The Euclidean length of $\\begin{bmatrix} 1 & 2 & 1 \\end{bmatrix}^T$ is $\\sqrt{1+4+1} = \\sqrt{6}$, and the length of $\\begin{bmatrix} -1 & 0 & 1 \\end{bmatrix}^T$ is $\\sqrt{1+0+1} = \\sqrt{2}$. Therefore $\\sigma_1 = \\sqrt{6}\\cdot\\sqrt{2} = 2\\sqrt{3}$, and $\\sigma_2 = \\sigma_3 = 0$:',
          latex:
            'G_x = 2\\sqrt{3} \\left(\\frac{1}{\\sqrt{6}}\\begin{bmatrix} 1 \\\\ 2 \\\\ 1 \\end{bmatrix}\\right) \\left(\\frac{1}{\\sqrt{2}}\\begin{bmatrix} -1 & 0 & 1 \\end{bmatrix}\\right) = \\sigma_1 \\vec{u}_1 \\vec{v}_1^T',
        },
      ],
      finalAnswer:
        'Center gradient response = 640; G_x is Rank-1 with σ₁ = 2√3 ≈ 3.464, u₁ = [1,2,1]ᵀ/√6, and v₁ = [-1,0,1]ᵀ/√2.',
      takeaway:
        'Every classic separable filter (Box blur, Gaussian blur, Sobel Gx/Gy) is literally a Rank-1 matrix whose SVD has only a single nonzero singular value σ₁!',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'C++20: Analytical 2×2 SVD, Positive-Definite Classifier & 3×3 Color/Convolution Engine',
      filename: 'svd_color_convolution.cpp',
      code: `#include <iostream>
#include <array>
#include <cmath>
#include <iomanip>
#include <algorithm>

struct Mat2 {
    double a, b, c, d;
};

struct Svd2Result {
    Mat2 U;
    double sigma1, sigma2;
    Mat2 Vt;
    bool isSymmetric;
    bool isPositiveDefinite;
};

// Analytical 2x2 SVD via A^T A spectral decomposition
Svd2Result computeSVD2x2(const Mat2& A) {
    // A^T A = [[p, q], [q, r]]
    double p = A.a * A.a + A.c * A.c;
    double q = A.a * A.b + A.c * A.d;
    double r = A.b * A.b + A.d * A.d;

    double trace = p + r;
    double diff = p - r;
    double disc = std::sqrt(std::max(0.0, diff * diff + 4.0 * q * q));
    double l1 = std::max(0.0, 0.5 * (trace + disc));
    double l2 = std::max(0.0, 0.5 * (trace - disc));

    double s1 = std::sqrt(l1);
    double s2 = std::sqrt(l2);

    // Right singular vector v1 for l1
    double v1x = 1.0, v1y = 0.0;
    if (std::abs(q) > 1e-9) {
        v1x = l1 - r;
        v1y = q;
        double n = std::hypot(v1x, v1y);
        v1x /= n; v1y /= n;
    } else if (p < r) {
        v1x = 0.0; v1y = 1.0;
    }
    double v2x = -v1y, v2y = v1x;

    // Left singular vectors u_i = A * v_i / sigma_i
    double u1x = 1.0, u1y = 0.0;
    if (s1 > 1e-9) {
        u1x = (A.a * v1x + A.b * v1y) / s1;
        u1y = (A.c * v1x + A.d * v1y) / s1;
    }
    double u2x = -u1y, u2y = u1x;
    if (s2 > 1e-9) {
        u2x = (A.a * v2x + A.b * v2y) / s2;
        u2y = (A.c * v2x + A.d * v2y) / s2;
    }

    bool sym = std::abs(A.b - A.c) < 1e-7;
    double detA = A.a * A.d - A.b * A.c;
    bool pd = sym && (A.a > 0.0) && (detA > 0.0);

    return {
        {u1x, u2x, u1y, u2y},
        s1, s2,
        {v1x, v1y, v2x, v2y},
        sym, pd
    };
}

// DaVinci Resolve 3x3 RGB Color Mixer transform on a single pixel
std::array<double, 3> applyColorMatrix3x3(
    const std::array<std::array<double, 3>, 3>& M,
    const std::array<double, 3>& rgb
) {
    std::array<double, 3> out{};
    for (int r = 0; r < 3; ++r) {
        out[r] = std::clamp(
            M[r][0] * rgb[0] + M[r][1] * rgb[1] + M[r][2] * rgb[2],
            0.0, 255.0
        );
    }
    return out;
}

int main() {
    Mat2 A{2.0, 2.0, -1.0, 1.0};
    auto svd = computeSVD2x2(A);

    std::cout << std::fixed << std::setprecision(4);
    std::cout << "Singular Values: sigma1 = " << svd.sigma1
              << ", sigma2 = " << svd.sigma2 << "\\n";
    std::cout << "Symmetric: " << (svd.isSymmetric ? "YES" : "NO")
              << " | Positive Definite: " << (svd.isPositiveDefinite ? "YES" : "NO") << "\\n";

    // Rec.709 Luma Color Matrix test
    std::array<std::array<double, 3>, 3> rec709{{
        {0.2126, 0.7152, 0.0722},
        {0.2126, 0.7152, 0.0722},
        {0.2126, 0.7152, 0.0722}
    }};
    auto lumaRgb = applyColorMatrix3x3(rec709, {220.0, 140.0, 60.0});
    std::cout << "Rec.709 Luma Output: R=" << lumaRgb[0]
              << ", G=" << lumaRgb[1] << ", B=" << lumaRgb[2] << "\\n";
    return 0;
}`,
      compilerNotes:
        'Compile with g++ -std=c++20 -O2 svd_color_convolution.cpp. Demonstrates branch-free 2×2 SVD via AᵀA and a clamped 3×3 DaVinci color-grading matrix evaluation.',
      annotations: [
        {
          lines: '21-29',
          title: 'Forming Symmetric Positive Semidefinite Gram Matrix AᵀA',
          explanation:
            'Computes p = a²+c², q = ab+cd, r = b²+d² and solves the 2×2 symmetric characteristic quadratic for λ₁ ≥ λ₂ ≥ 0.',
        },
        {
          lines: '45-55',
          title: 'Phase-Locked Left Singular Vectors uᵢ = Avᵢ / σᵢ',
          explanation:
            'Instead of solving AAᵀ independently (which introduces a ±1 sign ambiguity), computing uᵢ = Avᵢ/σᵢ guarantees UΣVᵀ reconstructs A with exact signs.',
        },
      ],
    },
    {
      language: 'python',
      label: 'Python 3: NumPy SVD Rank-k Image Compression & Separable 3×3 Convolution Verification',
      filename: 'svd_compression_and_kernels.py',
      code: `import numpy as np

def analyze_spd_and_svd(A: np.ndarray) -> None:
    is_sym = np.allclose(A, A.T)
    det_a1 = A[0, 0]
    det_a = np.linalg.det(A)
    is_pd = is_sym and (det_a1 > 0) and (det_a > 0)

    U, sigmas, Vt = np.linalg.svd(A)
    print(f"Matrix A:\\n{A}")
    print(f"Symmetric: {is_sym} | Positive Definite: {is_pd}")
    print(f"Singular values: {np.round(sigmas, 4)}")
    print(f"Reconstruction max error ||A - U*Sigma*Vt||: {np.max(np.abs(A - U @ np.diag(sigmas) @ Vt)):.2e}\\n")

def rank_k_compression_demo() -> None:
    # Build a synthetic 16x16 grayscale icon
    y, x = np.mgrid[-1:1:16j, -1:1:16j]
    icon = np.exp(-((np.hypot(x, y) - 0.55) * 4.0) ** 2) * 200.0 + (x + y + 2) * 15.0

    U, s, Vt = np.linalg.svd(icon, full_matrices=False)
    total_energy = np.sum(s ** 2)

    for k in [1, 2, 4]:
        recon = (U[:, :k] * s[:k]) @ Vt[:k, :]
        retained_pct = (np.sum(s[:k] ** 2) / total_energy) * 100.0
        print(f"Rank-{k} reconstruction retains {retained_pct:.2f}% Frobenius energy")

if __name__ == "__main__":
    analyze_spd_and_svd(np.array([[5.0, 2.0], [2.0, 2.0]]))
    analyze_spd_and_svd(np.array([[2.0, 2.0], [-1.0, 1.0]]))
    rank_k_compression_demo()

    # Verify Sobel Gx is Rank-1 separable
    Gx = np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], dtype=float)
    _, s_sobel, _ = np.linalg.svd(Gx)
    print("Sobel Gx singular values:", np.round(s_sobel, 4))`,
      compilerNotes:
        'Run with python3 svd_compression_and_kernels.py. Confirms that Sobel Gx has only one nonzero singular value σ₁ = 2√3 ≈ 3.4641.',
      annotations: [
        {
          lines: '21-25',
          title: 'Vectorized Eckart–Young Rank-k Truncation',
          explanation:
            'Slices the top k columns of U, top k singular values s[:k], and top k rows of Vt to form A_k = U[:, :k] diag(s[:k]) Vt[:k, :].',
        },
        {
          lines: '32-35',
          title: 'Proving Filter Separability via SVD Spectrum',
          explanation:
            'Any 2D convolution kernel whose singular values are [σ₁, 0, 0] can be separated into two 1D passes on the GPU.',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch23-q1',
      number: 1,
      title: 'Sylvester’s Determinant & Pivot Test for Positive Definiteness',
      category: 'Positive Definite Matrices',
      prompt:
        'Consider the symmetric matrix $A = \\begin{bmatrix} 3 & -3 \\\\ -3 & c \\end{bmatrix}$. What is the strict lower bound on $c$ (so $c > c_{\\min}$) required for $A$ to be Positive Definite? Enter the threshold value $c_{\\min}$.',
      placeholder: 'e.g. 3',
      expectedKeywords: ['3', '3.0'],
      acceptedAnswers: ['3', '3.0', 'c > 3', '> 3'],
      hint1: {
        title: 'Hint 1: Check Upper-Left Determinants',
        nudge:
          'For a 2×2 symmetric matrix to be Positive Definite, the upper-left entry a₁₁ = 3 must be positive (it is), AND the determinant det(A) = 3c - (-3)² must be strictly positive.',
        labActionLabel: 'Test symmetric 2×2 matrices in Tab 1',
      },
      hint2: {
        title: 'Hint 2: Solve det(A) > 0 for c',
        skeleton: 'Set $3c - 9 > 0$ and solve for $c$.',
        latex: '\\det(A) = 3c - (-3)^2 = 3c - 9 > 0 \\implies c > 3',
      },
      fullSolution: {
        explanation:
          'By Sylvester’s criterion, a $2\\times 2$ symmetric matrix is positive definite iff $a_{11} > 0$ and $\\det(A) > 0$. Since $a_{11} = 3 > 0$ and $\\det(A) = 3c - 9$, we require $3c - 9 > 0 \\implies c > 3$. Equivalently, the second elimination pivot is $d_2 = c - 9/3 = c - 3 > 0$.',
        latex: '\\det(A) = 3c - 9 > 0 \\implies c_{\\min} = 3',
        finalValue: '3',
      },
    },
    {
      id: 'ch23-q2',
      number: 2,
      title: 'Computing the Largest Singular Value σ₁ from AᵀA',
      category: 'Singular Value Decomposition',
      prompt:
        'Let $A = \\begin{bmatrix} 3 & 0 \\\\ 4 & 0 \\end{bmatrix}$. Compute $A^T A$ and find the largest singular value $\\sigma_1$ of $A$.',
      placeholder: 'e.g. 5',
      expectedKeywords: ['5', '5.0'],
      acceptedAnswers: ['5', '5.0'],
      hint1: {
        title: 'Hint 1: Multiply Aᵀ by A',
        nudge:
          'Compute AᵀA = [3, 4; 0, 0] · [3, 0; 4, 0]. Because the second column of A is all zeros, AᵀA has only one nonzero entry!',
      },
      hint2: {
        title: 'Hint 2: Take the Square Root of λ₁(AᵀA)',
        skeleton: 'Read the eigenvalues of $A^T A$ and apply $\\sigma_1 = \\sqrt{\\lambda_1}$.',
        latex:
          'A^T A = \\begin{bmatrix} 3^2 + 4^2 & 0 \\\\ 0 & 0 \\end{bmatrix} = \\begin{bmatrix} 25 & 0 \\\\ 0 & 0 \\end{bmatrix} \\implies \\sigma_1 = \\sqrt{25}',
      },
      fullSolution: {
        explanation:
          'Multiplying $A^T A$ gives $\\begin{bmatrix} 25 & 0 \\\\ 0 & 0 \\end{bmatrix}$, whose eigenvalues are $\\lambda_1 = 25$ and $\\lambda_2 = 0$. Therefore $\\sigma_1 = \\sqrt{25} = 5$ and $\\sigma_2 = 0$ (confirming $A$ is Rank-1).',
        latex: '\\sigma_1 = \\sqrt{\\lambda_1(A^T A)} = \\sqrt{25} = 5',
        finalValue: '5',
      },
    },
    {
      id: 'ch23-q3',
      number: 3,
      title: 'Quadratic Form Energy Evaluation f(x) = xᵀAx',
      category: 'Quadratic Forms',
      prompt:
        'Given the symmetric positive definite matrix $A = \\begin{bmatrix} 2 & 1 \\\\ 1 & 2 \\end{bmatrix}$, evaluate the quadratic energy $f(\\vec{x}) = \\vec{x}^T A \\vec{x}$ at the point $\\vec{x} = \\begin{bmatrix} 2 \\\\ -1 \\end{bmatrix}$.',
      placeholder: 'e.g. 6',
      expectedKeywords: ['6', '6.0'],
      acceptedAnswers: ['6', '6.0'],
      hint1: {
        title: 'Hint 1: Expand f(x, y) = ax² + 2bxy + cy²',
        nudge:
          'For A = [a, b; b, c] = [2, 1; 1, 2], the quadratic energy is f(x,y) = 2x² + 2xy + 2y².',
      },
      hint2: {
        title: 'Hint 2: Substitute x = 2 and y = -1',
        skeleton: 'Plug $x = 2, y = -1$ into $2x^2 + 2xy + 2y^2$.',
        latex: 'f(2, -1) = 2(2)^2 + 2(2)(-1) + 2(-1)^2',
      },
      fullSolution: {
        explanation:
          'Evaluating $\\vec{x}^T A \\vec{x} = 2x^2 + 2xy + 2y^2$ at $(2, -1)$ gives $2(4) + 2(-2) + 2(1) = 8 - 4 + 2 = 6 > 0$.',
        latex:
          '\\begin{bmatrix} 2 & -1 \\end{bmatrix} \\begin{bmatrix} 2 & 1 \\\\ 1 & 2 \\end{bmatrix} \\begin{bmatrix} 2 \\\\ -1 \\end{bmatrix} = 8 - 4 + 2 = 6',
        finalValue: '6',
      },
    },
    {
      id: 'ch23-q4',
      number: 4,
      title: 'Eckart–Young Frobenius Energy Retention Percentage',
      category: 'SVD Low-Rank Compression',
      prompt:
        'A matrix $A$ has singular values $\\sigma_1 = 12$, $\\sigma_2 = 9$, and $\\sigma_3 = 0$. If we approximate $A$ by its Rank-1 truncation $A_1 = \\sigma_1 \\vec{u}_1 \\vec{v}_1^T$, what percentage (from $0$ to $100$) of the total Frobenius energy $\\|A\\|_F^2$ is retained?',
      placeholder: 'e.g. 64',
      expectedKeywords: ['64', '64%', '64.0'],
      acceptedAnswers: ['64', '64%', '64.0', '64.0%'],
      hint1: {
        title: 'Hint 1: Square the Singular Values',
        nudge:
          'Frobenius energy is the sum of squared singular values: ||A||_F² = σ₁² + σ₂².',
      },
      hint2: {
        title: 'Hint 2: Compute σ₁² / (σ₁² + σ₂²)',
        skeleton: 'Compute $12^2 / (12^2 + 9^2) \\times 100\\%$.',
        latex:
          '\\frac{\\sigma_1^2}{\\sigma_1^2 + \\sigma_2^2} = \\frac{144}{144 + 81} = \\frac{144}{225}',
      },
      fullSolution: {
        explanation:
          'Total squared Frobenius energy is $12^2 + 9^2 = 144 + 81 = 225$. The Rank-1 approximation retains $\\sigma_1^2 = 144$, which is $144 / 225 = 0.64 = 64\\%$ of the total energy.',
        latex: '\\text{Energy Retained} = \\frac{144}{225} \\times 100\\% = 64\\%',
        finalValue: '64',
      },
    },
    {
      id: 'ch23-q5',
      number: 5,
      title: 'DaVinci Resolve 3×3 Color Matrix Neutral-Gray Preservation',
      category: 'Color Space Matrices',
      prompt:
        'In a DaVinci Resolve $3\\times 3$ RGB Channel Mixer, the Red output row is $[1.30,\\; -0.45,\\; c_{13}]$. What value must $c_{13}$ have so that a neutral gray input pixel $R = G = B = 100$ remains neutral ($R\' = 100$) without a red or cyan cast?',
      placeholder: 'e.g. 0.15',
      expectedKeywords: ['0.15', '.15'],
      acceptedAnswers: ['0.15', '.15', '+0.15'],
      hint1: {
        title: 'Hint 1: White-Balance Row-Sum Rule',
        nudge:
          'For any neutral gray vector [v, v, v]ᵀ to map to [v, v, v]ᵀ, the three weights in each row of the 3×3 color matrix must sum to 1.0.',
      },
      hint2: {
        title: 'Hint 2: Solve 1.30 + (-0.45) + c₁₃ = 1.00',
        skeleton: 'Subtract $1.30 - 0.45 = 0.85$ from $1.00$.',
        latex: '1.30 - 0.45 + c_{13} = 1.00 \\implies 0.85 + c_{13} = 1.00',
      },
      fullSolution: {
        explanation:
          'When $R = G = B = v$, the output red channel is $R\' = (m_{11} + m_{12} + m_{13})v$. Setting $1.30 - 0.45 + c_{13} = 1.00$ yields $c_{13} = 0.15$.',
        latex: 'c_{13} = 1.00 - (1.30 - 0.45) = 0.15',
        finalValue: '0.15',
      },
    },
    {
      id: 'ch23-q6',
      number: 6,
      title: '3×3 Unsharp Mask Convolution Kernel Evaluation',
      category: '2D Convolution Kernels',
      prompt:
        'Apply the $3\\times 3$ Unsharp Sharpen kernel $K = \\begin{bmatrix} 0 & -1 & 0 \\\\ -1 & 5 & -1 \\\\ 0 & -1 & 0 \\end{bmatrix}$ to a $3\\times 3$ pixel patch whose center pixel has luma $100$ and whose four direct neighbors (up, down, left, right) each have luma $80$. What is the output luma at the center pixel?',
      placeholder: 'e.g. 180',
      expectedKeywords: ['180', '180.0'],
      acceptedAnswers: ['180', '180.0'],
      hint1: {
        title: 'Hint 1: Multiply Center by 5 and 4 Neighbors by -1',
        nudge:
          'The corner weights of K are 0, the 4 cardinal neighbors have weight -1, and the center weight is +5.',
        labActionLabel: 'Inspect the 3×3 Probe Magnifier in Tab 2',
      },
      hint2: {
        title: 'Hint 2: Compute 5(100) - 4(80)',
        skeleton: 'Sum the weighted products over the $3\\times 3$ neighborhood.',
        latex: '(K * P)_{\\text{center}} = 5(100) + (-1)(80) \\times 4',
      },
      fullSolution: {
        explanation:
          'The center pixel contributes $5 \\times 100 = 500$, the four cardinal neighbors contribute $4 \\times (-1 \\times 80) = -320$, and the four corners have weight $0$. The sharpened output is $500 - 320 = 180$ (enhancing the local contrast peak from $+20$ above its neighbors to $+100$).',
        latex: '5(100) - 4(80) = 500 - 320 = 180',
        finalValue: '180',
      },
    },
  ],
  miniProject: {
    title: 'SVD Rank-k Image Compressor & Real-Time 3×3 Color/Convolution Pixel Engine',
    tagline:
      'Build a dual-pipeline image math engine that classifies Positive Definite matrices, computes low-rank SVD approximations, and runs separable 2D GPU-style convolutions.',
    overview:
      'In this capstone mini-project for the MIT 18.06 / 3Blue1Brown linear algebra block, you will implement a complete C++20 or Python image-math module that (1) verifies Positive Definiteness via Sylvester determinants and pivots, (2) computes analytical 2×2 SVD and Rank-k image reconstructions with Frobenius energy metrics, and (3) executes both 3×3 DaVinci RGB color matrix transforms and 3×3 spatial convolution kernels.',
    specifications: [
      'Implement a symmetric positive-definite verifier checking A = Aᵀ, leading principal determinants det(A_k) > 0, and Gaussian elimination pivots d_i > 0.',
      'Implement analytical 2×2 SVD (A = UΣVᵀ) using the right singular eigenvectors of AᵀA and phase-locked left singular vectors u_i = Av_i / σ_i.',
      'Implement a Rank-k SVD image compressor reporting Frobenius energy retention (Σ_{i=1}^k σ_i² / Σ_{i=1}^r σ_i²) and parameter storage savings.',
      'Implement both a clamped 3×3 RGB Color Matrix transformer and a 3×3 spatial convolution kernel filter with automatic kernel weight-sum diagnostics (sum = 1 vs. sum = 0).',
    ],
    cppStarterCode: `#include <iostream>
#include <array>
#include <cmath>
#include <algorithm>

// TODO: Implement 2x2 Positive Definiteness checker and 3x3 Convolution filter
bool isSymmetricPositiveDefinite2x2(double a, double b, double c, double d) {
    bool sym = std::abs(b - c) < 1e-7;
    double det1 = a;
    double det2 = a * d - b * c;
    return sym && (det1 > 0.0) && (det2 > 0.0);
}

int convolve3x3Patch(
    const std::array<std::array<double, 3>, 3>& kernel,
    const std::array<std::array<int, 3>, 3>& patch
) {
    double sum = 0.0;
    for (int r = 0; r < 3; ++r) {
        for (int c = 0; c < 3; ++c) {
            sum += kernel[r][c] * patch[r][c];
        }
    }
    return static_cast<int>(std::clamp(std::round(sum), 0.0, 255.0));
}

int main() {
    std::cout << "SPD [5,2; 2,2]: " << isSymmetricPositiveDefinite2x2(5, 2, 2, 2) << "\\n";
    std::array<std::array<double, 3>, 3> sharpen{{{0,-1,0}, {-1,5,-1}, {0,-1,0}}};
    std::array<std::array<int, 3>, 3> patch{{{80,80,80}, {80,100,80}, {80,80,80}}};
    std::cout << "Sharpened center pixel: " << convolve3x3Patch(sharpen, patch) << "\\n";
    return 0;
}`,
    pythonStarterCode: `import numpy as np

def check_spd(A: np.ndarray) -> bool:
    if not np.allclose(A, A.T):
        return False
    for k in range(1, A.shape[0] + 1):
        if np.linalg.det(A[:k, :k]) <= 0:
            return False
    return True

def svd_rank_k(A: np.ndarray, k: int):
    U, s, Vt = np.linalg.svd(A, full_matrices=False)
    Ak = (U[:, :k] * s[:k]) @ Vt[:k, :]
    energy_pct = (np.sum(s[:k] ** 2) / np.sum(s ** 2)) * 100.0
    return Ak, energy_pct

if __name__ == "__main__":
    A = np.array([[5.0, 2.0], [2.0, 2.0]])
    print("SPD:", check_spd(A))`,
    testCases: [
      {
        id: 'tc-1',
        input: 'Symmetric matrix A = [[5, 2], [2, 2]]',
        expectedOutput: 'Positive Definite = TRUE (d1 = 5, d2 = 1.2, det = 6, lambda1 = 6, lambda2 = 1)',
        rationale: 'Both leading principal determinants (5 and 6) and eigenvalues (6 and 1) are strictly positive.',
      },
      {
        id: 'tc-2',
        input: 'Non-symmetric matrix A = [[2, 2], [-1, 1]]',
        expectedOutput: 'SVD singular values sigma1 = 2*sqrt(2) ≈ 2.8284, sigma2 = sqrt(2) ≈ 1.4142',
        rationale: 'Eigenvalues of AᵀA = [[5, 3], [3, 5]] are 8 and 2; singular values are their square roots.',
      },
      {
        id: 'tc-3',
        input: '3×3 Sharpen kernel [[0,-1,0],[-1,5,-1],[0,-1,0]] on center=100, neighbors=80',
        expectedOutput: 'Convolved output luma = 180 (kernel weight sum = 1.0)',
        rationale: '5(100) - 4(80) = 180, amplifying local high-frequency detail while preserving flat-region brightness.',
      },
    ],
    verificationChecklist: [
      {
        id: 'chk-1',
        label: 'Verified all 4 Positive Definite tests (eigenvalues, pivots, determinants, energy bowl) in Tab 1',
        verificationDetail:
          'Confirmed that switching from [2,1; 1,2] to [2,3; 3,1] flips det(A) negative and transforms the energy bowl into a hyperbolic saddle.',
      },
      {
        id: 'chk-2',
        label: 'Stepped through the 3-stage SVD geometric transformation (Rotate Vᵀ → Stretch Σ → Rotate U)',
        verificationDetail:
          'Verified that orthogonal vectors v₁, v₂ on the unit circle map to the orthogonal semi-axes σ₁u₁, σ₂u₂ of the output ellipse.',
      },
      {
        id: 'chk-3',
        label: 'Tested Rank-k SVD image compression and Frobenius energy retention',
        verificationDetail:
          'Observed how the top k singular modes capture over 90% of the Frobenius norm squared ||A||_F² = Σ σᵢ².',
      },
      {
        id: 'chk-4',
        label: 'Inspected DaVinci 3×3 RGB Color Matrices and 3×3 Spatial Convolution Kernels in Tab 2',
        verificationDetail:
          'Confirmed the white-balance row-sum = 1 rule for color matrices and the kernel-sum = 1 (blur/sharpen) vs. sum = 0 (Sobel edge detector) rule.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 23 Boss Gate: The Spectral, SVD & Pixel Kernel Architect',
    examinerPersona:
      'Professor Strang-Resolve, Chief Color Scientist & MIT Linear Algebra Examiner who demands rigorous mastery of the Spectral Theorem, Positive Definite energy surfaces, Singular Value Decomposition, and GPU convolution math.',
    syllabusTopics: [
      'Spectral Theorem A = QΛQᵀ for real symmetric matrices and orthogonality of eigenvectors',
      'Four equivalent tests for Positive Definiteness (λᵢ > 0, xᵀAx > 0, pivots dᵢ > 0, Sylvester determinants det(A_k) > 0)',
      'Singular Value Decomposition A = UΣVᵀ, right singular vectors from AᵀA, left singular vectors uᵢ = Avᵢ/σᵢ, and 3-stage geometry',
      'Eckart–Young low-rank approximation A_k = Σ σᵢ uᵢ vᵢᵀ and Frobenius energy retention',
      'DaVinci Resolve 3×3 RGB color matrices vs. 3×3 spatial convolution kernels and Rank-1 separable filters',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Ask the student to explain why a real symmetric matrix A = Aᵀ always has orthogonal eigenvectors for distinct eigenvalues, AND how the 3-stage geometric breakdown of SVD (A = UΣVᵀ) generalizes orthogonal diagonalization to any rectangular or non-symmetric matrix.',
      q2CalculationFocus:
        'Give the student a concrete 2×2 symmetric matrix (to test Positive Definiteness via determinants/pivots and evaluate xᵀAx) OR a 2×2 matrix to compute its singular values σ₁, σ₂ from the eigenvalues of AᵀA and calculate the Frobenius energy retained by a Rank-1 approximation.',
      q3AppliedScenarioFocus:
        'Present a real-world DaVinci Resolve / GPU shader scenario comparing a 3×3 RGB color matrix against a 3×3 spatial convolution kernel: ask why blur/sharpen kernels sum to 1 while Sobel edge detectors sum to 0, and how a Rank-1 SVD (σ₂ = 0) turns a 2D convolution into two fast 1D separable passes.',
    },
    gradingRubric: [
      'Q1 must clearly articulate Aᵀ = A orthogonality (or Q⁻¹ = Qᵀ) and the three SVD stages (Rotate by Vᵀ, Stretch by Σ along axes by σᵢ = √λᵢ(AᵀA), Rotate by U).',
      'Q2 must show exact arithmetic for determinants/pivots/quadratic form xᵀAx or the eigenvalues of AᵀA and squared singular values Σ σᵢ².',
      'Q3 must distinguish per-pixel 3×3 color matrix multiplication from spatial neighborhood convolution, explain the DC weight-sum rule (1 vs. 0), and explain Rank-1 outer-product separability K = σ₁ u₁ v₁ᵀ.',
    ],
  },
};
