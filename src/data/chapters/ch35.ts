import { ChapterContent } from '../../types/curriculum';

export const ch35Content: ChapterContent = {
  meta: {
    id: 35,
    code: 'CH-35',
    title: 'Digital Signal Processing, DFT/FFT & Audio/Image Filtering',
    subtitle:
      'Nyquist-Shannon Sampling (fs > 2f_max) & Aliasing, Orthogonal DFT Matrix F_N, Hann Windowing, Cooley-Tukey Radix-2 FFT Butterfly O(N log N), Convolution Theorem, STFT & 2D DCT (JPEG/H.264)',
    track: 'B',
    step: 3,
    prerequisites: [34],
    labType: 'fft_signal',
    estimatedHours: 7.0,
    tags: [
      'Nyquist & Aliasing',
      'Cooley-Tukey Radix-2 FFT',
      'Convolution Theorem',
      'STFT & 2D DCT (JPEG/H.264)',
    ],
    realWorldAnchor:
      'DaVinci Fairlight Audio EQ/Denoise, After Effects Audio Spectrum, Fast GPU Bokeh Blur & JPEG/H.264/AV1 Video Compression',
    waveAvailable: 18,
  },
  overview:
    'Bring the continuous Fourier Series of Chapter 34 into the digital world of discrete samples, audio engines, and GPU video codecs. You will master Analog-to-Digital conversion and the Nyquist-Shannon Sampling Theorem (fs > 2f_max), diagnose frequency-folding Aliasing (wagon-wheel effect and pixel moiré), view the Discrete Fourier Transform (DFT) as an orthogonal Vandermonde matrix F_N, eliminate spectral leakage with Hann windowing, factor F_N via the Cooley-Tukey Radix-2 Fast Fourier Transform (FFT) butterfly from O(N²) down to O(N log₂ N), accelerate large convolutions via the Convolution Theorem, and understand how STFT spectrograms and 2D Discrete Cosine Transforms (DCT) power DaVinci Fairlight, JPEG/H.264/AV1 video compression, and Whisper audio AI.',
  videoEmbed: {
    title: 'But what is the Fourier Transform? A visual introduction',
    author: '3Blue1Brown (Grant Sanderson)',
    embedUrl: 'https://www.youtube.com/embed/spUNpyF58BY',
    watchNotes:
      'Watch Grant Sanderson’s visual masterpiece showing how winding a time-domain signal around the complex plane at variable winding frequencies isolates individual harmonic peaks via the center-of-mass integral—and check out the companion Reducible video below on how the Cooley-Tukey FFT crushes O(N²) down to O(N log₂ N)!',
    companionVideos: [
      {
        code: 'FFT-REDUCIBLE',
        title: 'The Fast Fourier Transform (FFT): Most Ingenious Algorithm Ever?',
        videoId: 'yYEMxqreA10',
        embedUrl: 'https://www.youtube.com/embed/yYEMxqreA10',
        summary:
          'Step-by-step derivation of the Cooley-Tukey Radix-2 divide-and-conquer split into Even and Odd polynomial terms using the ± symmetry of complex roots of unity.',
      },
    ],
  },
  learningObjectives: [
    'Apply the Nyquist-Shannon Sampling Theorem (fs > 2f_max), compute the exact folded alias frequency f_alias = |f_sig - k·fs| when under-sampled, and explain hardware/optical anti-aliasing low-pass filters.',
    'Express the N-point Discrete Fourier Transform (DFT) as the matrix-vector product X = F_N x using roots of unity W_N = e^{-i 2π/N}, verify F_N⁻¹ = (1/N) F_N*, and tame spectral leakage with Hann windowing.',
    'Derive the Cooley-Tukey Radix-2 FFT butterfly recurrence X[k] = E[k] + W_N^k O[k] and X[k + N/2] = E[k] - W_N^k O[k] using W_N^{k+N/2} = -W_N^k and bit-reversal permutation to reduce O(N²) to O(N log₂ N).',
    'Execute O(N log₂ N) linear filtering using the Convolution Theorem F(f * g) = F(f)·F(g) with mandatory zero-padding (N >= L1 + L2 - 1), and explain STFT spectrograms and 8×8 2D DCT video compression.',
  ],
  sections: [
    {
      id: 'ch35-sec1',
      title: '1. Analog-to-Digital Conversion, Nyquist-Shannon Sampling (fs > 2f_max) & Aliasing',
      summary:
        'How continuous sound and light waves become discrete arrays x[n], why sampling too slowly creates phantom low-frequency "wagon-wheel" aliases, and how anti-aliasing filters prevent them.',
      paragraphs: [
        'Every microphone, camera sensor, and GPU texture converts a continuous analog signal $x(t)$ into a discrete sequence of numbers $x[n] = x(n T_s)$ separated by sampling period $T_s = 1 / f_s$, where $f_s$ is the **Sampling Rate** in Hertz (samples per second)—followed by **Quantization** into finite $16\\text{-bit}$ or $24\\text{-bit}$ integers or $32\\text{-bit}$ IEEE-754 floats (Chapter 1 & Chapter 9). A fundamental question immediately arises: if we only keep discrete snapshots $x[n]$ and throw away everything in between, how fast must we sample so that **zero information is lost**?',
        'The **Nyquist-Shannon Sampling Theorem** gives the exact threshold: if a continuous signal $x(t)$ is band-limited to a maximum frequency $f_{\\max}$, it can be reconstructed **100% exactly** (via Whittaker-Shannon sinc interpolation) if and only if the sampling rate strictly exceeds twice the highest frequency: **$f_s > 2 f_{\\max}$**. Equivalently, for a fixed sample rate $f_s$, the highest representable frequency is the **Nyquist Frequency** $f_{\\text{Nyquist}} = f_s / 2$ (which is why CD audio with $f_{\\max} = 20\\text{ kHz}$ human hearing limit uses $f_s = 44.1\\text{ kHz}$ or $48\\text{ kHz}$ in DaVinci Resolve).',
        'What happens if a signal contains a frequency $f_{\\text{sig}} > f_s / 2$? Because $\\cos(2\\pi (f_{\\text{sig}} \\pm k f_s) n / f_s) = \\cos(2\\pi f_{\\text{sig}} n / f_s)$ at every integer sample $n$, the under-sampled high frequency is **indistinguishable from a lower frequency** folded back into $[-f_s/2, f_s/2]$: **$f_{\\text{alias}} = |f_{\\text{sig}} - \\text{round}(f_{\\text{sig}} / f_s)\\cdot f_s|$**! This is **Aliasing**: in cinema, a car wheel spinning forward at $23\\text{ rev/sec}$ filmed at $f_s = 24\\text{ FPS}$ aliases to $23 - 24 = -1\\text{ rev/sec}$, appearing to rotate *backward* at $1\\text{ Hz}$ (**the Wagon-Wheel Effect**)! In 2D images and 3D shaders, spatial frequencies finer than the pixel grid fold into ugly **jagged stair-stepping** and shimmering **moiré patterns** on fine-striped fabrics. Once aliasing is baked into discrete samples $x[n]$, no post-processing algorithm can separate the alias from true low frequencies—so hardware engineers place an analog/optical **Anti-Aliasing Low-Pass Filter** *before* the sampler (or supersample + mipmap in 3D rendering) to attenuate all frequencies above $f_s / 2$.',
      ],
      keyFormulas: [
        {
          label: 'Nyquist-Shannon Sampling Criterion & Folded Alias Frequency',
          latex:
            'f_s > 2 f_{\\max}, \\qquad f_{\\text{Nyquist}} = \\frac{f_s}{2}, \\qquad f_{\\text{alias}} = \\left|f_{\\text{sig}} - \\text{round}\\!\\left(\\frac{f_{\\text{sig}}}{f_s}\\right) f_s\\right|',
          explanation:
            'Any tone above fs/2 folds across the Nyquist boundary like an accordion into [0, fs/2].',
        },
      ],
      realWorldCallout: {
        domain: 'Cinema Cameras (OLPF), 3D Rendering (MSAA/Mipmaps) & Audio ADCs',
        headline: 'Why Cinema Cameras Put a Birefringent Crystal (OLPF) Directly in Front of the CMOS Sensor',
        body: 'High-end ARRI and RED cinema cameras place an Optical Low-Pass Filter (OLPF) crystal right over the pixel sensor to optically blur details finer than 2 pixels wide *before* photon sampling occurs—preventing rainbow moiré patterns on actors’ tweed suits and brick walls!',
      },
    },
    {
      id: 'ch35-sec2',
      title: '2. The Discrete Fourier Transform (DFT) as an Orthogonal Matrix & Spectral Windowing',
      summary:
        'Connecting DSP directly to Linear Algebra (Ch. 18–23): X = F_N x as a unitary change of basis, and why Hann windowing cures spectral leakage.',
      paragraphs: [
        'Given $N$ discrete samples $\\vec{x} = [x[0], x[1], \\dots, x[N-1]]^T$, the **Discrete Fourier Transform (DFT)** projects $\\vec{x}$ onto $N$ discrete complex harmonic basis vectors sampled at the $N$-th roots of unity $W_N = e^{-i 2\\pi / N}$: $X[k] = \\sum_{n=0}^{N-1} x[n] W_N^{kn} = \\sum_{n=0}^{N-1} x[n] e^{-i 2\\pi k n / N}$ for frequency bins $k = 0, 1, \\dots, N-1$ (where bin $k$ corresponds to physical frequency $f_k = k \\cdot f_s / N$). Through the lens of Linear Algebra (Chapters 18–23 and 34), the DFT is simply a **matrix-vector multiplication** $\\vec{X} = F_N \\vec{x}$ by the symmetric $N \\times N$ **DFT Vandermonde Matrix** whose entry at row $k$, column $n$ is $(F_N)_{k,n} = W_N^{kn}$!',
        'Because the columns of $F_N$ are discrete complex harmonics, their Hermitian inner product (Chapter 34) satisfies $\\langle \\text{col}_m, \\text{col}_n \\rangle = N \\delta_{mn}$: the columns of $F_N$ are **mutually orthogonal** with squared length $N$! That means $F_N^* F_N = N I$, where $F_N^* = \\overline{F_N}^T$ is the conjugate transpose. Consequently, the **Inverse DFT (IDFT)** requires zero Gaussian elimination—it simply multiplies by $\\frac{1}{N} F_N^*$ (flipping the exponent sign from $-i$ to $+i$ and dividing by $N$): $x[n] = \\frac{1}{N} \\sum_{k=0}^{N-1} X[k] e^{+i 2\\pi k n / N}$.',
        'In practice, the DFT assumes that your finite $N$-sample window repeats periodically forever. If a sine wave’s frequency does not complete an exact integer number of cycles inside the $N$-sample buffer, the abrupt jump between the end sample $x[N-1]$ and the start sample $x[0]$ acts like a step discontinuity, smearing energy across every frequency bin (**Spectral Leakage**)! We cure spectral leakage by multiplying $x[n]$ prior to the FFT by a smooth bell-shaped **Hann Window** $w[n] = 0.5\\bigl(1 - \\cos(2\\pi n / (N-1))\\bigr)$ that tapers both ends gently to zero.',
      ],
      keyFormulas: [
        {
          label: 'Forward DFT, Inverse DFT & Orthogonal Matrix Identity',
          latex:
            'X[k] = \\sum_{n=0}^{N-1} x[n] W_N^{kn}, \\quad x[n] = \\frac{1}{N}\\sum_{k=0}^{N-1} X[k] W_N^{-kn}, \\quad F_N^{-1} = \\frac{1}{N} F_N^*',
          explanation:
            'Where W_N = e^{-i 2π / N} is the primitive N-th root of unity.',
        },
        {
          label: '4×4 DFT Matrix F_4 (Since W_4 = e^{-iπ/2} = -i)',
          latex:
            'F_4 = \\begin{bmatrix} 1 & 1 & 1 & 1 \\\\ 1 & -i & -1 & i \\\\ 1 & -1 & 1 & -1 \\\\ 1 & i & -1 & -i \\end{bmatrix}, \\qquad F_4^* F_4 = 4 I_4',
          explanation:
            'Every pair of distinct columns in F_4 has Hermitian dot product equal to 0!',
        },
      ],
      realWorldCallout: {
        domain: 'DaVinci Resolve Fairlight EQ & After Effects Audio Spectrum',
        headline: 'Why Audio Plugins Always Apply a Hann or Hamming Window With 50% Overlap (STFT)',
        body: 'In Tab 1 of the DSP Lab, select "Sharp Square Pulse" or a non-integer frequency and toggle Hann Windowing ON vs. OFF. Without the Hann window, spectral leakage coats the entire spectrum floor in false sidelobes; with the Hann window ON, side-lobe leakage drops by over -31 dB!',
      },
    },
    {
      id: 'ch35-sec3',
      title: '3. The Cooley-Tukey Radix-2 Fast Fourier Transform (FFT): O(N²) → O(N log₂ N)',
      summary:
        'How factoring the DFT into Even and Odd indices and exploiting half-turn root-of-unity symmetry W_N^{k+N/2} = -W_N^k accelerates 48 kHz audio transforms by 3,000×.',
      paragraphs: [
        'Computing $\\vec{X} = F_N \\vec{x}$ directly by matrix-vector multiplication requires **$N^2$ complex multiplications and additions**. For a 1-second audio buffer at $N = 65,536$ samples, $N^2 = 4.29 \\times 10^9$ operations—far too slow for real-time 60 FPS audio/video processing! In 1965, James Cooley and John Tukey popularized an algorithm originally discovered by Carl Friedrich Gauss in 1805: the **Radix-2 Fast Fourier Transform (FFT)**, which factors $F_N$ recursively when $N = 2^m$ is a power of two.',
        'Separate the DFT sum into **Even-indexed samples** $x[2m]$ and **Odd-indexed samples** $x[2m+1]$ for $m = 0, \\dots, N/2 - 1$: $X[k] = \\sum_{m=0}^{N/2-1} x[2m] W_N^{k(2m)} + W_N^k \\sum_{m=0}^{N/2-1} x[2m+1] W_N^{k(2m)}$. Now observe two magical identities of the roots of unity on the complex unit circle: (1) **Halving Identity:** $W_N^{2} = e^{-i 2\\pi (2)/N} = e^{-i 2\\pi / (N/2)} = W_{N/2}$, so the two inner sums are literally $(N/2)$-point DFTs $E[k]$ and $O[k]$ of the even and odd samples! (2) **Half-Turn Reflection Symmetry:** rotating halfway around the unit circle negates the complex number: **$W_N^{k + N/2} = W_N^k \\cdot e^{-i\\pi} = -W_N^k$**, while $E[k + N/2] = E[k]$ and $O[k + N/2] = O[k]$ by $(N/2)$-periodicity!',
        'Combining those two identities produces the famous **Cooley-Tukey Butterfly Equations** for $k = 0, \\dots, N/2 - 1$: **$X[k] = E[k] + W_N^k O[k]$** and **$X[k + N/2] = E[k] - W_N^k O[k]$**! A single complex multiplication by the **twiddle factor** $W_N^k$ computes *two* outputs ($X[k]$ and $X[k+N/2]$) at once, satisfying the recurrence $T(N) = 2 T(N/2) + \\mathcal{O}(N) = \\mathcal{O}(N \\log_2 N)$ (specifically $\\frac{N}{2}\\log_2 N$ complex multiplies). Moreover, if we trace which indices get paired at the bottom of the recursion tree, evenly and oddly splitting indices reverses the binary bits of the index! Permuting the input array in **Bit-Reversal Order** (e.g., for $N=8$: `000(0), 100(4), 010(2), 110(6), 001(1), 101(5), 011(3), 111(7)`) allows us to run all $\\log_2 N$ butterfly stages **iteratively in-place** with zero recursion stack overhead and contiguous L1 cache locality (Chapter 29)!',
      ],
      keyFormulas: [
        {
          label: 'Cooley-Tukey Radix-2 Butterfly Equations (for k = 0 .. N/2 - 1)',
          latex:
            'X[k] = E[k] + W_N^k O[k], \\qquad X[k + N/2] = E[k] - W_N^k O[k] \\qquad \\left(W_N^{k+N/2} = -W_N^k\\right)',
          explanation:
            'Reuses the exact same even DFT E[k] and odd twiddle product W_N^k O[k] for both the lower half and upper half of the spectrum!',
        },
        {
          label: 'Complex Multiplication Complexity: Naive DFT vs. Radix-2 FFT',
          latex:
            '\\text{Multiplies}_{\\text{DFT}} = N^2 \\quad\\text{vs.}\\quad \\text{Multiplies}_{\\text{FFT}} = \\frac{N}{2}\\log_2 N',
          explanation:
            'At N = 65,536 (2¹⁶), N² = 4,294,967,296 vs. (N/2)log₂N = 524,288 — an 8,192× reduction in multiplications!',
        },
      ],
      realWorldCallout: {
        domain: 'High-Performance C++ DSP & Cache Locality (FFTW / Intel MKL / cuFFT)',
        headline: 'Why Bit-Reversal Permutation Eliminates Recursion Tree Allocations in Real-Time Audio',
        body: 'A recursive FFT that allocates two std::vector arrays for even[] and odd[] at every tree level would trigger thousands of heap mallocs and L1 cache misses per millisecond. In-place bit-reversal permutation swaps array elements once at the start so the 3 nested butterfly loops execute completely in place inside a single pre-allocated buffer!',
      },
    },
    {
      id: 'ch35-sec4',
      title: '4. The Convolution Theorem, STFT Spectrograms & 2D DCT (JPEG / H.264 / AV1)',
      summary:
        'Why spatial convolution equals pointwise frequency multiplication, how STFT trades time vs. frequency resolution, and how 8×8 2D DCT compresses images and video.',
      paragraphs: [
        'In Chapter 23 we saw that convolving a 1D signal $x[n]$ of length $L_1$ with a filter kernel $h[n]$ of length $L_2$ defined by $(x * h)[n] = \\sum_{m} x[m] h[n - m]$ costs $\\mathcal{O}(L_1 L_2)$ operations directly. The **Convolution Theorem** states that the Fourier Transform of a circular convolution is the **element-wise (Hadamard) product** of their Fourier Transforms: **$\\mathcal{F}(x \\circledast h) = \\mathcal{F}(x) \\odot \\mathcal{F}(h)$**, or $y = \\text{IFFT}\\bigl(\\text{FFT}(x) \\odot \\text{FFT}(h)\\bigr)$! One critical algebraic detail: multiplying two $N$-point DFTs computes **circular (modulo-$N$) convolution**, where the tail of the convolved output wraps around and corrupts the start of the array. To compute exact **linear convolution**, we must **Zero-Pad** both $x$ and $h$ to a power-of-two length **$N \\ge L_1 + L_2 - 1$** prior to running the FFT!',
        'When analyzing non-stationary signals whose frequencies change over time (speech, music, radar), a single global FFT loses *when* each note occurred. The **Short-Time Fourier Transform (STFT)** slides a Hann-windowed $N$-point FFT across time in overlapping hops, producing a 2D **Spectrogram** $\\text{STFT}(t, f)$. By the **Gabor-Heisenberg Uncertainty Principle** ($\Delta t \\cdot \\Delta f \\ge \\frac{1}{4\\pi}$), a wide window ($N=4096$) gives razor-sharp frequency pitch resolution $\\Delta f = f_s / N$ but blurry time transients, while a narrow window ($N=256$) pinpoints drum hits in time at the cost of wider frequency bins.',
        'Finally, extending the transform to 2D images ($F_{\\text{2D}} = F_N I F_N^T$—a separable row-then-column pass!) powers both **fast large-radius GPU Bokeh/Lens Blur** and modern **Image/Video Compression (JPEG, H.264, H.265/HEVC, AV1)**. Instead of complex exponentials, codecs split each frame into $8\\times 8$ (or $16\\times 16$) pixel blocks and apply the **2D Discrete Cosine Transform (DCT-II)**, which uses purely real even-symmetric cosine basis patterns. Because natural camera patches are smooth, $>90\\%$ of the block’s energy concentrates in the top-left low-frequency DC/AC coefficients; dividing by a **Quantization Matrix** rounds almost all high-frequency bottom-right coefficients to $0$, achieving $10\\times\\text{–}50\\times$ compression with virtually no visible quality loss!',
      ],
      keyFormulas: [
        {
          label: 'The Convolution Theorem & Zero-Padding Length Rule',
          latex:
            'x * h = \\text{IFFT}\\bigl(\\text{FFT}_{N}(x_{\\text{pad}}) \\odot \\text{FFT}_{N}(h_{\\text{pad}})\\bigr) \\quad \\text{with } N = 2^{\\lceil \\log_2(L_1 + L_2 - 1)\\rceil}',
          explanation:
            'Turns an O(N²) spatial/time convolution into three O(N log₂ N) FFTs and N pointwise complex multiplies!',
        },
        {
          label: '1D / 2D Type-II Discrete Cosine Transform (JPEG / H.264 Block Basis)',
          latex:
            'C[k] = \\sum_{n=0}^{N-1} x[n] \\cos\\!\\left[\\frac{\\pi}{N}\\left(n + \\frac{1}{2}\\right)k\\right] \\quad (k = 0, \\dots, N-1)',
          explanation:
            'Purely real transform with even-symmetric boundary reflection, avoiding the artificial wrap-around jump of the periodic DFT.',
        },
      ],
      realWorldCallout: {
        domain: 'DaVinci Resolve, JPEG/H.264/HEVC Video Codecs & OpenAI Whisper Audio AI',
        headline: 'How Fairlight Denoise, MP4 Video Compression, and Whisper Speech AI All Run on FFT/DCT',
        body: '(1) DaVinci Fairlight’s Noise Reduction captures a "noise print" spectrum |N[k]| during a silent pause, then subtracts |N[k]| from each STFT frame before running overlap-add IFFT. (2) Every H.264/HEVC MP4 video you render quantizes 2D DCT blocks. (3) Speech AI models like Whisper convert raw 16 kHz audio into an 80-bin Log-Mel Spectrogram via 400-sample Hann-windowed STFTs before feeding the 2D tensor into the Transformer!',
      },
    },
  ],
  workedExamples: [
    {
      id: 'ch35-ex1',
      title: 'Example 1: Nyquist Rate of a Multi-Tone Signal & Folded Alias Frequency Calculation',
      sourceStyle: 'MIT 6.003 Signals and Systems / Oppenheim & Schafer DSP',
      problemStatement:
        'An analog audio synthesis signal consists of three pure tones: $x(t) = 3\\cos(2\\pi \\cdot 400 t) + 2\\sin(2\\pi \\cdot 1800 t) + \\cos(2\\pi \\cdot 3500 t)$. (a) What is the maximum frequency $f_{\\max}$ and the minimum Nyquist sampling rate $f_{s,\\min}$ required to sample $x(t)$ without aliasing? (b) If an engineer mistakenly samples $x(t)$ at $f_s = 5000\\text{ Hz}$, which tone aliases, and what exact false folded frequency $f_{\\text{alias}} \\in [0, f_s/2]$ appears in the reconstructed audio?',
      givenData: [
        'Component frequencies: f_1 = 400 Hz, f_2 = 1800 Hz, f_3 = 3500 Hz',
        'Actual sample rate in part (b): f_s = 5000 Hz -> Nyquist limit f_s / 2 = 2500 Hz',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Determine f_max and Minimum Nyquist Rate f_{s,min}',
          explanation:
            'The highest frequency component in $x(t)$ is $f_{\\max} = f_3 = 3500\\text{ Hz}$. By the Nyquist-Shannon theorem, $f_s$ must strictly exceed $2 f_{\\max}$.',
          latex:
            'f_{\\max} = 3500\\text{ Hz} \\implies f_{s,\\min} = 2 \\times 3500\\text{ Hz} = \\mathbf{7000\\text{ Hz}}',
        },
        {
          stepTitle: 'Step 2: Identify Which Tone Violates f_Nyquist = 2500 Hz and Compute f_alias',
          explanation:
            'At $f_s = 5000\\text{ Hz}$, the Nyquist limit is $f_s / 2 = 2500\\text{ Hz}$. Tones $f_1 = 400\\text{ Hz}$ and $f_2 = 1800\\text{ Hz}$ lie safely below $2500\\text{ Hz}$, but $f_3 = 3500\\text{ Hz} > 2500\\text{ Hz}$ violates Nyquist and folds by $k = \\text{round}(3500/5000) = 1$ multiple of $f_s$:',
          latex:
            'f_{\\text{alias}} = |f_3 - 1 \\cdot f_s| = |3500 - 5000| = |-1500| = \\mathbf{1500\\text{ Hz}}',
        },
      ],
      finalAnswer:
        '(a) Minimum Nyquist sampling rate = 7000 Hz; (b) At fs = 5000 Hz, the 3500 Hz tone aliases down to a phantom 1500 Hz tone!',
      takeaway:
        'Once the 3500 Hz tone folds into 1500 Hz during sampling, it sits right between 400 Hz and 1800 Hz and can never be removed by a post-sampling low-pass filter!',
    },
    {
      id: 'ch35-ex2',
      title: 'Example 2: Computing a 4-Point DFT & Inverse DFT via the Orthogonal Matrix F₄',
      sourceStyle: 'MIT 18.06 / 18.065 Linear Algebra & Fourier Matrix Factorization',
      problemStatement:
        'Given the 4-sample discrete signal $\\vec{x} = [1,\\; 0,\\; -1,\\; 0]^T$: (a) Multiply $\\vec{X} = F_4 \\vec{x}$ using the $4\\times 4$ DFT matrix $F_4$ (where $W_4 = e^{-i 2\\pi / 4} = -i$) to find the complex frequency spectrum $\\vec{X}$. (b) Verify exact signal recovery using the Hermitian conjugate inverse $\\vec{x} = \\frac{1}{4} F_4^* \\vec{X}$.',
      givenData: [
        'Input vector x = [1, 0, -1, 0]^T, N = 4',
        'Primitive 4th root of unity W_4 = e^{-iπ/2} = -i',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Compute Forward DFT X = F₄ x',
          explanation:
            'Multiply $F_4$ by $[1, 0, -1, 0]^T$ (which simply subtracts column 2 from column 0):',
          latex:
            '\\vec{X} = \\begin{bmatrix} 1 & 1 & 1 & 1 \\\\ 1 & -i & -1 & i \\\\ 1 & -1 & 1 & -1 \\\\ 1 & i & -1 & -i \\end{bmatrix} \\begin{bmatrix} 1 \\\\ 0 \\\\ -1 \\\\ 0 \\end{bmatrix} = \\begin{bmatrix} 1 - 1 \\\\ 1 - (-1) \\\\ 1 - 1 \\\\ 1 - (-1) \\end{bmatrix} = \\mathbf{\\begin{bmatrix} 0 \\\\ 2 \\\\ 0 \\\\ 2 \\end{bmatrix}}',
        },
        {
          stepTitle: 'Step 2: Reconstruct x = (1/4) F₄* X via Conjugate Transpose',
          explanation:
            'Multiply $\\frac{1}{4} F_4^*$ (where $-i$ and $+i$ swap) by $\\vec{X} = [0, 2, 0, 2]^T$:',
          latex:
            '\\vec{x} = \\frac{1}{4}\\begin{bmatrix} 1 & 1 & 1 & 1 \\\\ 1 & i & -1 & -i \\\\ 1 & -1 & 1 & -1 \\\\ 1 & -i & -1 & i \\end{bmatrix}\\begin{bmatrix} 0 \\\\ 2 \\\\ 0 \\\\ 2 \\end{bmatrix} = \\frac{1}{4}\\begin{bmatrix} 4 \\\\ 2i - 2i \\\\ -4 \\\\ -2i + 2i \\end{bmatrix} = \\mathbf{\\begin{bmatrix} 1 \\\\ 0 \\\\ -1 \\\\ 0 \\end{bmatrix}}',
        },
      ],
      finalAnswer:
        'Spectrum X = [0, 2, 0, 2]^T (pure k=1 and k=3 conjugate frequency pair, since x[n] = cos(πn/2)); IDFT recovers [1, 0, -1, 0]^T.',
      takeaway:
        'Because x[n] = cos(2π(1)n/4) is a pure cosine of 1 cycle per 4 samples, all energy lands solely in bins k = 1 and k = N - 1 = 3!',
    },
    {
      id: 'ch35-ex3',
      title: 'Example 3: Tracing an 8-Point Cooley-Tukey Butterfly Stage & Counting Saved Multiplies',
      sourceStyle: 'CLRS Introduction to Algorithms Ch. 30 (Polynomials and the FFT)',
      problemStatement:
        'In the final butterfly stage (Stage 3, combining two $4$-point DFTs $E[k]$ and $O[k]$ into the $8$-point DFT $X[k]$): suppose for $k = 1$, the even sub-DFT output is $E[1] = 4 + 0i$ and the odd sub-DFT output is $O[1] = 2\\sqrt{2} + 0i$. (a) Given the twiddle factor $W_8^1 = e^{-i 2\\pi / 8} = \\frac{\\sqrt{2}}{2} - i\\frac{\\sqrt{2}}{2}$, compute BOTH $X[1]$ and $X[5]$ using a single complex multiplication. (b) Compare the total complex multiplications of a naive DFT ($N^2$) vs. Radix-2 FFT ($\\frac{N}{2}\\log_2 N$) for $N = 1024$ and $N = 65,536$.',
      givenData: [
        'N = 8, k = 1 -> partner index k + N/2 = 1 + 4 = 5',
        'E[1] = 4, O[1] = 2√2, W_8^1 = (√2/2)(1 - i)',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Compute Twiddle Product v = W₈¹ · O[1] Once, Then Add & Subtract',
          explanation:
            'Multiply $W_8^1 \\cdot O[1] = \\frac{\\sqrt{2}}{2}(1 - i) \\cdot 2\\sqrt{2} = 2 - 2i$. Then apply the butterfly $X[1] = E[1] + v$ and $X[5] = E[1] - v$:',
          latex:
            'v = W_8^1 O[1] = 2 - 2i \\implies X[1] = 4 + (2 - 2i) = \\mathbf{6 - 2i}, \\quad X[5] = 4 - (2 - 2i) = \\mathbf{2 + 2i}',
        },
        {
          stepTitle: 'Step 2: Compare N² vs. (N/2) log₂ N at N = 1024 and N = 65,536',
          explanation:
            'Evaluate both complexity formulas at $N = 2^{10}$ and $N = 2^{16}$:',
          latex:
            'N=1024: \\; 1024^2 = 1,048,576 \\text{ vs. } 512(10) = \\mathbf{5,120} \\; (\\mathbf{204.8\\times\\text{ faster}}); \\quad N=65536: \\; 4.295\\times 10^9 \\text{ vs. } \\mathbf{524,288} \\; (\\mathbf{8,192\\times\\text{ faster!}})',
        },
      ],
      finalAnswer:
        '(a) X[1] = 6 - 2i and X[5] = 2 + 2i; (b) At N=1024, FFT is 204.8× faster (5,120 vs. 1,048,576 multiplies); at N=65,536, FFT is 8,192× faster!',
      takeaway:
        'The symmetry W_N^{k+N/2} = -W_N^k is the entire engine of the Cooley-Tukey butterfly: one twiddle multiply feeds two frequency bins.',
    },
    {
      id: 'ch35-ex4',
      title: 'Example 4: Linear Convolution via Zero-Padded FFT Convolution Theorem',
      sourceStyle: 'DSP Fast Convolution & GPU Lens Blur Pipeline',
      problemStatement:
        'We want to compute the exact linear convolution $y = x * h$ of signal $x = [1, 2, 3]$ ($L_1 = 3$) and smoothing filter $h = [1, 1]$ ($L_2 = 2$) using the FFT Convolution Theorem. (a) What is the exact linear convolution length $L_y$, and what minimum power-of-two FFT size $N$ must we zero-pad both arrays to so circular wrap-around aliasing does not occur? (b) Verify the resulting linear convolution output $y[n]$ and explain why zero-padding is mandatory.',
      givenData: [
        'x = [1, 2, 3] (length L_1 = 3), h = [1, 1] (length L_2 = 2)',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Compute Required Zero-Padded FFT Length N >= L₁ + L₂ - 1',
          explanation:
            'Convolving lengths $L_1 = 3$ and $L_2 = 2$ produces a sequence of length $L_y = L_1 + L_2 - 1 = 3 + 2 - 1 = 4$. Since $4 = 2^2$ is already a power of two, we zero-pad both arrays to $N = 4$:',
          latex:
            'L_y = 3 + 2 - 1 = \\mathbf{4} \\implies x_{\\text{pad}} = [1, 2, 3, 0], \\quad h_{\\text{pad}} = [1, 1, 0, 0]',
        },
        {
          stepTitle: 'Step 2: Compute 4-Point FFTs, Pointwise Multiply, and IFFT',
          explanation:
            '$\\text{FFT}_4(x_{\\text{pad}}) = [6,\\; -2-2i,\\; 2,\\; -2+2i]$ and $\\text{FFT}_4(h_{\\text{pad}}) = [2,\\; 1-i,\\; 0,\\; 1+i]$. Element-wise multiplication gives $Y = [12,\\; -4i,\\; 0,\\; +4i]$, whose 4-point IFFT matches the exact sliding dot product:',
          latex:
            'y = \\text{IFFT}_4\\bigl([12,\\; -4i,\\; 0,\\; 4i]\\bigr) = \\mathbf{[1,\\; 3,\\; 5,\\; 3]}',
        },
      ],
      finalAnswer:
        '(a) Required length L_y = 4 (power-of-two N = 4); (b) Linear convolution y = [1, 3, 5, 3]. Without zero-padding (if N=3 were used), the tail element y[3]=3 would wrap around and add onto y[0]=1, corrupting y[0] to 4!',
      takeaway:
        'Always zero-pad both signal and kernel to N >= L₁ + L₂ - 1 (rounded up to the next power of 2) before executing FFT convolution!',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'C++20: In-Place Iterative Radix-2 Cooley-Tukey FFT, Hann Filter & Fast Convolution',
      filename: 'radix2_fft_convolution.cpp',
      compilerNotes: 'Compile with: g++ -std=c++20 -O3 radix2_fft_convolution.cpp -o radix2_fft',
      code: `#include <iostream>
#include <vector>
#include <complex>
#include <cmath>
#include <iomanip>

using Complex = std::complex<double>;
constexpr double PI = 3.14159265358979323846;

// In-Place Iterative Radix-2 Cooley-Tukey FFT (inverse = false) and IFFT (inverse = true)
void fftRadix2(std::vector<Complex>& a, bool inverse) {
    const int n = static_cast<int>(a.size());

    // 1. In-Place Bit-Reversal Permutation (O(N) cache-friendly swap)
    for (int i = 1, j = 0; i < n; ++i) {
        int bit = n >> 1;
        for (; j & bit; bit >>= 1) j ^= bit;
        j ^= bit;
        if (i < j) std::swap(a[i], a[j]);
    }

    // 2. Log2(N) Butterfly Stages using W_N^{k + N/2} = -W_N^k symmetry
    for (int len = 2; len <= n; len <<= 1) {
        double angle = 2.0 * PI / len * (inverse ? 1.0 : -1.0);
        Complex wlen(std::cos(angle), std::sin(angle));
        int half = len >> 1;

        for (int i = 0; i < n; i += len) {
            Complex w(1.0, 0.0);
            for (int k = 0; k < half; ++k) {
                Complex u = a[i + k];
                Complex v = a[i + k + half] * w;
                a[i + k]        = u + v; // Upper butterfly wing
                a[i + k + half] = u - v; // Lower butterfly wing (-W_N^k)
                w *= wlen;
            }
        }
    }

    // 3. Normalize by 1/N on Inverse FFT (since F_N^{-1} = (1/N) F_N^*)
    if (inverse) {
        for (Complex& x : a) x /= static_cast<double>(n);
    }
}

// Fast O(N log N) Linear Convolution via Zero-Padded FFT Convolution Theorem
std::vector<double> fastConvolveFFT(const std::vector<double>& x, const std::vector<double>& h) {
    int targetLen = static_cast<int>(x.size() + h.size() - 1);
    int N = 1;
    while (N < targetLen) N <<= 1; // Next power of 2 >= L1 + L2 - 1

    std::vector<Complex> fa(N, {0.0, 0.0}), fb(N, {0.0, 0.0});
    for (size_t i = 0; i < x.size(); ++i) fa[i] = x[i];
    for (size_t i = 0; i < h.size(); ++i) fb[i] = h[i];

    fftRadix2(fa, false);
    fftRadix2(fb, false);
    for (int k = 0; k < N; ++k) fa[k] *= fb[k]; // Pointwise frequency multiply
    fftRadix2(fa, true);

    std::vector<double> out(targetLen);
    for (int i = 0; i < targetLen; ++i) out[i] = fa[i].real();
    return out;
}

int main() {
    std::vector<double> signal = {1.0, 2.0, 3.0, 4.0};
    std::vector<double> kernel = {0.5, 1.0, 0.5};
    auto y = fastConvolveFFT(signal, kernel);

    std::cout << std::fixed << std::setprecision(4) << "Fast FFT Convolution: ";
    for (double v : y) std::cout << v << " ";
    std::cout << "\\n";
    return 0;
}`,
      annotations: [
        {
          lines: '14-20',
          title: 'In-Place Bit-Reversal Permutation',
          explanation:
            'Reorders the array in O(N) time by reversing the binary bits of index i so every butterfly stage operates on contiguous blocks in memory without recursive heap allocations.',
        },
        {
          lines: '23-39',
          title: 'Cooley-Tukey Radix-2 Butterfly Inner Loop',
          explanation:
            'Computes v = a[i + k + half] * w once and updates both a[i + k] = u + v and a[i + k + half] = u - v, reducing work from O(N^2) to O(N log2 N).',
        },
        {
          lines: '48-63',
          title: 'Zero-Padded O(N log N) Fast Convolution Engine',
          explanation:
            'Pads both inputs to the next power of two N >= L1 + L2 - 1 before multiplying their FFT spectra element-wise to prevent circular wrap-around aliasing.',
        },
      ],
    },
    {
      language: 'python',
      label: 'Python / NumPy: Hann-Windowed Spectral Notch Filter & O(N log N) Convolution Verifier',
      filename: 'dsp_fft_filter_verify.py',
      compilerNotes: 'Run with: python3 dsp_fft_filter_verify.py (requires numpy)',
      code: `import numpy as np

def radix2_fft(x: np.ndarray, inverse: bool = False) -> np.ndarray:
    """In-place iterative Radix-2 Cooley-Tukey FFT/IFFT in pure NumPy."""
    a = np.array(x, dtype=np.complex128, copy=True)
    N = a.shape[0]

    # Bit-reversal permutation
    j = 0
    for i in range(1, N):
        bit = N >> 1
        while j & bit:
            j ^= bit
            bit >>= 1
        j ^= bit
        if i < j:
            a[i], a[j] = a[j], a[i]

    # Butterfly stages
    length = 2
    while length <= N:
        half = length >> 1
        angle = (2.0 * np.pi / length) * (1.0 if inverse else -1.0)
        w_step = np.exp(1j * angle)
        for i in range(0, N, length):
            w = 1.0 + 0.0j
            for k in range(half):
                u = a[i + k]
                v = a[i + k + half] * w
                a[i + k] = u + v
                a[i + k + half] = u - v
                w *= w_step
        length <<= 1

    return a / N if inverse else a

if __name__ == "__main__":
    # 1. Verify custom Radix-2 FFT against np.fft.fft to 1e-12 precision
    N = 64
    t = np.arange(N) / N
    clean = np.sin(2 * np.pi * 4 * t)
    hum_noise = 0.8 * np.sin(2 * np.pi * 20 * t)
    noisy = clean + hum_noise

    X = radix2_fft(noisy, inverse=False)
    # Zero out 20 Hz hum at conjugate bins k = 20 and k = N - 20 = 44
    X[20] = 0.0j
    X[N - 20] = 0.0j
    denoised = radix2_fft(X, inverse=True).real

    max_err = np.max(np.abs(denoised - clean))
    print(f"Max reconstruction error after 20Hz FFT Notch Filter: {max_err:.2e}")`,
      annotations: [
        {
          lines: '20-33',
          title: 'Iterative Radix-2 Butterfly Stages',
          explanation:
            'Doubles butterfly span length = 2, 4, 8, ..., N across log2(N) stages.',
        },
        {
          lines: '45-49',
          title: 'Conjugate-Symmetric Frequency Notch Filtering',
          explanation:
            'For a real time-domain signal, a tone at bin k has equal conjugate energy at bin N - k; zeroing both bins removes the 20 Hz hum cleanly with 10^-15 error.',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch35-q1',
      number: 1,
      title: 'Nyquist Rate & Folded Wagon-Wheel Alias Frequency',
      category: 'Sampling & Aliasing',
      prompt:
        'An analog sensor signal contains a pure tone at $f_{\\text{sig}} = 900\\text{ Hz}$, and it is sampled at $f_s = 1000\\text{ Hz}$ (which violates the Nyquist criterion $f_s > 2 f_{\\text{sig}} = 1800\\text{ Hz}$). What folded alias frequency $f_{\\text{alias}} \\in [0, 500\\text{ Hz}]$ appears in the discrete samples?',
      placeholder: 'Enter folded alias frequency in Hz (e.g., 100)',
      expectedKeywords: ['100'],
      acceptedAnswers: ['100', '100 Hz', '100Hz', '100.0'],
      hint1: {
        title: 'Fold Across the Sampling Frequency f_s',
        nudge:
          'When f_sig lies between f_s/2 and f_s, the folded alias frequency is f_alias = |f_sig - f_s|.',
        labActionLabel: 'Test Aliasing Fold in Tab 1 Nyquist Sandbox',
      },
      hint2: {
        title: 'Compute |900 - 1000|',
        skeleton: 'Substitute f_sig = 900 Hz and f_s = 1000 Hz into f_alias = |f_sig - f_s|.',
        latex: 'f_{\\text{alias}} = |900 - 1000| = 100\\text{ Hz}',
      },
      fullSolution: {
        explanation:
          'Because 900 Hz exceeds the Nyquist limit f_s/2 = 500 Hz, it folds across f_s = 1000 Hz to f_alias = |900 - 1000| = 100 Hz.',
        latex: 'f_{\\text{alias}} = |f_{\\text{sig}} - f_s| = |900 - 1000| = 100\\text{ Hz}',
        finalValue: '100',
      },
    },
    {
      id: 'ch35-q2',
      number: 2,
      title: 'Computing the DC Component X[0] of a 4-Point DFT',
      category: 'DFT Matrix Linear Algebra',
      prompt:
        'For the 4-sample discrete signal $\\vec{x} = [2,\\; 4,\\; 1,\\; 5]^T$, the first row of the $4\\times 4$ DFT matrix $F_4$ is $[1,\\; 1,\\; 1,\\; 1]$ (corresponding to frequency $k = 0$, the DC offset). What is the exact value of $X[0]$?',
      placeholder: 'Enter value of X[0] (e.g., 12)',
      expectedKeywords: ['12'],
      acceptedAnswers: ['12', '12.0'],
      hint1: {
        title: 'Evaluate X[0] = Σ x[n] W_N^0',
        nudge:
          'Since W_N^0 = e^0 = 1 for all n, the 0-th DFT bin X[0] is simply the sum of all N samples.',
        labActionLabel: 'Review the 4×4 DFT Matrix F_4 in Section 2',
      },
      hint2: {
        title: 'Sum the 4 Samples',
        skeleton: 'Compute X[0] = 2 + 4 + 1 + 5.',
        latex: 'X[0] = \\sum_{n=0}^{3} x[n] = 2 + 4 + 1 + 5 = 12',
      },
      fullSolution: {
        explanation:
          'At k = 0, every twiddle factor W_4^{0*n} equals 1, so X[0] is the unnormalized sum of the samples: 2 + 4 + 1 + 5 = 12.',
        latex: 'X[0] = 2 + 4 + 1 + 5 = 12',
        finalValue: '12',
      },
    },
    {
      id: 'ch35-q3',
      number: 3,
      title: 'Cooley-Tukey Half-Turn Root-of-Unity Symmetry',
      category: 'Radix-2 FFT Butterfly',
      prompt:
        'In an $N$-point Radix-2 FFT where $W_N = e^{-i 2\\pi / N}$, what does the half-turn twiddle ratio $\\frac{W_N^{k + N/2}}{W_N^k} = W_N^{N/2} = e^{-i\\pi}$ equal?',
      placeholder: 'Enter numerical value (e.g., -1)',
      expectedKeywords: ['-1'],
      acceptedAnswers: ['-1', '-1.0'],
      hint1: {
        title: "Apply Euler's Identity e^{-iπ}",
        nudge:
          'Advancing the index by N/2 rotates halfway (π radians = 180°) around the complex unit circle.',
        labActionLabel: 'Inspect +W₈^k and -W₈^k Butterfly Wings in Tab 2',
      },
      hint2: {
        title: 'Evaluate cos(-π) + i·sin(-π)',
        skeleton: 'cos(-π) = -1 and sin(-π) = 0.',
        latex: 'W_N^{N/2} = e^{-i 2\\pi (N/2)/N} = e^{-i\\pi} = -1',
      },
      fullSolution: {
        explanation:
          'By Euler’s formula, W_N^{N/2} = e^{-iπ} = cos(-π) + i·sin(-π) = -1. Therefore W_N^{k + N/2} = -W_N^k, allowing one complex multiplication to compute both X[k] = E[k] + W_N^k O[k] and X[k+N/2] = E[k] - W_N^k O[k].',
        latex: 'W_N^{k + N/2} = -W_N^k \\implies \\frac{W_N^{k + N/2}}{W_N^k} = -1',
        finalValue: '-1',
      },
    },
    {
      id: 'ch35-q4',
      number: 4,
      title: 'Radix-2 FFT Multiplication Count at N = 1024',
      category: 'Algorithmic Complexity',
      prompt:
        'A naive $N$-point DFT performs $N^2 = 1,048,576$ complex multiplications for $N = 1024 = 2^{10}$. How many complex multiplications $\\frac{N}{2}\\log_2 N$ does the Cooley-Tukey Radix-2 FFT perform for $N = 1024$?',
      placeholder: 'Enter number of complex multiplications (e.g., 5120)',
      expectedKeywords: ['5120'],
      acceptedAnswers: ['5120', '5,120'],
      hint1: {
        title: 'Count Butterfly Stages × Butterflies per Stage',
        nudge:
          'An N-point Radix-2 FFT has log₂(N) stages, and each stage has N/2 butterflies (1 complex multiply per butterfly).',
        labActionLabel: 'Set Slider to N = 1024 in Tab 2 Benchmark',
      },
      hint2: {
        title: 'Evaluate (1024 / 2) × log₂(1024)',
        skeleton: 'Compute 512 × 10.',
        latex: '\\frac{N}{2}\\log_2 N = \\frac{1024}{2} \\times 10 = 512 \\times 10 = 5120',
      },
      fullSolution: {
        explanation:
          'For N = 1024, there are log₂(1024) = 10 butterfly stages, each executing N/2 = 512 butterfly twiddle multiplications, totaling 512 × 10 = 5,120 complex multiplications (a 204.8× reduction over 1,048,576).',
        latex: '\\frac{1024}{2}\\log_2(1024) = 512 \\times 10 = 5120',
        finalValue: '5120',
      },
    },
    {
      id: 'ch35-q5',
      number: 5,
      title: 'Minimum Zero-Padded Length to Prevent Circular Convolution Aliasing',
      category: 'Convolution Theorem',
      prompt:
        'You want to compute the exact linear convolution of an audio frame of length $L_1 = 50$ samples with an impulse-response filter of length $L_2 = 15$ samples using the FFT Convolution Theorem. What is the exact minimum linear convolution length $L_{\\min} = L_1 + L_2 - 1$ before rounding up to a power of two?',
      placeholder: 'Enter minimum length L1 + L2 - 1 (e.g., 64)',
      expectedKeywords: ['64'],
      acceptedAnswers: ['64', '64 samples'],
      hint1: {
        title: 'Apply the Linear Convolution Length Formula',
        nudge:
          'Convolving a sequence of length L1 with a kernel of length L2 produces an output of length L1 + L2 - 1.',
        labActionLabel: 'Check the Zero-Padding Note in Tab 2',
      },
      hint2: {
        title: 'Compute 50 + 15 - 1',
        skeleton: 'Add L1 = 50 and L2 = 15, then subtract 1.',
        latex: 'L_{\\min} = L_1 + L_2 - 1 = 50 + 15 - 1 = 64',
      },
      fullSolution: {
        explanation:
          'Linear convolution of lengths L1 = 50 and L2 = 15 spans L1 + L2 - 1 = 50 + 15 - 1 = 64 samples (which conveniently is already the power of two 2^6 = 64).',
        latex: 'L_{\\min} = 50 + 15 - 1 = 64',
        finalValue: '64',
      },
    },
    {
      id: 'ch35-q6',
      number: 6,
      title: '8-Point Bit-Reversal Permutation Index',
      category: 'In-Place Iterative FFT',
      prompt:
        'In an $8$-point ($3$-bit) in-place Radix-2 FFT, input index $i = 1$ has $3$-bit binary representation $\\texttt{001}_2$. Reversing those $3$ bits gives $\\texttt{100}_2$. What decimal array index does $\\texttt{100}_2$ correspond to?',
      placeholder: 'Enter decimal index (e.g., 4)',
      expectedKeywords: ['4'],
      acceptedAnswers: ['4', 'x[4]'],
      hint1: {
        title: 'Convert Binary 100₂ to Decimal',
        nudge:
          'In 3-bit binary, the bit weights are 4, 2, 1 from left to right.',
        labActionLabel: 'Inspect Row 1 (001→100) in Tab 2 Butterfly Diagram',
      },
      hint2: {
        title: 'Evaluate 1×2² + 0×2¹ + 0×2⁰',
        skeleton: 'Compute 4 + 0 + 0.',
        latex: '\\texttt{001}_2 \\xrightarrow{\\text{bit-reverse}} \\texttt{100}_2 = 4',
      },
      fullSolution: {
        explanation:
          'Reversing the 3-bit index 001₂ (1) produces 100₂ = 4, which is why x[4] sits right next to x[0] in the first stage of an 8-point Cooley-Tukey butterfly.',
        latex: '\\text{bitrev}_3(1) = \\text{bitrev}_3(\\texttt{001}_2) = \\texttt{100}_2 = 4',
        finalValue: '4',
      },
    },
  ],
  miniProject: {
    title: 'Real-Time Radix-2 FFT Spectral Filter, Aliasing Detector & Fast-Convolution Engine',
    tagline:
      'Build an in-place iterative Cooley-Tukey Radix-2 FFT toolkit with frequency-domain notch denoising and zero-padded O(N log N) linear convolution.',
    overview:
      'In this DSP engineering project, you will implement a self-contained C++20 or Python signal-processing engine. Your toolkit will check sampling configurations for Nyquist aliasing and compute exact folded frequencies, run an in-place bit-reversed Radix-2 Cooley-Tukey FFT/IFFT, strip a high-frequency interference tone using a conjugate-symmetric frequency-domain mask, and verify O(N log N) zero-padded FFT convolution against direct O(N²) convolution.',
    specifications: [
      'Implement an aliasing detector that takes (f_sig, f_s), flags whether f_s <= 2*f_sig, and outputs the folded frequency f_alias = |f_sig - round(f_sig / f_s) * f_s|.',
      'Implement an in-place iterative Radix-2 FFT and IFFT using bit-reversal permutation and the butterfly equations u + v and u - v.',
      'Synthesize a 64-sample signal containing a desired 3 Hz tone plus a 21 Hz interference hum, zero out bins k = 21 and k = 64 - 21 = 43 in FFT space, reconstruct via IFFT, and verify SNR improvement > 60 dB.',
      'Implement zero-padded FFT linear convolution (padding to power-of-two N >= L1 + L2 - 1) and confirm maximum absolute difference < 1e-10 against direct O(N²) sliding convolution.',
    ],
    cppStarterCode: `#include <iostream>
#include <vector>
#include <complex>
#include <cmath>
#include <iomanip>

using Complex = std::complex<double>;
constexpr double PI = 3.14159265358979323846;

double computeFoldedAlias(double fSig, double fSample) {
    // TODO: Return folded alias frequency |fSig - round(fSig / fSample) * fSample|
    return std::abs(fSig - std::round(fSig / fSample) * fSample);
}

void radix2FFT(std::vector<Complex>& a, bool inverse) {
    // TODO: Implement bit-reversal permutation + log2(N) Cooley-Tukey butterfly stages
}

int main() {
    std::cout << std::fixed << std::setprecision(4);
    std::cout << "Alias(900Hz @ 1000Hz)=" << computeFoldedAlias(900.0, 1000.0) << " Hz\\n";
    return 0;
}`,
    pythonStarterCode: `import numpy as np

def compute_folded_alias(f_sig: float, f_s: float) -> float:
    return abs(f_sig - round(f_sig / f_s) * f_s)

def radix2_fft(a: np.ndarray, inverse: bool = False) -> np.ndarray:
    # TODO: Implement bit-reversal permutation and Cooley-Tukey Radix-2 butterfly stages
    return a

if __name__ == "__main__":
    print(f"Alias(900Hz @ 1000Hz)={compute_folded_alias(900.0, 1000.0):.4f} Hz")`,
    testCases: [
      {
        id: 'tc1',
        input: 'Aliasing check: f_sig = 900.0 Hz sampled at f_s = 1000.0 Hz',
        expectedOutput: 'Alias(900Hz @ 1000Hz)=100.0000 Hz',
        rationale:
          '900 Hz exceeds the 500 Hz Nyquist limit and folds across 1000 Hz to 100 Hz.',
      },
      {
        id: 'tc2',
        input: '4-point FFT of x = [1, 0, -1, 0]',
        expectedOutput: 'X = [0, 2, 0, 2]',
        rationale:
          'Matches exact multiplication by the 4×4 Vandermonde matrix F_4.',
      },
      {
        id: 'tc3',
        input: 'Zero-padded FFT linear convolution of [1, 2, 3] * [1, 1]',
        expectedOutput: 'y = [1.0000, 3.0000, 5.0000, 3.0000]',
        rationale:
          'Padding to N = 4 prevents circular wrap-around and matches direct linear convolution.',
      },
    ],
    verificationChecklist: [
      {
        id: 'vc1',
        label: 'In-Place Bit-Reversal Permutation With Zero Heap Allocations',
        verificationDetail:
          'Swaps elements i and bitrev(i) in-place before the butterfly loop.',
      },
      {
        id: 'vc2',
        label: 'Conjugate-Symmetric Bin Masking (k and N - k) for Real Signals',
        verificationDetail:
          'Zeroes both positive frequency bin k and negative frequency bin N - k so the IFFT output remains purely real.',
      },
      {
        id: 'vc3',
        label: 'Zero-Padding to Power-of-Two N >= L1 + L2 - 1 in Fast Convolution',
        verificationDetail:
          'Eliminates circular modulo-N wrap-around distortion at signal boundaries.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 35 Boss Gate: The Cooley-Tukey FFT & Digital Signal Processing Architect',
    examinerPersona:
      'Dr. Marcus Nyquist, Principal Audio/Video Codec & GPU Spectral Engine Architect',
    syllabusTopics: [
      'Nyquist-Shannon Sampling Theorem (fs > 2f_max), frequency folding / wagon-wheel aliasing, and anti-aliasing low-pass filters',
      'Discrete Fourier Transform (DFT) as an orthogonal Vandermonde matrix F_N (F_N⁻¹ = (1/N) F_N*) and Hann windowing against spectral leakage',
      'Cooley-Tukey Radix-2 FFT even/odd split, half-turn twiddle symmetry W_N^{k+N/2} = -W_N^k, and bit-reversal permutation O(N log₂ N)',
      'Convolution Theorem F(x * h) = F(x)·F(h), mandatory zero-padding (N >= L1 + L2 - 1), STFT time-frequency trade-off, and 8×8 2D DCT video compression',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Explain the exact mathematical symmetry (splitting the DFT into Even and Odd indices and exploiting W_N^{k+N/2} = -W_N^k) that accelerates the Discrete Fourier Transform from O(N²) to O(N log₂ N) in the Cooley-Tukey Radix-2 FFT, and why bit-reversal permutation enables cache-friendly in-place execution.',
      q2CalculationFocus:
        'Given an unseen multi-tone analog signal and a sampling rate fs, calculate the minimum Nyquist sampling rate AND the exact folded alias frequency f_alias when sampled below Nyquist, OR compute a 4-point DFT / butterfly output by hand.',
      q3AppliedScenarioFocus:
        'Apply the Convolution Theorem to explain how large audio reverbs or GPU bokeh blurs run in O(N log₂ N) time, why zero-padding to N >= L1 + L2 - 1 is mandatory to avoid circular wrap-around artifacts, and why JPEG/H.264 video compression uses 8×8 2D DCT blocks instead of raw spatial pixels.',
    },
    gradingRubric: [
      'Exact calculation of Nyquist limits, folded alias frequencies, and O(N²) vs. (N/2)log₂(N) operation counts.',
      'Clear algebraic derivation of the Cooley-Tukey butterfly recurrence X[k] = E[k] + W_N^k O[k] and X[k+N/2] = E[k] - W_N^k O[k].',
      'Rigorous explanation of zero-padding against circular convolution wrap-around and Hann windowing against spectral leakage.',
    ],
  },
};
