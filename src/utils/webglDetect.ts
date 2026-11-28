let cachedIsSoftware: boolean | null = null;

export function isSoftwareWebGL(): boolean {
  if (cachedIsSoftware !== null) return cachedIsSoftware;
  if (typeof document === 'undefined') return false;

  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) {
      cachedIsSoftware = true;
      return cachedIsSoftware;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedIsSoftware =
      /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    cachedIsSoftware = true;
  }
  return cachedIsSoftware;
}

export function getOptimalPixelRatio(
  isSoftware: boolean,
  isMobile: boolean
): number {
  if (isSoftware) return 1;
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  return Math.min(dpr, isMobile ? 1.5 : 2);
}
