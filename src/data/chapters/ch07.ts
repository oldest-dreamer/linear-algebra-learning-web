import { ChapterContent } from '../../types/curriculum';
import { getChapterMeta } from '../curriculumMap';

export const ch07Content: ChapterContent = {
  meta: getChapterMeta(7)!,
  videoEmbed: {
    title: 'Linear transformations and matrices | Chapter 3, Essence of linear algebra',
    author: '3Blue1Brown (Grant Sanderson)',
    embedUrl: 'https://www.youtube.com/embed/kYB8IZa5AuE',
    watchNotes:
      'Watch how Grant turns every 2x2 matrix into a visual motion of space where grid lines stay parallel and evenly spaced—and how recording where i-hat and j-hat land gives you the two columns of the matrix immediately.',
    companionVideos: [
      {
        code: '3B1B Ch. 3',
        title: 'Linear transformations and matrices',
        videoId: 'kYB8IZa5AuE',
        embedUrl: 'https://www.youtube.com/embed/kYB8IZa5AuE',
        summary: 'Why a 2x2 matrix is simply a package recording where i-hat (Col 1) and j-hat (Col 2) land, and why A*v = x*Col1 + y*Col2.'
      },
      {
        code: '3B1B Ch. 4',
        title: 'Matrix multiplication as composition',
        videoId: 'XkY2DOUCWMU',
        embedUrl: 'https://www.youtube.com/embed/XkY2DOUCWMU',
        summary: 'Why multiplying two matrices B*A means applying transformation A first and transformation B second (right-to-left), and why BA != AB.'
      },
      {
        code: '3B1B Ch. 5',
        title: 'Three-dimensional linear transformations',
        videoId: 'rHLEWRxRGiM',
        embedUrl: 'https://www.youtube.com/embed/rHLEWRxRGiM',
        summary: 'Extending the exact same basis-tracking intuition to 3D space with 3x3 matrices whose 3 columns track i-hat, j-hat, and k-hat.'
      }
    ]
  },
  overview:
    'If there is one chapter that permanently rewires how you see matrices in computer graphics, physics, and machine learning, this is it. Following 3Blue1Brown Chapters 3, 4, and 5, you will stop viewing a matrix as a static spreadsheet of numbers and start viewing it as a physical transformation of space. You will see why the columns of a matrix are literally the landing coordinates of the basis vectors, why multiplying two matrices corresponds to applying one transformation after another from right to left, why matrix multiplication is non-commutative (AB != BA), and how Homogeneous Coordinates (3x3 for 2D, 4x4 for 3D) allow After Effects, DaVinci Resolve Fusion, and GPUs to unify translation, rotation, and scale into a single matrix pipeline.',
  learningObjectives: [
    'Test whether a geometric transformation is linear using the two algebraic axioms T(u + v) = T(u) + T(v) and T(c*v) = c*T(v) and the two visual rules (grid lines remain parallel and evenly spaced; the origin remains fixed).',
    'Construct any 2x2 or 3x3 transformation matrix directly from geometry by recording where the basis vectors i-hat, j-hat (and k-hat) land, and compute A*v as a linear combination of the columns of A.',
    'Compute matrix products B*A as right-to-left composition of transformations, prove geometrically and algebraically why AB != BA in general while (AB)C = A(BC) holds, and track determinant area scaling.',
    'Build 3x3 (2D) and 4x4 (3D) Homogeneous Coordinate matrices to unify translation with rotation, scale, and shear—specifically mastering the After Effects Anchor-Point transform chain T(pos) * R(theta) * S(sx, sy) * T(-anchor).'
  ],
  sections: [
    {
      id: 'ch07-sec01',
      title: '1. What Makes a Transformation "Linear"? Grid Lines & Basis Columns',
      summary: 'Why keeping grid lines parallel and evenly spaced with the origin fixed lets you predict where every vector in the universe lands using just four numbers.',
      paragraphs: [
        'In mathematics, a transformation $T: \\mathbb{R}^n \\to \\mathbb{R}^n$ is simply a function that takes in an input vector $\\vec{v}$ and moves it to an output vector $T(\\vec{v})$. Instead of imagining a single arrow moving in isolation, imagine every point in 2D space moving simultaneously so that the entire coordinate grid warps into a new grid. Arbitrary transformations can bend lines into wavy curves, twisted spirals, or teardrops—which are difficult to compute. Linear Algebra restricts our attention to the special family of Linear Transformations.',
        'Visually, a transformation is linear if and only if it obeys two geometric rules: (1) All lines must remain straight lines without curving, so grid lines remain parallel and evenly spaced; and (2) The origin $(0,0)$ must remain fixed in place ($T(\\vec{0}) = \\vec{0}$). Algebraically, these two visual rules are identical to preserving vector addition and scalar multiplication: $T(\\vec{u} + \\vec{v}) = T(\\vec{u}) + T(\\vec{v})$ (Additivity) and $T(c\\vec{v}) = cT(\\vec{v})$ (Homogeneity).',
        'Here is the miracle of linearity: if a vector starts at $\\vec{v} = x\\hat{i} + y\\hat{j}$, then because grid lines remain parallel and evenly spaced, the transformed vector MUST land at $x$ times the new $\\hat{i}$ plus $y$ times the new $\\hat{j}$: $T(\\vec{v}) = xT(\\hat{i}) + yT(\\hat{j})$! That means you only need to record two vectors—where green $\\hat{i}$ lands, say $\\begin{bmatrix} a \\\\ c \\end{bmatrix}$, and where red $\\hat{j}$ lands, say $\\begin{bmatrix} b \\\\ d \\end{bmatrix}$. Packaging those two landing vectors side-by-side as columns creates a $2\\times 2$ matrix $A = \\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}$, and multiplying $A\\vec{v}$ is nothing more than scaling those two columns by $x$ and $y$!'
      ],
      keyFormulas: [
        {
          label: 'The Two Axioms of Linearity',
          latex: 'T(\\vec{u} + \\vec{v}) = T(\\vec{u}) + T(\\vec{v}) \\quad \\text{and} \\quad T(c\\vec{v}) = cT(\\vec{v}) \\implies T(\\vec{0}) = \\vec{0}',
          explanation: 'Preserving vector addition and scalar multiplication forces grid lines to stay parallel and evenly spaced with the origin fixed.'
        },
        {
          label: '2x2 Matrix as Transformed Basis Columns & Matrix-Vector Product',
          latex: 'A = \\begin{bmatrix} \\vert & \\vert \\\\ T(\\hat{i}) & T(\\hat{j}) \\\\ \\vert & \\vert \\end{bmatrix} = \\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix} \\implies A\\begin{bmatrix} x \\\\ y \\end{bmatrix} = x\\begin{bmatrix} a \\\\ c \\end{bmatrix} + y\\begin{bmatrix} b \\\\ d \\end{bmatrix} = \\begin{bmatrix} ax + by \\\\ cx + dy \\end{bmatrix}',
          explanation: 'Column 1 is where i-hat lands; Column 2 is where j-hat lands. Multiplying A*v combines those columns using the original scalars x and y.'
        }
      ],
      realWorldCallout: {
        domain: '2D Image Warping, Sprite Engines & Font Outlines',
        headline: 'Every 2D Rotation, Shear, Scale, or Reflection Is a 4-Float Matrix',
        body: 'When a 2D renderer or PostScript/TrueType font engine italicizes text (horizontal shear), scales a UI element, or rotates a vector icon, it applies a 2x2 matrix to every Bezier control vertex. Because linear transformations preserve straight lines and ratios along lines, midpoints stay midpoints and parallel strokes stay parallel.'
      },
      interactivePrompt: 'In Tab 1 of the Matrix Transform Lab above, drag the green T(î) handle and red T(ĵ) handle or scrub the Animation Slider t from 0 to 1 to watch how the entire grid follows the two basis columns.'
    },
    {
      id: 'ch07-sec02',
      title: '2. The Classic 2D Matrix Zoo: Rotation, Shear, Scale, Reflection & Collapse',
      summary: 'Deriving any 2x2 transformation matrix in five seconds without memorizing formulas—just ask where (1,0) and (0,1) go.',
      paragraphs: [
        'Instead of memorizing tables of matrix formulas, you can derive any 2D matrix on the spot by asking two questions: "Where does $\\hat{i} = (1,0)$ land?" (write that as Column 1) and "Where does $\\hat{j} = (0,1)$ land?" (write that as Column 2). For example, to rotate the plane counterclockwise by $90^\\circ$, $\\hat{i}=(1,0)$ rotates up to $(0, 1)$ and $\\hat{j}=(0,1)$ rotates left to $(-1, 0)$, giving $R_{90^\\circ} = \\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix}$. More generally, rotating by an arbitrary angle $\\theta$ sends $\\hat{i}$ to $(\\cos\\theta, \\sin\\theta)$ and sends $\\hat{j}$ to $(-\\sin\\theta, \\cos\\theta)$, giving the universal 2D rotation matrix $R(\\theta)$.',
        'What about a Horizontal Shear (like italicizing a letter)? The floor $\\hat{i} = (1,0)$ stays fixed at $(1,0)$, while the vertical post $\\hat{j} = (0,1)$ leans sideways to $(k, 1)$, giving $S_{\\text{shear}} = \\begin{bmatrix} 1 & k \\\\ 0 & 1 \\end{bmatrix}$. A Reflection across the diagonal line $y = x$ simply swaps $\\hat{i}$ and $\\hat{j}$, giving $\\begin{bmatrix} 0 & 1 \\\\ 1 & 0 \\end{bmatrix}$.',
        'Notice what happens to the unit square formed by $\\hat{i}$ and $\\hat{j}$ under any matrix $A = \\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}$: its area scales by the Determinant $\\det(A) = ad - bc$. If $\\det(A) < 0$ (as in a reflection), space flips over like turning a sheet of paper upside down, reversing orientation. And if the two columns are linearly dependent ($ad - bc = 0$), the entire 2D plane squishes flat onto a 1D line or a 0D point—a Singular Collapse from which no inverse matrix can ever recover the lost dimension!'
      ],
      keyFormulas: [
        {
          label: 'Counterclockwise 2D Rotation Matrix R(theta)',
          latex: 'R(\\theta) = \\begin{bmatrix} \\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta \\end{bmatrix}, \\qquad \\det(R(\\theta)) = \\cos^2\\theta + \\sin^2\\theta = 1',
          explanation: 'Column 1 is i-hat rotated by theta; Column 2 is j-hat rotated by theta. Area and lengths are preserved.'
        },
        {
          label: 'Horizontal Shear & Non-Uniform Scale Matrices',
          latex: '\\text{Shear}_x(k) = \\begin{bmatrix} 1 & k \\\\ 0 & 1 \\end{bmatrix}, \\qquad \\text{Scale}(s_x, s_y) = \\begin{bmatrix} s_x & 0 \\\\ 0 & s_y \\end{bmatrix}',
          explanation: 'A horizontal shear leaves i-hat untouched and tilts j-hat to (k, 1), preserving area (det = 1).'
        }
      ],
      realWorldCallout: {
        domain: 'DaVinci Resolve Color Matrix Mixers & Image Kernels',
        headline: 'Singular Matrices Destroy Information Permanently',
        body: 'If you apply a 2D transform with scaleY = 0 (or a color channel mixer matrix with det = 0 that maps all RGB vectors onto a monochrome gray line), the transformation is singular (Rank 1). Even if you add another transform node downstream, you can never un-flatten the lost axis without returning to the original un-transformed upstream source.'
      }
    },
    {
      id: 'ch07-sec03',
      title: '3. Matrix Multiplication as Composition ($BA \\neq AB$) & 3Blue1Brown Ch. 4',
      summary: 'Why multiplying two matrices means applying one transformation after another from right to left—and why order changes the outcome completely.',
      paragraphs: [
        'Often we want to apply one linear transformation—say a rotation $A$—and then immediately follow it with a second linear transformation—say a shear $B$. Combining two linear transformations in sequence always produces a single overall linear transformation, which we call the Composition product $B A$. Why is it written $BA$ instead of $AB$? Because function notation wraps outward from the vector on the right: in $B(A\\vec{v}) = (BA)\\vec{v}$, the matrix $A$ closest to $\\vec{v}$ acts FIRST, and $B$ acts SECOND. Always read matrix chains from right to left, just like $f(g(x))$!',
        'How do you compute the columns of the product $M = BA$ without rote memorization? Just track where $\\hat{i}$ and $\\hat{j}$ go! First, $A$ sends $\\hat{i}$ to Column 1 of $A$, which is $\\vec{a}_1 = \\begin{bmatrix} a_{11} \\\\ a_{21} \\end{bmatrix}$. Next, we apply matrix $B$ to that intermediate vector, so $\\hat{i}$ finally lands at $B\\vec{a}_1$. That means Column 1 of $BA$ is simply matrix $B$ times Column 1 of $A$, and Column 2 of $BA$ is matrix $B$ times Column 2 of $A$: $BA = \\begin{bmatrix} B\\vec{a}_1 & B\\vec{a}_2 \\end{bmatrix}$!',
        'Does order matter? Picture rotating space by $90^\\circ$ and then shearing horizontally ($BA$), versus shearing horizontally first and then rotating by $90^\\circ$ ($AB$). You can verify visually in Tab 2 of the Lab above that $\\hat{i}$ and $\\hat{j}$ land in completely different places! Thus Matrix Multiplication is NON-COMMUTATIVE ($AB \\neq BA$ in general). However, matrix multiplication IS Associative: $(CB)A = C(BA)$, because applying $A$, then $B$, then $C$ in that fixed chronological sequence moves every vector along the exact same 3-step trajectory regardless of how you parenthesize the matrices.'
      ],
      keyFormulas: [
        {
          label: 'Matrix Multiplication by Columns (Right-to-Left Composition)',
          latex: 'BA = B \\begin{bmatrix} \\vec{a}_1 & \\vec{a}_2 \\end{bmatrix} = \\begin{bmatrix} B\\vec{a}_1 & B\\vec{a}_2 \\end{bmatrix} = \\begin{bmatrix} b_{11} & b_{12} \\\\ b_{21} & b_{22} \\end{bmatrix} \\begin{bmatrix} a_{11} & a_{12} \\\\ a_{21} & a_{22} \\end{bmatrix} = \\begin{bmatrix} b_{11}a_{11} + b_{12}a_{21} & b_{11}a_{12} + b_{12}a_{22} \\\\ b_{21}a_{11} + b_{22}a_{21} & b_{21}a_{12} + b_{22}a_{22} \\end{bmatrix}',
          explanation: 'To find the j-th column of BA, multiply matrix B by the j-th column of A.'
        },
        {
          label: 'Non-Commutativity vs. Associativity',
          latex: 'AB \\neq BA \\; (\\text{in general}), \\qquad (CB)A = C(BA) \\; (\\text{always holds})',
          explanation: 'Changing the physical order of transformations changes the result, while grouping adjacent matrices in a fixed sequence does not.'
        }
      ],
      realWorldCallout: {
        domain: 'GPU Shader Pre-Multiplication Optimization',
        headline: 'Associativity Saves Billions of GPU Operations Per Frame',
        body: 'Suppose a 3D mesh has 1,000,000 vertices v_i and must pass through three 4x4 matrices: Model (A), View (B), and Projection (C). Computing C*(B*(A*v_i)) requires 3,000,000 matrix-vector multiplies. Thanks to associativity (CB)A = C(BA), the CPU multiplies M = C*B*A ONCE on the CPU, and the GPU executes only 1,000,000 multiplies M*v_i!'
      },
      interactivePrompt: 'Switch to Tab 2 (Composition Order B·A vs A·B) in the Matrix Transform Lab above and click "B · A · v" vs "A · B · v" to watch the 2-step animation prove non-commutativity.'
    },
    {
      id: 'ch07-sec04',
      title: '4. 3D Linear Transformations & Homogeneous Coordinates (AE / 3D Engines)',
      summary: 'Extending basis columns to 3x3 matrices in 3D—and using the w=1 homogeneous coordinate dimension so translation becomes matrix multiplication.',
      paragraphs: [
        'In 3Blue1Brown Chapter 5, everything we learned in 2D generalizes effortlessly to 3D space $\\mathbb{R}^3$. A 3D linear transformation is completely described by where the three standard basis vectors $\\hat{i} = (1,0,0)$, $\\hat{j} = (0,1,0)$, and $\\hat{k} = (0,0,1)$ land. Stacking their three 3D landing coordinates side-by-side gives a $3\\times 3$ matrix $A$, and multiplying $A\\vec{v}$ for $\\vec{v} = (x, y, z)$ computes $x\\,\\text{col}_1 + y\\,\\text{col}_2 + z\\,\\text{col}_3$. For instance, rotating 3D space around the $z$-axis (yaw/roll) leaves $\\hat{k} = (0,0,1)$ unchanged as the third column while rotating $\\hat{i}$ and $\\hat{j}$ in the $xy$-plane.',
        'However, there is one huge catch for game engines, After Effects, and DaVinci Fusion: pure $2\\times 2$ or $3\\times 3$ linear transformations MUST keep the origin $(0,0)$ fixed ($A\\vec{0} = \\vec{0}$)! That means a pure $2\\times 2$ matrix can rotate, scale, or shear a layer, but it can NEVER translate (shift) the layer across the screen by $(\\Delta x, \\Delta y)$. Translation $\\vec{v} \\mapsto \\vec{v} + \\vec{t}$ is an Affine Transformation, not a linear one in 2D.',
        'How do computer graphics engineers solve this? With a brilliant geometric trick called Homogeneous Coordinates: we lift every 2D point $(x, y)$ up onto the flat plane $w = 1$ in 3D space as $\\begin{bmatrix} x \\\\ y \\\\ 1 \\end{bmatrix}$ (and lift 3D points into 4D as $[x, y, z, 1]^T$). Now, a 3D shear of the $w=1$ plane slides points horizontally by $t_x$ and vertically by $t_y$ using a $3\\times 3$ translation matrix $T(t_x, t_y) = \\begin{bmatrix} 1 & 0 & t_x \\\\ 0 & 1 & t_y \\\\ 0 & 0 & 1 \\end{bmatrix}$! By embedding 2D rotations, scales, and translations into $3\\times 3$ homogeneous matrices, an entire chain of layer operations compiles down into a single $3\\times 3$ matrix multiplication.'
      ],
      keyFormulas: [
        {
          label: '3D Rotation Matrix Around the Z-Axis (3x3)',
          latex: 'R_z(\\theta) = \\begin{bmatrix} \\cos\\theta & -\\sin\\theta & 0 \\\\ \\sin\\theta & \\cos\\theta & 0 \\\\ 0 & 0 & 1 \\end{bmatrix}',
          explanation: 'Column 3 is [0, 0, 1]^T because the z-axis basis vector k-hat stays fixed during a z-axis rotation.'
        },
        {
          label: '2D Homogeneous Translation Matrix (3x3) & After Effects Layer Pipeline',
          latex: 'T(t_x, t_y)\\begin{bmatrix} x \\\\ y \\\\ 1 \\end{bmatrix} = \\begin{bmatrix} 1 & 0 & t_x \\\\ 0 & 1 & t_y \\\\ 0 & 0 & 1 \\end{bmatrix}\\begin{bmatrix} x \\\\ y \\\\ 1 \\end{bmatrix} = \\begin{bmatrix} x + t_x \\\\ y + t_y \\\\ 1 \\end{bmatrix}, \\qquad M_{\\text{AE}} = T(\\vec{p})\\, R(\\theta)\\, S(s_x, s_y)\\, T(-\\vec{a})',
          explanation: 'Appending w = 1 turns translation into a 3x3 matrix shear. Reading right-to-left: shift anchor point a to origin, scale, rotate, then move to composition position p.'
        }
      ],
      realWorldCallout: {
        domain: 'After Effects Layer Transform Order & DaVinci Fusion 3D',
        headline: 'How After Effects Computes Anchor Point, Scale, Rotation & Position',
        body: 'Every frame in After Effects, a 2D layer\'s local pixel (x, y) is multiplied by M = T(Position) * R(Rotation) * S(Scale) * T(-AnchorPoint). Reading right-to-left: first T(-AnchorPoint) moves the layer\'s anchor point to (0,0); second S(Scale) scales around that anchor; third R(Rotation) pivots around that anchor; finally T(Position) places the anchor at its World composition coordinates!'
      }
    }
  ],
  workedExamples: [
    {
      id: 'ch07-ex01',
      title: 'Building a 2x2 Matrix from Geometric Basis Rules & Computing A*v',
      sourceStyle: '3Blue1Brown Ch. 3 / MIT 18.06 Visual Derivation',
      problemStatement:
        'A 2D linear transformation $T$ stretches space horizontally by a factor of $2$, then shears space vertically so that the original vertical unit vector $\\hat{j} = (0, 1)$ stays at $(0, 1)$ while the stretched horizontal vector lands at $(2, 1)$. Write the $2\\times 2$ matrix $A$ for $T$, and find where the vector $\\vec{v} = \\begin{bmatrix} 3 \\\\ -2 \\end{bmatrix}$ lands.',
      givenData: [
        '$T(\\hat{i}) = \\begin{bmatrix} 2 \\\\ 1 \\end{bmatrix}$',
        '$T(\\hat{j}) = \\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix}$',
        'Input vector: $\\vec{v} = 3\\hat{i} - 2\\hat{j} = \\begin{bmatrix} 3 \\\\ -2 \\end{bmatrix}$'
      ],
      steps: [
        {
          stepTitle: 'Step 1 — Pack the Transformed Basis Vectors into Columns',
          explanation:
            'Column 1 of $A$ is $T(\\hat{i})$ and Column 2 of $A$ is $T(\\hat{j})$.',
          latex: 'A = \\begin{bmatrix} \\vert & \\vert \\\\ T(\\hat{i}) & T(\\hat{j}) \\\\ \\vert & \\vert \\end{bmatrix} = \\begin{bmatrix} 2 & 0 \\\\ 1 & 1 \\end{bmatrix}'
        },
        {
          stepTitle: 'Step 2 — Compute A*v as a Linear Combination of Columns',
          explanation:
            'Because $\\vec{v} = 3\\hat{i} - 2\\hat{j}$, linearity guarantees $A\\vec{v} = 3\\,\\text{col}_1(A) - 2\\,\\text{col}_2(A)$.',
          latex: 'A\\vec{v} = 3\\begin{bmatrix} 2 \\\\ 1 \\end{bmatrix} + (-2)\\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix} = \\begin{bmatrix} 6 \\\\ 3 \\end{bmatrix} + \\begin{bmatrix} 0 \\\\ -2 \\end{bmatrix} = \\begin{bmatrix} 6 \\\\ 1 \\end{bmatrix}'
        },
        {
          stepTitle: 'Step 3 — Cross-Check with Row-by-Column Dot Product & Determinant',
          explanation:
            'Row 1 dot $\\vec{v} = 2(3) + 0(-2) = 6$; Row 2 dot $\\vec{v} = 1(3) + 1(-2) = 1$. The unit square area scales by $\\det(A) = (2)(1) - (0)(1) = 2$.',
          latex: '\\det(A) = 2(1) - 0(1) = 2, \\qquad A\\vec{v} = \\begin{bmatrix} 6 \\\\ 1 \\end{bmatrix}'
        }
      ],
      finalAnswer: 'A = [[2, 0], [1, 1]] and A*v = [6, 1]^T.',
      takeaway: 'Whenever a problem tells you where (1,0) and (0,1) go, you already have the two columns of the matrix.'
    },
    {
      id: 'ch07-ex02',
      title: 'Proving Non-Commutativity: Rotate-Then-Shear (BA) vs. Shear-Then-Rotate (AB)',
      sourceStyle: '3Blue1Brown Ch. 4 Composition Walkthrough',
      problemStatement:
        'Let $A = \\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix}$ be a $90^\\circ$ counterclockwise rotation and $B = \\begin{bmatrix} 1 & 1 \\\\ 0 & 1 \\end{bmatrix}$ be a horizontal shear. Compute both composition products $BA$ (rotate first, then shear) and $AB$ (shear first, then rotate) and verify that $BA \\neq AB$.',
      givenData: [
        'Rotation $A = \\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix}$',
        'Shear $B = \\begin{bmatrix} 1 & 1 \\\\ 0 & 1 \\end{bmatrix}$'
      ],
      steps: [
        {
          stepTitle: 'Step 1 — Compute BA (Apply Rotation A First, Then Shear B)',
          explanation:
            'Apply $B$ to Column 1 of $A$, $\\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix}$, and to Column 2 of $A$, $\\begin{bmatrix} -1 \\\\ 0 \\end{bmatrix}$.',
          latex: 'BA = \\begin{bmatrix} 1 & 1 \\\\ 0 & 1 \\end{bmatrix}\\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix} = \\begin{bmatrix} 1(0)+1(1) & 1(-1)+1(0) \\\\ 0(0)+1(1) & 0(-1)+1(0) \\end{bmatrix} = \\begin{bmatrix} 1 & -1 \\\\ 1 & 0 \\end{bmatrix}'
        },
        {
          stepTitle: 'Step 2 — Compute AB (Apply Shear B First, Then Rotation A)',
          explanation:
            'Now apply $A$ to Column 1 of $B$, $\\begin{bmatrix} 1 \\\\ 0 \\end{bmatrix}$, and to Column 2 of $B$, $\\begin{bmatrix} 1 \\\\ 1 \\end{bmatrix}$.',
          latex: 'AB = \\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix}\\begin{bmatrix} 1 & 1 \\\\ 0 & 1 \\end{bmatrix} = \\begin{bmatrix} 0(1)+(-1)(0) & 0(1)+(-1)(1) \\\\ 1(1)+0(0) & 1(1)+0(1) \\end{bmatrix} = \\begin{bmatrix} 0 & -1 \\\\ 1 & 1 \\end{bmatrix}'
        },
        {
          stepTitle: 'Step 3 — CompareWhere i-hat Lands Under Both',
          explanation:
            'Under $BA$, $\\hat{i}$ rotates up to $(0,1)$ and then gets sheared right to $(1,1)$. Under $AB$, $\\hat{i}=(1,0)$ is unaffected by the horizontal shear and then rotates up to $(0,1)$.',
          latex: 'BA = \\begin{bmatrix} 1 & -1 \\\\ 1 & 0 \\end{bmatrix} \\neq AB = \\begin{bmatrix} 0 & -1 \\\\ 1 & 1 \\end{bmatrix}'
        }
      ],
      finalAnswer: 'BA = [[1, -1], [1, 0]] whereas AB = [[0, -1], [1, 1]], proving BA != AB.',
      takeaway: 'In matrix composition, the matrix on the RIGHT acts first on the vector.'
    },
    {
      id: 'ch07-ex03',
      title: 'After Effects 3x3 Homogeneous Rotation Around an Anchor Point',
      sourceStyle: 'Computer Graphics & Motion Engine Architecture',
      problemStatement:
        'An After Effects layer has its Anchor Point at $\\vec{a} = (10, 5)$ and is rotated by $90^\\circ$ counterclockwise in place (so its Position equals $(10, 5)$ and Scale is $100\\%$). Construct the $3\\times 3$ homogeneous composite matrix $M = T(10, 5)\\, R(90^\\circ)\\, T(-10, -5)$ and find where the pixel corner $\\vec{p} = (14, 5)$ lands.',
      givenData: [
        'Anchor point $\\vec{a} = (10, 5)$',
        'Rotation $\\theta = 90^\\circ \\implies R(90^\\circ) = \\begin{bmatrix} 0 & -1 & 0 \\\\ 1 & 0 & 0 \\\\ 0 & 0 & 1 \\end{bmatrix}$',
        'Test vertex $\\vec{p} = (14, 5) \\implies \\text{homogeneous } \\tilde{p} = [14, 5, 1]^T$'
      ],
      steps: [
        {
          stepTitle: 'Step 1 — Write the Three 3x3 Homogeneous Matrices (Right-to-Left)',
          explanation:
            'First $T(-10, -5)$ shifts the anchor to $(0,0)$; second $R(90^\\circ)$ rotates around $(0,0)$; third $T(10, 5)$ moves the anchor back to $(10, 5)$.',
          latex: 'M = \\begin{bmatrix} 1 & 0 & 10 \\\\ 0 & 1 & 5 \\\\ 0 & 0 & 1 \\end{bmatrix} \\begin{bmatrix} 0 & -1 & 0 \\\\ 1 & 0 & 0 \\\\ 0 & 0 & 1 \\end{bmatrix} \\begin{bmatrix} 1 & 0 & -10 \\\\ 0 & 1 & -5 \\\\ 0 & 0 & 1 \\end{bmatrix}'
        },
        {
          stepTitle: 'Step 2 — Multiply R(90) * T(-10, -5) First',
          explanation:
            'Rotating the translation column $(-10, -5)$ by $90^\\circ$ yields $(5, -10)$.',
          latex: 'R(90^\\circ)\\,T(-10,-5) = \\begin{bmatrix} 0 & -1 & 5 \\\\ 1 & 0 & -10 \\\\ 0 & 0 & 1 \\end{bmatrix}'
        },
        {
          stepTitle: 'Step 3 — Multiply by T(10, 5) and Transform Vertex (14, 5)',
          explanation:
            'Adding $(10, 5)$ to the translation column gives $(15, -5)$. Now multiply $M$ by $[14, 5, 1]^T$.',
          latex: 'M = \\begin{bmatrix} 0 & -1 & 15 \\\\ 1 & 0 & -5 \\\\ 0 & 0 & 1 \\end{bmatrix} \\implies M\\begin{bmatrix} 14 \\\\ 5 \\\\ 1 \\end{bmatrix} = \\begin{bmatrix} 0(14) - 1(5) + 15 \\\\ 1(14) + 0(5) - 5 \\\\ 1 \\end{bmatrix} = \\begin{bmatrix} 10 \\\\ 9 \\\\ 1 \\end{bmatrix}'
        }
      ],
      finalAnswer: 'M = [[0, -1, 15], [1, 0, -5], [0, 0, 1]], sending pixel (14, 5) (4 units right of the anchor) to (10, 9) (4 units above the anchor).',
      takeaway: 'Every rotation around an arbitrary pivot point a is a 3-step sandwich: T(a) * R(theta) * T(-a).'
    },
    {
      id: 'ch07-ex04',
      title: '3D Linear Transformation: Composing Yaw and Pitch Basis Columns',
      sourceStyle: '3Blue1Brown Ch. 5 / 3D Camera Transform Drill',
      problemStatement:
        'A 3D linear transformation $A$ rotates $\\mathbb{R}^3$ by $90^\\circ$ around the $z$-axis (sending $\\hat{i} \\to (0,1,0)$, $\\hat{j} \\to (-1,0,0)$, $\\hat{k} \\to (0,0,1)$). Write the $3\\times 3$ matrix $A$ and compute where the 3D camera vector $\\vec{v} = (2, 3, 5)$ lands.',
      givenData: [
        '$T(\\hat{i}) = (0, 1, 0)^T$, $T(\\hat{j}) = (-1, 0, 0)^T$, $T(\\hat{k}) = (0, 0, 1)^T$',
        'Input 3D vector: $\\vec{v} = (2, 3, 5)^T$'
      ],
      steps: [
        {
          stepTitle: 'Step 1 — Assemble the 3x3 Matrix from the Three Basis Columns',
          explanation:
            'Place $T(\\hat{i})$, $T(\\hat{j})$, and $T(\\hat{k})$ as Columns 1, 2, and 3.',
          latex: 'A = \\begin{bmatrix} 0 & -1 & 0 \\\\ 1 & 0 & 0 \\\\ 0 & 0 & 1 \\end{bmatrix}'
        },
        {
          stepTitle: 'Step 2 — Multiply A*v via Column Combination',
          explanation:
            'Scale the three columns by $x=2, y=3, z=5$ and sum.',
          latex: 'A\\vec{v} = 2\\begin{bmatrix} 0 \\\\ 1 \\\\ 0 \\end{bmatrix} + 3\\begin{bmatrix} -1 \\\\ 0 \\\\ 0 \\end{bmatrix} + 5\\begin{bmatrix} 0 \\\\ 0 \\\\ 1 \\end{bmatrix} = \\begin{bmatrix} -3 \\\\ 2 \\\\ 5 \\end{bmatrix}'
        }
      ],
      finalAnswer: 'A*v = (-3, 2, 5).',
      takeaway: 'In 3D, a rotation around any coordinate axis leaves that axis\'s basis column untouched as the standard unit column.'
    }
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'C++20 Mat2, Mat3 Homogeneous Pipeline & Operator* Engine',
      filename: 'matrix_transforms.cpp',
      code: `#include <iostream>
#include <array>
#include <cmath>
#include <iomanip>

struct Vec2 { double x, y; };

// 3x3 Homogeneous Matrix for 2D Affine Transforms (Row-Major)
struct Mat3 {
    std::array<std::array<double, 3>, 3> m{};

    static Mat3 identity() {
        return {{{1, 0, 0}, {0, 1, 0}, {0, 0, 1}}};
    }

    static Mat3 translate(double tx, double ty) {
        return {{{1, 0, tx}, {0, 1, ty}, {0, 0, 1}}};
    }

    static Mat3 scale(double sx, double sy) {
        return {{{sx, 0, 0}, {0, sy, 0}, {0, 0, 1}}};
    }

    static Mat3 rotateDeg(double deg) {
        double r = deg * M_PI / 180.0;
        double c = std::cos(r), s = std::sin(r);
        return {{{c, -s, 0}, {s, c, 0}, {0, 0, 1}}};
    }

    // Matrix Composition: (this * rhs) applies rhs FIRST, then this SECOND
    Mat3 operator*(const Mat3& rhs) const {
        Mat3 out{};
        for (int r = 0; r < 3; ++r)
            for (int c = 0; c < 3; ++c)
                for (int k = 0; k < 3; ++k)
                    out.m[r][c] += m[r][k] * rhs.m[k][c];
        return out;
    }

    Vec2 transformPoint(Vec2 p) const {
        return {
            m[0][0] * p.x + m[0][1] * p.y + m[0][2] * 1.0,
            m[1][0] * p.x + m[1][1] * p.y + m[1][2] * 1.0
        };
    }
};

int main() {
    // After Effects Layer Transform: Position=(100, 50), Anchor=(10, 5), Scale=(2, 2), Rot=90 deg
    Mat3 aeMatrix = Mat3::translate(100, 50)
                  * Mat3::rotateDeg(90)
                  * Mat3::scale(2.0, 2.0)
                  * Mat3::translate(-10, -5);

    Vec2 pixel{14.0, 5.0};
    Vec2 worldPos = aeMatrix.transformPoint(pixel);
    std::cout << std::fixed << std::setprecision(2);
    std::cout << "Local pixel (14, 5) -> World composition (" << worldPos.x << ", " << worldPos.y << ")\\n";
    return 0;
}`,
      compilerNotes: 'Compile with: g++ -std=c++20 -O2 matrix_transforms.cpp -o matrix_transforms',
      annotations: [
        {
          lines: '16-28',
          title: '3x3 Homogeneous Factory Builders',
          explanation: 'Embedding 2D translation into column 3 ([tx, ty, 1]^T) allows translation to be multiplied alongside 2x2 rotation and scaling.'
        },
        {
          lines: '48-52',
          title: 'Right-to-Left After Effects Transform Chain',
          explanation: 'Because operator* associates cleanly, T(pos) * R(90) * S(2,2) * T(-anchor) pre-compiles all four steps into a single 3x3 matrix.'
        }
      ]
    },
    {
      language: 'python',
      label: 'Python 3.12 Matrix Composition Verifier (BA != AB) & Homogeneous Layer Engine',
      filename: 'matrix_transforms.py',
      code: `import math

Mat3 = list[list[float]]

def mat3_mul(B: Mat3, A: Mat3) -> Mat3:
    """Computes matrix composition B * A (applies A first, then B)."""
    return [
        [sum(B[r][k] * A[k][c] for k in range(3)) for c in range(3)]
        for r in range(3)
    ]

def apply_mat3(M: Mat3, x: float, y: float) -> tuple[float, float]:
    """Multiplies M by homogeneous point [x, y, 1]^T."""
    nx = M[0][0] * x + M[0][1] * y + M[0][2]
    ny = M[1][0] * x + M[1][1] * y + M[1][2]
    return (round(nx, 4), round(ny, 4))

def build_ae_layer_matrix(pos: tuple[float, float],
                          anchor: tuple[float, float],
                          rot_deg: float,
                          scale: tuple[float, float]) -> Mat3:
    rad = math.radians(rot_deg)
    c, s = math.cos(rad), math.sin(rad)
    T_neg_a = [[1, 0, -anchor[0]], [0, 1, -anchor[1]], [0, 0, 1]]
    S       = [[scale[0], 0, 0],   [0, scale[1], 0],   [0, 0, 1]]
    R       = [[c, -s, 0],         [s, c, 0],          [0, 0, 1]]
    T_pos   = [[1, 0, pos[0]],     [0, 1, pos[1]],     [0, 0, 1]]
    return mat3_mul(T_pos, mat3_mul(R, mat3_mul(S, T_neg_a)))

if __name__ == "__main__":
    M = build_ae_layer_matrix(pos=(100, 50), anchor=(10, 5), rot_deg=90, scale=(2, 2))
    print("Anchor point (10, 5) maps to:", apply_mat3(M, 10, 5))
    print("Vertex (14, 5) maps to:", apply_mat3(M, 14, 5))`,
      compilerNotes: 'Run with: python3 matrix_transforms.py',
      annotations: [
        {
          lines: '5-10',
          title: '3x3 Matrix Composition Product',
          explanation: 'Each entry (r, c) of B*A is the inner product of row r of B with column c of A.'
        },
        {
          lines: '18-28',
          title: 'After Effects Anchor-Point Invariant',
          explanation: 'Notice that when (x, y) == anchor, T(-anchor) maps it to (0, 0), which stays at (0, 0) through S and R, and then T(pos) places it at pos!'
        }
      ]
    }
  ],
  practiceQuestions: [
    {
      id: 'ch07-q01',
      number: 1,
      title: 'Reading a 2x2 Matrix from Transformed Basis Vectors',
      category: 'Basis Columns',
      prompt:
        'A 2D linear transformation sends $\\hat{i} = (1, 0)$ to $(3, -1)$ and sends $\\hat{j} = (0, 1)$ to $(2, 4)$. Using the matrix $A$ formed by these basis columns, where does the input vector $\\vec{v} = \\begin{bmatrix} 2 \\\\ 1 \\end{bmatrix}$ land? Enter your answer in $(x, y)$ format.',
      placeholder: 'e.g. (8, 2)',
      expectedKeywords: ['8', '2'],
      acceptedAnswers: ['(8, 2)', '(8,2)', '[8, 2]', '[8,2]', '8, 2', '8,2'],
      hint1: {
        title: 'Hint 1 — Use the Column-Combination Recipe',
        nudge: 'You do not even need to write out row dot products: A*(2i + 1j) is simply 2 * T(i) + 1 * T(j). Or enter Col 1 = [3, -1] and Col 2 = [2, 4] in Tab 1 of the Matrix Transform Lab.',
        labActionLabel: 'Visualize Column Recipe in Lab'
      },
      hint2: {
        title: 'Hint 2 — Compute 2*(3, -1) + 1*(2, 4)',
        skeleton: '$A\\vec{v} = 2\\begin{bmatrix} 3 \\\\ -1 \\end{bmatrix} + 1\\begin{bmatrix} 2 \\\\ 4 \\end{bmatrix} = ?$',
        latex: '\\begin{bmatrix} 6 \\\\ -2 \\end{bmatrix} + \\begin{bmatrix} 2 \\\\ 4 \\end{bmatrix} = \\begin{bmatrix} 8 \\\\ 2 \\end{bmatrix}'
      },
      fullSolution: {
        explanation:
          'Since T(i) = (3, -1) and T(j) = (2, 4), the vector v = (2, 1) lands at 2*(3, -1) + 1*(2, 4) = (6 + 2, -2 + 4) = (8, 2).',
        latex: '\\begin{bmatrix} 3 & 2 \\\\ -1 & 4 \\end{bmatrix}\\begin{bmatrix} 2 \\\\ 1 \\end{bmatrix} = \\begin{bmatrix} 8 \\\\ 2 \\end{bmatrix}',
        finalValue: '(8, 2)'
      }
    },
    {
      id: 'ch07-q02',
      number: 2,
      title: 'Testing Linearity Axioms: Why Translation in R^2 Is Not Linear',
      category: 'Linearity Axioms',
      prompt:
        'A transformation $T: \\mathbb{R}^2 \\to \\mathbb{R}^2$ is defined by $T(x, y) = (x + 4, y - 1)$. To be a true linear transformation, $T(0, 0)$ would have to equal $(0, 0)$. What vector does $T(0, 0)$ actually equal here?',
      placeholder: 'e.g. (4, -1)',
      expectedKeywords: ['4', '-1'],
      acceptedAnswers: ['(4, -1)', '(4,-1)', '[4, -1]', '[4,-1]', '4, -1', '4,-1'],
      hint1: {
        title: 'Hint 1 — Evaluate T at the Origin (0, 0)',
        nudge: 'Every linear transformation must keep the origin fixed in place: T(0) = 0. Plug x = 0, y = 0 into T(x, y).'
      },
      hint2: {
        title: 'Hint 2 — Substitute x = 0, y = 0',
        skeleton: '$T(0, 0) = (0 + 4,\\; 0 - 1) = ?$',
        latex: 'T(0, 0) = (4, -1) \\neq (0, 0)'
      },
      fullSolution: {
        explanation:
          'Plugging in (0, 0) gives T(0, 0) = (4, -1) != (0, 0), proving that a 2D translation is an affine transformation rather than a linear transformation in R^2.',
        latex: 'T(0, 0) = (4, -1)',
        finalValue: '(4, -1)'
      }
    },
    {
      id: 'ch07-q03',
      number: 3,
      title: 'Matrix Composition Order: Applying A First, Then B (BA*v)',
      category: 'Matrix Composition',
      prompt:
        'Suppose we first apply a $90^\\circ$ counterclockwise rotation $A = \\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix}$ to the basis vector $\\hat{i} = (1, 0)$, and second apply a horizontal shear $B = \\begin{bmatrix} 1 & 2 \\\\ 0 & 1 \\end{bmatrix}$. Where does $\\hat{i}$ finally land (i.e., what is Column 1 of the composite matrix $BA$)? Enter in $(x, y)$ format.',
      placeholder: 'e.g. (2, 1)',
      expectedKeywords: ['2', '1'],
      acceptedAnswers: ['(2, 1)', '(2,1)', '[2, 1]', '[2,1]', '2, 1', '2,1'],
      hint1: {
        title: 'Hint 1 — Step Through the Two Transformations in Order',
        nudge: 'Step 1: Where does A send i-hat = (1, 0)? Step 2: Multiply matrix B by that intermediate vector!',
        labActionLabel: 'Watch 2-Step Composition in Tab 2'
      },
      hint2: {
        title: 'Hint 2 — Compute B * (A * i-hat)',
        skeleton: 'Step 1: $A\\hat{i} = \\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix}$. Step 2: $B\\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix} = \\begin{bmatrix} 1 & 2 \\\\ 0 & 1 \\end{bmatrix}\\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix} = ?$',
        latex: '\\begin{bmatrix} 1 & 2 \\\\ 0 & 1 \\end{bmatrix}\\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix} = \\begin{bmatrix} 2 \\\\ 1 \\end{bmatrix}'
      },
      fullSolution: {
        explanation:
          'First, rotation A maps i-hat = (1, 0) to (0, 1). Second, horizontal shear B maps (0, 1) to Column 2 of B, which is (2, 1).',
        latex: 'B(A\\hat{i}) = \\begin{bmatrix} 1 & 2 \\\\ 0 & 1 \\end{bmatrix}\\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix} = \\begin{bmatrix} 2 \\\\ 1 \\end{bmatrix}',
        finalValue: '(2, 1)'
      }
    },
    {
      id: 'ch07-q04',
      number: 4,
      title: 'Reversing the Composition Order: Applying B First, Then A (AB*i)',
      category: 'Non-Commutativity',
      prompt:
        'Using the exact same matrices from Question 3—rotation $A = \\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix}$ and horizontal shear $B = \\begin{bmatrix} 1 & 2 \\\\ 0 & 1 \\end{bmatrix}$—where does $\\hat{i} = (1, 0)$ land if you instead apply the shear $B$ FIRST and the rotation $A$ SECOND ($AB\\hat{i}$)? Enter in $(x, y)$ format.',
      placeholder: 'e.g. (0, 1)',
      expectedKeywords: ['0', '1'],
      acceptedAnswers: ['(0, 1)', '(0,1)', '[0, 1]', '[0,1]', '0, 1', '0,1'],
      hint1: {
        title: 'Hint 1 — Notice What Horizontal Shear B Does to i-hat',
        nudge: 'Does a horizontal shear B = [[1, 2], [0, 1]] move i-hat = (1, 0) at all? Then rotate that result by 90 degrees.'
      },
      hint2: {
        title: 'Hint 2 — Compute A * (B * i-hat)',
        skeleton: 'Step 1: $B\\hat{i} = \\begin{bmatrix} 1 \\\\ 0 \\end{bmatrix}$. Step 2: $A\\begin{bmatrix} 1 \\\\ 0 \\end{bmatrix} = ?$',
        latex: 'A(B\\hat{i}) = \\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix}\\begin{bmatrix} 1 \\\\ 0 \\end{bmatrix} = \\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix}'
      },
      fullSolution: {
        explanation:
          'First, horizontal shear B leaves i-hat = (1, 0) unchanged at (1, 0). Second, rotation A maps (1, 0) to (0, 1). Comparing Q3 (2, 1) with Q4 (0, 1) proves BA != AB!',
        latex: 'A(B\\hat{i}) = \\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix} \\neq B(A\\hat{i}) = \\begin{bmatrix} 2 \\\\ 1 \\end{bmatrix}',
        finalValue: '(0, 1)'
      }
    },
    {
      id: 'ch07-q05',
      number: 5,
      title: 'Area Scaling Factor (Determinant) of a Composite Matrix',
      category: 'Determinant & Area',
      prompt:
        'Suppose a transformation $A$ scales 2D areas by $\\det(A) = 3$, and a second transformation $B$ scales 2D areas by $\\det(B) = 4$. By what factor does the composite transformation $BA$ scale the area of the unit square (i.e., what is $\\det(BA)$)?',
      placeholder: 'Enter numerical factor',
      expectedKeywords: ['12'],
      acceptedAnswers: ['12', '12.0'],
      hint1: {
        title: 'Hint 1 — Think About Sequential Area Scaling',
        nudge: 'If a 1x1 unit square first triples in area under A, and then quadruples in area under B, what is its final area?'
      },
      hint2: {
        title: 'Hint 2 — Multiplicative Property of Determinants',
        skeleton: '$\\det(BA) = \\det(B)\\cdot\\det(A) = 4 \\times 3 = ?$',
        latex: '\\det(BA) = \\det(B)\\det(A) = 12'
      },
      fullSolution: {
        explanation:
          'Because determinants measure area scaling factors, composing two transformations multiplies their area scaling factors: det(BA) = det(B) * det(A) = 4 * 3 = 12.',
        latex: '\\det(BA) = \\det(B)\\det(A) = 4 \\times 3 = 12',
        finalValue: '12'
      }
    },
    {
      id: 'ch07-q06',
      number: 6,
      title: '3x3 Homogeneous Translation + Scaling Matrix Evaluation',
      category: 'Homogeneous Coordinates',
      prompt:
        'Evaluate the 2D homogeneous transformation $\\begin{bmatrix} 2 & 0 & 5 \\\\ 0 & 3 & -2 \\\\ 0 & 0 & 1 \\end{bmatrix} \\begin{bmatrix} 4 \\\\ 2 \\\\ 1 \\end{bmatrix}$ and enter the resulting 2D point $(x, y)$.',
      placeholder: 'e.g. (13, 4)',
      expectedKeywords: ['13', '4'],
      acceptedAnswers: ['(13, 4)', '(13,4)', '[13, 4]', '[13,4]', '13, 4', '13,4'],
      hint1: {
        title: 'Hint 1 — Scale by (2, 3) and Translate by (5, -2)',
        nudge: 'Notice the top-left 2x2 block scales x by 2 and y by 3, while the 3rd column adds the translation (+5, -2) because w = 1.'
      },
      hint2: {
        title: 'Hint 2 — Compute Row Dot Products',
        skeleton: '$x\' = 2(4) + 0(2) + 5(1) = ? \\quad y\' = 0(4) + 3(2) + (-2)(1) = ?$',
        latex: 'x\' = 8 + 5 = 13, \\qquad y\' = 6 - 2 = 4'
      },
      fullSolution: {
        explanation:
          'Multiplying the 3x3 homogeneous matrix by [4, 2, 1]^T yields x\' = 2(4) + 5(1) = 13 and y\' = 3(2) - 2(1) = 4.',
        latex: '\\begin{bmatrix} 2 & 0 & 5 \\\\ 0 & 3 & -2 \\\\ 0 & 0 & 1 \\end{bmatrix}\\begin{bmatrix} 4 \\\\ 2 \\\\ 1 \\end{bmatrix} = \\begin{bmatrix} 13 \\\\ 4 \\\\ 1 \\end{bmatrix}',
        finalValue: '(13, 4)'
      }
    }
  ],
  miniProject: {
    title: 'After Effects 2D Layer Homogeneous Transform Engine',
    tagline: 'Build a C++20 & Python 3x3 homogeneous transformation engine that transforms a 2D polygon around a custom Anchor Point and proves why matrix multiplication order matters.',
    overview:
      'In Adobe After Effects, every 2D layer has four core spatial properties: Anchor Point (ax, ay), Scale (sx, sy), Rotation (theta), and Position (px, py). Under the hood, the rendering engine compiles these four properties into a single 3x3 homogeneous matrix M = T(pos) * R(theta) * S(sx, sy) * T(-anchor) and applies M to the 4 corner vertices of the layer quad. In this mini-project, you will build that exact 3x3 matrix pipeline and compare it against a broken reversed-order pipeline.',
    specifications: [
      'Implement 3x3 homogeneous matrix constructors for Translation T(tx, ty), Non-Uniform Scale S(sx, sy), and Counterclockwise Rotation R(thetaDeg).',
      'Compose the canonical After Effects matrix M_correct = T(pos) * R(theta) * S(sx, sy) * T(-anchor) and verify that the Anchor Point itself always maps directly to World Position (px, py).',
      'Transform all vertices of a sample 2D layer quad [(0,0), (20,0), (20,10), (0,10)] and print their World Space coordinates.',
      'Compute the wrong-order product M_wrong = T(-anchor) * S * R * T(pos) and print the discrepancy to demonstrate non-commutativity in production graphics.'
    ],
    cppStarterCode: `#include <iostream>
#include <vector>
#include <array>
#include <cmath>
#include <iomanip>

struct Vec2 { double x, y; };
using Mat3 = std::array<std::array<double, 3>, 3>;

Mat3 mul(const Mat3& B, const Mat3& A) {
    Mat3 C{};
    for (int r = 0; r < 3; ++r)
        for (int c = 0; c < 3; ++c)
            for (int k = 0; k < 3; ++k)
                C[r][c] += B[r][k] * A[k][c];
    return C;
}

Vec2 apply(const Mat3& M, Vec2 p) {
    return {
        M[0][0] * p.x + M[0][1] * p.y + M[0][2],
        M[1][0] * p.x + M[1][1] * p.y + M[1][2]
    };
}

int main() {
    Mat3 T_neg_a = {{{1, 0, -10}, {0, 1, -5}, {0, 0, 1}}};
    Mat3 S       = {{{2, 0, 0},   {0, 2, 0},  {0, 0, 1}}};
    Mat3 R90     = {{{0, -1, 0},  {1, 0, 0},  {0, 0, 1}}};
    Mat3 T_pos   = {{{1, 0, 100}, {0, 1, 50}, {0, 0, 1}}};

    // Correct Right-to-Left AE Pipeline: T(pos) * R(90) * S(2,2) * T(-anchor)
    Mat3 M_correct = mul(T_pos, mul(R90, mul(S, T_neg_a)));
    // Wrong Reversed Order:
    Mat3 M_wrong   = mul(T_neg_a, mul(S, mul(R90, T_pos)));

    std::vector<Vec2> quad = {{10, 5}, {0, 0}, {20, 0}, {20, 10}, {0, 10}};
    std::cout << std::fixed << std::setprecision(1);
    for (auto v : quad) {
        Vec2 c = apply(M_correct, v);
        Vec2 w = apply(M_wrong, v);
        std::cout << "Local (" << v.x << ", " << v.y << ") -> Correct AE: ("
                  << c.x << ", " << c.y << ") | Wrong Order: (" << w.x << ", " << w.y << ")\\n";
    }
    return 0;
}`,
    pythonStarterCode: `import math

def mat3_mul(B: list[list[float]], A: list[list[float]]) -> list[list[float]]:
    return [[sum(B[r][k] * A[k][c] for k in range(3)) for c in range(3)] for r in range(3)]

def apply(M: list[list[float]], p: tuple[float, float]) -> tuple[float, float]:
    return (
        round(M[0][0] * p[0] + M[0][1] * p[1] + M[0][2], 2),
        round(M[1][0] * p[0] + M[1][1] * p[1] + M[1][2], 2),
    )

if __name__ == "__main__":
    T_neg_a = [[1, 0, -10], [0, 1, -5], [0, 0, 1]]
    S       = [[2, 0, 0],   [0, 2, 0],  [0, 0, 1]]
    R90     = [[0, -1, 0],  [1, 0, 0],  [0, 0, 1]]
    T_pos   = [[1, 0, 100], [0, 1, 50], [0, 0, 1]]

    M_correct = mat3_mul(T_pos, mat3_mul(R90, mat3_mul(S, T_neg_a)))
    M_wrong   = mat3_mul(T_neg_a, mat3_mul(S, mat3_mul(R90, T_pos)))

    for pt in [(10, 5), (0, 0), (20, 0), (20, 10), (0, 10)]:
        print(f"Local {pt} -> Correct AE: {apply(M_correct, pt)} | Wrong Order: {apply(M_wrong, pt)}")`,
    testCases: [
      {
        id: 'ch07-tc01',
        input: 'Anchor Point itself: Local (10, 5) with Anchor=(10, 5), Pos=(100, 50), Scale=(2,2), Rot=90°',
        expectedOutput: 'Correct AE: (100.0, 50.0) | Wrong Order: (-120.0, 195.0)',
        rationale: 'In the correct right-to-left order, the anchor point shifts to (0,0) first, stays invariant under scale/rotation, and lands exactly at Position (100, 50).'
      },
      {
        id: 'ch07-tc02',
        input: 'Top-Left Quad Corner: Local (0, 0)',
        expectedOutput: 'Correct AE: (110.0, 30.0)',
        rationale: 'Relative to anchor (10,5), corner (0,0) is (-10,-5); scaling by 2 gives (-20,-10); rotating +90° gives (10,-20); adding pos (100,50) gives (110, 30).'
      },
      {
        id: 'ch07-tc03',
        input: 'Bottom-Right Quad Corner: Local (20, 10)',
        expectedOutput: 'Correct AE: (90.0, 70.0)',
        rationale: 'Relative offset (+10, +5) scales to (+20, +10), rotates +90° to (-10, +20), and shifts to (90, 70).'
      },
      {
        id: 'ch07-tc04',
        input: 'Associativity Verification: ((T_pos * R90) * S) * T_neg_a vs T_pos * (R90 * (S * T_neg_a))',
        expectedOutput: 'Identical 3x3 matrix entries to 1e-12 precision',
        rationale: 'Confirms matrix multiplication is associative even though it is non-commutative.'
      }
    ],
    verificationChecklist: [
      {
        id: 'ch07-ck01',
        label: '3x3 Homogeneous Matrix Multiplication',
        verificationDetail: 'Implemented 3x3 matrix multiplication and homogeneous [x, y, 1]^T point evaluation.'
      },
      {
        id: 'ch07-ck02',
        label: 'Anchor-Point Invariance Proof',
        verificationDetail: 'Confirmed that local pixel (anchorX, anchorY) always maps to world (posX, posY) regardless of rotation or scale.'
      },
      {
        id: 'ch07-ck03',
        label: 'Non-Commutativity Comparison',
        verificationDetail: 'Demonstrated that reversing the multiplication order breaks the pivot and sends the layer off-screen.'
      },
      {
        id: 'ch07-ck04',
        label: 'Associative Pre-Multiplication Check',
        verificationDetail: 'Verified that pre-multiplying the 4 matrices into one 3x3 matrix produces the same vertex coordinates as applying 4 steps one by one.'
      }
    ]
  },
  bossGateConfig: {
    bossTitle: 'Chapter 7 Boss Gate: 2D/3D Linear Transformations, Composition & Homogeneous Matrices',
    examinerPersona:
      'Grant-Inspired Visual Linear Algebra & Graphics Pipeline Examiner — Tests basis-column derivation, right-to-left composition order (BA != AB), and 3x3/4x4 homogeneous transforms.',
    syllabusTopics: [
      'Linearity axioms T(u+v) = T(u)+T(v) and T(cv) = cT(v) and visual grid rules (parallel, evenly spaced, fixed origin)',
      'Constructing 2x2 and 3x3 matrices from where i-hat, j-hat, k-hat land and computing A*v via column linear combinations',
      'Matrix multiplication as right-to-left composition (BA*v = B(A*v)), non-commutativity (AB != BA), and associativity',
      'Homogeneous coordinates (3x3 for 2D, 4x4 for 3D) and the After Effects Anchor-Point transform chain T(pos)*R*S*T(-anchor)'
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Ask the student to explain geometrically and algebraically why a 2D translation cannot be represented by a 2x2 matrix in R^2, and how lifting 2D points to the plane w = 1 in 3D Homogeneous Coordinates solves this.',
      q2CalculationFocus:
        'Specify two unseen 2D geometric transformations A and B (e.g., a reflection or 90-degree rotation combined with a shear or non-uniform scale), ask the student to construct both 2x2 matrices from where i-hat and j-hat land, and compute both BA and AB to prove BA != AB.',
      q3AppliedScenarioFocus:
        'Present an After Effects 2D layer or DaVinci Fusion 3D node scenario with a specific Anchor Point, Scale, and Rotation, and ask the student to write the exact right-to-left matrix composition order and calculate where a given vertex lands.'
    },
    gradingRubric: [
      'Q1 must explicitly cite the fixed-origin requirement T(0) = 0 of linear transformations and how the w = 1 homogeneous coordinate turns 2D translation into a 3D shear.',
      'Q2 must correctly place transformed i-hat in Column 1 and transformed j-hat in Column 2 and compute the exact entries of BA and AB.',
      'Q3 must order the matrices right-to-left starting with T(-anchor) closest to the input vector.'
    ]
  }
};
