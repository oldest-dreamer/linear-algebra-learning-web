import { ChapterContent } from '../../types/curriculum';
import { getChapterMeta } from '../curriculumMap';

export const ch09Content: ChapterContent = {
  meta: getChapterMeta(9)!,
  videoEmbed: {
    title: 'Dot products and duality | Chapter 9, Essence of linear algebra',
    author: '3Blue1Brown (Grant Sanderson)',
    embedUrl: 'https://www.youtube.com/embed/LyGKycYT2v0',
    watchNotes:
      'Watch how Grant connects the simple component-by-component formula u_x*v_x + u_y*v_y to geometric orthogonal projection—and reveals through Duality why taking a dot product with a vector u is identical to multiplying by a 1x2 matrix [u_x, u_y].',
    companionVideos: [
      {
        code: '3B1B Ch. 9',
        title: 'Dot products and duality',
        videoId: 'LyGKycYT2v0',
        embedUrl: 'https://www.youtube.com/embed/LyGKycYT2v0',
        summary: 'Geometric projections, sign of the dot product (acute, 90° orthogonal, obtuse), and why every 1xn linear transformation corresponds to a dual vector.'
      },
      {
        code: '3B1B Ch. 10',
        title: 'Cross products',
        videoId: 'eu6i7WJeinw',
        embedUrl: 'https://www.youtube.com/embed/eu6i7WJeinw',
        summary: 'Signed 2D parallelogram area, 3D surface normal vector perpendicular to a and b, right-hand rule, and anti-commutativity a x b = -(b x a).'
      },
      {
        code: '3B1B Ch. 11',
        title: 'Cross products in the light of linear transformations',
        videoId: 'BaM7OCEm3G0',
        embedUrl: 'https://www.youtube.com/embed/BaM7OCEm3G0',
        summary: 'Why the 3x3 determinant formula with i-hat, j-hat, k-hat in the top row produces the exact 3D vector whose dot product measures 3D parallelepiped volume.'
      }
    ]
  },
  overview:
    'The Dot Product and Cross Product are the workhorses of 3D computer graphics, physics engines, shader lighting, and AI vector search. Completing Track B of Step 1 (Foundations), this chapter unifies algebraic component formulas with deep 3Blue1Brown geometric intuition: how the dot product measures alignment, orthogonal shadows, and Lambertian diffuse lighting (max(0, N . L)); why Duality equates a row matrix [u_x, u_y] with taking a dot product; and how the 3D cross product builds perpendicular surface normals, triangle areas, and backface culling tests.',
  learningObjectives: [
    'Compute the Dot Product both algebraically (u_x*v_x + u_y*v_y + u_z*v_z) and geometrically (|u|*|v|*cos(theta)), classify angles as acute (>0), orthogonal (=0), or obtuse (<0), and compute scalar and vector projections.',
    'Explain Duality (3Blue1Brown Ch. 9): why any linear transformation from 2D/3D space onto the 1D number line is represented by a 1xn row matrix whose entries are the coordinates of a dual vector.',
    'Compute the 2D signed parallelogram area (a_x*b_y - a_y*b_x) and the 3D Cross Product a x b via the 3x3 determinant expansion, verify orthogonality to both inputs, and prove anti-commutativity a x b = -(b x a).',
    'Apply dot and cross products to 3D triangle surface normals, triangle area (1/2 |a x b|), GPU backface culling, Lambertian diffuse pixel shading, DaVinci Resolve chroma-key distance, and AI cosine similarity.'
  ],
  sections: [
    {
      id: 'ch09-sec01',
      title: '1. The Dot Product: Algebraic Pairing Meets Geometric Projection',
      summary: 'Why multiplying matching coordinates and adding them up secretly projects one vector onto another and measures the cosine of the angle between them.',
      paragraphs: [
        'Given two vectors $\\vec{u} = \\begin{bmatrix} u_x \\\\ u_y \\\\ u_z \\end{bmatrix}$ and $\\vec{v} = \\begin{bmatrix} v_x \\\\ v_y \\\\ v_z \\end{bmatrix}$ of the same dimension, their algebraic Dot Product (or Inner Product) is computed by multiplying matching coordinates and summing the results into a single scalar number: $\\vec{u} \\cdot \\vec{v} = u_x v_x + u_y v_y + u_z v_z$. Notice that the input is two vectors, while the output is a single scalar.',
        'Geometrically, $\\vec{u} \\cdot \\vec{v}$ has a breathtaking meaning: imagine shining a light perpendicular to vector $\\vec{v}$ so that $\\vec{u}$ casts an orthogonal shadow onto the line of $\\vec{v}$. The signed length of that shadow is $|\\vec{u}|\\cos\\theta$, where $\\theta$ is the angle between $\\vec{u}$ and $\\vec{v}$. Multiplying that projected shadow length by the length of $\\vec{v}$ yields the geometric dot product formula: $\\vec{u} \\cdot \\vec{v} = |\\vec{u}|\\,|\\vec{v}|\\cos\\theta$.',
        'Because $|\\vec{u}| > 0$ and $|\\vec{v}| > 0$ for non-zero vectors, the sign of $\\vec{u} \\cdot \\vec{v}$ immediately tells you how the two arrows align in space: (1) If $\\vec{u} \\cdot \\vec{v} > 0$, then $\\cos\\theta > 0$ and the angle is acute ($\\theta < 90^\\circ$—they point in generally the same direction); (2) If $\\vec{u} \\cdot \\vec{v} = 0$, then $\\cos\\theta = 0$ and the vectors are strictly Orthogonal ($\\theta = 90^\\circ$—perpendicular!); and (3) If $\\vec{u} \\cdot \\vec{v} < 0$, then $\\cos\\theta < 0$ and the angle is obtuse ($\\theta > 90^\\circ$—they point in opposing directions).'
      ],
      keyFormulas: [
        {
          label: 'Algebraic & Geometric Dot Product Equivalence',
          latex: '\\vec{u} \\cdot \\vec{v} = \\sum_{i=1}^{n} u_i v_i = u_x v_x + u_y v_y + u_z v_z = |\\vec{u}|\\,|\\vec{v}|\\cos\\theta \\implies \\cos\\theta = \\frac{\\vec{u}\\cdot\\vec{v}}{|\\vec{u}|\\,|\\vec{v}|}',
          explanation: 'Equating the fast coordinate sum with the geometric cosine formula lets us find the exact angle theta between any two vectors.'
        },
        {
          label: 'Scalar Projection & Vector Projection of u onto v',
          latex: '\\operatorname{comp}_{\\vec{v}}(\\vec{u}) = \\frac{\\vec{u}\\cdot\\vec{v}}{|\\vec{v}|}, \\qquad \\operatorname{proj}_{\\vec{v}}(\\vec{u}) = \\left(\\frac{\\vec{u}\\cdot\\vec{v}}{|\\vec{v}|}\\right)\\frac{\\vec{v}}{|\\vec{v}|} = \\left(\\frac{\\vec{u}\\cdot\\vec{v}}{\\vec{v}\\cdot\\vec{v}}\\right)\\vec{v}',
          explanation: 'Scalar projection measures the signed shadow length along v; multiplying by unit vector v/|v| produces the 2D/3D shadow vector.'
        }
      ],
      realWorldCallout: {
        domain: 'AI Vector Embeddings (RAG / LLMs) & DaVinci Resolve Chroma Keyers',
        headline: 'Cosine Similarity Is Just the Dot Product of Normalized Vectors',
        body: 'When a search engine or LLM compares two 1536-dimensional text embedding vectors u and v, it computes their Cosine Similarity: (u . v) / (|u| |v|). If the vectors are pre-normalized to unit length (|u| = |v| = 1), cosine similarity reduces to a single hardware SIMD dot product u . v! Similarly, DaVinci Resolve\'s 3D Qualifier compares pixel RGB vectors against a key color in 3D color space.'
      },
      interactivePrompt: 'In Tab 1 of the Dot/Cross & Lighting Lab above, drag vector u until u · v = 0, then toggle ON the Hint Overlay to see the 90° orthogonal line and right-angle projection foot.'
    },
    {
      id: 'ch09-sec02',
      title: '2. Duality: Why a Dot Product Is Secretly a 1×n Linear Transformation',
      summary: '3Blue1Brown\'s deepest insight: why the symmetry between projecting onto a unit vector and multiplying by a 1x2 row matrix is no coincidence.',
      paragraphs: [
        'Still a bit puzzled as to why the coordinate formula $u_x v_x + u_y v_y$ has anything to do with geometric shadows and $\\cos\\theta$? In 3Blue1Brown Chapter 9, Grant reveals the answer through Duality. Consider a linear transformation $L: \\mathbb{R}^2 \\to \\mathbb{R}^1$ that squishes 2D space flat onto a 1D number line while keeping grid lines evenly spaced. Because $L$ maps 2D inputs to 1D outputs, its matrix has $1$ row and $2$ columns: $\\begin{bmatrix} a & b \\end{bmatrix}$, where $a = L(\\hat{i})$ is the number where $\\hat{i}$ lands and $b = L(\\hat{j})$ is the number where $\\hat{j}$ lands.',
        'Look at how you multiply that $1\\times 2$ row matrix by a column vector $\\begin{bmatrix} x \\\\ y \\end{bmatrix}$: $\\begin{bmatrix} a & b \\end{bmatrix}\\begin{bmatrix} x \\\\ y \\end{bmatrix} = a x + b y$—which is identical line-for-line to taking the dot product $\\begin{bmatrix} a \\\\ b \\end{bmatrix} \\cdot \\begin{bmatrix} x \\\\ y \\end{bmatrix}$!',
        'Now tilt that 1D number line into 2D space along a unit vector $\\hat{u} = (u_x, u_y)$ and project every 2D vector straight down onto the line of $\\hat{u}$. By symmetry across the diagonal between $\\hat{i} = (1,0)$ and $\\hat{u} = (u_x, u_y)$, projecting $\\hat{i}$ onto $\\hat{u}$ gives the exact same length $u_x$ as projecting $\\hat{u}$ onto the $x$-axis! Likewise, projecting $\\hat{j}$ onto $\\hat{u}$ lands at $u_y$. Therefore, the $1\\times 2$ linear projection matrix onto the line of $\\hat{u}$ MUST have columns $[u_x,\\; u_y]$! Every linear transformation to the number line is the dual of a vector in space.'
      ],
      keyFormulas: [
        {
          label: 'Duality Between a 1xn Row Matrix and a Column Vector Dot Product',
          latex: 'L_{\\vec{u}}(\\vec{v}) = \\vec{u}^T \\vec{v} = \\begin{bmatrix} u_x & u_y & u_z \\end{bmatrix} \\begin{bmatrix} v_x \\\\ v_y \\\\ v_z \\end{bmatrix} = u_x v_x + u_y v_y + u_z v_z = \\vec{u} \\cdot \\vec{v}',
          explanation: 'Every vector u has a dual 1xn linear functional u^T; evaluating the linear transformation u^T * v is taking the dot product u . v.'
        }
      ],
      realWorldCallout: {
        domain: 'Neural Network Linear Layers & Image Convolution Filters',
        headline: 'Every Single Neuron in a Deep Network Is a Dual Vector Dot Product',
        body: 'A single artificial neuron with weight row vector w^T = [w1, w2, ..., wn] applies a 1xn linear transformation w^T * x to the input feature vector x. Geometrically, the neuron is measuring the orthogonal projection of the input data onto the direction of its weight vector w!'
      }
    },
    {
      id: 'ch09-sec03',
      title: '3. The Cross Product: Signed Area, 3D Surface Normals & Anti-Commutativity',
      summary: 'Building a 3D vector strictly perpendicular to two input vectors whose length equals the area of their parallelogram.',
      paragraphs: [
        'In 2D, given two vectors $\\vec{a} = (a_x, a_y)$ and $\\vec{b} = (b_x, b_y)$, the $2\\times 2$ determinant $\\det([\\vec{a}\\; \\vec{b}]) = a_x b_y - a_y b_x$ measures the Signed Area of the parallelogram spanned by $\\vec{a}$ and $\\vec{b}$. Why "signed"? Because if $\\vec{a}$ is to the right of $\\vec{b}$ (so rotating from $\\vec{a}$ to $\\vec{b}$ goes counterclockwise, just like from $\\hat{i}$ to $\\hat{j}$), the area is positive ($+A$); if you swap their order so $\\vec{b}$ comes first, the orientation flips and the determinant becomes negative ($-A$).',
        'In 3D space $\\mathbb{R}^3$, the true Cross Product $\\vec{a} \\times \\vec{b}$ combines two pieces of geometric data into a brand-new 3D vector $\\vec{n} = \\vec{a} \\times \\vec{b}$: (1) Its Magnitude $|\\vec{a} \\times \\vec{b}| = |\\vec{a}|\\,|\\vec{b}|\\sin\\theta$ equals the exact area of the 3D parallelogram spanned by $\\vec{a}$ and $\\vec{b}$ (and half of that, $\\frac{1}{2}|\\vec{a} \\times \\vec{b}|$, is the area of the triangle with edges $\\vec{a}, \\vec{b}$!); and (2) Its Direction is strictly perpendicular (orthogonal) to BOTH $\\vec{a}$ and $\\vec{b}$ (so $(\\vec{a} \\times \\vec{b}) \\cdot \\vec{a} = 0$ and $(\\vec{a} \\times \\vec{b}) \\cdot \\vec{b} = 0$), pointing in the direction given by the Right-Hand Rule (point index finger along $\\vec{a}$, middle finger along $\\vec{b}$, and your thumb points along $\\vec{a} \\times \\vec{b}$).',
        'Because swapping $\\vec{a}$ and $\\vec{b}$ reverses the right-hand curl, the cross product is Anti-Commutative: $\\vec{b} \\times \\vec{a} = -(\\vec{a} \\times \\vec{b})$. And if $\\vec{a}$ and $\\vec{b}$ are collinear (parallel, $\\theta = 0^\\circ$ or $180^\\circ$), their parallelogram flattens to zero area, so $\\vec{a} \\times \\vec{b} = \\vec{0}$ (in particular, $\\vec{a} \\times \\vec{a} = \\vec{0}$).'
      ],
      keyFormulas: [
        {
          label: '3D Cross Product via 3x3 Symbolic Determinant',
          latex: '\\vec{a} \\times \\vec{b} = \\det\\begin{bmatrix} \\hat{i} & \\hat{j} & \\hat{k} \\\\ a_x & a_y & a_z \\\\ b_x & b_y & b_z \\end{bmatrix} = \\begin{bmatrix} a_y b_z - a_z b_y \\\\ a_z b_x - a_x b_z \\\\ a_x b_y - a_y b_x \\end{bmatrix}',
          explanation: 'Each coordinate of a x b is the 2D signed area of the shadow of the parallelogram projected onto the perpendicular coordinate plane.'
        },
        {
          label: 'Magnitude, Triangle Area & Anti-Commutativity',
          latex: '|\\vec{a} \\times \\vec{b}| = |\\vec{a}|\\,|\\vec{b}|\\sin\\theta = \\text{Area}_{\\text{parallelogram}}, \\qquad \\text{Area}_{\\triangle} = \\frac{1}{2}|\\vec{a} \\times \\vec{b}|, \\qquad \\vec{b} \\times \\vec{a} = -(\\vec{a} \\times \\vec{b})',
          explanation: 'Reversing the order of the cross product negates the normal vector without changing its length.'
        }
      ],
      realWorldCallout: {
        domain: '3D Mesh Winding Order (Counterclockwise Front Faces in OpenGL/Vulkan)',
        headline: 'Why Vertex Winding Order Determines Which Way a 3D Polygon Faces',
        body: 'Given a 3D triangle with vertices P0, P1, P2 in Counterclockwise (CCW) order, edge vectors a = P1 - P0 and b = P2 - P0 produce an outward-pointing surface normal N = a x b. If an artist accidentally lists the vertices in Clockwise order (P0, P2, P1), the cross product computes b x a = -N, flipping the normal inside-out!'
      },
      interactivePrompt: 'Switch to Tab 2 (Cross Product & 3D Surface Normals) in the Lab above and click the "Active Order" button to flip between a × b and b × a, watching the normal arrow invert.'
    },
    {
      id: 'ch09-sec04',
      title: '4. 3D Shader Geometry: Lambertian Diffuse Lighting & Backface Culling',
      summary: 'Combining cross-product surface normals with dot-product light and view checks inside every 3D graphics pipeline.',
      paragraphs: [
        'Let\'s see how a 3D renderer in After Effects, DaVinci Resolve Fusion 3D, Blender, or Unreal Engine uses BOTH the cross product and the dot product on every single triangle of a 3D model. First, given a triangle\'s three 3D corners $P_0, P_1, P_2$, the engine subtracts two edge vectors $\\vec{e}_1 = P_1 - P_0$ and $\\vec{e}_2 = P_2 - P_0$, computes their cross product $\\vec{n} = \\vec{e}_1 \\times \\vec{e}_2$, and normalizes it to a unit Surface Normal $\\hat{N} = \\frac{\\vec{n}}{|\\vec{n}|}$.',
        'Second, before wasting GPU cycles shading pixels on the back side of a closed 3D object that the camera cannot even see, the engine performs Backface Culling: let $\\vec{V}$ be the vector pointing from the triangle toward the camera eye. If $\\hat{N} \\cdot \\vec{V} > 0$, the angle is acute ($< 90^\\circ$) and the triangle faces the camera (Visible). If $\\hat{N} \\cdot \\vec{V} \\le 0$, the triangle is facing away from the camera and is immediately discarded!',
        'Third, for every visible front-facing triangle, the pixel shader computes Lambertian Diffuse Lighting: let $\\hat{L}$ be the unit vector pointing from the surface toward the light source. By Lambert\'s Cosine Law, incoming light energy spreads out proportionally to $\\cos\\theta = \\hat{N} \\cdot \\hat{L}$. When $\\hat{N}$ and $\\hat{L}$ align ($\\theta = 0^\\circ$), $\\hat{N} \\cdot \\hat{L} = 1.0$ (100% brightness). At a grazing $90^\\circ$ angle, $\\hat{N} \\cdot \\hat{L} = 0.0$. And if the light is behind the surface ($\\hat{N} \\cdot \\hat{L} < 0$), we clamp at zero: $I_{\\text{diffuse}} = \\max(0,\\; \\hat{N} \\cdot \\hat{L})$.'
      ],
      keyFormulas: [
        {
          label: 'Triangle Unit Surface Normal from Three Vertices (P0, P1, P2)',
          latex: '\\vec{n} = (P_1 - P_0) \\times (P_2 - P_0), \\qquad \\hat{N} = \\frac{\\vec{n}}{|\\vec{n}|}',
          explanation: 'Taking the cross product of two triangle edge vectors produces a normal perpendicular to the face.'
        },
        {
          label: 'Backface Culling Criterion & Lambertian Diffuse Shading Law',
          latex: '\\text{Visible} \\iff \\hat{N} \\cdot \\vec{V}_{\\text{toCam}} > 0, \\qquad I_{\\text{diffuse}} = \\max(0,\\; \\hat{N} \\cdot \\hat{L})',
          explanation: 'One dot product culls invisible backfaces; a second dot product computes realistic cosine surface shading.'
        }
      ],
      realWorldCallout: {
        domain: 'After Effects 3D Layers, Cinema 4D / Fusion 3D & GLSL Shaders',
        headline: 'The Single Most Executed Line of Code in All of 3D Graphics',
        body: 'Open almost any GLSL, HLSL, or Metal fragment shader and you will see `float diff = max(dot(N, L), 0.0);`. That single dot product—running billions of times per second across GPU shader cores—is what gives 3D spheres, characters, and motion-graphics extrusions their sense of three-dimensional depth.'
      }
    }
  ],
  workedExamples: [
    {
      id: 'ch09-ex01',
      title: 'Computing the Angle and Orthogonal Projection of u onto v',
      sourceStyle: 'MIT 18.02 / 18.06 Vector Geometry Walkthrough',
      problemStatement:
        'Given 2D vectors $\\vec{u} = \\begin{bmatrix} 2 \\\\ 6 \\end{bmatrix}$ and $\\vec{v} = \\begin{bmatrix} 4 \\\\ 2 \\end{bmatrix}$, compute (a) the dot product $\\vec{u} \\cdot \\vec{v}$, (b) the cosine of the angle $\\cos\\theta$ between them, and (c) the orthogonal projection vector $\\operatorname{proj}_{\\vec{v}}(\\vec{u})$.',
      givenData: [
        '$\\vec{u} = (2, 6)^T$ and $\\vec{v} = (4, 2)^T$'
      ],
      steps: [
        {
          stepTitle: 'Step 1 — Compute the Dot Product u . v and Squared Length v . v',
          explanation:
            'Multiply matching components and add.',
          latex: '\\vec{u} \\cdot \\vec{v} = (2)(4) + (6)(2) = 8 + 12 = 20, \\qquad \\vec{v} \\cdot \\vec{v} = 4^2 + 2^2 = 20'
        },
        {
          stepTitle: 'Step 2 — Compute Lengths and cos(theta)',
          explanation:
            'Find $|\\vec{u}| = \\sqrt{2^2 + 6^2} = \\sqrt{40} = 2\\sqrt{10}$ and $|\\vec{v}| = \\sqrt{20} = 2\\sqrt{5}$.',
          latex: '\\cos\\theta = \\frac{\\vec{u}\\cdot\\vec{v}}{|\\vec{u}|\\,|\\vec{v}|} = \\frac{20}{\\sqrt{40}\\sqrt{20}} = \\frac{20}{20\\sqrt{2}} = \\frac{1}{\\sqrt{2}} \\implies \\theta = 45^\\circ'
        },
        {
          stepTitle: 'Step 3 — Compute the Orthogonal Vector Projection proj_v(u)',
          explanation:
            'Substitute $\\vec{u}\\cdot\\vec{v} = 20$ and $\\vec{v}\\cdot\\vec{v} = 20$ into the projection formula.',
          latex: '\\operatorname{proj}_{\\vec{v}}(\\vec{u}) = \\left(\\frac{\\vec{u}\\cdot\\vec{v}}{\\vec{v}\\cdot\\vec{v}}\\right)\\vec{v} = \\left(\\frac{20}{20}\\right)\\begin{bmatrix} 4 \\\\ 2 \\end{bmatrix} = \\begin{bmatrix} 4 \\\\ 2 \\end{bmatrix}'
        }
      ],
      finalAnswer: 'u . v = 20, theta = 45 deg (cos(theta) = 1/sqrt(2)), and proj_v(u) = (4, 2).',
      takeaway: 'Notice that the error vector u - proj_v(u) = (2-4, 6-2) = (-2, 4) satisfies (-2, 4) . (4, 2) = -8 + 8 = 0, confirming the shadow drops at a strict 90-degree angle!'
    },
    {
      id: 'ch09-ex02',
      title: '3D Triangle Surface Normal & Area via the Cross Product',
      sourceStyle: '3D Computer Graphics & Multivariable Calculus',
      problemStatement:
        'A 3D triangle has vertices $P_0 = (1, 0, 0)$, $P_1 = (3, 2, 0)$, and $P_2 = (1, 2, 3)$. Compute (a) the outward normal vector $\\vec{n} = (P_1 - P_0) \\times (P_2 - P_0)$, (b) the area of the triangle, and (c) the unit surface normal $\\hat{N}$.',
      givenData: [
        'Edge vector $\\vec{a} = P_1 - P_0 = (2, 2, 0)$',
        'Edge vector $\\vec{b} = P_2 - P_0 = (0, 2, 3)$'
      ],
      steps: [
        {
          stepTitle: 'Step 1 — Expand the 3x3 Cross Product Determinant a x b',
          explanation:
            'Compute the three $2\\times 2$ minor determinants for $\\vec{a} = (2, 2, 0)$ and $\\vec{b} = (0, 2, 3)$.',
          latex: '\\vec{n} = \\vec{a} \\times \\vec{b} = \\begin{bmatrix} (2)(3) - (0)(2) \\\\ (0)(0) - (2)(3) \\\\ (2)(2) - (2)(0) \\end{bmatrix} = \\begin{bmatrix} 6 \\\\ -6 \\\\ 4 \\end{bmatrix}'
        },
        {
          stepTitle: 'Step 2 — Verify Orthogonality & Compute Triangle Area',
          explanation:
            'Quick sanity check: $\\vec{n} \\cdot \\vec{a} = 6(2) + (-6)(2) + 4(0) = 0$. Now compute $|\\vec{n}|$ and divide by $2$ for the triangle area.',
          latex: '|\\vec{n}| = \\sqrt{6^2 + (-6)^2 + 4^2} = \\sqrt{36 + 36 + 16} = \\sqrt{88} = 2\\sqrt{22} \\implies \\text{Area}_{\\triangle} = \\frac{1}{2}|\\vec{n}| = \\sqrt{22} \\approx 4.69'
        },
        {
          stepTitle: 'Step 3 — Normalize to Unit Surface Normal N-hat',
          explanation:
            'Divide $\\vec{n} = (6, -6, 4)$ by $|\\vec{n}| = 2\\sqrt{22}$.',
          latex: '\\hat{N} = \\frac{1}{2\\sqrt{22}}\\begin{bmatrix} 6 \\\\ -6 \\\\ 4 \\end{bmatrix} = \\frac{1}{\\sqrt{22}}\\begin{bmatrix} 3 \\\\ -3 \\\\ 2 \\end{bmatrix}'
        }
      ],
      finalAnswer: 'Normal n = (6, -6, 4), Triangle Area = sqrt(22) (~4.69), Unit Normal N-hat = (3, -3, 2)/sqrt(22).',
      takeaway: 'Always run the 2-second sanity check (a x b) . a == 0 and (a x b) . b == 0 after computing any cross product.'
    },
    {
      id: 'ch09-ex03',
      title: 'Lambertian Diffuse Shading & Backface Culling Check',
      sourceStyle: 'GPU Fragment Shader Pipeline Drill',
      problemStatement:
        'A 3D polygon has unit surface normal $\\hat{N} = (0.0, 0.6, 0.8)$. (a) If the vector from the polygon to the camera is $\\vec{V} = (0, -2, 1)$, is the polygon front-facing (visible) or back-facing (culled)? (b) If a directional light shines from direction $\\hat{L} = (0.0, 0.8, 0.6)$, what is the polygon\'s Lambertian diffuse brightness $I = \\max(0, \\hat{N} \\cdot \\hat{L})$?',
      givenData: [
        'Unit normal: $\\hat{N} = (0.0, 0.6, 0.8)$ (note $0.6^2 + 0.8^2 = 1.0$)',
        'Camera view vector: $\\vec{V} = (0, -2, 1)$',
        'Unit light vector: $\\hat{L} = (0.0, 0.8, 0.6)$'
      ],
      steps: [
        {
          stepTitle: 'Step 1 — Backface Culling Check via N-hat . V',
          explanation:
            'Compute the dot product $\\hat{N} \\cdot \\vec{V}$. If strictly negative, the face points away from the camera.',
          latex: '\\hat{N} \\cdot \\vec{V} = (0)(0) + (0.6)(-2) + (0.8)(1) = -1.2 + 0.8 = -0.4 < 0 \\implies \\text{BACK-FACING (Culled!)}'
        },
        {
          stepTitle: 'Step 2 — Lambertian Diffuse Intensity Calculation',
          explanation:
            'For a two-sided shader or when viewed from the front, compute $\\hat{N} \\cdot \\hat{L}$.',
          latex: 'I_{\\text{diffuse}} = \\max(0,\\; \\hat{N} \\cdot \\hat{L}) = (0)(0) + (0.6)(0.8) + (0.8)(0.6) = 0.48 + 0.48 = 0.96 \\; (96\\% \\text{ brightness})'
        }
      ],
      finalAnswer: '(a) Back-facing (N . V = -0.4 < 0). (b) Lambertian diffuse intensity = 0.96 (96%).',
      takeaway: 'Notice how fast the GPU decides visibility and lighting: just 3 multiplies and 2 adds per dot product!'
    },
    {
      id: 'ch09-ex04',
      title: 'Duality in Action: Representing a 3D Plane Projection as a 1x3 Matrix',
      sourceStyle: '3Blue1Brown Ch. 9 Duality Problem',
      problemStatement:
        'A linear functional $L: \\mathbb{R}^3 \\to \\mathbb{R}$ sends the standard basis vectors to $L(\\hat{i}) = 3$, $L(\\hat{j}) = -2$, and $L(\\hat{k}) = 5$. Write the $1\\times 3$ matrix for $L$, identify its dual 3D vector $\\vec{u}$, and evaluate $L(\\vec{v})$ at $\\vec{v} = (2, 4, 1)$.',
      givenData: [
        '$L(\\hat{i}) = 3,\\; L(\\hat{j}) = -2,\\; L(\\hat{k}) = 5$',
        'Test vector $\\vec{v} = (2, 4, 1)^T$'
      ],
      steps: [
        {
          stepTitle: 'Step 1 — Form the 1x3 Row Matrix and Dual Vector',
          explanation:
            'The three columns of the $1\\times 3$ matrix are the landing scalars $L(\\hat{i}), L(\\hat{j}), L(\\hat{k})$.',
          latex: 'M_L = \\begin{bmatrix} 3 & -2 & 5 \\end{bmatrix} \\iff \\text{Dual vector } \\vec{u} = \\begin{bmatrix} 3 \\\\ -2 \\\\ 5 \\end{bmatrix}'
        },
        {
          stepTitle: 'Step 2 — Evaluate L(v) via Matrix Product / Dot Product',
          explanation:
            'Multiply the $1\\times 3$ matrix by $\\vec{v}$ (or dot $\\vec{u} \\cdot \\vec{v}$).',
          latex: 'L(\\vec{v}) = \\begin{bmatrix} 3 & -2 & 5 \\end{bmatrix}\\begin{bmatrix} 2 \\\\ 4 \\\\ 1 \\end{bmatrix} = 3(2) + (-2)(4) + 5(1) = 6 - 8 + 5 = 3'
        }
      ],
      finalAnswer: '1x3 matrix = [3, -2, 5], dual vector u = (3, -2, 5)^T, and L(v) = 3.',
      takeaway: 'Every 1xn matrix is the transpose of its dual n-dimensional vector.'
    }
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'C++20 Vec3 Engine: Dot, Cross, Projection, Backface Culling & Lambert Shader',
      filename: 'dot_cross_shader.cpp',
      code: `#include <iostream>
#include <cmath>
#include <algorithm>
#include <iomanip>

struct Vec3 {
    double x, y, z;

    Vec3 operator-(const Vec3& r) const { return {x - r.x, y - r.y, z - r.z}; }
    Vec3 operator*(double s) const { return {x * s, y * s, z * s}; }

    double dot(const Vec3& r) const {
        return x * r.x + y * r.y + z * r.z;
    }

    Vec3 cross(const Vec3& r) const {
        return {
            y * r.z - z * r.y,
            z * r.x - x * r.z,
            x * r.y - y * r.x
        };
    }

    double norm() const { return std::sqrt(dot(*this)); }

    Vec3 normalized() const {
        double len = norm();
        return len > 1e-12 ? (*this) * (1.0 / len) : Vec3{0, 0, 0};
    }
};

// Orthogonal vector projection of u onto v
Vec3 projectOnto(const Vec3& u, const Vec3& v) {
    double vv = v.dot(v);
    return vv > 1e-12 ? v * (u.dot(v) / vv) : Vec3{0, 0, 0};
}

// Lambertian diffuse shading intensity in [0.0, 1.0]
double lambertDiffuse(const Vec3& unitNormal, const Vec3& unitLightDir) {
    return std::max(0.0, unitNormal.dot(unitLightDir));
}

int main() {
    Vec3 p0{1, 0, 0}, p1{3, 2, 0}, p2{1, 2, 3};
    Vec3 rawNormal = (p1 - p0).cross(p2 - p0);
    Vec3 unitN = rawNormal.normalized();
    double triArea = 0.5 * rawNormal.norm();

    Vec3 lightDir = Vec3{1.0, -1.0, 2.0}.normalized();
    std::cout << std::fixed << std::setprecision(3);
    std::cout << "Raw Normal: (" << rawNormal.x << ", " << rawNormal.y << ", " << rawNormal.z << ")\\n";
    std::cout << "Triangle Area: " << triArea << " | Lambert Intensity: "
              << lambertDiffuse(unitN, lightDir) << "\\n";
    return 0;
}`,
      compilerNotes: 'Compile with: g++ -std=c++20 -O2 dot_cross_shader.cpp -o dot_cross_shader',
      annotations: [
        {
          lines: '16-22',
          title: '3D Cross Product Implementation',
          explanation: 'Implements the exact 3x3 determinant expansion (ay*bz - az*by, az*bx - ax*bz, ax*by - ay*bx).'
        },
        {
          lines: '39-41',
          title: 'Clamped Lambertian Cosine Law',
          explanation: 'std::max(0.0, unitNormal.dot(unitLightDir)) clamps negative backface dot products to 0.0.'
        }
      ]
    },
    {
      language: 'python',
      label: 'Python 3.12 3D Triangle Mesh Normal, Backface Culler & Cosine Similarity Engine',
      filename: 'dot_cross_shader.py',
      code: `import math

Vec3 = tuple[float, float, float]

def dot(u: Vec3, v: Vec3) -> float:
    return u[0] * v[0] + u[1] * v[1] + u[2] * v[2]

def cross(a: Vec3, b: Vec3) -> Vec3:
    return (
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    )

def normalize(v: Vec3) -> Vec3:
    length = math.sqrt(dot(v, v))
    return (v[0] / length, v[1] / length, v[2] / length) if length > 1e-12 else (0.0, 0.0, 0.0)

def shade_triangle(p0: Vec3, p1: Vec3, p2: Vec3, to_camera: Vec3, to_light: Vec3) -> dict:
    e1 = (p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2])
    e2 = (p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2])
    raw_n = cross(e1, e2)
    area = 0.5 * math.sqrt(dot(raw_n, raw_n))
    unit_n = normalize(raw_n)
    unit_l = normalize(to_light)
    visible = dot(unit_n, to_camera) > 0.0
    diffuse = max(0.0, dot(unit_n, unit_l)) if visible else 0.0
    return {
        "raw_normal": raw_n,
        "area": round(area, 4),
        "visible": visible,
        "lambert_diffuse": round(diffuse, 4),
    }

if __name__ == "__main__":
    result = shade_triangle(
        p0=(1, 0, 0), p1=(3, 2, 0), p2=(1, 2, 3),
        to_camera=(2, -2, 5), to_light=(1, -1, 2)
    )
    print("Triangle shader evaluation:", result)`,
      compilerNotes: 'Run with: python3 dot_cross_shader.py',
      annotations: [
        {
          lines: '19-33',
          title: 'Complete Per-Triangle Geometry & Shading Pass',
          explanation: 'Computes edge vectors e1 and e2, extracts normal via cross(e1, e2), tests backface culling via dot(unit_n, to_camera) > 0, and calculates Lambertian diffuse shading.'
        }
      ]
    }
  ],
  practiceQuestions: [
    {
      id: 'ch09-q01',
      number: 1,
      title: 'Testing Orthogonality via the Dot Product',
      category: 'Dot Product & Orthogonality',
      prompt:
        'For what real value of $k$ are the 3D vectors $\\vec{u} = (3, -2, 4)$ and $\\vec{v} = (2, 5, k)$ strictly orthogonal (perpendicular, $\\theta = 90^\\circ$)?',
      placeholder: 'Enter the number k',
      expectedKeywords: ['1'],
      acceptedAnswers: ['1', '1.0', 'k=1', 'k = 1'],
      hint1: {
        title: 'Hint 1 — Recall the Zero-Dot-Product Condition',
        nudge: 'Two non-zero vectors are perpendicular (90 degrees) if and only if their dot product equals 0.',
        labActionLabel: 'Highlight 90° Orthogonal Line in Lab'
      },
      hint2: {
        title: 'Hint 2 — Solve 3(2) + (-2)(5) + 4(k) = 0',
        skeleton: '$\\vec{u} \\cdot \\vec{v} = 6 - 10 + 4k = 0 \\implies 4k = 4 \\implies k = ?$',
        latex: '-4 + 4k = 0 \\implies k = 1'
      },
      fullSolution: {
        explanation:
          'Setting the dot product u . v = 3(2) + (-2)(5) + 4k = 0 gives 6 - 10 + 4k = 0, so 4k = 4 and k = 1.',
        latex: '3(2) + (-2)(5) + 4(1) = 6 - 10 + 4 = 0 \\implies k = 1',
        finalValue: '1'
      }
    },
    {
      id: 'ch09-q02',
      number: 2,
      title: 'Computing the Orthogonal Vector Projection proj_v(u)',
      category: 'Vector Projection',
      prompt:
        'Compute the orthogonal projection vector $\\operatorname{proj}_{\\vec{v}}(\\vec{u})$ of $\\vec{u} = (5, 5)$ onto $\\vec{v} = (3, 1)$, and enter your answer in $(x, y)$ format.',
      placeholder: 'e.g. (6, 2)',
      expectedKeywords: ['6', '2'],
      acceptedAnswers: ['(6, 2)', '(6,2)', '[6, 2]', '[6,2]', '6, 2', '6,2'],
      hint1: {
        title: 'Hint 1 — Use ((u . v) / (v . v)) * v',
        nudge: 'First compute u . v = 5(3) + 5(1), then divide by v . v = 3^2 + 1^2, and multiply that scalar by v = (3, 1).',
        labActionLabel: 'Inspect Projection Shadow in Lab'
      },
      hint2: {
        title: 'Hint 2 — Evaluate the Projection Scalar',
        skeleton: '$\\frac{\\vec{u}\\cdot\\vec{v}}{\\vec{v}\\cdot\\vec{v}} = \\frac{15 + 5}{9 + 1} = \\frac{20}{10} = 2 \\implies 2\\begin{bmatrix} 3 \\\\ 1 \\end{bmatrix} = ?$',
        latex: '2\\begin{bmatrix} 3 \\\\ 1 \\end{bmatrix} = \\begin{bmatrix} 6 \\\\ 2 \\end{bmatrix}'
      },
      fullSolution: {
        explanation:
          'We have u . v = 15 + 5 = 20 and v . v = 9 + 1 = 10. Thus proj_v(u) = (20 / 10) * (3, 1) = 2 * (3, 1) = (6, 2).',
        latex: '\\operatorname{proj}_{\\vec{v}}(\\vec{u}) = \\frac{20}{10}\\begin{bmatrix} 3 \\\\ 1 \\end{bmatrix} = \\begin{bmatrix} 6 \\\\ 2 \\end{bmatrix}',
        finalValue: '(6, 2)'
      }
    },
    {
      id: 'ch09-q03',
      number: 3,
      title: '3D Cross Product & Right-Hand Rule Normal',
      category: 'Cross Product',
      prompt:
        'Given $\\vec{a} = (2, 0, 0)$ along the $+x$-axis and $\\vec{b} = (0, 3, 0)$ along the $+y$-axis, compute their 3D cross product $\\vec{a} \\times \\vec{b}$ and enter the 3D vector in $(x, y, z)$ format.',
      placeholder: 'e.g. (0, 0, 6)',
      expectedKeywords: ['0', '0', '6'],
      acceptedAnswers: ['(0, 0, 6)', '(0,0,6)', '[0, 0, 6]', '[0,0,6]', '0, 0, 6', '0,0,6'],
      hint1: {
        title: 'Hint 1 — Use the Right-Hand Rule & Rectangle Area',
        nudge: 'Point fingers along +x (length 2), curl toward +y (length 3): your thumb points along +z with length 2 * 3 = 6.',
        labActionLabel: 'Inspect 3D Cross Product in Tab 2'
      },
      hint2: {
        title: 'Hint 2 — Evaluate the z-Component ax*by - ay*bx',
        skeleton: '$(\\vec{a}\\times\\vec{b})_x = 0,\\; (\\vec{a}\\times\\vec{b})_y = 0,\\; (\\vec{a}\\times\\vec{b})_z = (2)(3) - (0)(0) = ?$',
        latex: '\\vec{a} \\times \\vec{b} = (0, 0, 6)'
      },
      fullSolution: {
        explanation:
          'Since i x j = k, (2i) x (3j) = 6k = (0, 0, 6).',
        latex: '(2, 0, 0) \\times (0, 3, 0) = (0, 0, 6)',
        finalValue: '(0, 0, 6)'
      }
    },
    {
      id: 'ch09-q04',
      number: 4,
      title: 'Area of a 3D Triangle from Cross Product Magnitude',
      category: 'Triangle Area',
      prompt:
        'Suppose two edge vectors of a 3D triangle satisfy $|\\vec{a} \\times \\vec{b}| = 14$. What is the area of the triangle spanned by $\\vec{a}$ and $\\vec{b}$?',
      placeholder: 'Enter triangle area',
      expectedKeywords: ['7'],
      acceptedAnswers: ['7', '7.0'],
      hint1: {
        title: 'Hint 1 — Parallelogram vs. Triangle Area',
        nudge: 'Remember that |a x b| equals the area of the full parallelogram spanned by a and b. A triangle is half of that parallelogram.'
      },
      hint2: {
        title: 'Hint 2 — Divide |a x b| by 2',
        skeleton: '$\\text{Area}_{\\triangle} = \\frac{1}{2}|\\vec{a} \\times \\vec{b}| = \\frac{14}{2} = ?$',
        latex: '\\text{Area}_{\\triangle} = \\frac{14}{2} = 7'
      },
      fullSolution: {
        explanation:
          'The magnitude |a x b| = 14 is the area of the parallelogram, so the triangle area is (1/2) * 14 = 7.',
        latex: '\\text{Area}_{\\triangle} = \\frac{1}{2}|\\vec{a} \\times \\vec{b}| = 7',
        finalValue: '7'
      }
    },
    {
      id: 'ch09-q05',
      number: 5,
      title: 'Lambertian Diffuse Shading Clamping',
      category: '3D Shader Lighting',
      prompt:
        'A 3D surface has unit normal $\\hat{N} = (0, 0, 1)$ pointing straight up, while the light direction vector is $\\hat{L} = (0, 0.8, -0.6)$ coming from below the surface. What is the clamped Lambertian diffuse intensity $I = \\max(0, \\hat{N} \\cdot \\hat{L})$?',
      placeholder: 'Enter intensity (e.g. 0)',
      expectedKeywords: ['0'],
      acceptedAnswers: ['0', '0.0', '0%'],
      hint1: {
        title: 'Hint 1 — Compute N . L and Apply max(0, ...)',
        nudge: 'When the light is behind the polygon surface, N . L is negative. What does max(0, N . L) output?',
        labActionLabel: 'Test Backface Shadow in Lighting Simulator'
      },
      hint2: {
        title: 'Hint 2 — Clamp Negative Dot Product to Zero',
        skeleton: '$\\hat{N} \\cdot \\hat{L} = 0(0) + 0(0.8) + 1(-0.6) = -0.6 \\implies \\max(0, -0.6) = ?$',
        latex: 'I = \\max(0, -0.6) = 0'
      },
      fullSolution: {
        explanation:
          'Here N . L = -0.6 < 0 because the light is behind the surface. The Lambertian shader clamps negative values to 0.',
        latex: 'I = \\max(0,\\; -0.6) = 0',
        finalValue: '0'
      }
    },
    {
      id: 'ch09-q06',
      number: 6,
      title: 'Anti-Commutativity of the Cross Product',
      category: 'Anti-Commutativity',
      prompt:
        'If $\\vec{a} \\times \\vec{b} = (-4, 7, -2)$, what is $\\vec{b} \\times \\vec{a}$? Enter your answer in $(x, y, z)$ format.',
      placeholder: 'e.g. (4, -7, 2)',
      expectedKeywords: ['4', '-7', '2'],
      acceptedAnswers: ['(4, -7, 2)', '(4,-7,2)', '[4, -7, 2]', '[4,-7,2]', '4, -7, 2', '4,-7,2'],
      hint1: {
        title: 'Hint 1 — Flip the Order of the Cross Product',
        nudge: 'Swapping a and b reverses the right-hand curl, negating every component.'
      },
      hint2: {
        title: 'Hint 2 — Apply b x a = -(a x b)',
        skeleton: '$\\vec{b} \\times \\vec{a} = -(-4, 7, -2) = ?$',
        latex: '\\vec{b} \\times \\vec{a} = (4, -7, 2)'
      },
      fullSolution: {
        explanation:
          'By anti-commutativity, b x a = -(a x b) = (4, -7, 2).',
        latex: '\\vec{b} \\times \\vec{a} = -(\\vec{a} \\times \\vec{b}) = (4, -7, 2)',
        finalValue: '(4, -7, 2)'
      }
    }
  ],
  miniProject: {
    title: '3D Triangle Normal, Backface Culler & Lambertian Shader Engine',
    tagline: 'Build a C++20 & Python 3D geometry shading pipeline that computes triangle normals via cross product, culls backfaces, and shades visible faces via dot product.',
    overview:
      'Every 3D rendering engine—from OpenGL/Vulkan and Unreal Engine to After Effects 3D and DaVinci Resolve Fusion—processes triangle meshes through the exact pipeline you will build here: compute two edge vectors from 3 vertices, take their cross product to find the triangle area and unit surface normal, dot the normal with the camera vector to cull invisible backfaces, and dot the normal with the light vector to compute Lambertian diffuse shading.',
    specifications: [
      'Accept a list of 3D triangles defined by counter-clockwise vertices (P0, P1, P2), a camera eye direction vector V, and a directional light vector L.',
      'For each triangle, compute raw normal n = (P1 - P0) x (P2 - P0), triangle area = 0.5 * |n|, and unit normal N = n / |n|.',
      'Perform Backface Culling: mark the triangle CULLED if N . V <= 0, or VISIBLE if N . V > 0.',
      'For every VISIBLE triangle, compute its clamped Lambertian diffuse brightness I = max(0, N . L_unit).'
    ],
    cppStarterCode: `#include <iostream>
#include <vector>
#include <cmath>
#include <iomanip>

struct Vec3 {
    double x, y, z;
    Vec3 operator-(const Vec3& r) const { return {x - r.x, y - r.y, z - r.z}; }
    double dot(const Vec3& r) const { return x * r.x + y * r.y + z * r.z; }
    Vec3 cross(const Vec3& r) const {
        return {y * r.z - z * r.y, z * r.x - x * r.z, x * r.y - y * r.x};
    }
    double norm() const { return std::sqrt(dot(*this)); }
    Vec3 unit() const {
        double l = norm();
        return l > 1e-12 ? Vec3{x / l, y / l, z / l} : Vec3{0, 0, 0};
    }
};

struct Triangle {
    const char* name;
    Vec3 p0, p1, p2;
};

int main() {
    Vec3 toCam = Vec3{0, 0, 1}.unit();
    Vec3 toLight = Vec3{0, 0.6, 0.8}.unit();

    std::vector<Triangle> mesh = {
        {"Front Face (CCW)", {0, 0, 0}, {2, 0, 0}, {0, 2, 0}},
        {"Back Face (CW Winding)", {0, 0, 0}, {0, 2, 0}, {2, 0, 0}},
        {"Tilted Roof Face", {0, 0, 0}, {2, 0, 0}, {0, 1.2, 0.9}}
    };

    std::cout << std::fixed << std::setprecision(3);
    for (const auto& tri : mesh) {
        Vec3 rawN = (tri.p1 - tri.p0).cross(tri.p2 - tri.p0);
        double area = 0.5 * rawN.norm();
        Vec3 unitN = rawN.unit();
        bool visible = unitN.dot(toCam) > 0.0;
        double diffuse = visible ? std::max(0.0, unitN.dot(toLight)) : 0.0;

        std::cout << tri.name << " | Area=" << area
                  << " | UnitN=(" << unitN.x << "," << unitN.y << "," << unitN.z << ") -> "
                  << (visible ? "VISIBLE" : "CULLED (Backface)")
                  << " | Lambert=" << diffuse << "\\n";
    }
    return 0;
}`,
    pythonStarterCode: `import math

Vec3 = tuple[float, float, float]

def sub(a: Vec3, b: Vec3) -> Vec3:
    return (a[0] - b[0], a[1] - b[1], a[2] - b[2])

def dot(a: Vec3, b: Vec3) -> float:
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

def cross(a: Vec3, b: Vec3) -> Vec3:
    return (a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0])

def unit(v: Vec3) -> Vec3:
    l = math.sqrt(dot(v, v))
    return (v[0]/l, v[1]/l, v[2]/l) if l > 1e-12 else (0.0, 0.0, 0.0)

if __name__ == "__main__":
    to_cam = unit((0, 0, 1))
    to_light = unit((0, 0.6, 0.8))
    mesh = [
        ("Front Face (CCW)", (0, 0, 0), (2, 0, 0), (0, 2, 0)),
        ("Back Face (CW Winding)", (0, 0, 0), (0, 2, 0), (2, 0, 0)),
        ("Tilted Roof Face", (0, 0, 0), (2, 0, 0), (0, 1.2, 0.9)),
    ]
    for name, p0, p1, p2 in mesh:
        raw_n = cross(sub(p1, p0), sub(p2, p0))
        area = 0.5 * math.sqrt(dot(raw_n, raw_n))
        n_hat = unit(raw_n)
        visible = dot(n_hat, to_cam) > 0.0
        diffuse = max(0.0, dot(n_hat, to_light)) if visible else 0.0
        print(f"{name:22s} | Area={area:.3f} | N={tuple(round(c,2) for c in n_hat)} | "
              f"{'VISIBLE' if visible else 'CULLED ':7s} | Lambert={diffuse:.3f}")`,
    testCases: [
      {
        id: 'ch09-tc01',
        input: 'Front Face (CCW): P0=(0,0,0), P1=(2,0,0), P2=(0,2,0) with Cam=(0,0,1), Light=(0, 0.6, 0.8)',
        expectedOutput: 'Area = 2.000 | UnitN = (0, 0, 1) -> VISIBLE | Lambert = 0.800',
        rationale: '(2,0,0) x (0,2,0) = (0,0,4), so area = 0.5 * 4 = 2.0, unit normal = (0,0,1), and N . L = 0.8.'
      },
      {
        id: 'ch09-tc02',
        input: 'Back Face (CW Winding): P0=(0,0,0), P1=(0,2,0), P2=(2,0,0) with Cam=(0,0,1)',
        expectedOutput: 'Area = 2.000 | UnitN = (0, 0, -1) -> CULLED (Backface) | Lambert = 0.000',
        rationale: 'Reversing vertex winding order flips the cross product normal to (0,0,-1), which fails N . Cam > 0.'
      },
      {
        id: 'ch09-tc03',
        input: 'Tilted Roof Face: P0=(0,0,0), P1=(2,0,0), P2=(0, 1.2, 0.9)',
        expectedOutput: 'Area = 1.500 | UnitN = (0.0, -0.6, 0.8) -> VISIBLE | Lambert = 0.280',
        rationale: 'Raw normal is (0, -1.8, 2.4) with norm 3.0, giving triangle area 1.5 and unit normal (0, -0.6, 0.8).'
      },
      {
        id: 'ch09-tc04',
        input: 'Orthogonality Sanity Check: (P1 - P0) . UnitN and (P2 - P0) . UnitN',
        expectedOutput: 'Both dot products equal 0.000000 to floating-point precision',
        rationale: 'Verifies that the cross product is strictly perpendicular to both triangle edges.'
      }
    ],
    verificationChecklist: [
      {
        id: 'ch09-ck01',
        label: '3D Cross Product Normal & Area Accuracy',
        verificationDetail: 'Verified raw normal n = (P1-P0) x (P2-P0) and triangle area = 0.5 * |n|.'
      },
      {
        id: 'ch09-ck02',
        label: 'Orthogonality Verification',
        verificationDetail: 'Confirmed n . (P1-P0) == 0 and n . (P2-P0) == 0 for every mesh triangle.'
      },
      {
        id: 'ch09-ck03',
        label: 'Winding-Order Backface Culler',
        verificationDetail: 'Demonstrated that swapping P1 and P2 negates the normal and triggers backface culling.'
      },
      {
        id: 'ch09-ck04',
        label: 'Clamped Lambertian Diffuse Shader',
        verificationDetail: 'Verified max(0, N . L) produces accurate cosine shading across front-lit and shadowed angles.'
      }
    ]
  },
  bossGateConfig: {
    bossTitle: 'Chapter 9 Boss Gate: Dot & Cross Products, Duality & 3D Shader Geometry',
    examinerPersona:
      'Grant-Inspired Visual Linear Algebra & 3D Graphics Examiner — Tests dot-product projections, 1xn duality, 3D cross-product normals, and Lambertian/backface shader math.',
    syllabusTopics: [
      'Algebraic vs. geometric dot product (u . v = |u||v|cos(theta)), orthogonality (u . v = 0), and orthogonal projections',
      'Duality (3Blue1Brown Ch. 9): correspondence between a 1xn linear transformation matrix and taking a dot product with a dual vector',
      '2D signed area and 3D Cross Product (a x b), right-hand rule, parallelogram/triangle area, and anti-commutativity',
      '3D graphics & AI applications: triangle surface normals, backface culling, Lambertian diffuse lighting max(0, N . L), and cosine similarity'
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Ask the student to explain 3Blue1Brown\'s Duality insight (why projecting 3D space onto a 1D line defines a 1x3 matrix whose entries match taking a dot product with a dual vector) OR explain geometrically why the cross product is anti-commutative (a x b = -(b x a)) and what happens to a 3D mesh normal when triangle vertex winding order is reversed.',
      q2CalculationFocus:
        'Give two concrete 3D edge vectors a and b (or three 3D triangle vertices), and ask the student to compute both their dot product a . b (or orthogonal projection) AND their 3D cross product a x b plus the area of the triangle they span.',
      q3AppliedScenarioFocus:
        'Present a 3D shader scenario with a given surface normal N, camera view vector V, and light vector L, asking the student to determine whether the triangle passes backface culling and calculate its exact Lambertian diffuse intensity.'
    },
    gradingRubric: [
      'Q1 must connect the algebraic matrix/determinant rule directly to the geometric projection or right-hand orientation.',
      'Q2 must compute all three components of a x b accurately and remember the factor of 1/2 for triangle area.',
      'Q3 must evaluate the signs and values of both dot products (N . V and max(0, N . L)).'
    ]
  }
};
