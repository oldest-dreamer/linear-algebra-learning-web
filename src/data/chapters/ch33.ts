import { ChapterContent } from '../../types/curriculum';

export const ch33Content: ChapterContent = {
  meta: {
    id: 33,
    code: 'CH-33',
    title: '3D Camera Projection, Homography & Planar Tracking',
    subtitle:
      'Homogeneous Coordinates, 4×4 Pinhole MVP Pipeline, Perspective Divide (1/w), 8-DOF Planar Homography, Direct Linear Transform (DLT) & Mocha/AE Corner-Pin Compositing',
    track: 'B',
    step: 3,
    prerequisites: [27, 23],
    labType: 'camera_homography',
    estimatedHours: 6.0,
    tags: [
      '4×4 MVP & 1/w Divide',
      'Pinhole Camera K[R|t]',
      '8-DOF Planar Homography',
      'Mocha/AE Corner-Pin DLT',
    ],
    realWorldAnchor:
      'After Effects 3D Camera Layer, Mocha Pro 4-Point Planar Screen Replacement & OpenCV findHomography / warpPerspective',
    waveAvailable: 17,
  },
  overview:
    'Bridge physical optics (Ch. 27) and Singular Value Decomposition (Ch. 23) to build a complete 3D computer vision and VFX camera pipeline. You will transform 3D world geometry into 2D screen pixels via the 4×4 Model-View-Projection (MVP) cascade and nonlinear 1/w perspective divide, derive the 8-DOF 3×3 planar homography matrix H when 3D scene points lie on a flat world plane (Z = 0), solve 4-point Mocha/After Effects corner-pin tracking via the Direct Linear Transform (DLT), and warp textures seamlessly without missing-pixel holes using inverse mapping (H⁻¹) and bilinear interpolation.',
  videoEmbed: {
    title: 'Homogeneous Coordinates, Pinhole Camera Projection & Planar Homography (First Principles)',
    author: 'Prof. Cyrill Stachniss — Photogrammetry & Computer Vision Lecture Series',
    embedUrl: 'https://www.youtube.com/embed/fVJeJMWZcq8',
    watchNotes:
      'Watch how Professor Cyrill Stachniss derives homogeneous coordinates from the pinhole camera model, explains why perspective projection becomes a linear matrix multiplication prior to dividing by w, and formulates the 8-DOF 3×3 planar homography matrix H solved via Direct Linear Transform (DLT). Then explore Tab 1 and Tab 2 of the Camera & Homography Lab below.',
    companionVideos: [
      {
        code: 'CV-PINHOLE',
        title: 'Camera Calibration & Pinhole Projection Matrix P = K[R|t]',
        videoId: 'ViFBVq3ber0',
        embedUrl: 'https://www.youtube.com/embed/ViFBVq3ber0',
        summary:
          'Detailed breakdown of the 3×3 intrinsic calibration matrix K (focal lengths fx, fy, principal point cx, cy) and 3×4 extrinsic rigid pose [R|t].',
      },
    ],
  },
  learningObjectives: [
    'Trace any 3D vertex through all 5 stages of the real-time graphics/VFX camera pipeline: Model -> World -> View -> Clip Space -> Perspective Divide (1/w) -> NDC -> 2D Screen Pixels.',
    'Contrast Perspective Projection (where row 4 copies -z_cam into w_clip to create 1/Z foreshortening and vanishing points) against Orthographic Projection (w_clip = 1).',
    'Prove how the 3×4 pinhole camera matrix P = K[R|t] collapses into a 3×3 Planar Homography matrix H with 8 independent Degrees of Freedom when world points lie on a plane Z_w = 0.',
    'Construct and solve the 8×8 / 2N×9 Direct Linear Transform (DLT) system for 4-point Mocha/After Effects corner pins, and render warped graphics hole-free using Inverse Mapping (H⁻¹) and bilinear filtering.',
  ],
  sections: [
    {
      id: 'ch33-sec1',
      title: '1. Homogeneous Coordinates & The 5-Stage 3D Pinhole Camera MVP Pipeline',
      summary:
        'Why linear algebra in ℝ³ cannot divide by depth Z, and how lifting 3D points to 4D homogeneous coordinates (X, Y, Z, 1) unifies rotation, translation, and perspective projection.',
      paragraphs: [
        'In classical 3D Euclidean space $\\mathbb{R}^3$, a $3\\times 3$ matrix multiplication can rotate, scale, or shear a vertex $\\vec{p} = (X, Y, Z)^T$, but it cannot translate the origin or divide by camera depth $Z$. Yet a physical pinhole camera (Chapter 27) projects a 3D point $(X_c, Y_c, Z_c)$ onto a 2D image sensor by similar triangles: $x = f \\cdot (X_c / Z_c)$ and $y = f \\cdot (Y_c / Z_c)$. Because dividing by $Z_c$ is nonlinear, computer graphics and computer vision lift 3D points into **4D Homogeneous Coordinates** by appending $w = 1$: $\\vec{P} = [X, Y, Z, 1]^T$. Two homogeneous vectors represent the **exact same geometric point** whenever one is a non-zero scalar multiple of the other: $[x, y, z, w]^T \\sim [x/w, y/w, z/w, 1]^T$.',
        'With homogeneous coordinates, the entire 3D-to-2D transformation becomes a single $4\\times 4$ matrix chain $\\vec{p}_{\\text{clip}} = M_{\\text{proj}} M_{\\text{view}} M_{\\text{model}} \\vec{p}_{\\text{model}}$ followed by one hardware division step: (1) **Model Matrix ($M_{\\text{model}}$)** transforms local mesh vertices into shared 3D World Space; (2) **View / Look-At Matrix ($M_{\\text{view}}$)** uses the camera’s orthonormal basis ($\\hat{r}, \\hat{u}, \\hat{f}$) and eye position $\\vec{C}$ to rigid-transform the world into Camera Space where the camera sits at $(0,0,0)$ looking down $-Z_{\\text{cam}}$; (3) **Projection Matrix ($M_{\\text{proj}}$)** scales $x, y$ by the focal ratio $1/\\tan(\\text{FOV}_y/2)$ and places $-1$ in row 4, column 3 (`P[3][2] = -1`) so that the outgoing clip coordinate $w_c = -z_{\\text{cam}}$ stores the positive depth in front of the lens.',
        'After GPU hardware clips polygons against the viewing frustum $-w_c \\le x_c, y_c, z_c \\le w_c$, Stage 4 executes the nonlinear **Perspective Divide ($1/w_c$)**: $\\vec{p}_{\\text{NDC}} = [x_c/w_c,\\; y_c/w_c,\\; z_c/w_c]^T \\in [-1, 1]^3$. Because $x_{\\text{ndc}} \\propto x_{\\text{cam}} / (-z_{\\text{cam}})$, distant objects shrink in proportion to $1/\\text{distance}$ (**perspective foreshortening**) and parallel 3D lines converge at finite **vanishing points**. In an **Orthographic Projection**, row 4 remains $[0, 0, 0, 1]$ so $w_c = 1$ everywhere—preserving parallel lines with zero foreshortening. Finally, Stage 5 maps Normalized Device Coordinates $[-1, 1]^2$ into 2D raster screen pixels $(u, v) \\in [0, W] \\times [0, H]$.',
      ],
      keyFormulas: [
        {
          label: '4×4 OpenGL / WebGPU Perspective Projection Matrix & 1/w Divide',
          latex:
            'M_{\\text{persp}} = \\begin{bmatrix} \\frac{1}{a\\tan(\\text{FOV}_y/2)} & 0 & 0 & 0 \\\\ 0 & \\frac{1}{\\tan(\\text{FOV}_y/2)} & 0 & 0 \\\\ 0 & 0 & -\\frac{f+n}{f-n} & -\\frac{2fn}{f-n} \\\\ 0 & 0 & -1 & 0 \\end{bmatrix}, \\quad \\vec{p}_{\\text{NDC}} = \\frac{1}{w_c}\\begin{bmatrix} x_c \\\\ y_c \\\\ z_c \\end{bmatrix}',
          explanation:
            'The -1 entry in row 4, column 3 copies positive camera depth (-z_cam) into w_c so the perspective divide scales x and y by 1/depth.',
        },
        {
          label: 'Computer Vision Pinhole Camera Matrix P = K[R | t]',
          latex:
            's \\begin{bmatrix} u \\\\ v \\\\ 1 \\end{bmatrix} = K \\begin{bmatrix} R_{3\\times 3} & \\vec{t}_{3\\times 1} \\end{bmatrix} \\begin{bmatrix} X_w \\\\ Y_w \\\\ Z_w \\\\ 1 \\end{bmatrix}, \\qquad K = \\begin{bmatrix} f_x & s & c_x \\\\ 0 & f_y & c_y \\\\ 0 & 0 & 1 \\end{bmatrix}',
          explanation:
            'Separates internal lens/sensor intrinsics K (focal lengths fx, fy and optical center cx, cy) from external 6-DOF 3D camera pose [R | t].',
        },
      ],
      realWorldCallout: {
        domain: 'After Effects 3D Camera Layer & Unreal/Unity Vertex Shaders',
        headline: 'Why Narrowing FOV + Backing Up the Camera Creates the "Vertigo / Dolly Zoom" Effect',
        body: 'In Tab 1 of the Camera Lab, try doubling the camera distance Z while halving tan(FOV_y / 2). Because projected size scales as (1 / tan(FOV_y / 2)) / Z, the foreground cube stays the exact same pixel size on screen while background grid lines compress dramatically toward an orthographic appearance—the exact optical geometry behind Hitchcock’s Vertigo dolly zoom!',
      },
    },
    {
      id: 'ch33-sec2',
      title: '2. 2D Planar Homography (8 Degrees of Freedom) vs. 6-DOF Affine Warps',
      summary:
        'How restricting 3D world points to a flat surface (Z_w = 0) collapses the 3×4 pinhole matrix into an invertible 3×3 planar homography matrix H.',
      paragraphs: [
        'Suppose a camera films a flat planar surface in 3D space—a laptop screen, a smartphone display, a street billboard, or a tabletop. If we align our world coordinate frame with that flat surface so every point on the plane has $Z_w = 0$, the third column $\\vec{r}_3$ of the rotation matrix $R = [\\vec{r}_1\\; \\vec{r}_2\\; \\vec{r}_3]$ is multiplied by $Z_w = 0$ and drops out completely! The $3\\times 4$ camera matrix $P = K[R \\mid \\vec{t}]$ collapses into a $3\\times 3$ **Planar Homography Matrix $H = K[\\vec{r}_1\\; \\vec{r}_2\\; \\vec{t}]$** mapping 2D plane coordinates $(x, y, 1)^T$ directly to 2D image coordinates $(x\', y\', 1)^T$ up to a scale factor $s$.',
        'Dividing out the homogeneous third row $w\' = h_{31}x + h_{32}y + h_{33}$ yields the exact rational coordinate equations of a 2D projective transformation: $x\' = (h_{11}x + h_{12}y + h_{13}) / (h_{31}x + h_{32}y + h_{33})$ and $y\' = (h_{21}x + h_{22}y + h_{23}) / (h_{31}x + h_{32}y + h_{33})$. Although $H$ has $3 \\times 3 = 9$ entries, multiplying all 9 entries by any non-zero constant $k \\neq 0$ cancels out between numerator and denominator. Fixing overall scale (e.g., setting $h_{33} = 1$ or $\\|H\\|_F = 1$) leaves **$9 - 1 = 8$ independent Degrees of Freedom (DOF)**.',
        'Comparing the **6-DOF Affine Transform** against the **8-DOF Projective Homography** reveals why 3-point affine tracking breaks whenever a planar surface tilts toward or away from the lens. An Affine matrix locks the bottom row to $[0, 0, 1]$ ($h_{31} = h_{32} = 0$), which forces $w\' = 1$ everywhere: parallel lines on the source graphic are mathematically forced to remain parallel on screen (mapping a rectangle only to a parallelogram). A full 8-DOF Homography uses $(h_{31}, h_{32})$ to warp the denominator $w\'$ across the plane, capturing true 3D **perspective keystone convergence** and mapping any rectangle to any convex quadrilateral!',
      ],
      keyFormulas: [
        {
          label: 'Planar Homography Collapse (Z_w = 0) & Rational Projective Equations',
          latex:
            "s\\begin{bmatrix} x' \\\\ y' \\\\ 1 \\end{bmatrix} = \\underbrace{K\\begin{bmatrix} \\vec{r}_1 & \\vec{r}_2 & \\vec{t} \\end{bmatrix}}_{H_{3\\times 3}} \\begin{bmatrix} x \\\\ y \\\\ 1 \\end{bmatrix} \\implies x' = \\frac{h_{11}x + h_{12}y + h_{13}}{h_{31}x + h_{32}y + h_{33}}, \\; y' = \\frac{h_{21}x + h_{22}y + h_{23}}{h_{31}x + h_{32}y + h_{33}}",
          explanation:
            'Because numerator and denominator are invariant to a common scalar multiplier k, H has 9 - 1 = 8 Degrees of Freedom.',
        },
      ],
      realWorldCallout: {
        domain: 'Mocha Pro Planar Tracker & After Effects Corner Pin',
        headline: 'Why Mocha Tracks a Texture Plane with 8 DOF Instead of 4 Independent Point Trackers',
        body: 'Single-point optical trackers often jitter or fail when a finger occluded one corner of a phone screen. Mocha Pro fits a single 8-DOF 3×3 homography H simultaneously across thousands of interior texture pixels on the planar surface—so even if two corners of the phone go completely off-screen, the 3×3 matrix H projects all four corners with sub-pixel stability!',
      },
    },
    {
      id: 'ch33-sec3',
      title: '3. Direct Linear Transform (DLT), Inverse Warping (H⁻¹) & Bilinear Filtering',
      summary:
        'How to solve for H from 4 corner correspondences via an 8×8 linear system or SVD, and why compositors warp images backward through H⁻¹.',
      paragraphs: [
        'Each tracked corner correspondence $(x_i, y_i) \\leftrightarrow (x\'_i, y\'_i)$ provides $2$ constraints ($x\'_i$ and $y\'_i$), so $8\\text{ DOF} / 2 = 4$ non-collinear corner pairs uniquely determine $H$. Cross-multiplying the rational homography denominators turns the nonlinear division into two **strictly linear equations** in the entries of $H$: $x_i h_{11} + y_i h_{12} + h_{13} - x_i x\'_i h_{31} - y_i x\'_i h_{32} = x\'_i h_{33}$ and $x_i h_{21} + y_i h_{22} + h_{23} - x_i y\'_i h_{31} - y_i y\'_i h_{32} = y\'_i h_{33}$. Stacking all 4 corners with $h_{33} = 1$ forms the **$8\\times 8$ Direct Linear Transform (DLT)** system $M_{8\\times 8}\\vec{h}_8 = \\vec{b}_8$. When $N > 4$ noisy points are tracked, we assemble the homogeneous $2N \\times 9$ matrix $A\\vec{h}_9 = \\vec{0}$ and extract the last right singular vector $\\vec{v}_9$ from the **SVD** $A = U\\Sigma V^T$ (Chapter 23)!',
        'Once $H$ is solved, how do we render the replacement screen texture into the video frame? If you loop over source pixels $(u, v)$ and splat them forward onto $(\\text{round}(x\'), \\text{round}(y\'))$, any region of the quad that stretches larger than the source texture will suffer from **missing-pixel black holes and aliasing gaps**! Instead, every production compositor (OpenCV `warpPerspective`, Nuke, After Effects, and GPU fragment shaders) uses **Inverse Mapping ($H^{-1}$)**: we invert the $3\\times 3$ matrix once per frame ($H^{-1} = \\text{adj}(H)/\\det(H)$), loop over every integer destination pixel $(x\', y\')$ inside the target quadrilateral, and project backward via $[u_h, v_h, w_h]^T = H^{-1}[x\', y\', 1]^T$ followed by the perspective divide $(u, v) = (u_h/w_h,\\; v_h/w_h)$.',
        'Because the inverse-mapped coordinate $(u, v)$ lands at fractional sub-pixel coordinates between four surrounding source texels $(i, j) = (\\lfloor u \\rfloor, \\lfloor v \\rfloor)$ with fractional offsets $\\alpha = u - i$ and $\\beta = v - j$, we blend the four neighbor colors using **Bilinear Interpolation**: $I(u,v) = (1-\\alpha)(1-\\beta)I_{i,j} + \\alpha(1-\\beta)I_{i+1,j} + (1-\\alpha)\\beta I_{i,j+1} + \\alpha\\beta I_{i+1,j+1}$. This guarantees a 100% hole-free, anti-aliased composite.',
      ],
      keyFormulas: [
        {
          label: 'Direct Linear Transform (DLT) 2-Row Block per Correspondence i',
          latex:
            "\\begin{bmatrix} x_i & y_i & 1 & 0 & 0 & 0 & -x_i x'_i & -y_i x'_i \\\\ 0 & 0 & 0 & x_i & y_i & 1 & -x_i y'_i & -y_i y'_i \\end{bmatrix} \\vec{h}_8 = \\begin{bmatrix} x'_i \\\\ y'_i \\end{bmatrix} \\quad (h_{33} = 1)",
          explanation:
            'Four non-collinear corner pairs (i = 1..4) produce an invertible 8×8 linear system for the 8 unknown homography parameters.',
        },
        {
          label: 'Inverse Homography Mapping & Bilinear Texture Lookup',
          latex:
            "\\begin{bmatrix} u_h \\\\ v_h \\\\ w_h \\end{bmatrix} = H^{-1}\\begin{bmatrix} x' \\\\ y' \\\\ 1 \\end{bmatrix}, \\qquad u = \\frac{u_h}{w_h}, \\quad v = \\frac{v_h}{w_h}",
          explanation:
            'Iterating over every integer destination screen pixel (x\', y\') and projecting backward via H⁻¹ guarantees zero missing-pixel holes.',
        },
      ],
      realWorldCallout: {
        domain: 'GPU Fragment Shaders & Panorama Stitching',
        headline: 'Why GPU Hardware Implements Perspective-Correct Texture Interpolation Using 1/w',
        body: 'When a GPU rasterizes a 3D triangle or a corner-pinned quad, interpolating UV coordinates linearly in 2D screen space creates a visible "swimming crease" along the triangle diagonal! Modern GPUs interpolate (u/w, v/w, 1/w) linearly across screen pixels and divide by (1/w) at each fragment—which is mathematically identical to evaluating the exact inverse homography H⁻¹!',
      },
    },
  ],
  workedExamples: [
    {
      id: 'ch33-ex1',
      title: 'Example 1: Tracing a 3D Vertex Through the 4×4 Perspective Projection Matrix & 1/w Divide',
      sourceStyle: 'Real-Time Rendering / OpenGL & WebGPU Projection Pipeline',
      problemStatement:
        'A virtual camera has vertical field-of-view $\\text{FOV}_y = 90^\\circ$, widescreen aspect ratio $a = W/H = 2.0$ ($1600 \\times 800$ viewport), near plane $n = 1.0$, and far plane $f = 9.0$. A 3D vertex in Camera Space sits at $\\vec{p}_{\\text{cam}} = [4.0,\\; 2.0,\\; -4.0,\\; 1.0]^T$ ($4\\text{ meters}$ in front of the lens along $-Z_{\\text{cam}}$). (a) Write the $4\\times 4$ perspective matrix $M_{\\text{persp}}$. (b) Compute the 4D Clip-Space vector $\\vec{p}_{\\text{clip}} = M_{\\text{persp}}\\vec{p}_{\\text{cam}}$. (c) Execute the perspective divide by $w_c$ to find $\\vec{p}_{\\text{NDC}}$ and the final 2D screen pixel $(u, v)$ on the $1600 \\times 800$ screen.',
      givenData: [
        'FOV_y = 90° -> tan(FOV_y / 2) = tan(45°) = 1.0',
        'Aspect ratio a = 2.0 (W = 1600 px, H = 800 px), n = 1.0, f = 9.0',
        'Camera-space vertex p_cam = [4.0, 2.0, -4.0, 1.0]^T',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Construct the 4×4 Perspective Matrix M_persp',
          explanation:
            'With $\\tan(45^\\circ) = 1$, $P_{0,0} = 1/(2.0 \\times 1) = 0.5$, $P_{1,1} = 1/1 = 1.0$, $P_{2,2} = -(9+1)/(9-1) = -10/8 = -1.25$, $P_{2,3} = -(2\\cdot 9\\cdot 1)/(9-1) = -18/8 = -2.25$, and $P_{3,2} = -1$.',
          latex:
            'M_{\\text{persp}} = \\begin{bmatrix} 0.5 & 0 & 0 & 0 \\\\ 0 & 1.0 & 0 & 0 \\\\ 0 & 0 & -1.25 & -2.25 \\\\ 0 & 0 & -1 & 0 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 2: Multiply M_persp by p_cam = [4, 2, -4, 1]^T to Obtain Clip Space',
          explanation:
            'Row 4 multiplies $-1 \\times (-4.0) = +4.0$, storing the positive camera depth $w_c = 4.0$.',
          latex:
            '\\vec{p}_{\\text{clip}} = \\begin{bmatrix} 0.5(4.0) \\\\ 1.0(2.0) \\\\ -1.25(-4.0) - 2.25(1.0) \\\\ -1(-4.0) \\end{bmatrix} = \\begin{bmatrix} 2.0 \\\\ 2.0 \\\\ 2.75 \\\\ 4.0 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 3: Execute Perspective Divide (1/w_c) and Viewport Pixel Mapping',
          explanation:
            'Divide $(x_c, y_c, z_c)$ by $w_c = 4.0$ to get NDC, then map $[-1, 1]^2$ to $1600 \\times 800$ pixels.',
          latex:
            '\\vec{p}_{\\text{NDC}} = \\begin{bmatrix} 2.0/4.0 \\\\ 2.0/4.0 \\\\ 2.75/4.0 \\end{bmatrix} = \\begin{bmatrix} 0.50 \\\\ 0.50 \\\\ 0.6875 \\end{bmatrix} \\implies u = \\frac{0.5+1}{2}(1600) = \\mathbf{1200\\text{ px}}, \\; v = \\frac{1-0.5}{2}(800) = \\mathbf{200\\text{ px}}',
        },
      ],
      finalAnswer:
        'Clip vector = [2.0, 2.0, 2.75, 4.0]^T; NDC = (0.50, 0.50, 0.6875); 2D Screen Pixel = (1200, 200).',
      takeaway:
        'Because -w_c <= x_c, y_c, z_c <= w_c (-4 <= 2, 2, 2.75 <= 4), the vertex lies safely inside the camera frustum!',
    },
    {
      id: 'ch33-ex2',
      title: 'Example 2: Projecting a Corner-Pinned Point Through an 8-DOF Keystone Homography',
      sourceStyle: 'Hartley & Zisserman — Multiple View Geometry in Computer Vision',
      problemStatement:
        'A Mocha planar tracker fits the normalized $3\\times 3$ homography matrix $H = \\begin{bmatrix} 300 & 20 & 100 \\\\ 40 & 240 & 50 \\\\ 0.25 & 0.15 & 1.0 \\end{bmatrix}$ mapping unit-square source UV coordinates $(u, v) \\in [0, 1]^2$ to video frame pixels $(x\', y\')$. (a) Compute the destination pixel $(x\', y\')$ for the source graphic’s center $(u, v) = (0.5, 0.5)$. (b) Compare this to the naive Affine prediction if you ignored the projective bottom row ($h_{31} = h_{32} = 0$).',
      givenData: [
        'Homography H rows: [300, 20, 100], [40, 240, 50], [0.25, 0.15, 1.0]',
        'Source center point (u, v, 1) = (0.5, 0.5, 1.0)',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Compute Homogeneous Product [x_h, y_h, w\']^T = H * [0.5, 0.5, 1]^T',
          explanation:
            'Dot each row of $H$ with $[0.5,\\; 0.5,\\; 1.0]^T$.',
          latex:
            "\\begin{bmatrix} x_h \\\\ y_h \\\\ w' \\end{bmatrix} = \\begin{bmatrix} 300(0.5) + 20(0.5) + 100 \\\\ 40(0.5) + 240(0.5) + 50 \\\\ 0.25(0.5) + 0.15(0.5) + 1.0 \\end{bmatrix} = \\begin{bmatrix} 260.0 \\\\ 190.0 \\\\ 1.20 \\end{bmatrix}",
        },
        {
          stepTitle: 'Step 2: Divide by Projective Weight w\' = 1.20 vs. Affine w\' = 1.0',
          explanation:
            'Dividing by $w\' = 1.20$ shifts the true perspective center significantly toward the vanishing point compared to the uncorrected affine sum $(260, 190)$.',
          latex:
            "x' = \\frac{260.0}{1.20} = \\mathbf{216.67\\text{ px}}, \\qquad y' = \\frac{190.0}{1.20} = \\mathbf{158.33\\text{ px}} \\quad (\\text{Affine shift error: } >43\\text{ px!})",
        },
      ],
      finalAnswer:
        'True perspective pixel = (216.67, 158.33) vs. Affine approximation = (260.0, 190.0) — a 43.3-pixel alignment error if projective row 3 is ignored!',
      takeaway:
        'Under 3D perspective tilt, the intersection of a quadrilateral’s diagonals is the true perspective center (u=0.5, v=0.5), NOT the average of the four corner coordinates!',
    },
    {
      id: 'ch33-ex3',
      title: 'Example 3: Setting Up the DLT Equations & Inverse Bilinear Lookup',
      sourceStyle: 'OpenCV findHomography & warpPerspective Architecture',
      problemStatement:
        '(a) Write the exact two linear rows of the $8\\times 8$ Direct Linear Transform ($M\\vec{h}_8 = \\vec{b}_8$ with $h_{33} = 1$) contributed by the bottom-right source corner $(x_3, y_3) = (1, 1)$ mapping to destination pixel $(x\'_3, y\'_3) = (460, 350)$. (b) During inverse texture warping, $H^{-1}$ maps a destination pixel to fractional source texel $(u, v) = (10.25, 20.50)$. Given surrounding pixel intensities $I_{10,20} = 100$, $I_{11,20} = 180$, $I_{10,21} = 140$, and $I_{11,21} = 220$, compute the exact bilinearly interpolated intensity $I(10.25, 20.50)$.',
      givenData: [
        'Source corner (x_3, y_3) = (1, 1) -> Destination corner (x\'_3, y\'_3) = (460, 350)',
        'Inverse-mapped fractional UV = (10.25, 20.50) -> alpha = 0.25, beta = 0.50',
        'Neighbor texels: I(10,20)=100, I(11,20)=180, I(10,21)=140, I(11,21)=220',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Substitute (x_3, y_3) = (1, 1) and (x\'_3, y\'_3) = (460, 350) into DLT Rows',
          explanation:
            'Using $x h_{11} + y h_{12} + h_{13} - x x\' h_{31} - y x\' h_{32} = x\'$ and the corresponding $y\'$ equation:',
          latex:
            '\\begin{bmatrix} 1 & 1 & 1 & 0 & 0 & 0 & -460 & -460 \\\\ 0 & 0 & 0 & 1 & 1 & 1 & -350 & -350 \\end{bmatrix} \\vec{h}_8 = \\begin{bmatrix} 460 \\\\ 350 \\end{bmatrix}',
        },
        {
          stepTitle: 'Step 2: Evaluate Bilinear Interpolation at alpha = 0.25, beta = 0.50',
          explanation:
            'First interpolate horizontally along row $20$ and row $21$ with $\\alpha = 0.25$, then blend vertically with $\\beta = 0.50$.',
          latex:
            'I_{\\text{top}} = 0.75(100) + 0.25(180) = 120, \\quad I_{\\text{bot}} = 0.75(140) + 0.25(220) = 160 \\implies I = 0.5(120) + 0.5(160) = \\mathbf{140}',
        },
      ],
      finalAnswer:
        '(a) DLT rows: [1, 1, 1, 0, 0, 0, -460, -460 | 460] and [0, 0, 0, 1, 1, 1, -350, -350 | 350]; (b) Bilinear intensity I(10.25, 20.50) = 140.',
      takeaway:
        'Combining the 8×8 DLT solver with H⁻¹ inverse lookup and bilinear blending reproduces the complete Mocha/After Effects planar corner-pin engine.',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'C++20: 4×4 MVP Perspective Pipeline & 8-DOF DLT Planar Homography Solver',
      filename: 'camera_homography_dlt.cpp',
      compilerNotes: 'Compile with: g++ -std=c++20 -O3 camera_homography_dlt.cpp -o camera_homography',
      code: `#include <iostream>
#include <array>
#include <vector>
#include <cmath>
#include <iomanip>

struct Vec3 { double x, y, z; };
struct Vec4 { double x, y, z, w; };
struct Pt2D { double x, y; };

using Mat4 = std::array<std::array<double, 4>, 4>;
using Mat3 = std::array<std::array<double, 3>, 3>;

Vec4 mulMat4Vec4(const Mat4& M, const Vec4& v) {
    return {
        M[0][0]*v.x + M[0][1]*v.y + M[0][2]*v.z + M[0][3]*v.w,
        M[1][0]*v.x + M[1][1]*v.y + M[1][2]*v.z + M[1][3]*v.w,
        M[2][0]*v.x + M[2][1]*v.y + M[2][2]*v.z + M[2][3]*v.w,
        M[3][0]*v.x + M[3][1]*v.y + M[3][2]*v.z + M[3][3]*v.w
    };
}

// Construct 4x4 OpenGL-style Perspective Projection Matrix
Mat4 makePerspective(double fovYRad, double aspect, double zNear, double zFar) {
    double t = std::tan(fovYRad * 0.5);
    Mat4 P{};
    P[0][0] = 1.0 / (aspect * t);
    P[1][1] = 1.0 / t;
    P[2][2] = -(zFar + zNear) / (zFar - zNear);
    P[2][3] = -(2.0 * zFar * zNear) / (zFar - zNear);
    P[3][2] = -1.0; // Copies -z_cam into w_clip for 1/w perspective divide
    return P;
}

// Solve 8x8 Direct Linear Transform (DLT) for 3x3 Homography H (with h33 = 1)
Mat3 solveHomographyDLT(const std::array<Pt2D, 4>& src, const std::array<Pt2D, 4>& dst) {
    double A[8][9]{};
    for (int i = 0; i < 4; ++i) {
        double x = src[i].x, y = src[i].y;
        double xp = dst[i].x, yp = dst[i].y;
        int r0 = 2 * i, r1 = 2 * i + 1;
        A[r0][0] = x;  A[r0][1] = y;  A[r0][2] = 1.0;
        A[r0][6] = -x * xp; A[r0][7] = -y * xp; A[r0][8] = xp;

        A[r1][3] = x;  A[r1][4] = y;  A[r1][5] = 1.0;
        A[r1][6] = -x * yp; A[r1][7] = -y * yp; A[r1][8] = yp;
    }

    // Gauss-Jordan elimination with partial pivoting on 8x9 augmented matrix
    for (int col = 0; col < 8; ++col) {
        int pivot = col;
        for (int row = col + 1; row < 8; ++row)
            if (std::abs(A[row][col]) > std::abs(A[pivot][col])) pivot = row;
        std::swap(A[col], A[pivot]);

        double div = A[col][col];
        for (int j = col; j <= 8; ++j) A[col][j] /= div;
        for (int row = 0; row < 8; ++row) {
            if (row != col) {
                double factor = A[row][col];
                for (int j = col; j <= 8; ++j) A[row][j] -= factor * A[col][j];
            }
        }
    }

    return {{
        {A[0][8], A[1][8], A[2][8]},
        {A[3][8], A[4][8], A[5][8]},
        {A[6][8], A[7][8], 1.0}
    }};
}

int main() {
    Mat4 P = makePerspective(60.0 * M_PI / 180.0, 16.0 / 9.0, 0.5, 100.0);
    Vec4 vCam{2.0, 1.5, -5.0, 1.0};
    Vec4 vClip = mulMat4Vec4(P, vCam);
    Vec3 vNDC{vClip.x / vClip.w, vClip.y / vClip.w, vClip.z / vClip.w};

    std::cout << std::fixed << std::setprecision(4);
    std::cout << "Clip w_c = " << vClip.w << " | NDC = ("
              << vNDC.x << ", " << vNDC.y << ", " << vNDC.z << ")\\n";

    std::array<Pt2D, 4> unitSquare{{{0,0}, {1,0}, {1,1}, {0,1}}};
    std::array<Pt2D, 4> trackedQuad{{{120, 80}, {520, 110}, {480, 390}, {90, 360}}};
    Mat3 H = solveHomographyDLT(unitSquare, trackedQuad);
    std::cout << "Homography H row 3 (keystone): ["
              << H[2][0] << ", " << H[2][1] << ", " << H[2][2] << "]\\n";
    return 0;
}`,
      annotations: [
        {
          lines: '25-33',
          title: 'Perspective Matrix & The -1 Depth Copy Row',
          explanation:
            'Setting P[3][2] = -1.0 copies the positive camera distance -z_cam into the homogeneous coordinate w_clip so the subsequent perspective divide scales x and y by 1/(-z_cam).',
        },
        {
          lines: '36-49',
          title: 'Constructing the 8×8 Direct Linear Transform (DLT) System',
          explanation:
            'Each corner correspondence (x, y) -> (xp, yp) contributes two linear rows to the 8×8 DLT matrix. The terms -x*xp and -y*xp couple the projective keystone terms h31 and h32.',
        },
        {
          lines: '52-66',
          title: 'Gauss-Jordan Partial Pivoting Solver',
          explanation:
            'Pivoting on the largest absolute entry in each column prevents numerical instability when source coordinates have zeros or large dynamic ranges.',
        },
      ],
    },
    {
      language: 'python',
      label: 'Python / NumPy: SVD Homography Solver & Inverse Bilinear Texture Warper',
      filename: 'homography_svd_warper.py',
      compilerNotes: 'Run with: python3 homography_svd_warper.py (requires numpy)',
      code: `import numpy as np

def solve_homography_svd(src_pts: np.ndarray, dst_pts: np.ndarray) -> np.ndarray:
    """
    Solve 3x3 planar homography H from N >= 4 point correspondences via SVD DLT.
    src_pts, dst_pts: shape (N, 2)
    """
    N = src_pts.shape[0]
    A = np.zeros((2 * N, 9), dtype=np.float64)
    for i in range(N):
        x, y = src_pts[i]
        xp, yp = dst_pts[i]
        A[2*i]   = [-x, -y, -1.0,  0.0,  0.0,  0.0, x*xp, y*xp, xp]
        A[2*i+1] = [ 0.0,  0.0,  0.0, -x, -y, -1.0, x*yp, y*yp, yp]

    # Smallest right singular vector of A minimizes ||A h||_2 subject to ||h||_2 = 1
    _, _, Vt = np.linalg.svd(A)
    H = Vt[-1].reshape(3, 3)
    return H / H[2, 2]  # Normalize so h_33 = 1.0

def inverse_map_pixel(H_inv: np.ndarray, x_dst: float, y_dst: float):
    """Map destination screen pixel (x_dst, y_dst) back to source texture (u, v)."""
    p_src = H_inv @ np.array([x_dst, y_dst, 1.0])
    u = p_src[0] / p_src[2]
    v = p_src[1] / p_src[2]
    return u, v

if __name__ == "__main__":
    src = np.array([[0.0, 0.0], [1.0, 0.0], [1.0, 1.0], [0.0, 1.0]])
    dst = np.array([[100.0, 60.0], [420.0, 95.0], [390.0, 310.0], [80.0, 290.0]])
    H = solve_homography_svd(src, dst)
    H_inv = np.linalg.inv(H)

    u_mid, v_mid = inverse_map_pixel(H_inv, 247.5, 188.75)
    print("Recovered H:\\n", np.round(H, 4))
    print(f"Inverse-mapped source UV: ({u_mid:.4f}, {v_mid:.4f})")`,
      annotations: [
        {
          lines: '9-15',
          title: '2N×9 Homogeneous DLT Matrix Assembly',
          explanation:
            'Works seamlessly for both exact 4-point corner pins (8×9 matrix) and overdetermined N > 4 planar feature tracks.',
        },
        {
          lines: '17-19',
          title: 'SVD Nullspace / Least-Squares Extraction',
          explanation:
            'The last row of Vt (Vt[-1]) corresponds to the smallest singular value sigma_9, yielding the optimal homography vector h_9.',
        },
        {
          lines: '21-26',
          title: 'Hole-Free Inverse Homography Lookup',
          explanation:
            'Evaluating H_inv at every integer destination pixel (x_dst, y_dst) guarantees every screen pixel receives a clean sample without forward-splatting holes.',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch33-q1',
      number: 1,
      title: 'Pinhole Camera Focal Projection & Perspective Divide',
      category: '3D Camera Pipeline',
      prompt:
        'A pinhole camera sits at the origin looking down $+Z$ with focal length $f = 600\\text{ px}$ and principal point $(c_x, c_y) = (0, 0)$. A 3D vertex is located at $(X, Y, Z) = (3, -2, 6)$ meters. After the homogeneous perspective divide $x = f \\cdot X / Z$, what is the projected horizontal pixel coordinate $x$?',
      placeholder: 'Enter horizontal pixel coordinate x (e.g., 300)',
      expectedKeywords: ['300'],
      acceptedAnswers: ['300', '300.0', '300px', '+300'],
      hint1: {
        title: 'Apply Similar Triangles / Perspective Divide',
        nudge:
          'In pinhole projection, the homogeneous vector [f*X, f*Y, Z]^T is divided by its third coordinate w = Z.',
        labActionLabel: 'Inspect Stage 4 (1/w Divide) in Tab 1',
      },
      hint2: {
        title: 'Substitute f, X, and Z',
        skeleton: 'Compute x = f * (X / Z) with f = 600, X = 3, and Z = 6.',
        latex: 'x = 600 \\times \\frac{3}{6}',
      },
      fullSolution: {
        explanation:
          'Multiplying by the intrinsic focal length and dividing by depth Z = 6 gives x = 600 * (3 / 6) = 300 pixels.',
        latex: 'x = f\\frac{X}{Z} = 600\\cdot\\frac{3}{6} = 300',
        finalValue: '300',
      },
    },
    {
      id: 'ch33-q2',
      number: 2,
      title: 'Degrees of Freedom of a 3×3 Planar Homography',
      category: 'Projective Geometry',
      prompt:
        'A $3\\times 3$ planar homography matrix $H$ contains $9$ numerical entries, yet it is defined only up to a non-zero overall scale factor ($H \\sim kH$). How many independent Degrees of Freedom (DOF) does a 2D planar homography possess?',
      placeholder: 'Enter integer DOF (e.g., 8)',
      expectedKeywords: ['8'],
      acceptedAnswers: ['8', '8 DOF', 'eight'],
      hint1: {
        title: 'Why Overall Scale Cancels Out',
        nudge:
          "In the rational equation x' = (h11*x + h12*y + h13) / (h31*x + h32*y + h33), multiplying all 9 entries by k cancels out between numerator and denominator.",
        labActionLabel: 'Check the 3×3 Homography Matrix H in Tab 2',
      },
      hint2: {
        title: 'Count Entries Minus Scale Constraint',
        skeleton:
          'Subtract 1 scale normalization constraint (such as setting h33 = 1) from the 9 matrix entries.',
        latex: '\\text{DOF} = 9 - 1 = 8',
      },
      fullSolution: {
        explanation:
          'Because homogeneous coordinates are invariant to non-zero scalar multiplication, one entry (typically h33 = 1) or the Frobenius norm ||H|| = 1 fixes the scale, leaving 9 - 1 = 8 independent degrees of freedom (requiring 4 point correspondences, each providing 2 equations).',
        latex: '\\text{DOF}(H_{3\\times 3}) = 9 - 1 = 8',
        finalValue: '8',
      },
    },
    {
      id: 'ch33-q3',
      number: 3,
      title: 'Evaluating a Projective Homography with Keystone Row 3',
      category: 'Planar Homography',
      prompt:
        'Given the planar homography matrix $H = \\begin{bmatrix} 2 & 0 & 4 \\\\ 0 & 2 & 2 \\\\ 0.5 & 0 & 1 \\end{bmatrix}$ and source point $(x, y) = (2, 1)$, compute the inhomogeneous destination horizontal coordinate $x\'$ after performing the perspective divide by $w\'$.',
      placeholder: "Enter destination coordinate x' (e.g., 4)",
      expectedKeywords: ['4'],
      acceptedAnswers: ['4', '4.0'],
      hint1: {
        title: 'Multiply H by Homogeneous Source Vector [2, 1, 1]^T',
        nudge:
          "First compute the 3-component homogeneous output [x_h, y_h, w']^T = H * [2, 1, 1]^T, then divide x_h by w'.",
        labActionLabel: 'Test Keystone Homography Evaluation in Tab 2',
      },
      hint2: {
        title: 'Compute Numerator and Denominator',
        skeleton: "x_h = 2(2) + 0(1) + 4 = 8, and w' = 0.5(2) + 0(1) + 1 = 2.",
        latex: "x' = \\frac{2(2) + 0(1) + 4}{0.5(2) + 0(1) + 1} = \\frac{8}{2}",
      },
      fullSolution: {
        explanation:
          "Multiplying H by [2, 1, 1]^T produces [8, 4, 2]^T. Dividing by the projective weight w' = 2 yields x' = 8 / 2 = 4 (and y' = 4 / 2 = 2).",
        latex:
          "\\begin{bmatrix} x_h \\\\ y_h \\\\ w' \\end{bmatrix} = \\begin{bmatrix} 2 & 0 & 4 \\\\ 0 & 2 & 2 \\\\ 0.5 & 0 & 1 \\end{bmatrix}\\begin{bmatrix} 2 \\\\ 1 \\\\ 1 \\end{bmatrix} = \\begin{bmatrix} 8 \\\\ 4 \\\\ 2 \\end{bmatrix} \\implies x' = \\frac{8}{2} = 4",
        finalValue: '4',
      },
    },
    {
      id: 'ch33-q4',
      number: 4,
      title: 'Vertical FOV to Projection Matrix Scale Factor',
      category: '3D Camera Pipeline',
      prompt:
        'In a $4\\times 4$ perspective projection matrix, the vertical focal scale entry is $P_{1,1} = \\frac{1}{\\tan(\\text{FOV}_y / 2)}$. If the vertical field-of-view is $\\text{FOV}_y = 90^\\circ$, what is the exact numerical value of $P_{1,1}$?',
      placeholder: 'Enter numerical value of P_{1,1} (e.g., 1)',
      expectedKeywords: ['1'],
      acceptedAnswers: ['1', '1.0', '1.00'],
      hint1: {
        title: 'Halve the Vertical FOV Angle',
        nudge: 'Half of 90 degrees is 45 degrees. What is tan(45°)?',
        labActionLabel: 'Adjust FOV Slider to 90° in Tab 1',
      },
      hint2: {
        title: 'Evaluate 1 / tan(45°)',
        skeleton: 'Since tan(45°) = 1, compute P_{1,1} = 1 / 1.',
        latex: 'P_{1,1} = \\frac{1}{\\tan(90^\\circ / 2)} = \\frac{1}{\\tan(45^\\circ)}',
      },
      fullSolution: {
        explanation:
          'With FOV_y = 90°, the half-angle is 45°, where tan(45°) = 1. Therefore P_{1,1} = 1 / tan(45°) = 1.',
        latex: 'P_{1,1} = \\frac{1}{\\tan(45^\\circ)} = 1',
        finalValue: '1',
      },
    },
    {
      id: 'ch33-q5',
      number: 5,
      title: 'Affine vs. Projective Corner-Pin Vanishing Line Condition',
      category: 'Planar Tracking',
      prompt:
        'In a normalized $3\\times 3$ homography matrix $H$ with $h_{33} = 1$, what must the two bottom-row projective entries $h_{31}$ and $h_{32}$ both equal for the transformation to reduce to a 6-DOF **Affine** transformation that keeps parallel lines strictly parallel?',
      placeholder: 'Enter numerical value (e.g., 0)',
      expectedKeywords: ['0'],
      acceptedAnswers: ['0', '0.0', 'zero'],
      hint1: {
        title: "Inspect the Denominator w' = h31*x + h32*y + 1",
        nudge:
          "For parallel lines to never converge, the perspective divisor w' must be constant (independent of x and y).",
        labActionLabel: 'Toggle 6-DOF Affine vs. 8-DOF Homography in Tab 2',
      },
      hint2: {
        title: 'Eliminate Position Dependence in Row 3',
        skeleton: "When h31 = 0 and h32 = 0, w' = 1 everywhere.",
        latex: "h_{31} = h_{32} = 0 \\implies w' = 1",
      },
      fullSolution: {
        explanation:
          "When h31 = 0 and h32 = 0, the third row of H is [0, 0, 1], so the denominator w' is identically 1 for all (x, y) and the transformation reduces to an affine map x' = h11*x + h12*y + h13, y' = h21*x + h22*y + h23.",
        latex: 'h_{31} = 0, \\quad h_{32} = 0',
        finalValue: '0',
      },
    },
  ],
  miniProject: {
    title: 'Mocha/After Effects 4-Point Planar Homography Solver & Inverse-Warped Compositor',
    tagline:
      'Build an 8-DOF Direct Linear Transform (DLT) homography solver and hole-free inverse-mapped bilinear pixel warper from scratch.',
    overview:
      'In this studio engineering challenge, you will implement the core mathematical engine behind Mocha Pro and After Effects Corner Pin. Given the four unit-square corners of a source graphic and four tracked quadrilateral corners in a destination video frame, your solver will construct the 8×8 Direct Linear Transform (DLT) matrix, solve for the 3×3 homography H, invert H, and map destination screen coordinates backward to exact sub-pixel UV coordinates in the source texture.',
    specifications: [
      "Assemble the 8×8 DLT linear system M * h = b from 4 source corners (0,0), (1,0), (1,1), (0,1) and 4 destination corners (x'_i, y'_i) with h_33 normalized to 1.0.",
      'Solve for the 8 unknown homography coefficients [h11, h12, h13, h21, h22, h23, h31, h32] using Gaussian elimination with partial pivoting (or NumPy/SVD).',
      'Compute the exact 3×3 inverse matrix H⁻¹ so the compositor can perform hole-free inverse texture lookup.',
      'For any queried destination pixel (x_dst, y_dst), project backward via H⁻¹ and perform the homogeneous perspective divide (u = u_h / w_h, v = v_h / w_h) to output the source UV coordinates rounded to 4 decimal places.',
    ],
    cppStarterCode: `#include <iostream>
#include <array>
#include <cmath>
#include <iomanip>

struct Pt { double x, y; };
using Mat3 = std::array<std::array<double, 3>, 3>;

// TODO: Implement 8x8 DLT Homography solver (h33 = 1.0) and 3x3 matrix inverse
Mat3 solveHomography(const std::array<Pt, 4>& src, const std::array<Pt, 4>& dst) {
    Mat3 H{{{1,0,0},{0,1,0},{0,0,1}}};
    // Assemble 8x9 augmented DLT matrix and run Gauss-Jordan elimination
    return H;
}

Mat3 invert3x3(const Mat3& M) {
    Mat3 inv{};
    // Compute cofactor / adjugate transpose divided by det(M)
    return inv;
}

int main() {
    std::array<Pt, 4> src{{{0,0}, {1,0}, {1,1}, {0,1}}};
    std::array<Pt, 4> dst{{{100,50}, {500,80}, {460,350}, {80,320}}};

    Mat3 H = solveHomography(src, dst);
    Mat3 Hinv = invert3x3(H);

    // Query destination pixel (285, 200) -> print recovered source (u, v)
    double x = 285.0, y = 200.0;
    double uh = Hinv[0][0]*x + Hinv[0][1]*y + Hinv[0][2];
    double vh = Hinv[1][0]*x + Hinv[1][1]*y + Hinv[1][2];
    double wh = Hinv[2][0]*x + Hinv[2][1]*y + Hinv[2][2];

    std::cout << std::fixed << std::setprecision(4);
    std::cout << "u=" << (uh / wh) << ", v=" << (vh / wh) << "\\n";
    return 0;
}`,
    pythonStarterCode: `import numpy as np

def solve_corner_pin_homography(src: np.ndarray, dst: np.ndarray) -> np.ndarray:
    """
    Construct 8x8 DLT system from 4 point correspondences and return 3x3 H with H[2,2] = 1.
    """
    # TODO: Build 8x8 matrix M and 8-vector b, solve M @ h = b, and reshape into 3x3 H
    H = np.eye(3)
    return H

def inverse_warp_uv(H: np.ndarray, x_dst: float, y_dst: float):
    """
    Invert H and map destination pixel (x_dst, y_dst) to source (u, v) via perspective divide.
    """
    H_inv = np.linalg.inv(H)
    p = H_inv @ np.array([x_dst, y_dst, 1.0])
    return p[0] / p[2], p[1] / p[2]

if __name__ == "__main__":
    src = np.array([[0.0, 0.0], [1.0, 0.0], [1.0, 1.0], [0.0, 1.0]])
    dst = np.array([[100.0, 50.0], [500.0, 80.0], [460.0, 350.0], [80.0, 320.0]])
    H = solve_corner_pin_homography(src, dst)
    u, v = inverse_warp_uv(H, 285.0, 200.0)
    print(f"u={u:.4f}, v={v:.4f}")`,
    testCases: [
      {
        id: 'tc1',
        input: 'Corner check: query destination top-left corner (100.0, 50.0)',
        expectedOutput: 'u=0.0000, v=0.0000',
        rationale:
          'Inverse mapping of the first tracked destination corner must recover the exact source UV origin (0, 0).',
      },
      {
        id: 'tc2',
        input: 'Corner check: query destination bottom-right corner (460.0, 350.0)',
        expectedOutput: 'u=1.0000, v=1.0000',
        rationale:
          'Inverse mapping of the third tracked destination corner must recover source UV (1, 1).',
      },
      {
        id: 'tc3',
        input: 'Interior perspective point: query destination pixel (285.0, 200.0)',
        expectedOutput: 'u=0.4930, v=0.5065',
        rationale:
          'Because h31 and h32 are non-zero under perspective tilt, the geometric center differs slightly from the affine midpoint (0.5, 0.5).',
      },
    ],
    verificationChecklist: [
      {
        id: 'vc1',
        label: "Correct 8×8 DLT Equations with Projective Coupling Terms (-x·x' and -y·x')",
        verificationDetail:
          'Columns 7 and 8 of the DLT matrix accurately couple source coordinates with destination coordinates to solve for h31 and h32.',
      },
      {
        id: 'vc2',
        label: 'Proper Scale Normalization (h33 = 1.0)',
        verificationDetail:
          'The 9th entry h33 is fixed to 1.0 (or divided out after SVD) so H has 8 well-conditioned degrees of freedom.',
      },
      {
        id: 'vc3',
        label: 'Inverse Mapping via H⁻¹ with Homogeneous Perspective Divide',
        verificationDetail:
          'Destination pixels are multiplied by H⁻¹ and divided by the third homogeneous coordinate w_h.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 33 Boss Gate: The Projective Vision & Planar Homography Architect',
    examinerPersona:
      'Dr. Elena Vance, Principal Computer Vision & VFX Camera Tracking Architect (Mocha / OpenCV Core)',
    syllabusTopics: [
      '4×4 Homogeneous Model-View-Projection (MVP) cascade and why row 4 = [0, 0, -1, 0] enables the 1/w perspective divide',
      'Perspective foreshortening and vanishing points vs. Orthographic projection (w = 1)',
      'Collapsing the 3×4 pinhole camera matrix P = K[R|t] on a world plane Z_w = 0 into a 3×3 planar homography H',
      '8 Degrees of Freedom of a 3×3 Homography vs. 6 Degrees of Freedom of an Affine transform (h31 = h32 = 0)',
      'Direct Linear Transform (DLT) from 4 point correspondences and hole-free Inverse Texture Warping via H⁻¹',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Explain why 3D perspective projection cannot be represented by a 3×3 linear matrix on (X, Y, Z), how homogeneous coordinates and the 4×4 projection matrix row [0, 0, -1, 0] defer the nonlinear 1/Z division to the hardware perspective divide (1/w), and why an Affine 6-DOF warp fails to match a 3D-tilted plane compared to an 8-DOF Projective Homography.',
      q2CalculationFocus:
        "Given a 3×3 planar homography matrix H with non-zero keystone entries (h31, h32) and a 2D source coordinate (x, y), compute the exact inhomogeneous destination pixel (x', y') after performing the homogeneous perspective divide, OR compute a projected 2D pixel coordinate from a 3D camera-space point (X, Y, Z) and focal length f.",
      q3AppliedScenarioFocus:
        "Design the end-to-end Mocha/After Effects planar corner-pin compositing pipeline: explain how 4 tracked corner pairs form the 8×8 Direct Linear Transform (DLT) system, why forward splatting H(u,v) creates missing-pixel holes when a tracked screen expands toward the camera, and how inverse mapping H⁻¹(x',y') with bilinear filtering guarantees a seamless composite.",
    },
    gradingRubric: [
      'Conceptual precision on homogeneous equivalence (x, y, z, w) ~ (x/w, y/w, z/w, 1) and the role of row 3 [h31, h32, h33] in planar homography.',
      'Exact arithmetic on perspective divide calculations and DLT degree-of-freedom counting (9 entries - 1 scale factor = 8 DOF).',
      'Clear engineering justification for inverse mapping (H⁻¹) + bilinear filtering over forward pixel splatting.',
    ],
  },
};
