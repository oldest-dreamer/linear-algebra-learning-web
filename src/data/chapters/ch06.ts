import { ChapterContent } from '../../types/curriculum';
import { getChapterMeta } from '../curriculumMap';

export const ch06Content: ChapterContent = {
  meta: getChapterMeta(6)!,
  videoEmbed: {
    title: 'Linear combinations, span, and basis vectors | Chapter 2, Essence of linear algebra',
    author: '3Blue1Brown (Grant Sanderson)',
    embedUrl: 'https://www.youtube.com/embed/k7RM-ot2NWY',
    watchNotes:
      'Watch how Grant reframes coordinates (x, y) not as static addresses on a fixed grid, but as scalars stretching and flipping two chosen basis vectors i-hat and j-hat—and how picking two new basis vectors builds an entirely new tilted coordinate grid.'
  },
  overview:
    'In Chapter 5 you met vectors as arrows and lists of numbers. Now we unlock the central geometric insight of 3Blue1Brown\'s Essence of Linear Algebra Chapter 2: every coordinate pair (x, y) is secretly a recipe of scalars scaling two basis vectors. By varying those scalars continuously, you sweep out the Span of the vectors—and by testing whether a new vector adds a fresh dimension or collapses onto the existing span, you master Linear Independence, Basis, Subspaces, and Color Space Gamuts.',
  learningObjectives: [
    'Interpret coordinates (x, y, z) as scalar multipliers scaling the standard basis vectors i-hat = [1, 0], j-hat = [0, 1], and k-hat = [0, 0, 1], and convert coordinates between Standard World Space and any custom non-standard basis.',
    'Visualize the geometric Span of a set of vectors in 2D and 3D (0D origin point, 1D line through origin, 2D plane through origin, or full 3D space) by switching mentally between arrows and tip points.',
    'Test vectors for Linear Independence vs. Linear Dependence algebraically (c1*v1 + c2*v2 = 0 and 2D determinant vx*wy - vy*wx = 0) and geometrically (collinear 1D collapse or coplanar 2D collapse).',
    'Verify the formal axioms of a Basis and a Vector Subspace (contains the zero vector 0, closed under vector addition, closed under scalar multiplication) and connect them to After Effects Local/World layer axes and DaVinci Resolve RGB color space gamuts.'
  ],
  sections: [
    {
      id: 'ch06-sec01',
      title: '1. Coordinates as Scalars & Choosing a New Basis',
      summary: 'Why the numbers in [3, -2] are actually scalar instructions acting on i-hat and j-hat—and what happens when you swap i-hat and j-hat for two custom vectors.',
      paragraphs: [
        'When you see the coordinate pair $(3, -2)$, your first instinct from high school algebra is to walk $3$ units right and $2$ units down. In Linear Algebra, there is a much deeper way to read those two numbers: treat $3$ and $-2$ as scalars (stretching/squishing factors). Specifically, the first number scales the horizontal unit vector $\\hat{i} = \\begin{bmatrix} 1 \\\\ 0 \\end{bmatrix}$, and the second number scales the vertical unit vector $\\hat{j} = \\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix}$. Adding those two scaled vectors tip-to-tail produces $(3)\\hat{i} + (-2)\\hat{j} = \\begin{bmatrix} 3 \\\\ -2 \\end{bmatrix}$.',
        'Together, $\\{\\hat{i}, \\hat{j}\\}$ is called the Standard Basis of $\\mathbb{R}^2$ (and $\\{\\hat{i}, \\hat{j}, \\hat{k}\\}$ is the Standard Basis of $\\mathbb{R}^3$). Every coordinate you write is implicitly tied to a choice of basis vectors: the coordinate list is the recipe of scalars, and the basis vectors are the raw ingredients being scaled.',
        'What if we pick two completely different vectors—say $\\vec{v} = \\begin{bmatrix} 2 \\\\ 1 \\end{bmatrix}$ and $\\vec{w} = \\begin{bmatrix} -1 \\\\ 2 \\end{bmatrix}$—as our new basis? Using scalars $a$ and $b$, we can build a brand-new tilted grid of points $a\\vec{v} + b\\vec{w}$. The exact same physical arrow in space will now have two different coordinate descriptions: its Standard World coordinates $(x, y)$ in terms of $\\{\\hat{i}, \\hat{j}\\}$, and its Custom Basis coordinates $[a, b]_{\\mathcal{B}}$ in terms of $\\{\\vec{v}, \\vec{w}\\}$, connected by the vector equation $a\\vec{v} + b\\vec{w} = \\begin{bmatrix} x \\\\ y \\end{bmatrix}$.'
      ],
      keyFormulas: [
        {
          label: 'Standard 2D Basis Decomposition',
          latex: '\\begin{bmatrix} x \\\\ y \\end{bmatrix} = x\\begin{bmatrix} 1 \\\\ 0 \\end{bmatrix} + y\\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix} = x\\hat{i} + y\\hat{j}',
          explanation: 'Every standard coordinate pair (x, y) is a pair of scalars scaling the unit basis vectors i-hat and j-hat.'
        },
        {
          label: 'Custom Basis Coordinate System',
          latex: '[\\vec{t}]_{\\mathcal{B}} = \\begin{bmatrix} a \\\\ b \\end{bmatrix} \\iff a\\vec{v} + b\\vec{w} = \\vec{t} \\iff \\begin{cases} a v_x + b w_x = t_x \\\\ a v_y + b w_y = t_y \\end{cases}',
          explanation: 'Expressing target vector t in custom basis B = {v, w} means finding the unique scalar recipe [a, b].'
        }
      ],
      realWorldCallout: {
        domain: 'After Effects & 3D Game Engines (World Space vs. Local Layer Space)',
        headline: 'Every Rotated or Skewed After Effects Layer Defines Its Own Basis',
        body: 'When you switch the gizmo in After Effects, Blender, or Unreal Engine from "World Axis" to "Local Axis" on a rotated or parented layer, you are switching basis vectors! World Space measures position along standard i-hat and j-hat, while Local Layer Space measures position as scalars along the layer\'s own transformed basis vectors v and w.'
      },
      interactivePrompt: 'In the Span & Basis Canvas Lab above, select the "Skewed Basis" preset, turn ON the Custom Span Grid, and drag the gold Target Point t around to see its [a, b] custom coordinates update live alongside its (x, y) standard coordinates.'
    },
    {
      id: 'ch06-sec02',
      title: '2. Linear Combinations & Geometric Span in 2D and 3D',
      summary: 'What set of points can you reach using only scalar multiplication and vector addition? Lines, planes through the origin, and full 3D space.',
      paragraphs: [
        'Any expression of the form $c_1\\vec{v}_1 + c_2\\vec{v}_2 + \\dots + c_k\\vec{v}_k$, where $c_1, \\dots, c_k \\in \\mathbb{R}$ are real scalars, is called a Linear Combination of the vectors $\\vec{v}_1, \\dots, \\vec{v}_k$. Now ask the fundamental question of Chapter 6: if you fix your vectors $\\vec{v}$ and $\\vec{w}$ but let the scalars $a$ and $b$ vary over all possible real numbers $(-\\infty, \\infty)$, what is the set of all possible vectors you can reach? That set is called the Span of $\\{\\vec{v}, \\vec{w}\\}$, written $\\text{Span}(\\vec{v}, \\vec{w})$.',
        'For most pairs of 2D vectors $\\vec{v}$ and $\\vec{w}$ pointing in different directions, $\\text{Span}(\\vec{v}, \\vec{w})$ is the entire 2D plane $\\mathbb{R}^2$—you can reach any target point $(t_x, t_y)$ by choosing the right scalars $a, b$. However, if $\\vec{v}$ and $\\vec{w}$ happen to line up along the exact same line through the origin (collinear), then no matter how you scale and add them, the result is trapped on that single 1D line through $(0,0)$. And if both vectors are the zero vector $\\vec{0}$, their span is trapped at the single 0D origin point $\\{\\vec{0}\\}$.',
        'When visualizing a whole infinite span like a line or a 2D plane inside 3D space $\\mathbb{R}^3$, drawing millions of arrows from the origin quickly becomes a cluttered pincushion. Following Grant Sanderson\'s mental habit: think of individual vectors as arrows starting at the origin, but think of an infinite collection of vectors (a span) as the geometric point cloud, line, or flat sheet formed by their tips!'
      ],
      keyFormulas: [
        {
          label: 'Formal Definition of Span',
          latex: '\\text{Span}(\\vec{v}_1, \\dots, \\vec{v}_k) = \\left\\{ c_1\\vec{v}_1 + c_2\\vec{v}_2 + \\dots + c_k\\vec{v}_k \\;\\middle|\\; c_i \\in \\mathbb{R} \\right\\}',
          explanation: 'The set of all reachable vectors formed by every possible linear combination of v1, ..., vk.'
        },
        {
          label: 'Geometric Spans in R^3',
          latex: '\\{\\vec{0}\\}\\text{ (0D point)}, \\quad \\text{Line through } \\vec{0}\\text{ (1D)}, \\quad \\text{Plane through } \\vec{0}\\text{ (2D)}, \\quad \\mathbb{R}^3\\text{ (3D)}',
          explanation: 'Every span in R^3 is a flat geometric sheet passing through the origin (0, 0, 0).'
        }
      ],
      realWorldCallout: {
        domain: '3D Camera Planes & Shader Tangent Spaces',
        headline: 'Two Unaligned 3D Vectors Carve a Flat 2D Sheet Through 3D Space',
        body: 'In a 3D motion-graphics scene or normal-map shader, two tangent vectors u and v lying on a polygon surface span a 2D plane inside 3D space. To step off that flat sheet into the 3rd dimension, you need a third vector (like the surface normal n = u x v) that does not lie inside Span(u, v).'
      }
    },
    {
      id: 'ch06-sec03',
      title: '3. Linear Dependence vs. Linear Independence',
      summary: 'Does adding a new vector unlock a new geometric dimension, or is it a redundant passenger already sitting inside the existing span?',
      paragraphs: [
        'Suppose you have a set of vectors $\\{\\vec{v}_1, \\vec{v}_2, \\dots, \\vec{v}_k\\}$. If at least one of those vectors can be built as a linear combination of the others—meaning it already lies inside the span of the remaining vectors—then removing it does not shrink the span at all. In that case, we say the set of vectors is Linearly Dependent. In 2D, two vectors $\\vec{v}, \\vec{w}$ are linearly dependent if and only if one is a scalar multiple of the other ($\\vec{w} = c\\vec{v}$), which corresponds to the cross-determinant $v_x w_y - v_y w_x = 0$ (zero parallelogram area). In 3D, three vectors are linearly dependent if the third vector lies flat inside the 2D plane spanned by the first two.',
        'On the other hand, if every single vector in the set genuinely adds a new geometric dimension to the span—so that no vector in the set lies in the span of the others—we say the set is Linearly Independent.',
        'Algebraically, we package this into a single clean equation that handles the zero vector gracefully: a set $\\{\\vec{v}_1, \\dots, \\vec{v}_k\\}$ is Linearly Independent if and only if the homogeneous equation $c_1\\vec{v}_1 + c_2\\vec{v}_2 + \\dots + c_k\\vec{v}_k = \\vec{0}$ has ONLY the trivial solution $c_1 = c_2 = \\dots = c_k = 0$. Why? Because if a non-zero solution existed (say $c_3 \\neq 0$), we could divide by $c_3$ and write $\\vec{v}_3 = -\\frac{c_1}{c_3}\\vec{v}_1 - \\frac{c_2}{c_3}\\vec{v}_2$, proving $\\vec{v}_3$ was redundant all along!'
      ],
      keyFormulas: [
        {
          label: 'Homogeneous Linear Independence Test',
          latex: 'c_1\\vec{v}_1 + c_2\\vec{v}_2 + \\dots + c_k\\vec{v}_k = \\vec{0} \\implies c_1 = c_2 = \\dots = c_k = 0',
          explanation: 'If the only way to combine the vectors into the zero vector is setting all scalars to 0, no vector is redundant.'
        },
        {
          label: '2D Collinear Collapse Determinant Criterion',
          latex: '\\vec{v} = \\begin{bmatrix} v_x \\\\ v_y \\end{bmatrix},\\; \\vec{w} = \\begin{bmatrix} w_x \\\\ w_y \\end{bmatrix} \\text{ are linearly independent } \\iff v_x w_y - v_y w_x \\neq 0',
          explanation: 'When vx*wy - vy*wx = 0, the parallelogram area collapses to zero and the 2D span collapses onto a 1D line.'
        }
      ],
      realWorldCallout: {
        domain: 'Machine Learning Feature Engineering & Singular Matrices',
        headline: 'Multicollinearity Is Linear Dependence in Your Dataset Columns',
        body: 'Suppose an ML table stores column v1 = "Duration in Seconds", column v2 = "Frame Rate (24 fps)", and column v3 = "3 * v1" (Duration in third-seconds). Because v3 = 3*v1 lies inside Span(v1), the feature columns are linearly dependent! When training linear regression, this collapses the feature space rank and makes the covariance matrix non-invertible.'
      },
      interactivePrompt: 'Click the "Collinear Collapse (Rank 1)" preset in the Span & Basis Lab above (or drag vector w onto the line of vector v) to trigger the red "Linearly Dependent! 2D Span Collapsed to 1D Line" alert.'
    },
    {
      id: 'ch06-sec04',
      title: '4. Formal Definition of Basis, Subspaces & Dimension',
      summary: 'Combining Span + Linear Independence into the formal definition of a Basis, and testing the three axioms of a Vector Subspace.',
      paragraphs: [
        'We now have all the pieces to understand the textbook definition that ends 3Blue1Brown\'s Chapter 2 video: The basis of a vector space (or subspace) is a set of linearly independent vectors that span that space. Why does that definition make total sense now? "Spans the space" means you have ENOUGH vectors to reach every point in the space; "linearly independent" means you have NO REDUNDANT vectors, guaranteeing that every point has a single unique coordinate recipe $[a, b]$.',
        'A Vector Subspace $W \\subseteq \\mathbb{R}^n$ is any subset of a vector space that behaves like a flat vector space in its own right (a 0D origin point, a 1D line through the origin, a 2D plane through the origin, etc.). To prove a subset $W$ is a valid subspace, it must satisfy three strict axioms: (1) Zero Vector Rule: $\\vec{0} \\in W$ (any line or plane that misses the origin $(0,0)$ immediately fails to be a subspace!); (2) Closure under Addition: if $\\vec{u}, \\vec{v} \\in W$, then $\\vec{u} + \\vec{v} \\in W$; and (3) Closure under Scalar Multiplication: if $\\vec{u} \\in W$ and $c \\in \\mathbb{R}$, then $c\\vec{u} \\in W$.',
        'Finally, the Dimension of a subspace $\\dim(W)$ is simply the number of vectors in any basis for $W$. A line through the origin in $\\mathbb{R}^3$ has a basis of $1$ non-zero direction vector, so it is a $1$-dimensional subspace; a plane through the origin in $\\mathbb{R}^3$ requires $2$ linearly independent basis vectors, so it is a $2$-dimensional subspace; and all of $\\mathbb{R}^n$ requires exactly $n$ linearly independent vectors.'
      ],
      keyFormulas: [
        {
          label: 'Formal Definition of a Basis',
          latex: '\\mathcal{B} = \\{\\vec{v}_1, \\dots, \\vec{v}_k\\} \\text{ is a basis of } W \\iff (1)\\; \\text{Span}(\\mathcal{B}) = W \\text{ and } (2)\\; \\mathcal{B} \\text{ is linearly independent}',
          explanation: 'A basis is a minimal spanning set—or equivalently, a maximal linearly independent set—giving unique coordinates.'
        },
        {
          label: 'Three Axioms of a Vector Subspace',
          latex: '(1)\\; \\vec{0} \\in W, \\qquad (2)\\; \\vec{u},\\vec{v} \\in W \\implies \\vec{u}+\\vec{v} \\in W, \\qquad (3)\\; \\vec{u} \\in W, c \\in \\mathbb{R} \\implies c\\vec{u} \\in W',
          explanation: 'Every valid subspace must pass through the origin and remain closed under linear combinations.'
        }
      ],
      realWorldCallout: {
        domain: 'DaVinci Resolve Color Management (Rec.709, DCI-P3, Rec.2020 & ACES)',
        headline: 'A Color Space Gamut Is a 3D Basis of Red, Green & Blue Primary Vectors',
        body: 'In DaVinci Resolve Color Management, every RGB pixel [R, G, B] is a linear combination R*v_red + G*v_green + B*v_blue in 3D CIE XYZ tristimulus space. Switching from Rec.709 to wide-gamut DCI-P3 or Rec.2020 literally changes the 3 basis vectors {v_red, v_green, v_blue}! Converting a timeline between color spaces is solving for the new scalars [R\', G\', B\'] in the new basis.'
      }
    }
  ],
  workedExamples: [
    {
      id: 'ch06-ex01',
      title: 'Solving for Custom Basis Coordinates of a Target Vector in R^2',
      sourceStyle: '3Blue1Brown Ch. 2 / Strang MIT 18.06 Coordinate Change',
      problemStatement:
        'Consider the custom basis $\\mathcal{B} = \\{\\vec{v}, \\vec{w}\\}$ in $\\mathbb{R}^2$ where $\\vec{v} = \\begin{bmatrix} 2 \\\\ 1 \\end{bmatrix}$ and $\\vec{w} = \\begin{bmatrix} 1 \\\\ 3 \\end{bmatrix}$. Find the coordinates $[a, b]_{\\mathcal{B}}$ of the target vector $\\vec{t} = \\begin{bmatrix} 7 \\\\ 6 \\end{bmatrix}$ in this custom basis.',
      givenData: [
        'Basis vectors: $\\vec{v} = (2, 1)$ and $\\vec{w} = (1, 3)$',
        'Target vector in standard coordinates: $\\vec{t} = (7, 6)$',
        'Goal: Find scalars $a, b \\in \\mathbb{R}$ such that $a\\vec{v} + b\\vec{w} = \\vec{t}$'
      ],
      steps: [
        {
          stepTitle: 'Step 1 — Write the Linear Combination as a 2x2 System',
          explanation:
            'Expand the vector equation $a\\begin{bmatrix} 2 \\\\ 1 \\end{bmatrix} + b\\begin{bmatrix} 1 \\\\ 3 \\end{bmatrix} = \\begin{bmatrix} 7 \\\\ 6 \\end{bmatrix}$ component by component.',
          latex: '\\begin{cases} 2a + 1b = 7 \\\\ 1a + 3b = 6 \\end{cases}'
        },
        {
          stepTitle: 'Step 2 — Check Linear Independence via the 2D Cross-Determinant',
          explanation:
            'Verify that $\\vec{v}$ and $\\vec{w}$ are not collinear by checking $D = v_x w_y - v_y w_x \\neq 0$.',
          latex: 'D = (2)(3) - (1)(1) = 6 - 1 = 5 \\neq 0 \\implies \\{\\vec{v}, \\vec{w}\\} \\text{ is a valid basis of } \\mathbb{R}^2'
        },
        {
          stepTitle: 'Step 3 — Solve for Scalars a and b',
          explanation:
            'From the second equation, $a = 6 - 3b$. Substitute into the first equation: $2(6 - 3b) + b = 7$.',
          latex: '12 - 6b + b = 7 \\implies -5b = -5 \\implies b = 1, \\quad a = 6 - 3(1) = 3'
        },
        {
          stepTitle: 'Step 4 — Verify Tip-to-Tail Reconstruction',
          explanation:
            'Multiply $3\\vec{v} + 1\\vec{w}$ to confirm we land on $\\vec{t} = (7, 6)$.',
          latex: '3\\begin{bmatrix} 2 \\\\ 1 \\end{bmatrix} + 1\\begin{bmatrix} 1 \\\\ 3 \\end{bmatrix} = \\begin{bmatrix} 6 \\\\ 3 \\end{bmatrix} + \\begin{bmatrix} 1 \\\\ 3 \\end{bmatrix} = \\begin{bmatrix} 7 \\\\ 6 \\end{bmatrix}'
        }
      ],
      finalAnswer: 'The custom basis coordinates are [a, b]_B = [3, 1] (meaning t = 3v + 1w).',
      takeaway: 'In standard basis {i, j} the vector is [7, 6], while in basis {v, w} the exact same geometric arrow is [3, 1].'
    },
    {
      id: 'ch06-ex02',
      title: 'Testing 3D Linear Independence & Finding Span Dimension (Rank)',
      sourceStyle: 'MIT 18.06 Linear Algebra / Subspace Dimension Analysis',
      problemStatement:
        'Determine whether the three vectors $\\vec{v}_1 = \\begin{bmatrix} 1 \\\\ 2 \\\\ 1 \\end{bmatrix}$, $\\vec{v}_2 = \\begin{bmatrix} 0 \\\\ 1 \\\\ 3 \\end{bmatrix}$, and $\\vec{v}_3 = \\begin{bmatrix} 2 \\\\ 5 \\\\ 5 \\end{bmatrix}$ in $\\mathbb{R}^3$ are linearly independent or linearly dependent, and find the geometric shape and dimension of $\\text{Span}(\\vec{v}_1, \\vec{v}_2, \\vec{v}_3)$.',
      givenData: [
        '$\\vec{v}_1 = (1, 2, 1)^T$, $\\vec{v}_2 = (0, 1, 3)^T$, $\\vec{v}_3 = (2, 5, 5)^T$'
      ],
      steps: [
        {
          stepTitle: 'Step 1 — Set Up the Homogeneous Independence Equation',
          explanation:
            'Test whether $c_1\\vec{v}_1 + c_2\\vec{v}_2 + c_3\\vec{v}_3 = \\vec{0}$ has any non-trivial solution.',
          latex: '\\begin{cases} 1c_1 + 0c_2 + 2c_3 = 0 \\\\ 2c_1 + 1c_2 + 5c_3 = 0 \\\\ 1c_1 + 3c_2 + 5c_3 = 0 \\end{cases}'
        },
        {
          stepTitle: 'Step 2 — Eliminate c1 and Express in Terms of c3',
          explanation:
            'From equation 1, $c_1 = -2c_3$. Substitute $c_1 = -2c_3$ into equation 2: $2(-2c_3) + c_2 + 5c_3 = 0 \\implies c_2 = -c_3$.',
          latex: 'c_1 = -2c_3, \\qquad c_2 = -c_3'
        },
        {
          stepTitle: 'Step 3 — Check Consistency in the Third Equation',
          explanation:
            'Substitute $c_1 = -2c_3$ and $c_2 = -c_3$ into equation 3: $(-2c_3) + 3(-c_3) + 5c_3 = 0$, which reduces to $0 = 0$! Setting $c_3 = -1$ gives $c_1 = 2, c_2 = 1$.',
          latex: '2\\vec{v}_1 + 1\\vec{v}_2 - 1\\vec{v}_3 = \\vec{0} \\iff \\vec{v}_3 = 2\\vec{v}_1 + \\vec{v}_2'
        },
        {
          stepTitle: 'Step 4 — Classify the Geometric Span and Dimension',
          explanation:
            'Because $\\vec{v}_3 = 2\\vec{v}_1 + \\vec{v}_2$ already lies in $\\text{Span}(\\vec{v}_1, \\vec{v}_2)$, and $\\vec{v}_1, \\vec{v}_2$ are not scalar multiples of each other, the span is a 2D plane through the origin in $\\mathbb{R}^3$.',
          latex: '\\text{Span}(\\vec{v}_1, \\vec{v}_2, \\vec{v}_3) = \\text{Span}(\\vec{v}_1, \\vec{v}_2) \\implies \\text{Dimension (Rank)} = 2\\text{ (Plane through } \\vec{0}\\text{)}'
        }
      ],
      finalAnswer: 'The vectors are Linearly Dependent because v3 = 2*v1 + v2. Their span is a 2-dimensional plane through the origin in R^3.',
      takeaway: 'Having 3 vectors in R^3 does NOT guarantee they span 3D space—if the third vector lies in the plane of the first two, the span stays stuck at a 2D sheet.'
    },
    {
      id: 'ch06-ex03',
      title: 'Why a Line Missing the Origin Fails the Subspace Axioms',
      sourceStyle: 'Linear Algebra Proof & Counterexample Drill',
      problemStatement:
        'Compare two subsets of $\\mathbb{R}^2$: $W_1 = \\{(x, y) \\in \\mathbb{R}^2 \\mid y = 2x\\}$ and $W_2 = \\{(x, y) \\in \\mathbb{R}^2 \\mid y = 2x + 1\\}$. Prove why $W_1$ is a valid 1D vector subspace of $\\mathbb{R}^2$ whereas $W_2$ is NOT a subspace.',
      givenData: [
        'Line through origin: $W_1 = \\{(x, 2x) \\mid x \\in \\mathbb{R}\\}$',
        'Shifted affine line: $W_2 = \\{(x, 2x + 1) \\mid x \\in \\mathbb{R}\\}$'
      ],
      steps: [
        {
          stepTitle: 'Step 1 — Test the Zero Vector Axiom on Both Sets',
          explanation:
            'Every vector subspace must contain $\\vec{0} = (0, 0)$. For $W_1$, $0 = 2(0)$ holds, so $\\vec{0} \\in W_1$. For $W_2$, plugging in $(0,0)$ gives $0 = 2(0) + 1 = 1$, which is false!',
          latex: '\\vec{0} = (0, 0) \\in W_1, \\qquad \\vec{0} = (0, 0) \\notin W_2 \\text{ (Immediate Subspace Failure!)}'
        },
        {
          stepTitle: 'Step 2 — Show Closure Failure on W2 Explicitly',
          explanation:
            'Even if you test closure under addition on $W_2$: take $\\vec{u} = (0, 1) \\in W_2$ and $\\vec{v} = (1, 3) \\in W_2$. Their sum is $\\vec{u} + \\vec{v} = (1, 4)$, which fails $y = 2x + 1$ since $4 \\neq 2(1) + 1 = 3$.',
          latex: '\\vec{u} + \\vec{v} = \\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix} + \\begin{bmatrix} 1 \\\\ 3 \\end{bmatrix} = \\begin{bmatrix} 1 \\\\ 4 \\end{bmatrix} \\notin W_2'
        },
        {
          stepTitle: 'Step 3 — Exhibit a Basis for W1',
          explanation:
            'Every vector in $W_1$ has the form $\\begin{bmatrix} x \\\\ 2x \\end{bmatrix} = x\\begin{bmatrix} 1 \\\\ 2 \\end{bmatrix}$, which is precisely $\\text{Span}\\!\\left(\\begin{bmatrix} 1 \\\\ 2 \\end{bmatrix}\\right)$.',
          latex: 'W_1 = \\text{Span}\\!\\left(\\begin{bmatrix} 1 \\\\ 2 \\end{bmatrix}\\right), \\quad \\text{Basis } \\mathcal{B} = \\left\\{\\begin{bmatrix} 1 \\\\ 2 \\end{bmatrix}\\right\\}, \\quad \\dim(W_1) = 1'
        }
      ],
      finalAnswer: 'W1 is a 1D subspace spanned by basis {[1, 2]^T}. W2 is NOT a subspace because it does not contain the zero vector (0, 0) and is not closed under addition or scalar multiplication.',
      takeaway: 'Every span automatically passes through the origin (setting all scalars to 0 gives 0). Any shifted line or plane that misses (0,0) is an affine set, never a vector subspace.'
    },
    {
      id: 'ch06-ex04',
      title: 'DaVinci Resolve Color Space Gamut Conversion as a Change of Basis',
      sourceStyle: 'Applied Color Science & Shader Math',
      problemStatement:
        'In a simplified 2D chromaticity-luminance slice, a display\'s Wide-Gamut primary basis is $\\vec{r}_{\\text{wide}} = \\begin{bmatrix} 1.25 \\\\ 0.25 \\end{bmatrix}$ and $\\vec{g}_{\\text{wide}} = \\begin{bmatrix} 0.25 \\\\ 1.25 \\end{bmatrix}$ expressed in standard Rec.709 coordinates. If a pixel has standard Rec.709 coordinates $\\vec{c}_{709} = \\begin{bmatrix} 2.75 \\\\ 1.75 \\end{bmatrix}$, what are its coordinates $[R_w, G_w]$ in the Wide-Gamut basis?',
      givenData: [
        'Wide-Gamut basis vectors: $\\vec{r}_{\\text{wide}} = (1.25, 0.25)^T$, $\\vec{g}_{\\text{wide}} = (0.25, 1.25)^T$',
        'Target color in standard Rec.709 coordinates: $\\vec{c}_{709} = (2.75, 1.75)^T$'
      ],
      steps: [
        {
          stepTitle: 'Step 1 — Formulate the Linear Combination Equation',
          explanation:
            'We seek scalars $R_w, G_w$ such that $R_w \\vec{r}_{\\text{wide}} + G_w \\vec{g}_{\\text{wide}} = \\vec{c}_{709}$.',
          latex: '\\begin{cases} 1.25 R_w + 0.25 G_w = 2.75 \\\\ 0.25 R_w + 1.25 G_w = 1.75 \\end{cases}'
        },
        {
          stepTitle: 'Step 2 — Clear Decimals by Multiplying by 4',
          explanation:
            'Multiply both equations by $4$ to obtain clean integer coefficients.',
          latex: '\\begin{cases} 5 R_w + 1 G_w = 11 \\\\ 1 R_w + 5 G_w = 7 \\end{cases}'
        },
        {
          stepTitle: 'Step 3 — Solve for [Rw, Gw]',
          explanation:
            'From the first equation, $G_w = 11 - 5R_w$. Substitute into the second: $R_w + 5(11 - 5R_w) = 7 \\implies -24R_w = -48 \\implies R_w = 2$, and $G_w = 11 - 5(2) = 1$.',
          latex: 'R_w = 2.0, \\qquad G_w = 1.0'
        }
      ],
      finalAnswer: 'In the Wide-Gamut basis, the color coordinates are [Rw, Gw] = [2, 1].',
      takeaway: 'Because Wide-Gamut basis vectors stretch further out in CIE space, representing the same physical color requires smaller primary scalars [2, 1] instead of [2.75, 1.75].'
    }
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'C++20 Custom Basis Coordinate Solver & 2D/3D Linear Independence Engine',
      filename: 'span_and_basis.cpp',
      code: `#include <iostream>
#include <array>
#include <cmath>
#include <optional>

struct Vec2 { double x, y; };
struct Vec3 { double x, y, z; };

// 2D Cross-Determinant: non-zero iff {v, w} are linearly independent (form a basis of R^2)
double det2D(Vec2 v, Vec2 w) {
    return v.x * w.y - v.y * w.x;
}

// Express target vector t in custom basis {v, w} so that a*v + b*w = t
std::optional<Vec2> solveCustomBasis2D(Vec2 v, Vec2 w, Vec2 target) {
    double D = det2D(v, w);
    if (std::abs(D) < 1e-9) {
        return std::nullopt; // Linearly dependent! Span collapsed to 1D line or 0D origin
    }
    // Cramer's Rule / 2x2 Analytical Inverse
    double a = (target.x * w.y - target.y * w.x) / D;
    double b = (v.x * target.y - v.y * target.x) / D;
    return Vec2{a, b};
}

// 3D Scalar Triple Product: u . (v x w) != 0 iff {u, v, w} span all of R^3
double det3D(Vec3 u, Vec3 v, Vec3 w) {
    return u.x * (v.y * w.z - v.z * w.y)
         - u.y * (v.x * w.z - v.z * w.x)
         + u.z * (v.x * w.y - v.y * w.x);
}

int main() {
    Vec2 v{2.0, 1.0}, w{1.0, 3.0}, target{7.0, 6.0};
    if (auto coords = solveCustomBasis2D(v, w, target)) {
        std::cout << "Target (" << target.x << ", " << target.y << ") in basis {v, w} = ["
                  << coords->x << ", " << coords->y << "]\\n";
    }

    // Collinear test case: w2 = 2 * v
    Vec2 w_collinear{4.0, 2.0};
    if (!solveCustomBasis2D(v, w_collinear, target)) {
        std::cout << "ALERT: {v, w_collinear} are linearly dependent (Rank 1 collapse)!\\n";
    }
    return 0;
}`,
      compilerNotes: 'Compile with: g++ -std=c++20 -O2 span_and_basis.cpp -o span_and_basis',
      annotations: [
        {
          lines: '10-12',
          title: '2D Signed Parallelogram Area (Cross-Determinant)',
          explanation: 'v.x * w.y - v.y * w.x measures the signed area of the parallelogram spanned by v and w. It equals zero if and only if v and w lie on the exact same line.'
        },
        {
          lines: '15-24',
          title: 'Change of Basis Solver via Cramer\'s Rule',
          explanation: 'When D != 0, every target vector t in R^2 has a unique decomposition t = a*v + b*w.'
        }
      ]
    },
    {
      language: 'python',
      label: 'Python 3.12 Span Rank Classifier, Custom Basis Converter & Color Gamut Mapper',
      filename: 'span_and_basis.py',
      code: `import math

def solve_2d_basis(v: tuple[float, float], w: tuple[float, float], t: tuple[float, float]) -> dict:
    """Solves a*v + b*w = t and reports linear independence & span dimension."""
    det = v[0] * w[1] - v[1] * w[0]
    if abs(det) < 1e-9:
        # Check if t happens to lie on the 1D collinear line
        on_line = abs(v[0] * t[1] - v[1] * t[0]) < 1e-9
        return {
            "independent": False,
            "span_dimension": 1 if (abs(v[0]) > 1e-9 or abs(v[1]) > 1e-9) else 0,
            "target_in_span": on_line,
            "basis_coords": None,
        }
    a = (t[0] * w[1] - t[1] * w[0]) / det
    b = (v[0] * t[1] - v[1] * t[0]) / det
    return {
        "independent": True,
        "span_dimension": 2,
        "target_in_span": True,
        "basis_coords": (round(a, 4), round(b, 4)),
    }

def is_in_3d_plane_span(v1: tuple[float, float, float],
                        v2: tuple[float, float, float],
                        test: tuple[float, float, float]) -> bool:
    """Checks if 3D vector 'test' lies in Span(v1, v2) using the cross-product normal."""
    nx = v1[1] * v2[2] - v1[2] * v2[1]
    ny = v1[2] * v2[0] - v1[0] * v2[2]
    nz = v1[0] * v2[1] - v1[1] * v2[0]
    dot_normal = nx * test[0] + ny * test[1] + nz * test[2]
    return abs(dot_normal) < 1e-9

if __name__ == "__main__":
    print("Skewed basis solve:", solve_2d_basis((2, 1), (1, 3), (7, 6)))
    print("Collinear collapse:", solve_2d_basis((2, 1), (4, 2), (7, 6)))
    print("Is (2, 5, 5) in Span((1,2,1), (0,1,3))?",
          is_in_3d_plane_span((1, 2, 1), (0, 1, 3), (2, 5, 5)))`,
      compilerNotes: 'Run with: python3 span_and_basis.py',
      annotations: [
        {
          lines: '3-22',
          title: '2D Basis Solver with Collinear Rank-Collapse Fallback',
          explanation: 'If det == 0, the two basis vectors collapse onto a 1D line; a target vector t can only be reached if t itself is also collinear with v.'
        },
        {
          lines: '24-32',
          title: 'Testing Membership in a 2D Plane Span Inside R^3',
          explanation: 'The cross product n = v1 x v2 is perpendicular to the plane Span(v1, v2). A test vector lies inside Span(v1, v2) iff n . test == 0.'
        }
      ]
    }
  ],
  practiceQuestions: [
    {
      id: 'ch06-q01',
      number: 1,
      title: 'Computing a Linear Combination in Standard Coordinates',
      category: 'Linear Combinations',
      prompt:
        'Given basis vectors $\\vec{v} = \\begin{bmatrix} 2 \\\\ -1 \\end{bmatrix}$ and $\\vec{w} = \\begin{bmatrix} 1 \\\\ 3 \\end{bmatrix}$, compute the linear combination $3\\vec{v} + 2\\vec{w}$ and enter the resulting vector in standard $(x, y)$ format.',
      placeholder: 'e.g. (8, 3)',
      expectedKeywords: ['8', '3'],
      acceptedAnswers: ['(8, 3)', '(8,3)', '[8, 3]', '[8,3]', '8, 3', '8,3'],
      hint1: {
        title: 'Hint 1 — Scale Each Vector First',
        nudge: 'Multiply v = (2, -1) by scalar 3, and multiply w = (1, 3) by scalar 2, then add their x and y components.',
        labActionLabel: 'Visualize Tip-to-Tail Sum in Lab'
      },
      hint2: {
        title: 'Hint 2 — Component-Wise Addition',
        skeleton: '$3\\begin{bmatrix} 2 \\\\ -1 \\end{bmatrix} + 2\\begin{bmatrix} 1 \\\\ 3 \\end{bmatrix} = \\begin{bmatrix} 6 \\\\ -3 \\end{bmatrix} + \\begin{bmatrix} 2 \\\\ 6 \\end{bmatrix} = ?$',
        latex: 'x = 6 + 2 = 8, \\qquad y = -3 + 6 = 3'
      },
      fullSolution: {
        explanation:
          'Scaling gives 3v = (6, -3) and 2w = (2, 6). Adding tip-to-tail gives (6 + 2, -3 + 6) = (8, 3).',
        latex: '3\\begin{bmatrix} 2 \\\\ -1 \\end{bmatrix} + 2\\begin{bmatrix} 1 \\\\ 3 \\end{bmatrix} = \\begin{bmatrix} 8 \\\\ 3 \\end{bmatrix}',
        finalValue: '(8, 3)'
      }
    },
    {
      id: 'ch06-q02',
      number: 2,
      title: 'Finding the Scalar That Causes Collinear Collapse (Linear Dependence)',
      category: 'Linear Dependence',
      prompt:
        'For what real value of $k$ are the 2D vectors $\\vec{v} = \\begin{bmatrix} 3 \\\\ -2 \\end{bmatrix}$ and $\\vec{w} = \\begin{bmatrix} -6 \\\\ k \\end{bmatrix}$ linearly dependent (so their 2D span collapses onto a 1D line)?',
      placeholder: 'Enter the number k',
      expectedKeywords: ['4'],
      acceptedAnswers: ['4', '4.0', 'k=4', 'k = 4'],
      hint1: {
        title: 'Hint 1 — Set One Vector as a Scalar Multiple of the Other',
        nudge: 'Notice that the x-component of w is -6, which is (-2) times the x-component of v (3). Or set the 2D cross-determinant vx*wy - vy*wx = 0.',
        labActionLabel: 'Toggle Parallelogram Determinant in Lab'
      },
      hint2: {
        title: 'Hint 2 — Solve 3k - (-2)(-6) = 0',
        skeleton: '$v_x w_y - v_y w_x = 3(k) - (-2)(-6) = 0 \\implies 3k - 12 = 0 \\implies k = ?$',
        latex: '3k = 12 \\implies k = 4'
      },
      fullSolution: {
        explanation:
          'Two 2D vectors are linearly dependent when vx*wy - vy*wx = 0 (or w = -2v). Solving 3k - (-2)(-6) = 0 gives 3k - 12 = 0, so k = 4.',
        latex: '3k - (-2)(-6) = 3k - 12 = 0 \\implies k = 4',
        finalValue: '4'
      }
    },
    {
      id: 'ch06-q03',
      number: 3,
      title: 'Solving for Custom Basis Coordinates [a, b]',
      category: 'Change of Basis',
      prompt:
        'Express the target vector $\\vec{t} = \\begin{bmatrix} 5 \\\\ 4 \\end{bmatrix}$ in the custom basis $\\vec{v} = \\begin{bmatrix} 2 \\\\ 1 \\end{bmatrix}, \\vec{w} = \\begin{bmatrix} 1 \\\\ 2 \\end{bmatrix}$ by finding the scalars $(a, b)$ such that $a\\vec{v} + b\\vec{w} = \\vec{t}$.',
      placeholder: 'e.g. (2, 1)',
      expectedKeywords: ['2', '1'],
      acceptedAnswers: ['(2, 1)', '(2,1)', '[2, 1]', '[2,1]', '2, 1', '2,1', 'a=2, b=1'],
      hint1: {
        title: 'Hint 1 — Write the 2x2 Linear System',
        nudge: 'Set up 2a + 1b = 5 and 1a + 2b = 4, or drag the basis and target in the Span & Basis Canvas Lab above.',
        labActionLabel: 'Inspect Target Decomposition in Lab'
      },
      hint2: {
        title: 'Hint 2 — Solve 2a + b = 5 and a + 2b = 4',
        skeleton: 'From $b = 5 - 2a$, substitute into $a + 2(5 - 2a) = 4 \\implies 10 - 3a = 4 \\implies a = ?$',
        latex: 'a = 2, \\qquad b = 5 - 2(2) = 1'
      },
      fullSolution: {
        explanation:
          'Solving 2a + b = 5 and a + 2b = 4 gives a = 2 and b = 1. Check: 2(2, 1) + 1(1, 2) = (4, 2) + (1, 2) = (5, 4).',
        latex: '2\\begin{bmatrix} 2 \\\\ 1 \\end{bmatrix} + 1\\begin{bmatrix} 1 \\\\ 2 \\end{bmatrix} = \\begin{bmatrix} 5 \\\\ 4 \\end{bmatrix} \\implies [a, b]_{\\mathcal{B}} = (2, 1)',
        finalValue: '(2, 1)'
      }
    },
    {
      id: 'ch06-q04',
      number: 4,
      title: 'Geometric Dimension (Rank) of a Span in R^3',
      category: '3D Span & Dimension',
      prompt:
        'Consider the three vectors in $\\mathbb{R}^3$: $\\vec{v}_1 = (1, 0, 0)$, $\\vec{v}_2 = (0, 1, 0)$, and $\\vec{v}_3 = (4, -3, 0)$. What is the geometric dimension (number of dimensions: $0, 1, 2,$ or $3$) of $\\text{Span}(\\vec{v}_1, \\vec{v}_2, \\vec{v}_3)$?',
      placeholder: 'Enter 0, 1, 2, or 3',
      expectedKeywords: ['2'],
      acceptedAnswers: ['2', '2D', '2-dimensional'],
      hint1: {
        title: 'Hint 1 — Look at the z-Component of All Three Vectors',
        nudge: 'Can any linear combination of v1, v2, and v3 ever achieve a non-zero z-coordinate?'
      },
      hint2: {
        title: 'Hint 2 — Check if v3 Lies in Span(v1, v2)',
        skeleton: 'Notice $\\vec{v}_3 = 4\\vec{v}_1 - 3\\vec{v}_2$, so $\\vec{v}_3$ is redundant and lies flat in the $xy$-plane.',
        latex: '\\text{Span}(\\vec{v}_1, \\vec{v}_2, \\vec{v}_3) = \\text{Span}(\\vec{v}_1, \\vec{v}_2) = xy\\text{-plane} \\implies \\dim = 2'
      },
      fullSolution: {
        explanation:
          'Because v3 = 4*v1 - 3*v2 is a linear combination of v1 and v2, v3 adds no new dimension. The vectors v1 and v2 are linearly independent and span the 2-dimensional xy-plane (z = 0).',
        latex: '\\dim(\\text{Span}(\\vec{v}_1, \\vec{v}_2, \\vec{v}_3)) = 2',
        finalValue: '2'
      }
    },
    {
      id: 'ch06-q05',
      number: 5,
      title: 'Subspace Origin Axiom Check',
      category: 'Vector Subspaces',
      prompt:
        'For what real value of the constant $c$ is the plane $W = \\{(x, y, z) \\in \\mathbb{R}^3 \\mid 2x - 3y + 5z = c\\}$ a valid vector subspace of $\\mathbb{R}^3$?',
      placeholder: 'Enter the value of c',
      expectedKeywords: ['0'],
      acceptedAnswers: ['0', '0.0', 'c=0', 'c = 0'],
      hint1: {
        title: 'Hint 1 — Apply the First Subspace Axiom',
        nudge: 'Every valid vector subspace must pass through a very specific point in space. Plug that point into 2x - 3y + 5z = c.'
      },
      hint2: {
        title: 'Hint 2 — Plug in the Zero Vector (0, 0, 0)',
        skeleton: 'For $\\vec{0} = (0, 0, 0) \\in W$, we must have $2(0) - 3(0) + 5(0) = c \\implies c = ?$',
        latex: '2(0) - 3(0) + 5(0) = 0 \\implies c = 0'
      },
      fullSolution: {
        explanation:
          'A plane in R^3 is a vector subspace if and only if it passes through the origin (0, 0, 0) (a homogeneous equation). Substituting (0, 0, 0) gives c = 0.',
        latex: '\\vec{0} \\in W \\iff 2(0) - 3(0) + 5(0) = c \\iff c = 0',
        finalValue: '0'
      }
    },
    {
      id: 'ch06-q06',
      number: 6,
      title: 'Exact Number of Vectors in Any Basis of R^3',
      category: 'Basis & Dimension',
      prompt:
        'Suppose a subset $\\mathcal{B}$ of vectors is a valid basis for all of 3-dimensional space $\\mathbb{R}^3$. Exactly how many vectors must $\\mathcal{B}$ contain?',
      placeholder: 'Enter number of vectors',
      expectedKeywords: ['3'],
      acceptedAnswers: ['3', 'three', '3 vectors'],
      hint1: {
        title: 'Hint 1 — Recall the Definition of Basis',
        nudge: 'Fewer than 3 vectors in R^3 can at most span a 2D plane; more than 3 vectors in R^3 are guaranteed to have at least one redundant (linearly dependent) vector.'
      },
      hint2: {
        title: 'Hint 2 — Dimension Theorem',
        skeleton: 'Every basis of $\\mathbb{R}^n$ contains exactly $\\dim(\\mathbb{R}^n) = n$ linearly independent vectors.',
        latex: '|\\mathcal{B}| = \\dim(\\mathbb{R}^3) = 3'
      },
      fullSolution: {
        explanation:
          'Any basis of R^3 must both span R^3 (requiring at least 3 vectors) and be linearly independent (allowing at most 3 vectors). Thus every basis of R^3 has exactly 3 vectors.',
        latex: '|\\mathcal{B}| = \\dim(\\mathbb{R}^3) = 3',
        finalValue: '3'
      }
    }
  ],
  miniProject: {
    title: 'Custom 2D Local-Basis & Color-Gamut Coordinate Engine',
    tagline: 'Build a C++20 & Python coordinate engine that validates custom bases, rejects Rank-1 collinear collapse, and converts vectors between World Space and Local Layer / Color-Gamut Basis.',
    overview:
      'Whether you are transforming mouse clicks into a rotated/skewed After Effects layer\'s local coordinate frame or converting RGB pixel primaries between Rec.709 and DCI-P3 in DaVinci Resolve, the underlying mathematics is identical: validate that the new basis vectors are linearly independent, then solve for the unique scalar coefficients [a, b] in the custom basis. In this mini-project, you will write a complete bi-directional basis engine.',
    specifications: [
      'Accept any two 2D candidate basis vectors v = (vx, vy) and w = (wx, wy) and compute their signed parallelogram determinant D = vx*wy - vy*wx.',
      'Detect and flag Linear Dependence (|D| < 1e-9), reporting whether the span collapsed to a 1D line through the origin or the 0D zero vector.',
      'Convert any World Space coordinate (x, y) into custom basis coordinates [a, b]_B and reconstruct a*v + b*w to verify zero floating-point drift.',
      'Extend the engine with a 3D subspace membership check that determines whether a 3D test vector t lies inside the 2D plane spanned by two independent 3D vectors u1 and u2.'
    ],
    cppStarterCode: `#include <iostream>
#include <iomanip>
#include <cmath>

struct Vec2 { double x, y; };

void analyzeAndConvertBasis(Vec2 v, Vec2 w, Vec2 target) {
    double det = v.x * w.y - v.y * w.x;
    std::cout << std::fixed << std::setprecision(3);
    std::cout << "Basis v=(" << v.x << ", " << v.y << "), w=(" << w.x << ", " << w.y << ") | Det = " << det << "\\n";

    if (std::abs(det) < 1e-9) {
        std::cout << "  -> STATUS: LINEARLY DEPENDENT (2D Span Collapsed to 1D Line - Rank 1)\\n\\n";
        return;
    }

    double a = (target.x * w.y - target.y * w.x) / det;
    double b = (v.x * target.y - v.y * target.x) / det;
    Vec2 reconstructed{a * v.x + b * w.x, a * v.y + b * w.y};

    std::cout << "  -> STATUS: VALID 2D BASIS (Rank 2)\\n";
    std::cout << "  -> Target (" << target.x << ", " << target.y << ") in Custom Basis [a, b] = [" << a << ", " << b << "]\\n";
    std::cout << "  -> Reconstructed a*v + b*w = (" << reconstructed.x << ", " << reconstructed.y << ")\\n\\n";
}

int main() {
    analyzeAndConvertBasis({2.0, 1.0}, {1.0, 3.0}, {7.0, 6.0});
    analyzeAndConvertBasis({1.5, -0.5}, {-3.0, 1.0}, {4.0, 2.0});
    return 0;
}`,
    pythonStarterCode: `def analyze_basis_2d(v: tuple[float, float], w: tuple[float, float], target: tuple[float, float]) -> None:
    det = v[0] * w[1] - v[1] * w[0]
    print(f"Basis v={v}, w={w} | Parallelogram Det = {det:.3f}")
    if abs(det) < 1e-9:
        print("  -> STATUS: LINEARLY DEPENDENT! Span collapsed to 1D line (Rank 1)\\n")
        return

    a = (target[0] * w[1] - target[1] * w[0]) / det
    b = (v[0] * target[1] - v[1] * t_y) if False else (v[0] * target[1] - v[1] * target[0]) / det
    recon = (round(a * v[0] + b * w[0], 4), round(a * v[1] + b * w[1], 4))
    print("  -> STATUS: VALID 2D BASIS (Linearly Independent, Rank 2)")
    print(f"  -> World Target {target} => Custom Basis [a, b] = [{a:.3f}, {b:.3f}]")
    print(f"  -> Reconstructed a*v + b*w = {recon}\\n")

if __name__ == "__main__":
    analyze_basis_2d((2.0, 1.0), (1.0, 3.0), (7.0, 6.0))
    analyze_basis_2d((1.5, -0.5), (-3.0, 1.0), (4.0, 2.0))`,
    testCases: [
      {
        id: 'ch06-tc01',
        input: 'v = (2, 1), w = (1, 3), target = (7, 6)',
        expectedOutput: 'Det = 5.000 (Valid Basis, Rank 2) | Custom Coordinates [a, b] = [3.000, 1.000]',
        rationale: 'Since 3*(2,1) + 1*(1,3) = (7,6) and det = 5 != 0, the target decomposes uniquely in the skewed basis.'
      },
      {
        id: 'ch06-tc02',
        input: 'v = (1.5, -0.5), w = (-3.0, 1.0), target = (4, 2)',
        expectedOutput: 'Det = 0.000 -> LINEARLY DEPENDENT (2D Span Collapsed to 1D Line)',
        rationale: 'Here w = -2*v, so the parallelogram area collapses to zero and target (4, 2) off the line cannot be reached.'
      },
      {
        id: 'ch06-tc03',
        input: 'v = (1, 1), w = (-1, 1), target = (4, 6)',
        expectedOutput: 'Det = 2.000 | Custom Coordinates [a, b] = [5.000, 1.000]',
        rationale: 'A 45-degree rotated orthogonal basis decomposes (4, 6) into 5*(1,1) + 1*(-1,1).'
      },
      {
        id: 'ch06-tc04',
        input: 'u1 = (1, 2, 1), u2 = (0, 1, 3), test = (2, 5, 5)',
        expectedOutput: 'test lies inside Span(u1, u2) because test = 2*u1 + 1*u2 (Normal dot product = 0)',
        rationale: 'Confirms a 3D vector is linearly dependent on u1 and u2 when it sits inside their 2D plane span.'
      }
    ],
    verificationChecklist: [
      {
        id: 'ch06-ck01',
        label: '2D Determinant Rank-Collapse Detector',
        verificationDetail: 'Verified 2D determinant D = vx*wy - vy*wx accurately flags collinear vector pairs.'
      },
      {
        id: 'ch06-ck02',
        label: 'Custom Basis Coordinate Round-Trip',
        verificationDetail: 'Confirmed custom basis coordinates [a, b] reconstruct the exact World Space vector a*v + b*w.'
      },
      {
        id: 'ch06-ck03',
        label: 'After Effects Local/World Axis Test',
        verificationDetail: 'Tested a rotated/skewed basis example and verified coordinate conversion accuracy.'
      },
      {
        id: 'ch06-ck04',
        label: '3D Plane Subspace Membership Test',
        verificationDetail: 'Verified 3D plane span membership using linear combination or normal cross-product check.'
      }
    ]
  },
  bossGateConfig: {
    bossTitle: 'Chapter 6 Boss Gate: Span, Linear Independence & Custom Basis Mastery',
    examinerPersona:
      'Grant-Inspired Visual Linear Algebra Examiner — Demands both crisp geometric intuition (lines, planes, parallelogram collapse, origin rule) and exact algebraic coordinate decompositions.',
    syllabusTopics: [
      'Interpreting coordinates as scalars scaling basis vectors (standard basis vs. non-standard custom basis)',
      'Linear combinations and geometric span in 2D and 3D (0D origin, 1D line, 2D plane through origin, 3D space)',
      'Linear Independence vs. Linear Dependence (homogeneous equation c1*v1 + c2*v2 = 0 and 2D collinear collapse vx*wy - vy*wx = 0)',
      'Formal definition of a Basis, Vector Subspace axioms (zero vector + closure), and applied coordinate frames in After Effects / DaVinci Resolve'
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Ask the student to explain geometrically and algebraically why a shifted line/plane that misses the origin fails to be a vector subspace, OR what happens geometrically to the span of three 3D vectors when the third vector is a linear combination of the first two.',
      q2CalculationFocus:
        'Give two concrete non-standard 2D basis vectors v and w and an unseen target vector t, asking the student to solve for the exact custom basis scalars [a, b] such that a*v + b*w = t (or find the exact parameter k that makes two vectors linearly dependent).',
      q3AppliedScenarioFocus:
        'Present an After Effects skewed local layer axis or DaVinci Resolve color-primary basis scenario where two candidate basis vectors nearly or completely align, and ask the student to diagnose the rank/dimension collapse and its effect on coordinate invertibility.'
    },
    gradingRubric: [
      'Q1 must connect the algebraic condition (e.g., zero vector inclusion or c3*v3 redundancy) directly to the geometric shape of the span.',
      'Q2 must show the linear system setup and arrive at the exact numeric scalars [a, b] or dependency parameter.',
      'Q3 must accurately explain why linear dependence prevents reaching points off the collapsed line/plane.'
    ]
  }
};
